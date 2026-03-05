import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import LandingPage from '@/features/ui/components/LandingPage';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import BulletLibraryPage from '@/pages/BulletLibraryPage';
import AddBulletPage from '@/pages/AddBulletPage';
import EditBulletPage from '@/pages/EditBulletPage';
import JobsPage from '@/pages/JobsPage';
import JobDetailPage from '@/pages/JobDetailPage';
import ParseJDPage from '@/pages/ParseJDPage';
import BuildResumePage from '@/pages/BuildResumePage';
import ProtectedRoute from '@/features/auth/components/ProtectedRoute';
import { ApplicationsPage } from '@/pages/ApplicationsPage';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import OnboardingPage from '@/pages/OnboardingPage';
import WorkHistoryPage from '@/features/work-history/WorkHistoryPage';
import ProjectsPage from '@/features/projects/ProjectsPage';
import SkillsPage from '@/features/skills/SkillsPage';
import EducationPage from '@/features/education/EducationPage';
import TrainingPage from '@/features/training/TrainingPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';
import { SnackbarProvider } from '@/features/ui/components/SnackbarProvider';
import NavigationBar from '@/components/navigation/NavigationBar';

// AuthenticatedLayout wraps protected content with 48px top spacing
// to prevent overlap with the fixed NavigationBar
function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return <Box sx={{ pt: '48px' }}>{children}</Box>;
}

function App() {
  const [retryKey, setRetryKey] = useState(0);

  const handleRetry = () => {
    // Increment key to force component remount
    setRetryKey((prev) => prev + 1);
  };

  return (
    <ErrorBoundary key={retryKey} onRetry={handleRetry}>
      <NavigationBar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <Dashboard />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/bullets"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <BulletLibraryPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/bullets/add"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <AddBulletPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/bullets/:id"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <EditBulletPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <JobsPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobs/:id"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <JobDetailPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobs/:id/parse"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <ParseJDPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/applications"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <ApplicationsPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/resumes/build"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <BuildResumePage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <OnboardingPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <ProfilePage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <SettingsPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/work-history"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <WorkHistoryPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <ProjectsPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/skills"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <SkillsPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/education"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <EducationPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/training"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout>
                <TrainingPage />
              </AuthenticatedLayout>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <SnackbarProvider />
    </ErrorBoundary>
  );
}

export default App;
