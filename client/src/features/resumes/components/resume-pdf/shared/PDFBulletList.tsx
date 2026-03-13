import React from 'react';
import { View, Text } from '@react-pdf/renderer';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface PDFBulletListProps {
  tw: TwFunction;
  themeColor?: string;
  items: string[];
}

export const PDFBulletList: React.FC<PDFBulletListProps> = ({ 
  tw, 
  themeColor, 
  items 
}) => {
  return (
    <View style={tw('mt-1')}>
      {items.map((item, index) => (
        <View key={index} style={tw('flex-row mb-1')}>
          <View style={{ width: 10, paddingTop: 1 }}>
            <Text
              style={[
                tw('text-xs leading-relaxed'),
                themeColor ? { color: themeColor } : {},
              ]}
            >
              •
            </Text>
          </View>
          <Text style={tw('flex-1 text-xs leading-relaxed text-gray-800')}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default PDFBulletList;
