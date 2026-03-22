import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '@/features/auth/authApi';
import { jobsApi } from '@/features/jobs/jobsApi';
import { bulletsApi } from '@/features/bullets/bulletsApi';
import { resumesApi } from '@/features/resumes/resumesApi';
import { applicationsApi } from '@/features/applications/applicationsApi';
import { skillsApi } from '@/features/skills/skillsApi';
import { interviewsApi } from '@/features/interviews/interviewsApi';
import { coverLetterTemplatesApi } from '@/features/coverLetters/coverLetterTemplatesApi';
import authReducer from '@/features/auth/authSlice';
import jobsReducer from '@/features/jobs/jobsSlice';
import bulletsReducer from '@/features/bullets/bulletsSlice';
import resumesReducer from '@/features/resumes/resumesSlice';
import applicationsReducer from '@/features/applications/applicationsSlice';
import builderReducer from '@/features/resumes/redux/builderSlice';
import uiReducer from '@/features/ui/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobsReducer,
    bullets: bulletsReducer,
    resumes: resumesReducer,
    applications: applicationsReducer,
    builder: builderReducer,
    ui: uiReducer,
    [authApi.reducerPath]: authApi.reducer,
    [jobsApi.reducerPath]: jobsApi.reducer,
    [bulletsApi.reducerPath]: bulletsApi.reducer,
    [resumesApi.reducerPath]: resumesApi.reducer,
    [applicationsApi.reducerPath]: applicationsApi.reducer,
    [skillsApi.reducerPath]: skillsApi.reducer,
    [interviewsApi.reducerPath]: interviewsApi.reducer,
    [coverLetterTemplatesApi.reducerPath]: coverLetterTemplatesApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['auth/setUser', 'auth/setToken'],
      },
    }).concat(
      authApi.middleware,
      jobsApi.middleware,
      bulletsApi.middleware,
      resumesApi.middleware,
      applicationsApi.middleware,
      skillsApi.middleware,
      interviewsApi.middleware,
      coverLetterTemplatesApi.middleware
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
