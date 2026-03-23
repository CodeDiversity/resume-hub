import React from 'react';
import { Box, Typography } from '@mui/material';

export interface BlockHighlightWrapperProps {
  label: string;
  confidence?: 'high' | 'medium' | 'low';
  isModified: boolean;
  children: React.ReactNode;
}

const CONFIDENCE_COLORS = {
  high: '#2e7d32',  // green-800
  medium: '#ed6c02', // warning
  low: '#d32f2f',   // error
};

export const BlockHighlightWrapper: React.FC<BlockHighlightWrapperProps> = ({
  label,
  confidence = 'high',
  isModified,
  children,
}) => {
  return (
    <Box sx={{ position: 'relative' }}>
      <Box
        sx={{
          position: 'absolute',
          top: -8,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          zIndex: 1,
        }}
      >
        {isModified && (
          <>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: CONFIDENCE_COLORS[confidence],
              }}
            />
          </>
        )}
      </Box>
      <Box
        sx={{
          backgroundColor: isModified ? 'action.hover' : 'background.paper',
          borderRadius: 1,
          transition: 'background-color 0.2s',
        }}
      >
        {children}
      </Box>
    </Box>
  );
};