import React from 'react';
import { View, Text } from '@react-pdf/renderer';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface PDFHeaderProps {
  tw: TwFunction;
  themeColor?: string;
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  website?: string;
  linkedIn?: string;
  targetJob?: string;
  company?: string;
}

export const PDFHeader: React.FC<PDFHeaderProps> = ({
  tw,
  themeColor,
  name,
  email,
  phone,
  location,
  website,
  linkedIn,
  targetJob,
  company
}) => {
  const contactInfo = [email, phone, location, website, linkedIn].filter(Boolean);

  return (
    <View style={tw('mb-6')}>
      <Text style={[tw('text-2xl font-bold mb-1'), themeColor ? { color: themeColor } : {}]}>
        {name}
      </Text>
      {targetJob && (
        <Text style={tw('text-lg font-semibold text-gray-700 mb-2')}>
          {targetJob}{company && ` at ${company}`}
        </Text>
      )}
      <View style={tw('flex-row flex-wrap gap-x-3 text-xs text-gray-600')}>
        {contactInfo.map((info, index) => (
          <React.Fragment key={index}>
            <Text>{info}</Text>
            {index < contactInfo.length - 1 && <Text style={tw('text-gray-400')}>•</Text>}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

export default PDFHeader;
