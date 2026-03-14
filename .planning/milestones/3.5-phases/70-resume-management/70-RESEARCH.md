# Phase 70 Research: Resume Management

## Standard Stack

- Confidence: High. Keep the implementation inside the existing stack: React 19, React Router 7, MUI 7, Redux Toolkit RTK Query on the client; NestJS 11 and Prisma 6 on the server.
- Confidence: High. Extend [`client/src/pages/Dashboard.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/Dashboard.tsx) instead of adding a new page. The current roadmap, context, and repo structure already treat dashboard resume management as an in-place extension.
- Confidence: High. Use MUI `Dialog` for destructive confirmation, `Alert` inside the dialog for linked-application warnings, `Snackbar` for the 5-second undo affordance, `Chip` or compact badge treatment for usage indicators, and `Popover` only for the lightweight linked-company list.
- Confidence: High. Keep the edit flow URL-based with React Router query params: `/resumes/build?resume={id}`. This matches the existing [`client/src/pages/BuildResumePage.tsx`](/Users/michaelrobert/Documents/GitHub/resume-hub/client/src/pages/BuildResumePage.tsx), which already reads `resume` from `useSearchParams()`.
- Confidence: High. Keep resume CRUD in the existing `resumesApi` slice, but account for cross-slice cache behavior explicitly. RTK Query automatic invalidation works within one API slice; it will not automatically refresh `applicationsApi` entries when `resumesApi.deleteResume` runs.
- Confidence: High. Add an explicit Prisma relation from `Application.resumeId` to `Resume.id` with `onDelete: SetNull`, because Prisma only guarantees nullification behavior through an optional relation field configured with `SetNull`.
- Confidence: Medium. Prefer server-driven linked usage data for delete safety if the current `/resumes` response can be cheaply extended with relation counts and minimal linked application metadata. Prisma supports relation counts and filtered relation queries, which is safer than reconstructing critical delete warnings entirely in the UI.

## Architecture Patterns

- Confidence: High. Use a pessimistic delete flow, not a fully optimistic delete. Sequence it as: open dialog -> show impact summary -> confirm -> disable confirm while mutation is in flight -> await server success -> close dialog -> show success snackbar with undo affordance. This is the safer default because the delete has cross-entity effects on `Application` rows.
- Confidence: High. Keep cache correctness simple first: after delete, invalidate and refetch both the resume list and application list. Because this repo has multiple RTK Query API slices for the same backend, do not assume `invalidatesTags: ['Resume']` is enough.
- Confidence: High. Implement cross-slice refresh in one of two approved ways:
  1. Dispatch `applicationsApi.util.invalidateTags(['Application'])` after a successful delete in `deleteResume.onQueryStarted`.
  2. If the repo later consolidates to one shared API slice, move both endpoints into that slice and use normal tag invalidation there.
- Confidence: High. Use manual cache updates only for targeted UX polish, not as the source of truth. RTK Query recommends automated re-fetching as the default and manual cache updates only when there is a concrete need. In this phase, manual updates are appropriate for immediate row removal or undo polish, but server refetch should remain the correctness mechanism.
- Confidence: High. Keep the dashboard usage derivation local for non-critical display if needed. The current dashboard already fetches resumes and applications in parallel, so `Used in X apps`, linked company names, and critical-stage checks can be derived client-side without blocking the phase on a new backend endpoint.
- Confidence: Medium. For the delete dialog, load the impact summary from current application data already on the dashboard whenever possible. If that data is absent or stale, prefer a focused server fetch over guessing. The delete warning is part of the safety requirement, so missing data should degrade to “unable to load impact summary” rather than under-reporting impact.
- Confidence: High. Add the Prisma relation like this:

```prisma
model Application {
  id        String   @id @default(cuid())
  resumeId  String?
  resume    Resume?  @relation(fields: [resumeId], references: [id], onDelete: SetNull)
  // ...
}

model Resume {
  id           String        @id @default(cuid())
  applications Application[]
  // ...
}
```

- Confidence: High. After the schema change, regenerate Prisma Client and verify deletion through service tests. The current [`server/src/resumes/resumes.service.ts`](/Users/michaelrobert/Documents/GitHub/resume-hub/server/src/resumes/resumes.service.ts) deletes the resume directly; once the relation is defined, the database should nullify linked `Application.resumeId` values.
- Confidence: Medium. Implement undo as restore-by-recreate only if product accepts eventual consistency on linked application references. A true undo after database delete usually requires either soft delete or a server-side restore snapshot. For this phase, the safest interpretation is UI-level undo only if you are willing to store enough deleted resume data to recreate it and accept that previous application links will not be restored automatically. If that is not acceptable, scope the snackbar as acknowledgement only or introduce soft delete in a future phase.

## Don't Hand-Roll

- Confidence: High. Do not hand-roll a custom modal or focus-management system. Use MUI `Dialog`, which already handles modal semantics and accessibility hooks such as labeling and description props.
- Confidence: High. Do not hand-roll cache synchronization across stale lists with ad hoc component state. Use RTK Query invalidation and, where necessary, `api.util.invalidateTags` or `api.util.updateQueryData`.
- Confidence: High. Do not hand-roll relational nullification in application code if the database can enforce it. Use Prisma relation metadata with `onDelete: SetNull` on an optional foreign key.
- Confidence: High. Do not hand-roll query-string parsing for the edit flow. Continue using React Router `useSearchParams()`, which is already the repo pattern on the build page.
- Confidence: Medium. Do not hand-roll relative time formatting if the repo already standardizes on `dayjs`. Use `dayjs(...).fromNow()` with the relative-time plugin or an existing formatting helper if one exists.
- Confidence: High. Do not build a bespoke confirmation DSL or multi-step “type DELETE” interaction. The phase context already chose a normal confirmation dialog with a short cooldown, and that is enough friction for this product scope.

## Common Pitfalls

- Confidence: High. `onDelete: SetNull` only works on optional relations. If `resumeId` is not nullable in Prisma or the database, deletion will fail or violate constraints.
- Confidence: High. Updating the Prisma schema is not enough by itself. You must also apply the schema to the database and regenerate Prisma Client, or the runtime behavior and generated types will drift.
- Confidence: High. Cross-slice RTK Query invalidation is the main hidden trap in this repo. `resumesApi` invalidation will not update `applicationsApi`, so the dashboard can show stale usage counts or stale application links after delete unless you explicitly refresh applications too.
- Confidence: High. A naive optimistic delete can temporarily hide a resume row while linked application data still shows the old relationship, creating contradictory UI. Prefer pessimistic commit for destructive actions with relational side effects.
- Confidence: Medium. A Snackbar “Undo” promise is easy to overstate. If the backend truly deletes the row, undo is not the same as cancel. Without soft delete or a restore endpoint, undo will at best recreate the resume and may not restore prior resume-to-application links.
- Confidence: High. Do not let the dialog compute “critical stage” from incomplete application data. If interviews/offers are part of the warning contract, base the alert on the canonical application stage values already used in the repo (`INTERVIEW`, `OFFER`).
- Confidence: High. Avoid duplicating server authorization assumptions in the client. The delete UI can warn about impact, but ownership checks still belong in the server’s delete path.
- Confidence: Medium. Extending `/resumes` with heavy nested includes can bloat the dashboard payload. If you add linked application data server-side, keep it minimal: count, first few company names, and critical-stage presence are enough.

## Code Examples

```ts
// client/src/features/resumes/resumesApi.ts
// Preferred: keep delete pessimistic, then explicitly refresh applications.
import { applicationsApi } from '@/features/applications/applicationsApi';

deleteResume: builder.mutation<void, string>({
  query: (id) => ({
    url: `/resumes/${id}`,
    method: 'DELETE',
  }),
  invalidatesTags: ['Resume'],
  async onQueryStarted(_id, { dispatch, queryFulfilled }) {
    await queryFulfilled;
    dispatch(applicationsApi.util.invalidateTags(['Application']));
  },
}),
```

```ts
// client/src/pages/Dashboard.tsx
// Derive impact summary from already-fetched applications for the dialog.
const linkedApplications = applications.filter((application) => application.resumeId === resume.id);
const linkedCompanies = linkedApplications
  .map((application) => application.job?.company)
  .filter(Boolean);
const hasCriticalLink = linkedApplications.some(
  (application) => application.stage === 'INTERVIEW' || application.stage === 'OFFER',
);
```

```tsx
// client/src/pages/Dashboard.tsx
// MUI dialog structure: explicit title/description for accessibility.
<Dialog
  open={deleteDialog.open}
  onClose={isDeleting ? undefined : handleClose}
  aria-labelledby="delete-resume-title"
  aria-describedby="delete-resume-description"
>
  <DialogTitle id="delete-resume-title">Delete resume?</DialogTitle>
  <DialogContent>
    <DialogContentText id="delete-resume-description">
      Deleting this resume removes it from your resume library.
    </DialogContentText>
    {linkedApplications.length > 0 ? (
      <Alert severity={hasCriticalLink ? 'warning' : 'info'}>
        This resume is linked to {linkedApplications.length} application(s).
      </Alert>
    ) : null}
  </DialogContent>
  <DialogActions>
    <Button onClick={handleClose} disabled={isDeleting}>Cancel</Button>
    <Button color="error" onClick={handleDelete} disabled={isDeleting || cooldownActive}>
      Delete
    </Button>
  </DialogActions>
</Dialog>
```

```prisma
// server/prisma/schema.prisma
model Application {
  // ...
  resumeId String?
  resume   Resume? @relation(fields: [resumeId], references: [id], onDelete: SetNull)
}

model Resume {
  // ...
  applications Application[]
}
```

```ts
// server/src/resumes/resumes.service.ts
// Keep delete simple once the DB owns nullification.
async remove(id: string, userId: string) {
  return this.prisma.resume.delete({
    where: { id, userId },
  });
}
```

## Sources

- Prisma referential actions: https://www.prisma.io/docs/concepts/components/prisma-schema/relations/referential-actions
- Prisma relation counts and aggregation: https://docs.prisma.io/docs/orm/prisma-client/queries/aggregation-grouping-summarizing
- Redux Toolkit RTK Query automated re-fetching: https://redux-toolkit.js.org/rtk-query/usage/automated-refetching
- Redux Toolkit RTK Query manual cache updates: https://redux-toolkit.js.org/rtk-query/usage/manual-cache-updates
- Redux Toolkit `createApi` guidance: https://redux-toolkit.js.org/rtk-query/api/createApi
- Material UI Dialog docs: https://mui.com/material-ui/react-dialog/
- Material UI Dialog API: https://mui.com/material-ui/api/dialog/
- Material UI Alert docs: https://mui.com/material-ui/react-alert/
- React Router `useSearchParams`: https://api.reactrouter.com/v7/functions/react-router.useSearchParams.html
