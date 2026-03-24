import { useState } from 'react';
import { Box, Chip, IconButton, List, ListItem, ListItemText, Paper, Typography } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

interface FabricationSummaryPanelProps {
  fabricatedFactsByBlock: Record<string, string[]>;
}

export const FabricationSummaryPanel: React.FC<FabricationSummaryPanelProps> = ({ fabricatedFactsByBlock }) => {
  const [expanded, setExpanded] = useState(false);
  const totalCount = Object.values(fabricatedFactsByBlock).flat().length;

  if (totalCount === 0) {
    return null;
  }

  return (
    <Paper
      sx={{
        mb: 2,
        border: '1px solid',
        borderColor: 'status.error',
        backgroundColor: 'alpha(#B22222, 0.08)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <WarningIcon color="error" fontSize="small" />
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            Fabrication Warnings
          </Typography>
          <Chip size="small" color="error" label={totalCount} />
        </Box>
        <IconButton size="small" onClick={() => setExpanded(!expanded)}>
          {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
        </IconButton>
      </Box>
      {expanded && (
        <Box sx={{ px: 2, pb: 2 }}>
          <List dense disablePadding>
            {Object.entries(fabricatedFactsByBlock).map(([block, facts]) => {
              if (facts.length === 0) return null;
              return (
                <ListItem key={block} disablePadding sx={{ py: 0.5 }}>
                  <ListItemText
                    primary={`${block}: ${facts.join(', ')}`}
                    primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                  />
                </ListItem>
              );
            })}
          </List>
        </Box>
      )}
    </Paper>
  );
};
