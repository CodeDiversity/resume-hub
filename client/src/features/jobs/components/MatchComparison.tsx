import React from "react";
import {
  Box,
  Typography,
  Chip,
  Tooltip,
  Paper,
  Divider,
  Badge,
  Stack,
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

type GapType = "direct_missing" | "phrase_gap" | "implied_recommendation";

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
        {p.source}: {p.detail}
      </Typography>
    ))}
  </Box>
);

interface MissingKeywordTooltipProps {
  canonicalId: string;
  gapType?: GapType;
  category?: string;
  rationale?: string;
  hasSuggestion: boolean;
}

const MissingKeywordTooltip: React.FC<MissingKeywordTooltipProps> = ({
  canonicalId,
  gapType,
  category,
  rationale,
  hasSuggestion,
}) => {
  const getGapTypeLabel = (type?: GapType) => {
    switch (type) {
      case "direct_missing":
        return "Missing";
      case "phrase_gap":
        return "Recoverable";
      case "implied_recommendation":
        return "Advisory";
      default:
        return "Missing";
    }
  };

  return (
    <Box sx={{ p: 0.5, minWidth: 150 }}>
      <Typography
        variant="caption"
        sx={{ fontWeight: "bold", display: "block", mb: 0.5 }}
      >
        {canonicalId}
      </Typography>
      <Box sx={{ display: "flex", gap: 0.5, mb: 0.5, flexWrap: "wrap" }}>
        <Chip
          size="small"
          label={getGapTypeLabel(gapType)}
          color={gapType === "phrase_gap" ? "warning" : "error"}
          sx={{ height: 18, fontSize: "0.65rem" }}
        />
        {category && (
          <Chip
            size="small"
            label={category}
            variant="outlined"
            sx={{ height: 18, fontSize: "0.65rem" }}
          />
        )}
      </Box>
      {rationale && (
        <Typography variant="caption" sx={{ display: "block", mb: 0.5 }}>
          {rationale}
        </Typography>
      )}
      {hasSuggestion && (
        <Typography
          variant="caption"
          sx={{ color: "primary.main", fontWeight: "bold" }}
        >
          Suggestion available
        </Typography>
      )}
    </Box>
  );
};

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  items: MissingKeyword[];
  tone?: "default" | "warning" | "advisory";
  emptyMessage: string;
  renderItem: (kw: MissingKeyword) => React.ReactNode;
}

const Section: React.FC<SectionProps> = ({
  title,
  icon,
  items,
  tone = "default",
  emptyMessage,
  renderItem,
}) => (
  <Paper
    variant="outlined"
    sx={{
      p: 2,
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
      <Box sx={{ display: "flex", flexWrap: "wrap" }}>
        {items.map(renderItem)}
      </Box>
    )}
  </Paper>
);

export const MatchComparison: React.FC<MatchComparisonProps> = ({
  matched,
  missing,
  suggestions = [],
}) => {
  const renderMatchedKeyword = (kw: MatchedKeyword) => {
    const isPriority = kw.isPriority;
    return (
      <Tooltip
        title={<ProvenanceTooltip provenance={kw.provenance} />}
        arrow
        key={kw.canonicalId}
      >
        <Chip
          label={kw.canonicalId}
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
  };

  const renderMissingKeyword = (
    kw: MissingKeyword,
    sectionGapType?: GapType,
  ) => {
    const isPriority = kw.isPriority;
    const hasSuggestion =
      suggestions.some((s) => s.keyword === kw.canonicalId);
    const isPhraseGap = sectionGapType === "phrase_gap";
    const isImpliedRec = sectionGapType === "implied_recommendation";

    const chip = (
      <Chip
        key={kw.canonicalId}
        label={kw.canonicalId}
        size="small"
        color={
          isPhraseGap
            ? "warning"
            : isImpliedRec
              ? "info"
              : isPriority
                ? "error"
                : "default"
        }
        variant={isImpliedRec ? "outlined" : "filled"}
        icon={
          isPhraseGap ? (
            <HelpIcon sx={{ fontSize: "1rem !important" }} />
          ) : isPriority ? (
            <WarningIcon sx={{ fontSize: "1rem !important" }} />
          ) : (
            <HelpIcon sx={{ fontSize: "1rem !important" }} />
          )
        }
        sx={{
          m: 0.5,
          opacity: 0.8,
          borderStyle: isPhraseGap ? "dashed" : isPriority ? "solid" : "dashed",
          fontWeight: isPriority ? "bold" : "normal",
          position: "relative",
        }}
      />
    );

    // Wrap in interactive tooltip showing gap type, category, rationale, and suggestion availability
    return (
      <Tooltip
        key={kw.canonicalId}
        title={
          <MissingKeywordTooltip
            canonicalId={kw.canonicalId}
            gapType={sectionGapType}
            category={kw.category}
            rationale={kw.rationale}
            hasSuggestion={hasSuggestion}
          />
        }
        arrow
      >
        {isPhraseGap ? (
          <Badge
            badgeContent="+"
            color="warning"
            overlap="circular"
            anchorOrigin={{ vertical: "top", horizontal: "right" }}
            sx={{
              '& .MuiBadge-badge': {
                fontSize: '9px',
                fontWeight: 'bold',
                height: '14px',
                minWidth: '14px',
              }
            }}
          >
            {chip}
          </Badge>
        ) : hasSuggestion ? (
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
        ) : (
          chip
        )}
      </Tooltip>
    );
  };

  // Split missing keywords by gapType
  const directMissing = missing.filter(
    (kw) => kw.gapType === "direct_missing" || !kw.gapType,
  );
  const phrasePartial = missing.filter((kw) => kw.gapType === "phrase_gap");
  const advisory = missing.filter(
    (kw) => kw.gapType === "implied_recommendation",
  );

  return (
    <Stack spacing={2}>
      {/* Section 1: Matched Skills */}
      <Section
        title="Matched Skills"
        icon={<CheckIcon color="success" />}
        items={matched as unknown as MissingKeyword[]}
        emptyMessage="No direct matches found."
        renderItem={(kw) =>
          renderMatchedKeyword(kw as unknown as MatchedKeyword)
        }
      />

      {/* Section 2: Direct Missing */}
      <Section
        title="Direct Missing"
        icon={<WarningIcon color="error" />}
        items={directMissing}
        tone="warning"
        emptyMessage="Excellent! No major gaps detected."
        renderItem={(kw) => renderMissingKeyword(kw, "direct_missing")}
      />

      {/* Section 3: Phrase Partial */}
      <Section
        title="Phrase Partial"
        icon={<HelpIcon color="warning" />}
        items={phrasePartial}
        tone="warning"
        emptyMessage="No phrase-level gaps detected."
        renderItem={(kw) => renderMissingKeyword(kw, "phrase_gap")}
      />

      {/* Section 4: Advisory */}
      <Section
        title="Advisory"
        icon={<LightbulbIcon color="info" />}
        items={advisory}
        tone="advisory"
        emptyMessage="No advisory recommendations."
        renderItem={(kw) => renderMissingKeyword(kw, "implied_recommendation")}
      />
    </Stack>
  );
};
