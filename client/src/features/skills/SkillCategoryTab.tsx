import { Box, Typography } from '@mui/material';
import SkillPill from './SkillPill';
import type { Skill } from '../../services/skills';
import { SkillCategory } from '../../services/skills';

interface SkillCategoryTabProps {
  category: SkillCategory;
  skills: Skill[];
  onEdit: (skill: Skill) => void;
  onDelete: (id: string) => void;
  onAdd: (category: SkillCategory) => void;
}

const categoryLabels: Record<SkillCategory, string> = {
  TECHNICAL: 'Technical',
  SOFT: 'Soft Skills',
  LANGUAGE: 'Languages',
  TOOL: 'Tools',
};

export default function SkillCategoryTab({
  category,
  skills,
  onEdit,
  onDelete,
  onAdd,
}: SkillCategoryTabProps) {
  return (
    <Box sx={{ py: 2 }}>
      {skills.length === 0 ? (
        <Box
          sx={{
            textAlign: 'center',
            py: 4,
            px: 2,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: 2,
          }}
        >
          <Typography color="text.secondary" gutterBottom>
            No {categoryLabels[category].toLowerCase()} skills yet
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Click the input above to add your first skill
          </Typography>
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          {skills.map((skill) => (
            <SkillPill
              key={skill.id}
              skill={skill}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
