import { Navigate } from 'react-router-dom';
import LandingPage from '@/features/ui/components/LandingPage';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import BulletLibraryPage from '@/pages/BulletLibraryPage';
import AddBulletPage from '@/pages/AddBulletPage';
import EditBulletPage from '@/pages/EditBulletPage';
import JobsPage from '@/pages/JobsPage';
import JobDetailPage from '@/pages/JobDetailPage';
import JobAnalysisPage from '@/pages/JobAnalysisPage';
import ParseJDPage from '@/pages/ParseJDPage';
import BuildResumePage from '@/pages/BuildResumePage';
import { ApplicationsPage } from '@/pages/ApplicationsPage';
import OnboardingPage from '@/pages/OnboardingPage';
import WorkHistoryPage from '@/features/work-history/WorkHistoryPage';
import ProjectsPage from '@/features/projects/ProjectsPage';
import SkillsPage from '@/features/skills/SkillsPage';
import EducationPage from '@/features/education/EducationPage';
import TrainingPage from '@/features/training/TrainingPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';
import StatsPage from '@/pages/StatsPage';
import MainLayout from '@/layouts/MainLayout';
import PublicLayout from '@/layouts/PublicLayout';
import PublicResumeView from '@/features/resumes/components/PublicResumeView';
import { AiRouteGuard } from '@/features/feature-flags';
import CoverLetterTemplateListPage from '@/pages/CoverLetterTemplateListPage';
import PrivacyPolicyPage from '@/features/legal/pages/PrivacyPolicyPage';
import TermsOfServicePage from '@/features/legal/pages/TermsOfServicePage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';

export const routes = [
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/landing', element: <LandingPage /> },
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/privacy', element: <PrivacyPolicyPage /> },
      { path: '/terms', element: <TermsOfServicePage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password/:token', element: <ResetPasswordPage /> },
      { path: '/public/resumes/:slug', element: <PublicResumeView /> },
    ],
  },
  {
    element: <MainLayout />,
    children: [
      { path: '/dashboard', element: <Dashboard /> },
      { path: '/bullets', element: <BulletLibraryPage /> },
      { path: '/bullets/add', element: <AddBulletPage /> },
      { path: '/bullets/:id', element: <EditBulletPage /> },
      { path: '/jobs', element: <JobsPage /> },
      { path: '/jobs/:id', element: <JobDetailPage /> },
      { path: '/jobs/:id/analysis', element: <AiRouteGuard fallbackPath="/jobs"><JobAnalysisPage /></AiRouteGuard> },
      { path: '/jobs/:id/parse', element: <AiRouteGuard fallbackPath="/jobs"><ParseJDPage /></AiRouteGuard> },
      { path: '/applications', element: <ApplicationsPage /> },
      { path: '/cover-letter-templates', element: <CoverLetterTemplateListPage /> },
      { path: '/resumes/build', element: <BuildResumePage /> },
      { path: '/onboarding', element: <OnboardingPage /> },
      { path: '/profile', element: <ProfilePage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '/stats', element: <StatsPage /> },
      { path: '/work-history', element: <WorkHistoryPage /> },
      { path: '/projects', element: <ProjectsPage /> },
      { path: '/skills', element: <SkillsPage /> },
      { path: '/education', element: <EducationPage /> },
      { path: '/training', element: <TrainingPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
];
