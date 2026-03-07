import React from "react";
import {
  Alert,
  Box,
  Chip,
  Divider,
  Grid,
  List,
  ListItem,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline as CheckIcon,
  Search as EvidenceIcon,
  ReportProblemOutlined as GapIcon,
  TipsAndUpdatesOutlined as AdvisoryIcon,
  WorkOutline as WorkIcon,
  StarBorderOutlined as PriorityIcon,
  TuneOutlined as QualityIcon,
  ErrorOutline as MissingIcon,
} from "@mui/icons-material";
import type {
  BreakdownGroup,
  BreakdownItem,
  MatchType,
  ScoreFactor,
} from "@/features/jobs/jobsApi";

interface MatchBreakdownProps {
  breakdown?: BreakdownGroup[];
}

const MATCH_TYPE_LABELS: Record<MatchType, string> = {
  exact: "Direct evidence",
  expanded: "Expanded term evidence",
  phrase_exact: "Full phrase evidence",
  phrase_partial: "Partial phrase evidence",
  implied: "Implied relationship",
};

const contributionTone = (value: number): "success" | "default" =>
  value > 0 ? "success" : "default";

const FACTOR_CONFIG: Record<
  string,
  { color: "success" | "primary" | "warning" | "error" | "info" | "default"; icon: React.ReactNode }
> = {
  provenance:        { color: "success", icon: <WorkIcon sx={{ fontSize: 13 }} /> },
  exact:             { color: "primary", icon: <QualityIcon sx={{ fontSize: 13 }} /> },
  expanded:          { color: "primary", icon: <QualityIcon sx={{ fontSize: 13 }} /> },
  phrase_exact:      { color: "primary", icon: <QualityIcon sx={{ fontSize: 13 }} /> },
  phrase_partial:    { color: "warning", icon: <QualityIcon sx={{ fontSize: 13 }} /> },
  priority:          { color: "warning", icon: <PriorityIcon sx={{ fontSize: 13 }} /> },
  direct_missing:    { color: "error",   icon: <MissingIcon sx={{ fontSize: 13 }} /> },
  phrase_gap:        { color: "error",   icon: <MissingIcon sx={{ fontSize: 13 }} /> },
  implied_recommendation: { color: "info", icon: <AdvisoryIcon sx={{ fontSize: 13 }} /> },
};

const ScoreFactorList: React.FC<{ factors: ScoreFactor[] }> = ({ factors }) => {
  if (!factors || factors.length === 0) return null;
  return (
    <Stack spacing={0.75} sx={{ mt: 1 }}>
      {factors.map((factor, i) => {
        const cfg = FACTOR_CONFIG[factor.kind] ?? { color: "default", icon: null };
        return (
          <Box
            key={i}
            sx={{
              display: "flex",
              gap: 1,
              alignItems: "flex-start",
              p: 0.75,
              borderRadius: 1,
              bgcolor: "action.hover",
            }}
          >
            <Chip
              size="small"
              color={cfg.color}
              icon={cfg.icon as React.ReactElement}
              label={factor.label}
              sx={{ height: "auto", "& .MuiChip-label": { py: 0.25 }, flexShrink: 0 }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ pt: 0.25, lineHeight: 1.4 }}>
              {factor.rationale}
            </Typography>
          </Box>
        );
      })}
    </Stack>
  );
};

const sectionItems = (
  groups: BreakdownGroup[],
  groupId: string,
  predicate?: (item: BreakdownItem) => boolean,
) => {
  const group = groups.find((entry) => entry.id === groupId);
  if (!group) return [];
  if (!predicate) return group.items;
  return group.items.filter(predicate);
};

const BreakdownList: React.FC<{
  title: string;
  icon: React.ReactNode;
  items: BreakdownItem[];
  emptyMessage: string;
  tone?: "default" | "warning" | "advisory";
}> = ({ title, icon, items, emptyMessage, tone = "default" }) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2,
      height: "100%",
      borderColor:
        tone === "warning"
          ? "warning.light"
          : tone === "advisory"
            ? "info.light"
            : "divider",
      bgcolor:
        tone === "warning"
          ? "warning.50"
          : tone === "advisory"
            ? "info.50"
            : "background.paper",
    }}
  >
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
      {icon}
      <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      <Chip size="small" label={items.length} />
    </Stack>
    <Divider sx={{ mb: 1.5 }} />

    {items.length === 0 ? (
      <Typography variant="body2" color="text.secondary">
        {emptyMessage}
      </Typography>
    ) : (
      <List dense disablePadding>
        {items.map((item) => (
          <ListItem
            key={`${item.canonicalId}-${item.title}`}
            disablePadding
            sx={{ display: "block", mb: 1.5 }}
          >
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {item.title}
              </Typography>
              <Chip
                size="small"
                color={contributionTone(item.scoreContribution)}
                label={`Score ${item.scoreContribution.toFixed(2)}`}
              />
              {item.matchType ? (
                <Chip
                  size="small"
                  variant="outlined"
                  label={MATCH_TYPE_LABELS[item.matchType]}
                />
              ) : null}
            </Stack>

            <Typography variant="body2" sx={{ mb: 0.5 }}>
              {item.rationale}
            </Typography>

            {item.sourceTerms.length > 0 ? (
              <Typography variant="caption" color="text.secondary">
                Source terms: {item.sourceTerms.join(", ")}
              </Typography>
            ) : null}

            {item.evidence.length > 0 ? (
              <Box sx={{ mt: 0.75 }}>
                <Typography variant="caption" sx={{ fontWeight: 700 }}>
                  Evidence
                </Typography>
                {item.evidence.map((evidence, index) => (
                  <Typography
                    key={`${item.canonicalId}-evidence-${index}`}
                    variant="caption"
                    sx={{ display: "block", color: "text.secondary" }}
                  >
                    {evidence.sourceTerm} {"->"} {evidence.matchedTerm} (
                    {MATCH_TYPE_LABELS[evidence.type]})
                  </Typography>
                ))}
              </Box>
            ) : null}

            {item.scoreFactors.length > 0 ? (
              <Box sx={{ mt: 0.75 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, display: "block", mb: 0.25 }}>
                  Score factors
                </Typography>
                <ScoreFactorList factors={item.scoreFactors} />
              </Box>
            ) : null}
          </ListItem>
        ))}
      </List>
    )}
  </Paper>
);

export const MatchBreakdown: React.FC<MatchBreakdownProps> = ({ breakdown }) => {
  const groups = breakdown ?? [];
  if (groups.length === 0) {
    return (
      <Paper variant="outlined" sx={{ p: 2, mt: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
          Score Breakdown
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Detailed scoring evidence is not available for this analysis yet.
        </Typography>
      </Paper>
    );
  }

  const matchedItems = sectionItems(
    groups,
    "matched",
    (item) => !item.matchType?.startsWith("phrase"),
  );
  const phraseItems = [
    ...sectionItems(
      groups,
      "matched",
      (item) =>
        item.matchType === "phrase_exact" || item.matchType === "phrase_partial",
    ),
    ...sectionItems(
      groups,
      "missing",
      (item) => item.gapType === "phrase_gap",
    ),
  ];
  const directMissingItems = sectionItems(
    groups,
    "missing",
    (item) =>
      item.gapType !== "implied_recommendation" && item.gapType !== "phrase_gap",
  );
  const impliedItems = sectionItems(
    groups,
    "advisory",
    (item) => item.gapType === "implied_recommendation",
  );

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>
        Score Breakdown
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Review direct evidence, phrase-level gaps, and advisory implied
        recommendations behind this score.
      </Typography>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <BreakdownList
            title="Matched evidence"
            icon={<CheckIcon color="success" />}
            items={matchedItems}
            emptyMessage="No matched evidence was captured."
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <BreakdownList
            title="Phrase partials and gaps"
            icon={<EvidenceIcon color="warning" />}
            items={phraseItems}
            emptyMessage="No phrase-level partials or gaps detected."
            tone="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <BreakdownList
            title="Direct missing terms"
            icon={<GapIcon color="error" />}
            items={directMissingItems}
            emptyMessage="No direct missing terms."
            tone="warning"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <BreakdownList
            title="Implied recommendations"
            icon={<AdvisoryIcon color="info" />}
            items={impliedItems}
            emptyMessage="No implied recommendations."
            tone="advisory"
          />
        </Grid>
      </Grid>

      {impliedItems.length > 0 ? (
        <Alert severity="info" sx={{ mt: 2 }}>
          Implied recommendations are advisory only and do not increase the
          numeric match score.
        </Alert>
      ) : null}
    </Box>
  );
};
