import { Box, Typography, Chip, IconButton, Card, CardContent } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import WorkIcon from '@mui/icons-material/Work';
import type { Bullet } from '../../../services/bullets';

interface BulletCardProps {
  bullet: Bullet;
  onEdit: (bullet: Bullet) => void;
  onDelete: (id: string) => void;
}

export default function BulletCard({ bullet, onEdit, onDelete }: BulletCardProps) {
  const strength = bullet.strength || 3;

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="body1" sx={{ flex: 1, pr: 1 }}>
            {bullet.text}
          </Typography>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            <IconButton size="small" onClick={() => onEdit(bullet)}>
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" onClick={() => onDelete(bullet.id)} color="error">
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          {[1, 2, 3, 4, 5].map((star) => (
            star <= strength ? (
              <StarIcon key={star} sx={{ color: 'warning.main', fontSize: 18 }} />
            ) : (
              <StarBorderIcon key={star} sx={{ color: 'grey.400', fontSize: 18 }} />
            )
          ))}
          <Typography variant="caption" color="text.secondary">
            {strength}/5
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
          {bullet.tags?.map((tag) => (
            <Chip
              key={tag.id}
              label={tag.name}
              size="small"
              sx={{
                fontSize: 11,
                height: 22,
                bgcolor: 'grey.100',
                '&:hover': { bgcolor: 'grey.200' },
              }}
            />
          ))}
          {!bullet.tags?.length && (
            <Typography variant="caption" color="text.secondary">
              No tags
            </Typography>
          )}
        </Box>

        {/* Work History Associations */}
        {bullet.workHistories && bullet.workHistories.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1.5 }}>
            {bullet.workHistories.slice(0, 2).map((wh) => (
              <Chip
                key={wh.id}
                icon={<WorkIcon sx={{ fontSize: 14 }} />}
                label={`${wh.company} - ${wh.title}`}
                size="small"
                sx={{
                  fontSize: 10,
                  height: 20,
                  bgcolor: 'primary.light',
                  color: 'primary.contrastText',
                  '& .MuiChip-icon': { color: 'primary.contrastText' },
                }}
              />
            ))}
            {bullet.workHistories.length > 2 && (
              <Chip
                label={`+${bullet.workHistories.length - 2} more`}
                size="small"
                sx={{
                  fontSize: 10,
                  height: 20,
                  bgcolor: 'grey.200',
                }}
              />
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
