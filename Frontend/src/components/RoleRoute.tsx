import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

type Role = 'admin' | 'artisan' | 'customer';

interface RoleRouteProps {
  children: React.ReactNode;
  requiredRole?: Role;
  allowedRoles?: Role[];
}

export default function RoleRoute({ children, requiredRole, allowedRoles }: RoleRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const rolesToCheck = allowedRoles ?? (requiredRole ? [requiredRole] : undefined);
  if (rolesToCheck && !rolesToCheck.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}





