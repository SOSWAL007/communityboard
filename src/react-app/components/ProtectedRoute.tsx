import { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { useSociety } from '@/react-app/context/SocietyContext';
import LoadingScreen from '@/react-app/components/LoadingScreen';

interface ProtectedRouteProps {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { user: mochaUser, isPending } = useAuth();
  const { user: societyUser, loading } = useSociety();

  if (isPending || loading) {
    return <LoadingScreen />;
  }

  if (!mochaUser) {
    return <Navigate to="/login" replace />;
  }

  if (!societyUser) {
    return <Navigate to="/register" replace />;
  }

  return <>{children}</>;
}
