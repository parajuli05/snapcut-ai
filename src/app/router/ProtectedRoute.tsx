import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { LoadingScreen } from '@/components/common/LoadingScreen';

export function ProtectedRoute() {
  const { user, profile, isLoading } = useAuthStore();
  const location = useLocation();

  if (isLoading) {
    return <LoadingScreen message="Verifying your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (profile?.status === 'suspended') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#020617] px-4">
        <div className="glass-card max-w-md p-8 text-center">
          <h1 className="text-xl font-bold text-white">Account Suspended</h1>
          <p className="mt-2 text-sm text-slate-300">
            Your SnapCut AI account has been suspended. Please contact support for assistance.
          </p>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { user, profile, isLoading } = useAuthStore();

  if (isLoading) {
    return <LoadingScreen message="Verifying administrator privileges..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (profile?.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }

  return <Outlet />;
}
