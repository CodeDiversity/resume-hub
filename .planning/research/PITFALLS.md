# Pitfalls Research

**Domain:** Resume builder contact-header redesign
**Researched:** 2026-03-15
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Unsafe User-Controlled Links

**What goes wrong:**
LinkedIn or website fields render unsafe schemes or inconsistent `href` values across preview and public pages.

**Why it happens:**
Teams treat contact fields as plain strings and skip central validation/normalization.

**How to avoid:**
Validate and normalize email, phone, LinkedIn, and website fields before persistence and before rendering; allow only intended protocols.

**Warning signs:**
One surface renders raw `href`s, or preview/public behave differently for the same saved contact values.

**Phase to address:**
Schema and validation foundation.

---

### Pitfall 2: Long Contact Values Break Layout

**What goes wrong:**
Long emails, URLs, or location strings overlap the name, clip in PDF, or wrap differently between web and PDF.

**Why it happens:**
Teams test only short example values and never add pathological fixtures.

**How to avoid:**
Add long-value fixtures, define wrapping behavior intentionally, and verify all template variants plus PDF output.

**Warning signs:**
Header spacing changes per template, orphaned contact items, or clipped PDF text.

**Phase to address:**
Rendering and template integration.

---

### Pitfall 3: PDF Looks Correct but Loses Clickable Links

**What goes wrong:**
Rendered PDF text appears correct, but email/phone/website links are not clickable.

**Why it happens:**
Templates use plain text instead of PDF link primitives or never test exported annotations.

**How to avoid:**
Use the PDF renderer's link primitives and verify exported PDFs manually and in automated checks where possible.

**Warning signs:**
Preview links work while downloaded PDFs do not.

**Phase to address:**
PDF rendering.

---

### Pitfall 4: Public Resume PII Drift or Overexposure

**What goes wrong:**
Shared resumes expose more contact information than intended or become inconsistent with the saved resume snapshot.

**Why it happens:**
Public pages read from live user profile data or metadata/OG output is not reviewed.

**How to avoid:**
Render public resumes from the saved per-resume contact snapshot and keep privacy-control expansion out of v3.11.

**Warning signs:**
Profile edits change old shared resumes, or public pages show contact info not present in the saved resume.

**Phase to address:**
Public/shared rendering and verification.

---

### Pitfall 5: Cross-Surface Drift

**What goes wrong:**
Builder preview, PDF export, and public/shared views disagree on field order, visibility, or values.

**Why it happens:**
Each surface formats contact items independently.

**How to avoid:**
Adopt one typed contact DTO plus a shared formatter and verify every surface with the same fixture set.

**Warning signs:**
One surface still shows resume name/job target or omits a newly added field.

**Phase to address:**
Integration and regression testing.

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Reusing live profile fields for resume header | Faster first implementation | Hidden coupling, unstable shared resumes, confusing edits | Never for this milestone |
| Surface-specific formatting helpers | Fast local template changes | Ongoing cross-surface drift | Never if consistency is a requirement |
| Storing a full address by default | Simple field reuse | Privacy issues and outdated resume conventions | Never for this milestone |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Public/shared resume payload | Continue assembling contact fields from `User` instead of `Resume` | Return resume-owned contact data explicitly |
| PDF export | Render contact items as plain text only | Use clickable PDF links where appropriate |
| Builder preview | Leave placeholder header content while wiring persistence | Hydrate preview from saved draft/state immediately |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Recomputing contact formatting differently per render surface | Inconsistent output and brittle templates | Centralize contact-header formatting | Breaks as soon as templates diverge |
| No long-value test fixtures | Layout regressions appear late in QA | Add pathological header fixtures early | Breaks immediately with real-world URLs/emails |

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Allowing arbitrary URL schemes in contact links | XSS/phishing vectors in public/shared pages | Protocol allow-list plus normalization |
| Rendering raw link text without validation | Broken or misleading links | Canonical validation before persistence and render |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Keeping resume name/job target in the visible header | Resume output looks like app metadata instead of a real resume | Split internal metadata from rendered contact header |
| Asking for full street address | Users share more personal information than needed | Collect only city/state or city/country |
| Inconsistent optional field behavior | Users cannot predict what appears on each resume | Save per-resume values explicitly and render only saved values |

## "Looks Done But Isn't" Checklist

- [ ] **Builder editing:** Form fields save and reload correctly, not just in local draft state
- [ ] **Preview:** Builder preview uses saved header data, not placeholder content
- [ ] **PDF:** Exported PDF preserves clickable email/phone/link items
- [ ] **Public/shared:** Shared resume shows the same header values as the saved resume
- [ ] **Templates:** Long values wrap cleanly in every supported template

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Public/shared data sourced from profile | MEDIUM | Move payload assembly to resume-owned fields and backfill affected rendering paths |
| Layout breakage from long values | MEDIUM | Add fixtures, adjust wrapping rules, and retest all templates |
| Missing PDF links | LOW | Replace text-only nodes with PDF link primitives and retest export |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Unsafe user-controlled links | Foundation/schema phase | Validation and API tests reject/normalize bad contact inputs |
| Long-value layout breakage | Rendering phase | Template/PDF tests with pathological fixtures |
| Missing PDF links | PDF integration phase | Manual and automated PDF link verification |
| Public/shared PII drift | Public rendering phase | Shared resume tests confirm resume-owned fields only |
| Cross-surface drift | Verification phase | One fixture matrix passes across preview, PDF, and public views |

## Sources

- https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- https://datatracker.ietf.org/doc/html/rfc3966
- https://datatracker.ietf.org/doc/html/rfc6068
- https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-wrap
- https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Text/Wrapping_breaking_text
- https://react-pdf.org/advanced
- https://react-pdf.org/fonts
- https://react-pdf.org/components
- https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag

---
*Pitfalls research for: Resume builder contact-header redesign*
*Researched: 2026-03-15*
