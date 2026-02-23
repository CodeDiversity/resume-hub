import { Container, Typography } from '@mui/material';
import BulletLibrary from '../components/bullets/BulletLibrary';
import ProtectedRoute from '../components/auth/ProtectedRoute';

export default function BulletLibraryPage() {
  return (
    <ProtectedRoute>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Bullet Library
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Create, organize, and manage your resume bullets. Filter by tags to find
          the right bullet for each job application.
        </Typography>
        <BulletLibrary />
      </Container>
    </ProtectedRoute>
  );
}
