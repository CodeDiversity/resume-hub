# Phase 71 Research: Foundation & Data

## Standard Stack

- Confidence: High. Keep this phase inside the existing resume contract path: Prisma `Resume` fields in `server/prisma/schema.prisma`, shared Zod schemas in `shared/src/resumes.schema.ts`, Nest DTO validation in `server/src/resumes/resumes.dto.ts`, and persistence/read logic in `server/src/resumes/resumes.service.ts`.
- Confidence: High. Treat template styling as resume-owned data, not user-owned preferences. The current project state already locked `templateId`, `themeColor`, and `fontFamily` onto the `Resume` model, and the existing service layer already persists resume-scoped fields.
- Confidence: High. Make the three styling fields required in storage with database defaults instead of nullable optional columns. The context requires every new resume to get a full baseline immediately, and required Prisma defaults are the cleanest way to cover both new rows and existing records during schema rollout.
- Confidence: High. Preserve the existing API shape rather than adding a dedicated styling endpoint. Current authenticated resume endpoints already support create, fetch, and update; Phase 71 only needs those endpoints to accept and return the new fields.
- Confidence: High. Centralize the allowed template IDs, font IDs, default styling, and hex-color validation in shared code so Zod, DTO validation, and future UI/template registry work from one vocabulary.
- Confidence: Medium. Use stable persisted IDs for template and font values even if render-time display labels differ later. Recommended starting set: `templateId = "classic"` and a font key aligned with the current rendering baseline (`Roboto` is already the repo’s active resume font, so either `"Roboto"` or a normalized key that maps to it is workable as long as the contract is consistent everywhere).

## Architecture Patterns

- Confidence: High. Extend the `Resume` Prisma model with three new string fields:
  - `templateId String @default("classic")`
  - `themeColor String @default("#333333")`
  - `fontFamily String @default("Roboto")`
  These defaults fit the current rendering baseline: the repo already uses Roboto in `client/src/features/resumes/utils/resumeStyles.ts`, and `#333333` matches the current resume accent/border color.
- Confidence: High. Keep create/update payload fields optional at the API boundary, but ensure the response shape always includes all three fields. This lets existing clients continue creating resumes without sending styling while future template UI can start writing the fields without another contract break.
- Confidence: High. Add a shared template-config helper module rather than scattering literals across schemas and services. That module should export:
  - allowed template IDs
  - allowed font families
  - default template config
  - hex color regex/helper
  - a `normalizeTemplateConfig` function or equivalent fallback helper
- Confidence: High. Normalize styling on read as well as validating on write. DTO/Zod validation protects API inputs, but the context explicitly says invalid stored styling should fall back to defaults instead of failing the resume fetch. The service layer is the right place to sanitize outbound resume data before returning `findAll`, `findOne`, `create`, and `update` results.
- Confidence: High. Keep normalization server-side for now instead of teaching every client consumer to self-heal. The current client stack assumes the resume payload from the API is already canonical.
- Confidence: Medium. Do not change public resume fetches in this phase unless the implementation naturally shares a serializer with authenticated resume reads. Public styling application is deferred to Phase 74, so the contract work here should stay focused on authenticated resume CRUD unless there is a low-cost shared normalization path.

## Validation Contract Recommendations

- Confidence: High. `templateId` should validate against a closed list that matches the roadmap and later registry direction: at minimum support `classic`, `modern`, and `minimal` so Phase 71 does not need another persistence migration when Phase 72 lands.
- Confidence: High. `fontFamily` should validate against a curated safe list. The current resume rendering stack already uses Roboto, so the shortlist should include that current baseline plus whichever ATS-safe alternatives the team wants to expose later.
- Confidence: High. `themeColor` should validate as a full hex color and remain flexible rather than enum-based. Use a strict regex like `^#(?:[0-9A-Fa-f]{6})$` unless there is a strong reason to allow shorthand.
- Confidence: High. Existing clients that omit styling on create/update should continue to work. Defaults and optional request fields are required for backward compatibility with the current builder flow in `client/src/features/resumes/utils/sectionMapping.ts`, which does not send styling yet.

## Existing Code Insights

### Reusable Assets

- `server/prisma/schema.prisma`: `Resume` already owns persisted resume-level data and is the correct storage point for template configuration.
- `shared/src/resumes.schema.ts`: the shared resume contract already powers both client typing and server validation expectations.
- `server/src/resumes/resumes.dto.ts`: class-validator DTOs mirror the shared schema and are the current Nest validation boundary for resume create/update.
- `server/src/resumes/resumes.service.ts`: create/update/find methods already centralize persistence and shape the returned resume object.
- `client/src/features/resumes/utils/resumeStyles.ts`: current preview/PDF rendering baseline already uses `Roboto` and monochrome colors, which makes it a good source of default-style decisions for this phase.
- `client/src/features/resumes/hooks/useResumeBuilder.ts` and `client/src/features/resumes/utils/sectionMapping.ts`: current create/update flows do not send template styling, so API defaults are necessary to avoid breaking existing save behavior.

### Established Patterns

- Resume reads include related `job` data and return a stable payload from the service layer.
- Shared Zod schemas are already used as the source of truth for resume payload shapes.
- Server tests already cover resume schema validation and service behavior in:
  - `server/src/resumes/__tests__/resumes.dto.spec.ts`
  - `server/src/resumes/__tests__/resumes.validation-pipe.spec.ts`
  - `server/src/resumes/__tests__/resumes.service.spec.ts`
- Root verification uses `npm run lint:ci` and `npm run test:ci`, with the full CI test path already spanning client Vitest and server Jest.

## Don’t Hand-Roll

- Confidence: High. Do not hand-roll template/font validation separately in Zod, DTOs, and services. Put the allowed values in one shared module and reuse them.
- Confidence: High. Do not store partial styling state with nullable columns if the product requirement is “every resume has a baseline style.” Required columns with defaults are simpler and safer.
- Confidence: High. Do not trust database values blindly on reads. Normalize persisted styling once in the service instead of scattering fallback logic across UI and export code.
- Confidence: Medium. Do not over-scope this phase into template rendering, preview controls, PDF theming, or public resume styling. Those belong to later phases and will only depend on the contract created here.

## Common Pitfalls

- Confidence: High. If the new fields are added only to Prisma and not to the shared schema/DTOs, create and update calls will drift between client typings and server validation.
- Confidence: High. If the request fields are required at the API layer, current resume creation from the builder will break because `mapDraftToResumePayload()` does not yet send styling fields.
- Confidence: High. If you only validate inputs but do not normalize outputs, corrupted or future-invalid database values can still leak through `GET /resumes` and `GET /resumes/:id`, violating the fallback requirement.
- Confidence: High. If template/font constants live only on the client, the server will not have an authoritative whitelist for validation.
- Confidence: Medium. If Phase 71 persists literal display names that later differ from registry keys or PDF font-family identifiers, later phases will need avoidable mapping glue. Stable IDs are preferable as long as they are chosen consistently now.

## Recommended Plan Shape

- Confidence: High. A single execution plan is sufficient for this phase because the work is tightly coupled around one contract:
  1. Add Prisma fields with defaults and regenerate the client.
  2. Add shared template-config constants and extend the resume schemas/DTOs.
  3. Update resume service reads/writes to persist, normalize, and return the new styling fields.
  4. Extend server tests to cover defaults, accepted valid inputs, rejected invalid inputs, and read-side fallback behavior.
- Confidence: Medium. Client code changes should stay minimal in this phase. Most client benefit comes automatically from the expanded shared `Resume` type; explicit UI work should wait for Phase 73.

## Validation Architecture

- Confidence: High. Existing infrastructure is enough; no Wave 0 setup is needed.
- Confidence: High. The fastest high-signal feedback loop for this phase is targeted server resume tests:
  - `cd server && npm test -- --runInBand --runTestsByPath src/resumes/__tests__/resumes.dto.spec.ts src/resumes/__tests__/resumes.validation-pipe.spec.ts src/resumes/__tests__/resumes.service.spec.ts`
- Confidence: High. The full acceptance gate remains:
  - `npm run lint:ci`
  - `npm run test:ci`
- Confidence: High. Required automated coverage should prove:
  - defaults are applied when styling is omitted
  - valid template/font/color values pass schema and DTO validation
  - invalid template/font/color values are rejected on input
  - invalid persisted styling is normalized to defaults on output

## Sources

- Local codebase inspection:
  - `server/prisma/schema.prisma`
  - `shared/src/resumes.schema.ts`
  - `server/src/resumes/resumes.dto.ts`
  - `server/src/resumes/resumes.service.ts`
  - `server/src/resumes/resumes.controller.ts`
  - `client/src/features/resumes/utils/sectionMapping.ts`
  - `client/src/features/resumes/hooks/useResumeBuilder.ts`
  - `client/src/features/resumes/utils/resumeStyles.ts`
  - `server/src/resumes/__tests__/resumes.dto.spec.ts`
  - `server/src/resumes/__tests__/resumes.validation-pipe.spec.ts`
  - `server/src/resumes/__tests__/resumes.service.spec.ts`
