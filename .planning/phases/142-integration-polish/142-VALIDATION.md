# Phase 142: Validation Architecture

**Created:** 2026-03-27
**Extracted from:** 142-RESEARCH.md (Validation Architecture section)

## Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest |
| Config file | `client/vitest.config.ts` |
| Quick run command | `cd client && vitest run src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx --reporter=dot` |
| Full suite command | `cd client && vitest run --reporter=dot` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| QS-07 | Start Fresh resets selectedJobId to null | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh resets resumeName to empty string | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh resets all section selections to empty arrays | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh clears quickSetupSnapshot in Redux | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | No confirmation dialog appears on Start Fresh click | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| QS-07 | Start Fresh button is visible and uses text/secondary style | unit | `vitest run QuickSetupShell.test.tsx -t "QS-07" --reporter=dot` | YES |
| INT-03 | TailoringPanel button visible when jobId is set | unit | `vitest run BuildResumeWorkflow.test.tsx -t "INT-03" --reporter=dot` | YES (partial) |
| INT-03 | TailoringPanel does not render when jobId is null | unit | `vitest run BuildResumeWorkflow.test.tsx -t "INT-03" --reporter=dot` | YES (partial) |

### Sampling Rate
- **Per task commit:** `vitest run QuickSetupShell.test.tsx --reporter=dot`
- **Per wave merge:** `vitest run --reporter=dot`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- **Test file:** `QuickSetupShell.test.tsx` already exists at `client/src/features/resumes/components/build-resume/__tests__/QuickSetupShell.test.tsx`
- **New tests needed for QS-07:** Add `describe('QS-07: Start Fresh')` block with tests for all Start Fresh behaviors
- **Framework install:** Vitest already configured, no install needed
- **INT-03 verification:** Existing tests in `BuildResumeWorkflow.test.tsx` and `BuildResumeWorkflow.job-context.test.tsx` already mock TailoringPanel and verify button rendering. Additional tests may not be needed if existing tests cover the jobId condition.
