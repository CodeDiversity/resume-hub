import { Chip } from '@mui/material';

interface CategoryChipProps {
  category: string;
}

export default function CategoryChip({ category }: CategoryChipProps) {
  return (
    <Chip
      label={category}
      color="primary"
      variant="outlined"
      size="small"
    />
  );
}
