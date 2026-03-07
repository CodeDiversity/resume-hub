# Quick Plan 15: Public Resume View and Download Mismatch

## Goal
Ensure the public resume page and public download output use the same export-normalized resume data as the builder export so content is consistent and no sections/fields are dropped.

## Scope
- Single quick plan (no research)
- Fix data parity between builder export and public view/download
- Add targeted regression coverage

## Tasks
1. Trace and unify data shaping pipeline
- Identify where builder export data is normalized/mapped and where public view/download data is separately shaped.
- Refactor public view/download paths to reuse the same canonical mapping/normalization layer used by builder export (or extract shared mapper used by both).
- Preserve existing public privacy constraints while aligning field inclusion/ordering with export output.

2. Close missing-information gaps in rendering/output
- Update public resume rendering and public download generation to consume the unified mapped model.
- Verify all expected sections (including optional sections when present) are rendered consistently with builder export behavior.
- Add safeguards for empty/optional fields so parity does not regress when partial resumes are shared.

3. Add regression tests and run required validation
- Add/adjust unit or integration tests that compare public view/download payload/render inputs against builder export mapping for the same resume fixture.
- Add regression coverage for previously missing fields/sections.
- Run `npm run lint:ci` and `npm run test:ci` from repository root and resolve any failures.

## Definition of Done
- Public view/download and builder export use a single canonical mapping path.
- Shared resume content parity is verified by tests.
- `npm run lint:ci` passes.
- `npm run test:ci` passes.
