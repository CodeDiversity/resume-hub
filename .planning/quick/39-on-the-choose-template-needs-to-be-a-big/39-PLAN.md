---
phase: 39-on-the-choose-template-needs-to-be-a-big
plan: "01"
type: execute
wave: 1
depends_on: []
files_modified:
  - client/src/features/resumes/components/build-resume/TemplatePreview.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "Users can immediately distinguish between 'select template' and 'view larger preview'"
    - "Clicking thumbnail area shows clear affordance for modal expansion"
  artifacts:
    - path: "client/src/features/resumes/components/build-resume/TemplatePreview.tsx"
      provides: "Visual distinction between select and preview interactions"
  key_links:
    - from: "TemplatePreview.tsx thumbnail Box"
      to: "Modal dialog"
      via: "onClick={handlePreviewClick}"
---

<objective>
Make the difference between "select template" and "view larger preview" visually obvious.

Purpose: Users currently cannot tell that clicking the thumbnail opens a modal vs clicking the card selects the template. Add clear visual affordance to the thumbnail area that invites clicking to enlarge.
</objective>

<context>
@client/src/features/resumes/components/build-resume/TemplatePreview.tsx
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add view-larger affordance to thumbnail preview</name>
  <files>client/src/features/resumes/components/build-resume/TemplatePreview.tsx</files>
  <action>
    In TemplatePreview.tsx, modify the thumbnail preview Box (lines 182-222) to include:

    1. Add a zoom/expand icon (VisibilityIcon from @mui/icons-material) positioned in the center of the thumbnail area
    2. The icon should:
       - Be hidden by default (opacity: 0)
       - Show on hover (opacity: 1) with a smooth transition
       - Have a semi-transparent white circular background (bgcolor: 'rgba(255,255,255,0.9)')
       - Be positioned absolutely in the center of the thumbnail Box
       - Use sx props: fontSize: 24, color: themeColor
    3. Ensure the parent Box still propagates onClick for the modal
    4. Add tooltip text "Click to view larger" that appears on hover via title attribute

    Example implementation pattern:
    ```tsx
    <Box
      sx={{
        height: 82,
        // ... existing gradient background
        position: 'relative',
        overflow: 'hidden',
        cursor: 'zoom-in',  // New: indicates clickable for preview
        '&:hover .preview-overlay': { opacity: 1 },  // hover shows icon
      }}
      onClick={handlePreviewClick}
    >
      {/* Existing template render */}
      {/* New: zoom icon overlay */}
      <Box
        className="preview-overlay"
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: 'rgba(255,255,255,0.85)',
          opacity: 0,
          transition: 'opacity 0.2s ease',
        }}
      >
        <VisibilityIcon sx={{ fontSize: 28, color: themeColor }} />
      </Box>
    </Box>
    ```

    Also update the card's cursor style to be explicit:
    - Card cursor: 'pointer' (for selection)
    - Thumbnail area cursor: 'zoom-in' (for preview modal)
  </action>
  <verify>
    <automated>Build passes: npm run build --if-present</automated>
  </verify>
  <done>Thumbnail shows visible zoom icon on hover, clearly distinguishing "view larger" from "select template"</done>
</task>

</tasks>

<verification>
- TemplateGallery renders without errors
- Hovering thumbnail shows zoom icon overlay
- Card hover shows selection styling
- No regression in existing functionality
</verification>

<success_criteria>
Users can visually distinguish:
1. Clicking the thumbnail area (center, with zoom icon) = opens modal preview
2. Clicking the card body below thumbnail = selects template

Each action has distinct cursor and hover feedback.
</success_criteria>

<output>
After completion, return ## PLANNING COMPLETE with plan path and brief summary.
</output>
