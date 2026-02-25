import { Link as RouterLink } from 'react-router-dom';
import { Breadcrumbs, Link, Typography, Skeleton } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbsNavProps {
  items: BreadcrumbItem[];
  loading?: boolean;
}

export function BreadcrumbsNav({ items, loading }: BreadcrumbsNavProps) {
  if (loading) {
    return <Skeleton variant="text" width={200} />;
  }

  return (
    <Breadcrumbs
      separator={<NavigateNextIcon fontSize="small" />}
      aria-label="breadcrumb"
      sx={{ mb: 2 }}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        if (isLast || !item.to) {
          return (
            <Typography
              key={item.label}
              color="text.primary"
              variant="body2"
            >
              {item.label}
            </Typography>
          );
        }

        return (
          <Link
            key={item.label}
            component={RouterLink}
            to={item.to}
            underline="hover"
            color="inherit"
            variant="body2"
          >
            {item.label}
          </Link>
        );
      })}
    </Breadcrumbs>
  );
}
