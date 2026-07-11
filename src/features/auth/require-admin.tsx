import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from './auth-context';

export function RequireAdmin() {
  const { user } = useAuth();

  if (user?.membership?.role !== 'super_admin') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
