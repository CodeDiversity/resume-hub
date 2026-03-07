---
phase: quick
plan: 20
type: execute
wave: 1
depends_on: []
files_modified:
  - server/src/parser/parser-engine.service.ts
autonomous: true
requirements: []
must_haves:
  truths:
    - "Skills appearing in both skill list AND narrative content are correctly matched with narrative provenance"
    - "Skills only in skill list still show 'lacks narrative evidence' message"
    - "Skills only in narrative (not in skill list) match normally"
  artifacts:
    - path: "server/src/parser/parser-engine.service.ts"
      provides: "Fixed profileInfo logic to prefer narrative evidence"
      contains: "hasNonSkillProvenance"
  key_links:
    - from: "profilePhraseEvidence (line 370)"
      to: "profileInfo assignment (line 372)"
      via: "prefer phraseEvidence when it has non-Skill provenance"
---

<objective>
Fix job analysis incorrectly marking skills as missing narrative evidence when they actually appear in resume content (work history, projects).

The bug: When a skill exists in both the user's skill list AND in narrative content (work history/projects), the analysis incorrectly shows "exists in your skill profile but lacks narrative evidence in resume content" because taxonomyEvidence (from skill list) takes priority over phraseEvidence (from narrative).
</objective>

<context>
@server/src/parser/parser-engine.service.ts

The problematic code is at lines 370-374:
```typescript
const phraseEvidence = profilePhraseEvidence.get(canonicalId);
const taxonomyEvidence = profileKeywords.get(canonicalId);
const profileInfo = taxonomyEvidence ?? (phraseEvidence
  ? { maxScore: phraseEvidence.maxScore, provenance: phraseEvidence.provenance }
  : undefined);
```

The issue: taxonomyEvidence always wins, even when phraseEvidence (narrative content) exists. This causes skills that appear in both places to incorrectly show as "only from Skill list".
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Fix profileInfo logic to prefer narrative evidence</name>
  <files>server/src/parser/parser-engine.service.ts</files>
  <behavior>
    - Test: A skill that exists in user's skill list AND appears in work history description should show narrative provenance (WorkHistory), not mark as "lacks narrative evidence"
    - Test: A skill that only exists in skill list (not in narrative) should still show "lacks narrative evidence"
    - Test: A skill that only exists in narrative (not in skill list) should match normally
  </behavior>
  <action>
    Modify lines 370-374 to prefer phraseEvidence (narrative) over taxonomyEvidence when phraseEvidence has non-Skill provenance:

    ```typescript
    const phraseEvidence = profilePhraseEvidence.get(canonicalId);
    const taxonomyEvidence = profileKeywords.get(canonicalId);

    // Prefer narrative evidence (phraseEvidence) if it exists and has non-Skill provenance
    // Otherwise fall back to taxonomy evidence
    let profileInfo: { maxScore: number; provenance: Provenance[] } | undefined;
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

    This ensures that if a skill appears in narrative content (WorkHistory, Project, Education), that evidence is used and the skill won't be incorrectly marked as "lacking narrative evidence".
  </action>
  <verify>
    <automated>npm run test:ci</automated>
  </verify>
  <done>Skills appearing in narrative content now correctly show as matched with narrative provenance</done>
</task>

</tasks>

<verification>
- [ ] npm run test:ci passes
- [ ] npm run lint:ci passes
- [ ] Skills in both skill list and narrative content are correctly matched
- [ ] Skills only in skill list still show "lacks narrative evidence" message
</verification>

<success_criteria>
Job analysis correctly identifies skills that appear in narrative content (work history, projects) and does NOT incorrectly mark them as "lacking narrative evidence". Only skills that truly only exist in the skill list should show that message.
</success_criteria>

<output>
After completion, create `.planning/quick/20-fix-job-analysis-incorrectly-marking-ski/20-SUMMARY.md`
</output>
