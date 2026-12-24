import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="bolvex-ambient-bg min-h-screen flex flex-col items-center justify-center px-4">
        <BrandLogo variant="dark" size="lg" />
        <p className="mt-4 text-sm text-[var(--text-muted)]">Loading your workspace...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return children;
}
