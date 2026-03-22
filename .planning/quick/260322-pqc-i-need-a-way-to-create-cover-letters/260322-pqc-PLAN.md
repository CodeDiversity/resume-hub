---
quick_id: 260322-pqc
type: quick
files_modified:
  - client/src/pages/Dashboard.tsx
must_haves:
  truths:
    - "User can navigate to /cover-letter-templates from the Dashboard with one click"
  artifacts:
    - path: "client/src/pages/Dashboard.tsx"
      provides: "Cover Letter Templates section with link/button to /cover-letter-templates"
---

<objective>
Add a "Cover Letter Templates" section to the Dashboard that links to /cover-letter-templates. User can discover and navigate to cover letter management from the main dashboard.
</objective>

<tasks>

<task type="auto">
  <name>Add Cover Letter Templates section to Dashboard</name>
  <files>
    client/src/pages/Dashboard.tsx
  </files>
  <read_first>
    client/src/pages/Dashboard.tsx
  </read_first>
  <action>
    Add a "Cover Letter Templates" section to Dashboard.tsx, similar in structure to the existing "Resume Management" section.

    1. Import AddIcon from '@mui/icons-material/Add' (already imported at line 27)

    2. Add a new section after the "Resume Management" section (after line 435, before the Snackbar blocks):

    ```tsx
    {/* Cover Letter Templates Section */}
    <Divider sx={{ my: 4 }} />

    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
      <Typography variant="h5">
        Cover Letter Templates
      </Typography>
      <Button
        variant="outlined"
        startIcon={<AddIcon />}
        onClick={() => navigate('/cover-letter-templates')}
      >
        Manage Templates
      </Button>
    </Box>

    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
      Create and manage reusable cover letter templates for your job applications.
    </Typography>
    ```

    Add a Card/Paper with a brief description and the button, styled consistently with the Resume Management section above it.

    The section should:
    - Use "outlined" variant for the button (secondary action, not primary)
    - Navigate to /cover-letter-templates on click
    - Include descriptive text explaining what templates do
  </action>
  <verify>
    <automated>grep -n "cover-letter-templates" client/src/pages/Dashboard.tsx</automated>
  </verify>
  <done>
    Dashboard now has a Cover Letter Templates section that navigates to /cover-letter-templates when clicked.
  </done>
  <acceptance_criteria>
    - Dashboard.tsx contains `navigate('/cover-letter-templates')`
    - Dashboard.tsx contains "Cover Letter Templates" heading
    - Dashboard.tsx contains descriptive text about templates
  </acceptance_criteria>
</task>

</tasks>

<success_criteria>
- Cover Letter Templates section appears on Dashboard
- "Manage Templates" button navigates to /cover-letter-templates
- Section is visually consistent with Resume Management section above it
</success_criteria>

<output>
After completion, create `.planning/quick/260322-pqc-i-need-a-way-to-create-cover-letters/260322-pqc-SUMMARY.md`
</output>
