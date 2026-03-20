import { View, Text } from '@react-pdf/renderer';
import PDFSection from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { PDFSectionVariant } from '@/features/resumes/components/resume-pdf/shared/PDFSection';
import type { Skill } from '@/services/skills';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface SkillsSectionProps {
  tw: TwFunction;
  themeColor?: string;
  skills: Skill[];
  sectionVariant?: PDFSectionVariant;
}

export default function SkillsSection({ tw, themeColor, skills, sectionVariant }: SkillsSectionProps) {
  if (skills.length === 0) return null;

  // Helper function to group skills by category
  const groupSkillsByCategory = (skills: Skill[]) => {
    const grouped: Record<string, Skill[]> = {};
    skills.forEach((skill) => {
      const category = skill.category || 'Other';
      if (!grouped[category]) {
        grouped[category] = [];
      }
      grouped[category].push(skill);
    });
    return grouped;
  };

  const groupedSkills = groupSkillsByCategory(skills);

  // Modern variant: render skills as pill badges
  if (sectionVariant === 'modern') {
    return (
      <PDFSection tw={tw} themeColor={themeColor} title="Skills" variant={sectionVariant}>
        <View style={tw('flex-row flex-wrap')}>
          {skills.map((skill, _skillIndex) => (
            <View
              key={skill.id}
              style={{
                backgroundColor: `${themeColor}20`,
                paddingTop: 4,
                paddingBottom: 4,
                paddingLeft: 12,
                paddingRight: 12,
                borderRadius: 16,
                marginRight: 8,
                marginBottom: 8,
              }}
            >
              <Text style={{ color: themeColor, fontSize: 11, fontWeight: 500 }}>
                {skill.name}
              </Text>
            </View>
          ))}
        </View>
      </PDFSection>
    );
  }

  return (
    <PDFSection tw={tw} themeColor={themeColor} title="Skills" variant={sectionVariant}>
      {Object.entries(groupedSkills).map(([category, categorySkills]) => (
        <View key={category} style={tw('flex-row mb-1')}>
          <Text style={tw('text-xs font-bold w-32')}>{category}: </Text>
          <View style={tw('flex-1 flex-row flex-wrap')}>
            {categorySkills.map((skill, skillIndex) => (
              <Text key={skill.id} style={tw('text-xs text-gray-800')}>
                {skill.name}
                {skillIndex < categorySkills.length - 1 ? ', ' : ''}
              </Text>
            ))}
          </View>
        </View>
      ))}
    </PDFSection>
  );
}
