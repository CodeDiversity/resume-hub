import React from "react";
import { Box, Tooltip, useTheme, alpha } from "@mui/material";
import type { Theme } from "@mui/material/styles";
import type { KeywordMatch } from "@/services/jobs";

interface HighlightedTextProps {
  text: string;
  highlights?: KeywordMatch[];
}

const getCategoryColor = (category: string, theme: Theme) => {
  switch (category.toUpperCase()) {
    case "TECHNICAL":
      return alpha(theme.palette.primary.main, 0.2);
    case "SOFT":
      return alpha(theme.palette.secondary.main, 0.2);
    case "TOOL":
      return alpha(theme.palette.warning.main, 0.2);
    default:
      return alpha(theme.palette.info.main, 0.2);
  }
};

const HighlightedText: React.FC<HighlightedTextProps> = ({
  text,
  highlights = [],
}) => {
  const theme = useTheme();

  if (!text) return null;
  if (!highlights || highlights.length === 0) {
    return (
      <Box component="span" sx={{ whiteSpace: "pre-wrap" }}>
        {text}
      </Box>
    );
  }

  // Sort highlights by startIndex to process them in order
  const sortedHighlights = [...highlights].sort(
    (a, b) => a.startIndex - b.startIndex,
  );

  const result: React.ReactNode[] = [];
  let lastIndex = 0;

  sortedHighlights.forEach((highlight, index) => {
    // If this highlight overlaps with the previous one, skip it
    if (highlight.startIndex < lastIndex) {
      return;
    }

    // Add plain text before the highlight
    if (highlight.startIndex > lastIndex) {
      result.push(text.substring(lastIndex, highlight.startIndex));
    }

    // Add the highlighted segment
    const segment = text.substring(
      highlight.startIndex,
      highlight.startIndex + highlight.length,
    );
    result.push(
      <Tooltip
        key={`${highlight.canonicalId}-${index}`}
        title={highlight.category}
        arrow
      >
        <Box
          component="span"
          sx={{
            bgcolor: getCategoryColor(highlight.category, theme),
            px: 0.5,
            mx: 0.1,
            borderRadius: 0.5,
            borderBottom: 2,
            borderColor: alpha(
              getCategoryColor(highlight.category, theme),
              0.5,
            ),
            cursor: "help",
            display: "inline-block",
          }}
        >
          {segment}
        </Box>
      </Tooltip>,
    );

    lastIndex = highlight.startIndex + highlight.length;
  });

  // Add remaining plain text
  if (lastIndex < text.length) {
    result.push(text.substring(lastIndex));
  }

  return <Box sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{result}</Box>;
};

export default HighlightedText;
