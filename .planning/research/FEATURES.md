# Feature Research

**Domain:** Resume builder contact-header redesign
**Researched:** 2026-03-15
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Name-first resume header | Resume headers conventionally lead with the candidate's name in the most prominent style | LOW | Name should be visually dominant and no longer replaced by internal resume metadata. |
| Standard contact fields | Modern resumes commonly include email, phone, location, LinkedIn, and website | MEDIUM | Location should be city/state or city/country, not a full mailing address. |
| Clickable contact links in output | Users expect exported and shared resumes to preserve link behavior | MEDIUM | `mailto:`, `tel:`, LinkedIn, and website links need to work in PDF and public views. |
| Compact, readable header layout | Headers must scan quickly and wrap safely on narrow widths and long values | MEDIUM | One-line separators or short stacked rows are both acceptable if consistent across templates. |
| Per-resume control | Different resumes may need different header details | MEDIUM | Resume-owned contact data avoids global-profile coupling. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Human-friendly website/link display | Keeps long URLs readable while preserving correct links | MEDIUM | Can be added after the base contact model if needed. |
| Custom role-specific links | Supports portfolios/GitHub/Behance for specific job types | HIGH | Valuable, but better as a follow-on milestone after core fields ship. |
| Per-field public visibility controls | Lets users hide some contact methods from shared resumes | HIGH | Important privacy enhancement, but not required for the first header milestone. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Full street address | Feels like “complete” contact info | Adds privacy risk and is no longer expected on many resumes | City/state or city/country only |
| Default photo/avatar in U.S.-style resumes | Looks polished in some markets | Creates bias/privacy issues and is not standard for U.S. resumes | Keep photo support out of this milestone |
| Generic social-account fields | Seems flexible | Encourages low-signal or irrelevant links in the header | Limit scope to LinkedIn and website for v3.11 |
| Live profile fallback | Appears convenient | Causes hidden coupling and output drift when profile changes later | Save a per-resume snapshot |

## Feature Dependencies

```text
Per-resume contact data
    └──requires──> Shared schema + persistence
                          └──requires──> Builder editing state
                                                  └──requires──> Consistent preview/PDF/public rendering

Clickable links ──enhances──> Standard contact fields
Privacy controls ──depends on──> Per-resume contact data
Custom links ──depends on──> Stable base header model
```

### Dependency Notes

- **Per-resume contact data requires shared schema + persistence:** builder and render layers cannot consume the feature safely without a stable stored contract.
- **Builder editing depends on persistence:** users need saved header data, not placeholder-only preview state.
- **Consistent preview/PDF/public rendering depends on shared formatting:** otherwise each surface drifts on field order, wrapping, and link behavior.
- **Privacy controls depend on the base contact model:** field-level visibility is not worth adding before the core header exists.

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [ ] Per-resume editable contact header section in the builder — essential to replace the current metadata-only step
- [ ] Name, email, phone, LinkedIn, website, and location support — core user-requested scope
- [ ] Resume name and target-job metadata retained internally but removed from rendered headers — preserves app management while fixing resume output
- [ ] Consistent header rendering across builder preview, PDF export, and public/shared resumes — required to avoid product inconsistency
- [ ] Clickable links and safe formatting for contact methods — expected behavior for modern resumes

### Add After Validation (v1.x)

- [ ] Human-friendly link labels — add if raw URLs prove noisy in templates
- [ ] Professional title under the name — add if users consistently expect a headline in the header

### Future Consideration (v2+)

- [ ] Custom extra links (GitHub, Behance, Medium, etc.) — defer until the fixed contact model proves stable
- [ ] Per-field visibility/privacy controls for public resumes — defer until base public rendering is correct
- [ ] Region-specific header variants — defer until there is evidence of strong international formatting needs

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Per-resume contact header editing | HIGH | MEDIUM | P1 |
| Standard contact fields + location | HIGH | MEDIUM | P1 |
| Consistent cross-surface rendering | HIGH | HIGH | P1 |
| Clickable/safe links | HIGH | MEDIUM | P1 |
| Professional title support | MEDIUM | LOW | P2 |
| Custom extra links | MEDIUM | HIGH | P3 |
| Per-field privacy controls | MEDIUM | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Competitor A | Competitor B | Our Approach |
|---------|--------------|--------------|--------------|
| Standard contact header | Resume.io and Zety emphasize conventional contact headers | Reactive Resume/Enhancv model structured contact fields | Replace internal metadata header with a conventional contact header |
| Link handling | Novoresume and others preserve clickable links in exports | Reactive Resume uses structured website/profile data | Use one normalized contact model for all outputs |
| Public sharing | Reactive Resume supports public resume sharing | Many mainstream builders focus more on exports than public pages | Keep shared/public resumes in scope, but without v3.11 privacy-control expansion |

## Sources

- Resume.io contact guidance: https://resume.io/blog/resume-contact-information
- Zety contact guidance: https://zety.com/blog/resume-contact-information
- Teal resume organization guidance: https://www.tealhq.com/post/resume-organization
- Novoresume contact guidance: https://novoresume.com/career-blog/contact-information-on-resume
- Novoresume export/link behavior: https://novoresume.com/career-blog/how-to-use-novoresume
- Enhancv resume structure reference: https://developers.enhancv.com/api/resume-structure/
- Reactive Resume schema guide: https://docs.rxresu.me/guides/json-resume-schema
- Reactive Resume sharing guide: https://docs.rxresu.me/guides/sharing-your-resume-publicly

---
*Feature research for: Resume builder contact-header redesign*
*Researched: 2026-03-15*
