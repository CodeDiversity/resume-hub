import React from 'react';
import { View, Text } from '@react-pdf/renderer';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

interface PDFSectionProps {
  tw: TwFunction;
  themeColor?: string;
  title: string;
  children: React.ReactNode;
}

export const PDFSection: React.FC<PDFSectionProps> = ({ 
  tw, 
  themeColor, 
  title, 
  children 
}) => {
  return (
    <View style={tw('mb-6')}>
      <View style={[tw('border-b-1 pb-1 mb-3'), themeColor ? { borderBottomColor: themeColor } : {}]}>
        <Text style={[tw('text-sm font-bold uppercase tracking-wider'), themeColor ? { color: themeColor } : {}]}>
          {title}
        </Text>
      </View>
      <View>{children}</View>
    </View>
  );
};

export default PDFSection;
