# Phase 34 Research: Keyword Extraction & Highlighting

## 1. Extraction Algorithm (Longest-Match-First)

To prevent partial matches (e.g., matching "React" inside "React Native"), we must sort the taxonomy by length descending and use a combined regex.

### Proposed Server-side Logic (Node.js/NestJS):
```typescript
// 1. Sort keywords by length descending
const sortedKeywords = keywords.sort((a, b) => b.length - a.length);

// 2. Escape special characters for regex
const escaped = sortedKeywords.map(k => k.replace(/[.*+?^${}()|[\]\]/g, '\$&'));

// 3. Create a combined regex with word boundaries
// Using \b is tricky for terms like "C++" or ".NET", so we may need a custom boundary check.
const regex = new RegExp(`(\b|(?<=\s))(${escaped.join('|')})(\b|(?=\s))`, 'gi');

// 4. Find matches with offsets
const matches = [];
let match;
while ((match = regex.exec(jdText)) !== null) {
  matches.push({
    text: match[0],
    startIndex: match.index,
    length: match[0].length,
    category: getCategory(match[0])
  });
}
```

## 2. Taxonomy Structure (`taxonomy.json`)

```json
{
  "technical": ["React Native", "React", "TypeScript", "Node.js", "PostgreSQL", "AWS"],
  "soft": ["Leadership", "Communication", "Problem Solving", "Collaboration"],
  "tools": ["Jira", "Figma", "Docker", "Kubernetes"]
}
```

## 3. Database Migration (Prisma)

```prisma
model Job {
  // ... existing fields
  keywords Json? // Stores: [{ text, category, startIndex, length }]
}
```

## 4. UI Rendering (React)

The highlighting component needs to split the text based on match offsets and wrap matching segments in MUI `Tooltip` + `Box`.

### Component Design:
```tsx
const HighlightedText = ({ text, highlights }) => {
  // Sort highlights by startIndex
  const sorted = [...highlights].sort((a, b) => a.startIndex - b.startIndex);
  
  const result = [];
  let lastIndex = 0;

  sorted.forEach((h, i) => {
    // Push plain text before highlight
    if (h.startIndex > lastIndex) {
      result.push(text.substring(lastIndex, h.startIndex));
    }
    // Push highlighted segment
    result.push(
      <Tooltip key={i} title={h.category}>
        <Box component="span" sx={{ bgcolor: getCategoryColor(h.category), px: 0.5, borderRadius: 0.5 }}>
          {text.substring(h.startIndex, h.startIndex + h.length)}
        </Box>
      </Tooltip>
    );
    lastIndex = h.startIndex + h.length;
  });

  // Push remaining text
  if (lastIndex < text.length) {
    result.push(text.substring(lastIndex));
  }

  return <Box sx={{ whiteSpace: 'pre-wrap' }}>{result}</Box>;
};
```

## 5. Integration Plan
1.  **Add `taxonomy.json`** to `server/src/parser/data/`.
2.  **Update `Job` model** and run migration.
3.  **Refactor `ParserService`** to use the new algorithm.
4.  **Update `JobsService.create/update`** to trigger extraction.
5.  **Create `JobAnalysisView`** in `client/src/features/jobs/components/`.
6.  **Update `App.tsx` routes** to include `/jobs/:id`.
