import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';
import { Text, View } from '@react-pdf/renderer';
import React from 'react';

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
        <View key={index} style={[tw('flex-row mb-1'), { alignItems: 'flex-start' }]}>
          <View style={{ width: 15, paddingTop: 1, flexShrink: 0 }}>
            <Text
              style={[
                tw('text-xs leading-relaxed'),
                themeColor ? { color: themeColor } : {},
              ]}
            >
              •
            </Text>
          </View>
          <View style={{ flex: 1, paddingLeft: 4 }}>
            <Text style={tw('text-xs leading-relaxed text-gray-800')} wrap={true}>
              {item}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

export default PDFBulletList;
