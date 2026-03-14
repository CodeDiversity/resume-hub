# Phase 81: Propagation and Cross-Surface Consistency - Research

**Researched:** 2026-03-14
**Domain:** React/TypeScript frontend with RTK Query, resume rendering across multiple surfaces
**Confidence:** HIGH

## Summary

Phase 81 focuses on ensuring canonical bullet text (after AI rewrite is globally saved) propagates consistently across all four resume surfaces: builder reopen, in-app preview, PDF export, and public resume view. The architecture already has a solid foundation - `buildResumeRenderModel` is the central parity anchor that all surfaces use. The key gaps are: (1) stale local override detection after reload, (2) ensuring public resume fetches fresh canonical bullets, and (3) consistent handling of missing bullet IDs.

**Primary recommendation:** Leverage existing `buildResumeRenderModel` as the single source of truth. After global save succeeds, clear local override immediately (already done in `useResumeBuilder.saveBullet`). For reload scenarios, detect stale overrides by comparing timestamps and auto-discard them. Public resume needs no special changes since it fetches fresh data from backend without local overrides.

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Phase 81 signoff requires parity across all four surfaces: builder reopen, in-app preview, PDF export, and public resume view.
- After successful global save, current builder session should reflect the update immediately.
- Other pages/tabs/sessions and public view can converge on normal refetch or reload (no live push requirement).
- Public resume freshness guarantee is: latest canonical content on page load; no in-session live-update promise.
- Unsaved draft rewrite text remains builder-local only.
- Preview, export, and public surfaces must remain canonical until explicit `Save Globally` succeeds.
- Reopened resume after successful global save should show canonical text only; prior draft override is treated as resolved.
- If stale local override state is detected for a bullet with newer canonical text, auto-discard stale override and render canonical text.
- Failed-save draft text is recoverable only within the active dialog/session; full reload returns to canonical server state.
- When selected bullet IDs no longer resolve, all surfaces should omit unresolved bullets consistently (no placeholder-only divergence).

### Claude's Discretion
- Exact wording of any informational notices when stale local override state is auto-discarded.
- Exact test file split and naming across unit/component/integration layers, as long as required scenarios are covered.
- Exact invalidation/refetch trigger wiring, as long as timing and parity guarantees above are preserved.

### Deferred Ideas (OUT OF SCOPE)
- Real-time cross-tab or cross-session live bullet update push.
- Persisting failed-save draft rewrite text across full page reload.
- New user-facing placeholder behavior for unresolved bullet IDs.

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| AI-09 | User can reopen any resume that uses that bullet and see the accepted AI rewrite everywhere that bullet is referenced | Architecture uses `buildResumeRenderModel` as single source - all surfaces consume same bullet data |
| AI-12 | User sees the same accepted persisted bullet text in builder, preview, export, and any other resume surfaces | Public resume fetches canonical bullets from backend; builder clears override on save; reload must clear stale overrides |

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Vitest | 4.0.18 | Unit and component testing | Already configured in project |
| @testing-library/react | 16.3.2 | Component testing | Already configured in project |
| @testing-library/user-event | 14.6.1 | User event simulation | Already configured in project |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| msw (if needed) | - | API mocking | For integration tests that need controlled API responses |

**Installation:**
No new packages needed - existing test infrastructure covers requirements.

## Architecture Patterns

### Recommended Project Structure
```
client/src/features/resumes/
├── utils/
│   ├── resumeRenderModel.ts       # Central parity anchor - already exists
│   └── __tests__/
│       ├── resumeRenderModel.test.ts       # Existing unit tests
│       └── resumeRenderModel.ai.test.ts     # Existing AI override tests
├── hooks/
│   └── useResumeBuilder.ts        # Global save orchestration - already exists
├── components/
│   ├── ResumePreview.tsx          # In-app preview surface - already exists
│   ├── ResumePDF.tsx              # PDF export surface - already exists
│   ├── PublicResumeView.tsx       # Public surface - already exists
│   └── __tests__/
│       └── [existing tests]
└── redux/
    └── builderSlice.ts            # Override state management - already exists
```

### Pattern 1: Centralized Render Model
**What:** `buildResumeRenderModel` is the single function that transforms raw bullet/section data into a render-ready model. All four surfaces (builder preview, modal preview, PDF, public view) call this function.

**When to use:** Any time bullet text needs to be displayed, this function must be used to ensure parity.

**Example:**
```typescript
// Source: client/src/features/resumes/utils/resumeRenderModel.ts
const renderModel = buildResumeRenderModel({
  sections,
  bullets,
  workHistory,
  skills,
  projects,
  bulletOverrides, // Only provided in builder context
});
```

### Pattern 2: Override-Only for Draft State
**What:** `bulletOverrides` (BulletOverrideMap) is ONLY passed in builder context where draft state exists. Preview, PDF, and public surfaces should NOT receive overrides - they display canonical text only.

**When to use:** Determine whether to pass bulletOverrides based on context:
- Builder session with active draft: pass overrides
- Preview/Export/Public (canonical views): do NOT pass overrides

**Example:**
```typescript
// Builder session (has draft state)
<ResumePreview bulletOverrides={draft.bulletOverrides} />

// Public view (canonical only - no overrides)
const renderModel = buildResumeRenderModel({
  sections: resume?.sections ?? [],
  bullets: resume?.bullets ?? [],  // Already canonical from backend
  // No bulletOverrides - this is key for parity
});
```

### Pattern 3: Stale Override Detection on Reload
**What:** When a resume is reopened after a previous session had draft overrides, compare canonical bullet timestamps. If canonical is newer, auto-discard the stale local override.

**When to use:** On builder initialization or when reloading a resume with existing draft state.

**Implementation approach:**
```typescript
// Pseudocode - clear overrides where canonical is newer
const staleOverrides = Object.entries(bulletOverrides).filter(([id, override]) => {
  const canonical = bullets.find(b => b.id === id);
  return canonical && new Date(canonical.updatedAt) > new Date(override.timestamp);
});
staleOverrides.forEach(([id]) => actions.removeBulletOverride(id));
```

### Anti-Patterns to Avoid
- **Passing bulletOverrides to public/export surfaces:** This would show draft text in canonical-only views, breaking parity.
- **Not clearing overrides after successful global save:** The current implementation in `useResumeBuilder.saveBullet` already calls `actions.removeBulletOverride(bulletId)` after successful save - this is correct.
- **Assuming bullets array is always fresh:** Public resume fetches from backend each page load (good), but builder session may have stale bullets after other sessions save. `refreshWorkHistory()` after save handles this.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Bullet text display logic | Custom text rendering per surface | `buildResumeRenderModel` | Already handles override application, missing ID filtering, dedup |
| Missing bullet IDs | Custom null checks per surface | Built-in filtering in `buildResumeRenderModel` | Already filters `.filter(Boolean)` and handles missing IDs |
| Canonical vs draft text | Separate rendering paths | Override map pattern | Clear separation between draft (overrides) and canonical (no overrides) |

**Key insight:** The render model architecture already handles most parity concerns. The main work is ensuring override state is properly managed across the save/reload lifecycle.

## Common Pitfalls

### Pitfall 1: Stale Override After Reload
**What goes wrong:** User had draft overrides, reloaded page, saved globally in another session, reopened - old overrides may still appear or cause confusion.

**Why it happens:** Builder state (including bulletOverrides) persists in localStorage/sessionStorage across reloads. Without timestamp comparison, old overrides are not distinguished from canonical updates.

**How to avoid:** Compare override timestamp with canonical bullet `updatedAt` on load. Auto-clear overrides where canonical is newer.

**Warning signs:** User reports "old AI text reappeared" after reload following a global save.

### Pitfall 2: Overrides Leaking to Canonical Surfaces
**What goes wrong:** Draft override text appears in public resume or PDF export.

**Why it happens:** Accidentally passing `bulletOverrides` prop to ResumePreview, ResumePDF, or PublicResumeView.

**How to avoid:** Ensure canonical surfaces do NOT receive bulletOverrides. The public resume API already returns canonical bullets without any override context.

**Warning signs:** Public resume shows different text than what's in bullet library.

### Pitfall 3: Inconsistent Missing Bullet Handling
**What goes wrong:** One surface shows a placeholder or empty space for a deleted bullet ID, while another surface omits it entirely.

**Why it happens:** Each surface may handle missing IDs differently.

**How to avoid:** Rely on `buildResumeRenderModel`'s built-in filtering (line 99-101: `.filter((bullet): bullet is Bullet => Boolean(bullet))`). All surfaces use this function, so behavior is consistent.

**Warning signs:** Visual inconsistency between preview and export for resumes with deleted bullets.

### Pitfall 4: Not Refreshing After Global Save
**What goes wrong:** Global save succeeds but UI still shows old bullet text because it was reading from stale cache.

**Why it happens:** After PATCH to bullet endpoint, the RTK Query cache is invalidated but the local state may not reflect changes immediately.

**How to avoid:** The current implementation calls `refreshWorkHistory()` after successful save (line 125 in useResumeBuilder.ts). This re-fetches work history to get latest bullets. Verify this pattern is maintained.

**Warning signs:** User clicks "Save Globally", sees success, but preview still shows old text.

## Code Examples

### Unit Test: Resume Render Model With AI Override
```typescript
// Source: client/src/features/resumes/utils/__tests__/resumeRenderModel.ai.test.ts
describe('override precedence', () => {
  it('should use override text when an accepted rewrite exists', () => {
    const overrides: BulletOverrideMap = {
      'bullet-1': {
        bulletId: 'bullet-1',
        originalText: 'Original bullet text',
        rewrittenText: 'Rewritten bullet text',
        rationale: 'Improved clarity',
        source: 'ai-rewrite',
        timestamp: Date.now(),
      },
    };

    const result = buildResumeRenderModel({
      sections,
      bullets: [mockBullet1, mockBullet2],
      workHistory: mockWorkHistory,
      bulletOverrides: overrides,
    });

    const workHistoryBullet = result.workHistory[0].bullets.find(b => b.id === 'bullet-1');
    expect(workHistoryBullet?.text).toBe('Rewritten bullet text');
  });
});
```

### Unit Test: Missing Bullet IDs Filtered
```typescript
// Source: client/src/features/resumes/utils/__tests__/resumeRenderModel.test.ts
it('maps regular section bullets from selected IDs only', () => {
  const model = buildResumeRenderModel({
    sections: [
      { title: 'Experience', bulletIds: ['b-1', 'missing-id'], visible: true, type: 'experience' },
    ],
    bullets,
    workHistory: [],
  });

  expect(model.sectionBullets.get('Experience')?.map((bullet) => bullet.id)).toEqual(['b-1']);
});
```

### Integration: Global Save Flow
```typescript
// Source: client/src/features/resumes/hooks/useResumeBuilder.ts (lines 108-133)
const saveBullet = async (bulletId: string, rewrittenText: string) => {
  const currentBullet = workHistory
    .flatMap(wh => wh.bullets || [])
    .find(b => b.id === bulletId);

  try {
    await updateBullet({
      id: bulletId,
      data: {
        text: rewrittenText,
        isAiOptimized: true,
        lastUpdatedAt: currentBullet?.updatedAt,
      },
    }).unwrap();

    // Upon success, refresh work history to get latest bullet text
    await refreshWorkHistory();

    // Clear the local override so the UI reflects the new canonical state
    actions.removeBulletOverride(bulletId);
  } catch (error) {
    console.error('Failed to save bullet globally:', error);
    throw error;
  }
};
```

### Public Resume: Canonical Only (No Overrides)
```typescript
// Source: client/src/features/resumes/components/PublicResumeView.tsx (lines 138-154)
const renderModel = useMemo(
  () =>
    buildResumeRenderModel({
      sections: resume?.sections ?? [],
      bullets: resume?.bullets ?? [],  // Canonical from backend
      workHistory: resume?.workHistory ?? [],
      skills: resume?.skills ?? [],
      projects: resume?.projects ?? [],
      // No bulletOverrides - public view is always canonical
    }),
  [resume?.sections, resume?.bullets, resume?.workHistory, resume?.skills, resume?.projects],
);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Draft text stored in various places | Centralized via `bulletOverrides` in draft state | Phase 78-80 | Clear separation between draft and canonical |
| Each surface had own bullet rendering | Single `buildResumeRenderModel` for all surfaces | Phase 78 | Guarantees parity across surfaces |
| No stale override detection | Must add timestamp comparison on reload | Phase 81 (this phase) | Prevents stale draft from overriding canonical |

**Deprecated/outdated:**
- Per-surface custom bullet text handling - replaced by centralized render model pattern

## Open Questions

1. **Timestamp comparison precision**
   - What we know: Override stores `timestamp` (Unix ms), Bullet has `updatedAt` (ISO string)
   - What's unclear: Edge cases around clock skew between client and server
   - Recommendation: Use server-provided `updatedAt` for comparison; handle parse errors gracefully

2. **Notification for auto-discarded stale overrides**
   - What we know: Context specifies informational notice wording is Claude's discretion
   - What's unclear: Exact UX (toast? inline message? silent?)
   - Recommendation: Use a non-blocking toast notification that auto-dismisses, explaining "Some saved changes from a previous session were applied"

3. **Multi-tab synchronization**
   - What we know: Context specifies refetch/reload-based convergence (no live push)
   - What's unclear: How quickly should other tabs update after save in primary tab?
   - Recommendation: Other tabs will update naturally on next user action that triggers refetch (e.g., navigating to builder)

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 |
| Config file | client/vitest.config.ts |
| Quick run command | `npm run test:run -- --reporter=verbose` (all tests) |
| Full suite command | `npm run test:run` |

### Phase Requirements Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| AI-09 | Reopen shows accepted rewrite everywhere | Unit + Component | `npm run test:run -- resumeRenderModel` | ✅ Existing |
| AI-12 | Same text across builder/preview/export/public | Integration | `npm run test:run -- PublicResumeView` | ✅ Existing |

### Test Gaps to Fill
- [ ] `client/src/features/resumes/utils/__tests__/resumeRenderModel.propagation.test.ts` - Tests for stale override detection
- [ ] `client/src/features/resumes/hooks/__tests__/useResumeBuilder.propagation.test.ts` - Tests for save + refresh flow
- [ ] Verify PublicResumeView test covers canonical-only rendering (no overrides)
- [ ] Verify ResumePreview and ResumePDF tests use/omit overrides appropriately

### Wave 0 Gaps
- [ ] Create propagation test file for resumeRenderModel
- [ ] Create propagation test file for useResumeBuilder hook

## Sources

### Primary (HIGH confidence)
- `client/src/features/resumes/utils/resumeRenderModel.ts` - Central render model implementation
- `client/src/features/resumes/hooks/useResumeBuilder.ts` - Save orchestration and refresh
- `client/src/features/resumes/components/PublicResumeView.tsx` - Public surface implementation
- `client/src/features/resumes/components/ResumePreview.tsx` - Preview surface implementation
- `client/src/features/resumes/components/ResumePDF.tsx` - PDF surface implementation

### Secondary (HIGH confidence)
- `client/src/features/resumes/utils/__tests__/resumeRenderModel.test.ts` - Existing unit tests
- `client/src/features/resumes/utils/__tests__/resumeRenderModel.ai.test.ts` - Existing AI override tests
- `client/src/features/resumes/components/build-resume/types.ts` - Type definitions for BulletOverrideMap

### Tertiary
- N/A - All sources are from the codebase itself with high confidence

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using existing Vitest/testing-library infrastructure already configured
- Architecture: HIGH - Centralized render model pattern is well-established in codebase
- Pitfalls: HIGH - Gap analysis based on existing code patterns and requirements

**Research date:** 2026-03-14
**Valid until:** 30 days (stable architecture, no fast-moving dependencies)
