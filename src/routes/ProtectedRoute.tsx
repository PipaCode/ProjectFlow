import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export const ProtectedRoute = () => {
  const { user, loading, isAuth0 } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        A carregar workspace...
      </div>
    );
  }

  if (!user) {
    // In Auth0 mode the redirect loop is handled by Auth0Provider itself;
    // for local mode we navigate to /login as before.
    if (!isAuth0) {
      return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }
    // Auth0: show a minimal loading state while the SDK resolves the session
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        A autenticar...
      </div>
    );
  }

  return <Outlet />;
};
