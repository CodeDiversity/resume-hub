import { Container, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import BulletLibrary from '../features/bullets/components/BulletLibrary';
import ProtectedRoute from '../features/auth/components/ProtectedRoute';

export default function BulletLibraryPage() {
  const navigate = useNavigate();

  return (
    <ProtectedRoute>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4">
            Bullet Library
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/bullets/add')}
            >
              Create from Template
            </Button>
            <Button
              variant="contained"
              onClick={() => navigate('/bullets/new')}
            >
              Add Bullet
            </Button>
          </Box>
        </Box>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Create, organize, and manage your resume bullets. Filter by tags to find
          the right bullet for each job application.
        </Typography>
        <BulletLibrary />
      </Container>
    </ProtectedRoute>
  );
}
