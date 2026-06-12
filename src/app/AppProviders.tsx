import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { Auth0Provider } from "@auth0/auth0-react";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { WorkspaceProvider } from "@/contexts/WorkspaceContext";
import { useAuth } from "@/hooks/useAuth";
import { auth0Config, isAuth0Configured } from "@/services/auth0-config";

const WorkspaceGate = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  return <WorkspaceProvider user={user}>{children}</WorkspaceProvider>;
};

const InnerProviders = ({ children }: { children: ReactNode }) => (
  <ThemeProvider>
    <AuthProvider>
      <ToastProvider>
        <WorkspaceGate>{children}</WorkspaceGate>
      </ToastProvider>
    </AuthProvider>
  </ThemeProvider>
);

export const AppProviders = ({ children }: { children: ReactNode }) => (
  <BrowserRouter>
    {isAuth0Configured ? (
      <Auth0Provider
        domain={auth0Config.domain}
        clientId={auth0Config.clientId}
        authorizationParams={{
          redirect_uri: window.location.origin,
          ...(auth0Config.audience ? { audience: auth0Config.audience } : {}),
        }}
      >
        <InnerProviders>{children}</InnerProviders>
      </Auth0Provider>
    ) : (
      <InnerProviders>{children}</InnerProviders>
    )}
  </BrowserRouter>
);
