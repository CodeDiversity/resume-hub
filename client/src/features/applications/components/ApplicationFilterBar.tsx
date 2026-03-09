import { TextField, FormControl, InputLabel, Select, MenuItem, Box } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

interface ApplicationFilterBarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  stageFilter: string;
  onStageChange: (value: string) => void;
}

const STAGES = [
  { value: 'APPLIED', label: 'Applied' },
  { value: 'INTERVIEW', label: 'Interview' },
  { value: 'OFFER', label: 'Offer' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'GHOSTED', label: 'Ghosted' },
] as const;

export function ApplicationFilterBar({
  searchQuery,
  onSearchChange,
  stageFilter,
  onStageChange,
}: ApplicationFilterBarProps) {
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value);
  };

  const handleStageChange = (event: React.ChangeEvent<{ name?: string; value: unknown }>) => {
    onStageChange(event.target.value as string);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 2,
        mb: 3,
        flexWrap: 'wrap',
        alignItems: 'center',
      }}
    >
      <TextField
        size="small"
        placeholder="Search by title or company"
        value={searchQuery}
        onChange={handleSearchChange}
        InputProps={{
          startAdornment: (
            <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
          ),
        }}
        sx={{ flex: 1, minWidth: 200, maxWidth: 300 }}
      />
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel id="stage-filter-label">Stage</InputLabel>
        <Select
          labelId="stage-filter-label"
          value={stageFilter}
          label="Stage"
          onChange={handleStageChange}
        >
          <MenuItem value="">
            <em>All Stages</em>
          </MenuItem>
          {STAGES.map((stage) => (
            <MenuItem key={stage.value} value={stage.value}>
              {stage.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}
