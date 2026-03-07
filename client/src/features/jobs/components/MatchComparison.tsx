import React from "react";
import {
  Box,
  Typography,
  Grid,
  Chip,
  Tooltip,
  Paper,
  Divider,
  Badge,
} from "@mui/material";
import {
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  Help as HelpIcon,
  LightbulbOutlined as LightbulbIcon,
} from "@mui/icons-material";
import type {
  MatchedKeyword,
  MissingKeyword,
  Provenance,
  Suggestion,
} from "@/features/jobs/jobsApi";

interface MatchComparisonProps {
  matched: MatchedKeyword[];
  missing: MissingKeyword[];
  suggestions?: Suggestion[];
}

const ProvenanceTooltip = ({ provenance }: { provenance: Provenance[] }) => (
  <Box sx={{ p: 0.5 }}>
    <Typography
      variant="caption"
      sx={{ fontWeight: "bold", display: "block", mb: 0.5 }}
    >
      Found in Profile:
    </Typography>
    {provenance.map((p, idx) => (
      <Typography key={idx} variant="caption" sx={{ display: "block" }}>
        • {p.source}: {p.detail}
      </Typography>
    ))}
  </Box>
);

export const MatchComparison: React.FC<MatchComparisonProps> = ({
  matched,
  missing,
  suggestions = [],
}) => {
  const renderKeyword = (
    kw: MatchedKeyword | MissingKeyword,
    isMatched: boolean,
  ) => {
    const isPriority = kw.isPriority;
    const hasSuggestion =
      !isMatched && suggestions.some((s) => s.keyword === kw.canonicalId);

    if (isMatched) {
      const mkw = kw as MatchedKeyword;
      return (
        <Tooltip
          title={<ProvenanceTooltip provenance={mkw.provenance} />}
          arrow
          key={mkw.canonicalId}
        >
          <Chip
            label={mkw.canonicalId}
            size="small"
            color={isPriority ? "primary" : "default"}
            variant={isPriority ? "filled" : "outlined"}
            icon={<CheckIcon sx={{ fontSize: "1rem !important" }} />}
            sx={{
              m: 0.5,
              fontWeight: isPriority ? "bold" : "normal",
              border: isPriority ? "2px solid" : undefined,
              borderColor: isPriority ? "primary.main" : undefined,
            }}
          />
        </Tooltip>
      );
    } else {
      const chip = (
        <Chip
          key={kw.canonicalId}
          label={kw.canonicalId}
          size="small"
          color={isPriority ? "error" : "default"}
          variant="outlined"
          icon={
            isPriority ? (
              <WarningIcon sx={{ fontSize: "1rem !important" }} />
            ) : (
              <HelpIcon sx={{ fontSize: "1rem !important" }} />
            )
          }
          sx={{
            m: 0.5,
            opacity: 0.8,
            borderStyle: isPriority ? "solid" : "dashed",
            fontWeight: isPriority ? "bold" : "normal",
          }}
        />
      );

      if (hasSuggestion) {
        return (
          <Tooltip key={kw.canonicalId} title="Suggestion Available" arrow>
            <Badge
              badgeContent={
                <LightbulbIcon
                  sx={{ fontSize: "10px", color: "primary.main" }}
                />
              }
              color="default"
              overlap="circular"
              anchorOrigin={{ vertical: "top", horizontal: "right" }}
            >
              {chip}
            </Badge>
          </Tooltip>
        );
      }
      return chip;
    }
  };

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 6 }}>
        <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <CheckIcon color="success" sx={{ mr: 1 }} />
            <Typography variant="h6">Matched Skills</Typography>
            <Chip
              label={matched.length}
              size="small"
              sx={{ ml: 1, height: 20 }}
            />
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ display: "flex", flexWrap: "wrap" }}>
            {matched.length > 0 ? (
              matched.map((kw) => renderKeyword(kw, true))
            ) : (
              <Typography variant="body2" color="text.secondary">
                No direct matches found.
              </Typography>
            )}
          </Box>
        </Paper>
      </Grid>

      <Grid size={{ xs: 12, md: 6 }}>
        <Paper variant="outlined" sx={{ p: 2, height: "100%" }}>
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <WarningIcon color="warning" sx={{ mr: 1 }} />
            <Typography variant="h6">Direct Missing Gaps</Typography>
            <Chip
              label={missing.length}
              size="small"
              sx={{ ml: 1, height: 20 }}
            />
          </Box>
          <Divider sx={{ mb: 2 }} />
          <Box sx={{ display: "flex", flexWrap: "wrap" }}>
            {missing.length > 0 ? (
              missing.map((kw) => renderKeyword(kw, false))
            ) : (
              <Typography variant="body2" color="text.secondary">
                Excellent! No major gaps detected.
              </Typography>
            )}
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
};
