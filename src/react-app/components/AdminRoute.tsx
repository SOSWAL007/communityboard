import { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { useSociety } from '@/react-app/context/SocietyContext';
import LoadingScreen from './LoadingScreen';

interface AdminRouteProps {
  children: ReactNode;
}

export default function AdminRoute({ children }: AdminRouteProps) {
  const { user: mochaUser } = useAuth();
  const { user, loading } = useSociety();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!mochaUser) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!user || !user.is_admin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
