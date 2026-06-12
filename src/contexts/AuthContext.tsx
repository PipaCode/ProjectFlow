import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth0 } from "@auth0/auth0-react";
import { isAuth0Configured } from "@/services/auth0-config";
import {
  localAuthService,
  mapAuth0User,
  persistLocalSession,
} from "@/services/auth-service";
import type { AppUser, LoginFormValues, RegisterFormValues } from "@/types";

// ---------------------------------------------------------------------------
// Context shape
// ---------------------------------------------------------------------------

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isAuth0: boolean;
  login: (values: LoginFormValues) => Promise<void>;
  register: (values: RegisterFormValues) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ---------------------------------------------------------------------------
// Auth0 provider branch
// ---------------------------------------------------------------------------

const Auth0Branch = ({ children }: { children: ReactNode }) => {
  const {
    user: auth0User,
    isLoading,
    loginWithRedirect,
    logout: auth0Logout,
  } = useAuth0();

  const user = useMemo(
    () => (auth0User ? mapAuth0User(auth0User) : null),
    [auth0User],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading: isLoading,
      isAuth0: true,

      // Auth0 uses redirect-based login; calling login() kicks off the flow.
      login: async () => {
        await loginWithRedirect({
          appState: { returnTo: "/dashboard" },
        });
      },

      // Auth0 handles registration via the Universal Login page.
      register: async () => {
        await loginWithRedirect({
          authorizationParams: { screen_hint: "signup" },
          appState: { returnTo: "/dashboard" },
        });
      },

      logout: async () => {
        persistLocalSession(null);
        await auth0Logout({ logoutParams: { returnTo: window.location.origin } });
      },

      // Auth0 manages password-reset through the Universal Login page.
      resetPassword: async () => {
        await loginWithRedirect({
          authorizationParams: { screen_hint: "forgot-password" } as Record<string, string>,
          appState: { returnTo: "/dashboard" },
        });
      },
    }),
    [user, isLoading, loginWithRedirect, auth0Logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ---------------------------------------------------------------------------
// Local fallback branch (demo mode)
// ---------------------------------------------------------------------------

const LocalBranch = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = localAuthService.observeSession((sessionUser) => {
      setUser(sessionUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuth0: false,
      login: async (values: LoginFormValues) => {
        const sessionUser = await localAuthService.login(
          values.email,
          values.password,
        );
        setUser(sessionUser);
      },
      register: async (values: RegisterFormValues) => {
        const sessionUser = await localAuthService.register(values);
        setUser(sessionUser);
      },
      logout: async () => {
        await localAuthService.logout();
        setUser(null);
      },
      resetPassword: async (email: string) => {
        await localAuthService.resetPassword(email);
      },
    }),
    [loading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ---------------------------------------------------------------------------
// Public provider — picks the right branch automatically
// ---------------------------------------------------------------------------

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  if (isAuth0Configured) {
    return <Auth0Branch>{children}</Auth0Branch>;
  }
  return <LocalBranch>{children}</LocalBranch>;
};

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext deve ser usado dentro de AuthProvider");
  }
  return context;
};
