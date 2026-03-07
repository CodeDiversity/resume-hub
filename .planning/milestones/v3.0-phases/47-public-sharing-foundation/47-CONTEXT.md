# Phase 47 Context: Public Sharing Foundation

## Objective
Allow users to securely share their resumes with public, but unindexed, unique links.

---

## 1. Public URL Structure
- **URL Generation**: Use NanoID to generate a short, non-sequential, and URL-friendly identifier.
- **URL Readability**: The URL should not contain any human-readable information (like the resume name).
- **URL Length**: I will determine an appropriate length for the NanoID to ensure a balance between conciseness and collision resistance. A length of 10 characters is a reasonable starting point.
- **URL Collision Strategy**: If a generated URL already exists, the system will generate a new identifier and retry the operation.

---

## 2. PII Stripping & Public View
- **PII to Strip**: I will determine the appropriate PII to strip, but will start with the assumption that email, phone number, and address are stripped, while the user's full name remains visible.
- **Public View Layout**: The public view will use the same layout as the private resume preview.
- **Contact Information Display**: The entire contact section will be hidden if it contains PII.
- **Downloadable Version**: The public view will offer a downloadable PDF with PII stripped.

---

## 3. 'Public' Toggle Behavior
- **Toggle Location**: The 'Public' toggle will be located on the main resume dashboard, next to each resume.
- **Generating the Link**: The public link will be generated the first time a resume is made public.
- **Revoking a Link**: When a user toggles a resume from 'Public' back to 'Private', the public link will be immediately deactivated and show a 'Not Found' page.
- **UI Feedback**: When a resume is made public, the user will receive a toast/snackbar notification with a 'Copy Link' button.

---

## 4. Access Control Logic
- **Authorization Check Location**: I will determine the most appropriate location for the authorization check, likely in the API controller or a dedicated middleware layer.
- **Public Resume Endpoint**: A new, unauthenticated endpoint (e.g., `/public/resumes/:slug`) will be created to handle public resume access.
- **Data Model Changes**: I will determine the best approach for data model changes, likely adding `isPublic` (boolean) and `publicSlug` (string) fields to the `Resume` model.
- **Error Handling for Private Resumes**: A `404 Not Found` HTTP status code will be returned for a private or non-existent public resume link.
