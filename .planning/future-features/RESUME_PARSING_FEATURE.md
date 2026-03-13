# Resume Parsing Feature Research

> Date: 2026-03-13
> Status: Research Complete
> Focus: Auto-populate job applicant info from LinkedIn URLs

---

## Executive Summary

This document outlines approaches for implementing a resume parsing feature that automatically extracts job applicant information from LinkedIn URLs, eliminating manual data entry.

**Key Finding**: The codebase already has a `WorkHistoryParser` that can parse LinkedIn copy-paste text! The main gap is adding an endpoint/service to fetch and parse LinkedIn profile pages.

---

## Current Data Models

### Job Schema (`server/src/jobs/dto/create-job.dto.ts`)
```typescript
{
  company: string;        // Target company name
  title: string;         // Job title being applied to
  location?: string;     // Job location
  remoteStatus?: 'REMOTE' | 'HYBRID' | 'ONSITE';
  jobDescription?: string;
  jobUrl?: string;       // URL where job was found
  dateFound?: string;
  keywords?: string[];
}
```

### Resume Schema (`shared/src/resumes.schema.ts`)
```typescript
{
  name: string;
  jobId?: string;
  selectedBullets: string[];
  sections: ResumeSection[];
  job?: { id, company, title };  // Linked job posting
  // ... template config
}
```

### Existing WorkHistory Parser
The codebase already has **`WorkHistoryParser`** (`server/src/work-history/parsers/work-history.parser.ts`) that handles:
- LinkedIn copy-paste format
- Traditional resume formats
- Multiple date formats
- Company/title extraction with confidence scoring

---

## Approach Options

### Option 1: LinkedIn Profile URL Fetching + Existing Parser (Recommended)

**How it works**:
1. User provides a LinkedIn Profile URL
2. Server fetches the profile page (requires authentication or scraping service)
3. Extract relevant job target information
4. Use existing `WorkHistoryParser` to structure work history

**Pros**:
- Leverages existing parser code
- Lower implementation effort
- Works with user's existing work history on LinkedIn

**Cons**:
- LinkedIn blocks scraping without authentication
- Requires proxy/scraping service

**Estimated effort**: Medium

---

### Option 2: Third-Party LinkedIn API Service

**Services to consider**:

| Service | Free Tier | Paid | Features |
|---------|-----------|------|----------|
| **LinkedIn API (Official)** | Limited | $$$ | Requires partnership |
| **Apify LinkedIn Scraper** | $5/actor run | $$ | Easy to use |
| **Proxycurl API** | 300 calls/mo | $99/mo | Profile, company data |
| **People Data Labs** | 100 lookups/mo | $199/mo | Bulk enrichment |
| **Apollo.io** | 50 contacts/mo | $49/mo | Email + profile |

**Recommended**: **Proxycurl API** or **Apify**
- Proxycurl: `GET /linkedin/profile` returns structured JSON with job title, company, location
- Apify: LinkedIn Profile Scraper actor

**Pros**:
- Structured JSON output
- Handles authentication
- Reliable (maintained by provider)

**Cons**:
- Monthly cost
- Rate limits

**Estimated cost**: $99-299/month

---

### Option 3: Manual Copy-Paste with Existing Parser (Lowest Effort)

**How it works**:
1. User copies their LinkedIn profile section (experience, etc.)
2. Pastes into a textarea in the app
3. Existing `WorkHistoryParser` extracts structured data

**Pros**:
- Free (uses existing code)
- No external API costs
- Works today with minimal work

**Cons**:
- Requires manual copy-paste
- Less seamless experience

**Implementation**: Add a UI component + endpoint to parse pasted text

---

## Recommended Implementation Path

### Phase 1: Quick Win - Paste-Based Parser
1. Add frontend component for pasting LinkedIn text
2. Create new endpoint `/api/parse/linkedin-text`
3. Use existing `WorkHistoryParser` to extract work history
4. Map results to job fields

### Phase 2: Enhanced - URL Fetching with Proxycurl
1. Integrate Proxycurl API
2. Add `/api/parse/linkedin-url` endpoint
3. Fetch and parse profile automatically
4. Extract: current title, company, location, experience

### Phase 3: Full Features
- Support PDF resume upload
- Parse and extract skills, education
- Auto-match to job keywords

---

## Fields to Extract from LinkedIn

For job application tracking, the most valuable fields:

| Field | Source | Priority |
|-------|--------|----------|
| Current Title | Profile headline | High |
| Current Company | Experience section | High |
| Location | Profile location | High |
| Work History | Experience section | Medium |
| Skills | Skills section | Medium |
| Target Roles | Profile headline | High |

---

## Integration Points

### New Service: `LinkedInParserService`
```typescript
// Proposed interface
interface LinkedInParseResult {
  headline?: string;
  location?: string;
  currentRole?: {
    title: string;
    company: string;
    startDate?: string;
  };
  workHistory: Array<{
    title: string;
    company: string;
    startDate?: string;
    endDate?: string;
    location?: string;
  }>;
  skills: string[];
}
```

### Endpoints to Add
- `POST /api/parse/linkedin-url` - Parse from URL (requires API)
- `POST /api/parse/linkedin-text` - Parse from pasted text

---

## Risk Considerations

1. **LinkedIn Terms of Service**: Automated scraping may violate ToS
   - Use official API or authorized third-party service
2. **Authentication**: LinkedIn profiles often require login
   - Proxycurl handles this; self-scraping is unreliable
3. **Rate Limiting**: Implement caching and respect limits
4. **Data Privacy**: Secure any stored profile data

---

## Conclusion

The most practical approach is:
1. **Immediately**: Enable paste-based parsing using existing `WorkHistoryParser`
2. **Later**: Add Proxycurl/Apify integration for seamless URL parsing

This leverages existing code while providing immediate value to users.

---

## Next Steps

- [ ] Review existing WorkHistoryParser integration points
- [ ] Design frontend paste component
- [ ] Create parsing endpoint
- [ ] (Future) Evaluate Proxycurl vs Apify for URL fetching
