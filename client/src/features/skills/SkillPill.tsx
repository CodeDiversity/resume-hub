import { Chip, Box } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { Skill } from '../../services/skills';
import { Proficiency } from '../../services/skills';

interface SkillPillProps {
  skill: Skill;
  onEdit: (skill: Skill) => void;
  onDelete: (id: string) => void;
}

// Color mapping for each category
const categoryColors: Record<string, { bg: string; text: string }> = {
  TECHNICAL: { bg: '#e3f2fd', text: '#1565c0' },
  SOFT: { bg: '#e8f5e9', text: '#2e7d32' },
  LANGUAGE: { bg: '#fff3e0', text: '#ef6c00' },
  TOOL: { bg: '#f3e5f5', text: '#7b1fa2' },
};

// Proficiency display text
const proficiencyLabels: Record<Proficiency, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
  EXPERT: 'Expert',
};

export default function SkillPill({ skill, onEdit, onDelete }: SkillPillProps) {
  const colors = categoryColors[skill.category] || categoryColors.TECHNICAL;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(skill.id);
  };

  return (
    <Chip
      label={`${skill.name} - ${proficiencyLabels[skill.proficiency]}`}
      onClick={() => onEdit(skill)}
      sx={{
        backgroundColor: colors.bg,
        color: colors.text,
        fontWeight: 500,
        '&:hover': {
          backgroundColor: colors.bg,
          opacity: 0.8,
        },
        '& .MuiChip-deleteIcon': {
          color: colors.text,
          opacity: 0.6,
          '&:hover': {
            opacity: 1,
            color: colors.text,
          },
        },
      }}
      deleteIcon={<CloseIcon />}
      onDelete={handleDelete}
    />
  );
}
