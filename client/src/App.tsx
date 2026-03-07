import { useState } from 'react';
import { useRoutes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { SnackbarProvider } from '@/features/ui/components/SnackbarProvider';
import NavigationBar from '@/components/navigation/NavigationBar';
import { routes } from '@/routes';

function App() {
  const [retryKey, setRetryKey] = useState(0);
  const element = useRoutes(routes);

  const handleRetry = () => {
    // Increment key to force component remount
    setRetryKey((prev) => prev + 1);
  };

  return (
    <HelmetProvider>
      <ErrorBoundary key={retryKey} onRetry={handleRetry}>
        <NavigationBar />
        {element}
        <SnackbarProvider />
      </ErrorBoundary>
    </HelmetProvider>
  );
}

export default App;
