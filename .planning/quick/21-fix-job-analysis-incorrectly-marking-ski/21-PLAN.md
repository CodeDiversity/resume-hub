---
phase: quick
plan: 21
type: execute
wave: 1
depends_on: []
files_modified:
  - server/src/parser/parser-engine.service.ts
autonomous: true
requirements: []
must_haves:
  truths:
    - "Phrase-concept skills (frontend development, test automation) from skill list now score properly"
    - "No more false 'Phrase evidence gap' errors for skills that exist in user profile"
  artifacts:
    - path: "server/src/parser/parser-engine.service.ts"
      provides: "Fixed profileInfo logic with phrase evidence fallback"
  key_links:
    - from: "collectProfilePhraseEvidence"
      to: "profileInfo assignment"
      via: "phraseEvidence fallback when taxonomy missing"
---

<objective>
Fix job analysis incorrectly marking phrase-concept skills (like "frontend development", "test automation") as missing when they exist in user's skill list but not in taxonomy.
</objective>

<context>
@server/src/parser/parser-engine.service.ts (lines 376-385)
</context>

<tasks>

<task type="auto">
  <name>Fix phrase evidence fallback when taxonomy is missing</name>
  <files>server/src/parser/parser-engine.service.ts</files>
  <action>
    In the `analyzeJobDescription` method, fix the profileInfo assignment logic at lines 376-385.

    Current buggy logic:
    ```typescript
    if (phraseEvidence) {
      const hasNonSkillProvenance = phraseEvidence.provenance.some(p => p.source !== 'Skill');
      if (hasNonSkillProvenance) {
        profileInfo = { maxScore: phraseEvidence.maxScore, provenance: phraseEvidence.provenance };
      } else if (taxonomyEvidence) {
        profileInfo = taxonomyEvidence;
      }
    } else if (taxonomyEvidence) {
      profileInfo = taxonomyEvidence;
    }
    ```

    The bug: When phraseEvidence exists (but only from Skill) and taxonomyEvidence is undefined, profileInfo becomes undefined. This causes "Phrase evidence gap" errors for skills that ARE in the user's profile but aren't in taxonomy.

    Fix: Add fallback to use phraseEvidence when taxonomy doesn't exist:
    ```typescript
    if (phraseEvidence) {
      const hasNonSkillProvenance = phraseEvidence.provenance.some(p => p.source !== 'Skill');
      if (hasNonSkillProvenance) {
        profileInfo = { maxScore: phraseEvidence.maxScore, provenance: phraseEvidence.provenance };
      } else if (taxonomyEvidence) {
        profileInfo = taxonomyEvidence;
      } else {
        // Use phrase evidence as fallback when taxonomy doesn't have it
        profileInfo = { maxScore: phraseEvidence.maxScore, provenance: phraseEvidence.provenance };
      }
    } else if (taxonomyEvidence) {
      profileInfo = taxonomyEvidence;
    }
    ```

    This ensures that phrase concepts that exist in user's skill list but not in taxonomy still get recognized and scored.
  </action>
  <verify>
    <automated>npm run test:ci</automated>
  </verify>
  <done>
    Skills like "frontend development" and "test automation" that exist in user profile (skill list) but not in taxonomy now correctly show a score instead of "Phrase evidence gap" with 0.00.
  </done>
</task>

</tasks>

<verification>
- Run tests to ensure no regressions
- Verify phrase-concept skills from skill list now score properly
</verification>

<success_criteria>
- npm run test:ci passes
- npm run lint:ci passes
- "frontend development", "test automation" skills now show score > 0 when present in user's skill list
</success_criteria>

<output>
After completion, create .planning/quick/21-fix-job-analysis-incorrectly-marking-ski/21-SUMMARY.md
</output>
