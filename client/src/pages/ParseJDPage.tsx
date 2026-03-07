import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

/**
 * Legacy parse path redirect.
 *
 * This page exists solely for backward compatibility.
 * All analysis should be accessed via the canonical route: /jobs/:id/analysis
 */
export default function ParseJDPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to canonical analysis route
    if (id) {
      navigate(`/jobs/${id}/analysis`, { replace: true });
    } else {
      // No valid ID, redirect to jobs list
      navigate('/jobs', { replace: true });
    }
  }, [id, navigate]);

  // Return null - the redirect happens in useEffect
  return null;
}
