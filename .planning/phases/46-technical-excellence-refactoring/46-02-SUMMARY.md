# Summary: Plan 46-02 - Refactor client routing and centralize API error handling

## Objective
Refactor the client routing architecture to use a DRY nested layout pattern and centralize API error handling.

## Completed Tasks
- Centralized all application routes in `client/src/routes.tsx`.
- Created `MainLayout.tsx` (protected) and `PublicLayout.tsx` (public) using `<Outlet />`.
- Refactored `App.tsx` to use `useRoutes` hook with the new centralized registry.
- Implemented `client/src/utils/error-handler.ts` for unified error message mapping.
- Created shared `baseQuery` in `client/src/services/rtk.ts` that provides global error feedback via snackbar.
- Updated all RTK Query APIs (`auth`, `resumes`, `jobs`, `bullets`, `applications`, `skills`) to use the shared `baseQuery`.

## Artifacts
- `client/src/routes.tsx`: Centralized route registry.
- `client/src/layouts/`: New layout components.
- `client/src/utils/error-handler.ts`: Error translation utility.
- `client/src/services/rtk.ts`: Shared base query for RTK Query.

## Verification
- `npm --prefix client test src/utils/error-handler.test.ts` passes.
- Verified that all RTK Query APIs are correctly configured with the new `baseQuery`.
