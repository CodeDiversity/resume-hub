import React from 'react';
import { View, Text } from '@react-pdf/renderer';
import type { TwFunction } from '@/features/resumes/components/resume-pdf/utils/tailwind';

export type PDFSectionVariant = 'classic' | 'modern' | 'minimal';

interface PDFSectionProps {
  tw: TwFunction;
  themeColor?: string;
  title: string;
  children: React.ReactNode;
  variant?: PDFSectionVariant;
}

export const PDFSection: React.FC<PDFSectionProps> = ({ 
  tw, 
  themeColor, 
  title, 
  children,
  variant = 'classic',
}) => {
  const accentColor = themeColor ?? '#111827';

  const wrapperStyle =
    variant === 'minimal'
      ? { marginBottom: 28 }
      : variant === 'modern'
        ? { marginBottom: 26 }
        : { marginBottom: 22 };

  const dividerStyle =
    variant === 'minimal'
      ? { borderBottomWidth: 0.5, borderBottomColor: '#d1d5db', paddingBottom: 6, marginBottom: 14 }
      : variant === 'modern'
        ? { borderBottomWidth: 1, borderBottomColor: '#d1d5db', paddingBottom: 8, marginBottom: 14 }
        : { borderBottomWidth: 1.5, borderBottomColor: accentColor, paddingBottom: 5, marginBottom: 10 };

  const titleStyle =
    variant === 'minimal'
      ? { color: '#6b7280', fontSize: 10, letterSpacing: 2.2 }
      : variant === 'modern'
        ? { color: accentColor, fontSize: 11, letterSpacing: 1.6 }
        : { color: accentColor, fontSize: 11, letterSpacing: 1.3 };

  return (
    <View style={wrapperStyle}>
      <View style={dividerStyle}>
        {variant === 'modern' ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View
              style={{
                width: 12,
                height: 12,
                marginRight: 8,
                borderRadius: 999,
                backgroundColor: accentColor,
              }}
            />
            <Text style={[tw('font-bold uppercase'), titleStyle]}>{title}</Text>
          </View>
        ) : (
          <Text style={[tw('font-bold uppercase'), titleStyle]}>{title}</Text>
        )}
      </View>
      <View>{children}</View>
    </View>
  );
};

export default PDFSection;
