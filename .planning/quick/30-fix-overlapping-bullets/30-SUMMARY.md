# Quick Task 30: Fix Overlapping Bullets

**Completed:** 2026-03-14
**Status:** Success

## Objective
Fix reported overlapping/cramped bullets in resume PDF and preview templates.

## Changes

### 1. PDF Horizontal Spacing
- **File:** `client/src/features/resumes/components/resume-pdf/shared/PDFBulletList.tsx`
- **Change:** Increased `paddingLeft` of bullet text container from `2` to `4`.
- **Impact:** Provides more horizontal separation between the bullet character (`•`) and the text.

### 2. HTML Vertical Spacing
- **Files:** 
    - `client/src/features/resumes/components/templates/ClassicHtml.tsx`
    - `client/src/features/resumes/components/templates/ModernHtml.tsx`
    - `client/src/features/resumes/components/templates/MinimalHtml.tsx`
- **Changes:**
    - Standardized `bullet.marginBottom` to `'8px'` across all templates.
    - Specifically increased from `'4px'` in Classic and `'6px'` in Minimal.
    - Added explicitly to Modern (which previously relied on default `li` spacing).
- **Impact:** Provides better vertical separation between list items in the resume preview and public view.

## Verification
- Verified code changes with `grep`.
- Confirmed standard 8px margin and 4px padding for bullets.
