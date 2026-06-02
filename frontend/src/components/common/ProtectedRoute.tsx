import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingScreen from './LoadingScreen';

export function ProtectedRoute({ children, allowedRoles }: any) {
  const { isAuthenticated, isAdmin, isInvestor, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles) {
    const hasRole = allowedRoles.some((role) => {
      if (role === 'admin') return isAdmin;
      if (role === 'investor') return isInvestor;
      return false;
    });

    if (!hasRole) {
      const redirectPath = isAdmin ? '/admin/dashboard' : '/investor/dashboard';
      return <Navigate to={redirectPath} replace />;
    }
  }

  return children;
}

export function AdminRoute({ children }: any) {
  return <ProtectedRoute allowedRoles={['admin']}>{children}</ProtectedRoute>;
}

export function InvestorRoute({ children }: any) {
  return <ProtectedRoute allowedRoles={['investor']}>{children}</ProtectedRoute>;
}
