# Feature Research

**Domain:** Resume Builders & Job Application Trackers
**Researched:** 2026-02-22
**Confidence:** MEDIUM (Domain knowledge from training; web verification limited by search issues)

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| **Resume Templates/Editor** | Core purpose - users need to create formatted resumes | HIGH | Must support multiple layouts, fonts, sections. PDF export is critical. |
| **Pre-written Content/Suggestions** | Users need help articulating achievements | MEDIUM | Bullet point suggestions, action verb libraries, achievement frameworks |
| **PDF Export/Download** | Universal submission format required | MEDIUM | ATS-friendly formatting is crucial |
| **Job Application Tracker** | Basic organization of applications is expected | MEDIUM | Stage tracking (applied, interview, offer) is baseline |
| **Basic Resume Storage/Management** | Users need to maintain multiple versions | LOW | Save, edit, organize resume versions |
| **Contact Information Fields** | Standard resume sections | LOW | Name, email, phone, location, LinkedIn, portfolio |
| **Work Experience Section** | Core resume content | LOW | Job title, company, dates, descriptions |
| **Education Section** | Core resume content | LOW | Degree, institution, dates, GPA (optional) |
| **Skills Section** | Common resume component | LOW | List of hard/soft skills |
| **Resume Customization per Job** | Tailoring is expected best practice | MEDIUM | Ability to modify content for specific jobs |

### Differentiators (Competitive Advantage)

Features that set the product apart. Not required, but valuable.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| **Bullet Library/Repository** | Reusable accomplishment statements that can be mixed/match for different applications | HIGH | Core to Resume Hub's value - allows building once, using many times |
| **JD Keyword Extraction & Matching** | Data-driven tailoring - shows which keywords from job description are covered in resume | HIGH | Directly addresses "tailoring per application" core value |
| **Resume-Job Fit Scoring** | Quantified match score gives users concrete feedback | MEDIUM | Shows coverage % and gaps |
| **Outcome Tracking & Analytics** | Connect application data to results (interview rate, conversion rates) | HIGH | Enables data-driven improvement - core differentiator |
| **Tailored Resume Generation** | Create variant resumes automatically from base + job requirements | HIGH | Reduces manual tailoring effort |
| **ATS Compatibility Analysis** | Analyze resume against ATS parsing expectations | MEDIUM | Helps users avoid formatting that breaks ATS |
| **Application Timeline/History** | Visual representation of job search progress over time | MEDIUM | Motivates users, reveals patterns |
| **Interview Question Suggestions** | Based on resume content and job requirements | MEDIUM | Proactive preparation help |
| **Multiple Resume Versions** | Store and compare multiple tailored resumes | LOW | Already partially in table stakes |
| **Progress Dashboard** | Overview of job search health - response rates, interview counts | MEDIUM | High-value for job seekers |

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem good but create problems.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| **AI-Generated Resume Content** | Users want help writing, it's fast | Creates authenticity concerns; damages credibility; users prefer their own words | Guided templates and frameworks instead (as Resume Hub specifies) |
| **Automatic One-Click Apply** | Convenience, saves time | Platform restrictions, quality concerns, may hurt rather than help | Focus on quality tailoring, not quantity of applications |
| **LinkedIn Integration** | Users want to import data | API restrictions, data freshness issues, platform changes break integrations | Manual entry with smart suggestions |
| **Cover Letter Generation** | Seems complementary | Low actual value - most users don't need them, and AI-generated ones are obvious | Optional basic templates only if truly needed |
| **Job Search/Scraping** | Complete solution | Extremely complex, competitive landscape, not core competency | Focus on what you do well (resume tailoring) |
| **Real-time Collaboration** | Modern feature expectation | Overkill for individual use case, adds complexity | Async sharing via export when needed |
| **Mass Apply/Apply to All** | Scale applications | Lowers quality, often against platform TOS, damages account | Emphasize quality over quantity |
| **Unlimited Everything** | User delight | Costs escalate, devalues product | Tiered limits with clear value |

## Feature Dependencies

```
[Bullet Library]
    └──requires──> [Guided Bullet Intake]
                       └──requires──> [User Authentication]

[JD Keyword Extraction]
    └──requires──> [Job Capture/Paste JD]
                       └──requires──> [Application Tracker]

[Resume-Job Fit Scoring]
    └──requires──> [JD Keyword Extraction]
    └──requires──> [Resume Content Analysis]

[Outcome Tracking]
    └──requires──> [Application Tracker]

[Tailored Resume Generation]
    └──requires──> [Bullet Library]
    └──requires──> [JD Keyword Extraction]
```

### Dependency Notes

- **Bullet Library requires Guided Intake:** Users need a way to create bullets before they can populate a library. This is a core foundation.
- **JD Keyword Extraction requires Job Capture:** Can't analyze a job description without first capturing it.
- **Fit Scoring depends on both JD analysis and Resume analysis:** Must have both data sources to calculate match.
- **Outcome Tracking builds on Application Tracker:** Must track applications to know their outcomes.
- **Tailored Resume Generation combines Bullet Library + JD matching:** The core Resume Hub value proposition combines these.

## MVP Definition

### Launch With (v1)

Minimum viable product — what's needed to validate the concept.

- [x] Landing page with value proposition and email capture — already in PROJECT.md
- [x] Email capture with 3 questions — already in PROJECT.md
- [ ] **Bullet Library** — core differentiator, create/edit bullets with tags (HIGH priority)
- [ ] **Guided Bullet Intake** — enables population of bullet library (HIGH priority)
- [ ] **Job Capture** — ability to paste/paste JD and save metadata (HIGH priority)
- [ ] **JD Parser** — extract keywords, show coverage score (HIGH priority)
- [ ] **Resume Assembler** — select bullets, order sections, export to PDF (HIGH priority)
- [ ] **Application Tracker** — basic stages: applied → screened → rounds → offer/reject (HIGH priority)
- [ ] Auth + user profile basics — needed for data persistence

### Add After Validation (v1.x)

Features to add once core is working.

- [ ] **Resume-Job Fit Scoring** — quantify match percentage
- [ ] **Outcome Tracking Analytics** — connect results to data for improvement
- [ ] **Multiple Resume Versions** — store tailored variants
- [ ] **Progress Dashboard** — visual overview of job search health

### Future Consideration (v2+)

Features to defer until product-market fit is established.

- [ ] **Interview Question Suggestions** — based on resume + JD
- [ ] ATS Compatibility Analysis — detailed formatting checks
- [ ] **Chrome Extension** — import from LinkedIn, quick apply helpers
- [ ] **Integrations** — LinkedIn, ATS platforms
- [ ] **Coach/Multi-client Mode** — for recruiters/career coaches

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Bullet Library | HIGH | HIGH | P1 |
| Guided Bullet Intake | HIGH | MEDIUM | P1 |
| Job Capture (paste JD) | HIGH | LOW | P1 |
| JD Keyword Extraction | HIGH | MEDIUM | P1 |
| Resume Assembler/PDF Export | HIGH | HIGH | P1 |
| Application Tracker (basic) | HIGH | MEDIUM | P1 |
| User Authentication | HIGH | MEDIUM | P1 |
| Fit Scoring | MEDIUM | MEDIUM | P2 |
| Outcome Analytics | MEDIUM | HIGH | P2 |
| Progress Dashboard | MEDIUM | MEDIUM | P2 |
| Multiple Resume Versions | MEDIUM | LOW | P2 |
| Interview Questions | LOW | MEDIUM | P3 |
| ATS Analysis | LOW | MEDIUM | P3 |
| Chrome Extension | LOW | HIGH | P3 |
| Integrations | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Resume Genius | Zety | Teal (Tracker) | Our Approach |
|---------|---------------|------|-----------------|--------------|
| Resume Templates | YES (many) | YES (many) | NO | Outsource or simple templates initially |
| Bullet Suggestions | YES | YES | NO | YES - Bullet Library is core |
| JD Analysis | Partial | Partial | Partial | YES - Full keyword extraction + scoring |
| Application Tracker | NO | NO | YES | YES - with outcome tracking |
| Outcome Analytics | NO | NO | Partial | YES - key differentiator |
| Bullet Library | NO | NO | NO | YES - core differentiator |
| Fit/Match Scoring | NO | NO | NO | YES - key differentiator |
| PDF Export | YES | YES | NO | YES - required |
| Progress Dashboard | NO | NO | Partial | YES - value add |

### Competitor Notes

- **Resume Genius, Zety, ResumeLab** - Focus on resume creation with templates and suggestions. Strong on formatting, weak on tailoring and tracking.
- **Teal** - Strong on job application tracking, some JD analysis. Doesn't have bullet library or deep outcome analytics.
- **Huntr** - Application tracker focused, basic stages, no resume integration.
- **Gap:** No competitor combines bullet library + JD matching + outcome tracking + resume generation in one flow. This is Resume Hub's opportunity.

## Sources

- Competitor product analysis (Resume Genius, Zety, Teal, Hun knowledge of resume builder and job application tracker ecosystems
- PROJECT.md context fortr)
- Domain Resume Hub requirements
- Note: Web search verification was limited due to search issues; confidence is MEDIUM based on training data

---

*Feature research for: Resume Builders & Job Application Trackers*
*Researched: 2026-02-22*
