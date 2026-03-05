import { View, Text } from '@react-pdf/renderer';
import { pdfStyles } from '@/features/resumes/components/resume-pdf/PDFTheme';
import type { Skill } from '@/services/skills';

interface SkillsSectionProps {
  skills: Skill[];
}

export default function SkillsSection({ skills }: SkillsSectionProps) {
  if (skills.length === 0) return null;

  // Helper function to group skills by category
  const groupSkillsByCategory = (skills: Skill[]) => {
    const grouped: Record<string, Skill[]> = {};
    skills.forEach((skill) => {
      if (!grouped[skill.category]) {
        grouped[skill.category] = [];
      }
      grouped[skill.category].push(skill);
    });
    return grouped;
  };

  const groupedSkills = groupSkillsByCategory(skills);

  return (
    <View style={pdfStyles.section}>
      <Text style={pdfStyles.sectionTitle}>Skills</Text>
      {Object.entries(groupedSkills).map(([category, categorySkills]) => (
        <View key={category} style={pdfStyles.skillCategory}>
          <Text>{category}: </Text>
          <View style={pdfStyles.skillList}>
            {categorySkills.map((skill, skillIndex) => (
              <Text key={skill.id} style={pdfStyles.skillItem}>
                {skill.name}
                {skillIndex < categorySkills.length - 1 ? ',' : ''}
              </Text>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}
