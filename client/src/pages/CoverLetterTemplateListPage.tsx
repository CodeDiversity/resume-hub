import { Container } from '@mui/material';
import CoverLetterTemplateListPageComponent from '@/features/coverLetters/components/CoverLetterTemplateListPage';
import ProtectedRoute from '@/features/auth/components/ProtectedRoute';

export default function CoverLetterTemplateListPage() {
  return (
    <ProtectedRoute>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <CoverLetterTemplateListPageComponent />
      </Container>
    </ProtectedRoute>
  );
}
