import { readDatabase, writeDatabase } from "@/services/local-database";
import { defaultCredentials } from "@/constants/mock-data";
import type { AppUser } from "@/types";

// ---------------------------------------------------------------------------
// Helpers for the local (demo) session fallback
// ---------------------------------------------------------------------------

const SESSION_KEY = "projectflow-session";

export const persistLocalSession = (user: AppUser | null) => {
  if (typeof window === "undefined") return;
  if (user) {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(SESSION_KEY);
  }
  window.dispatchEvent(new StorageEvent("storage", { key: SESSION_KEY }));
};

export const getLocalSession = (): AppUser | null => {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as AppUser) : null;
};

// ---------------------------------------------------------------------------
// Map an Auth0 user object to our AppUser shape
// ---------------------------------------------------------------------------

export const mapAuth0User = (auth0User: {
  sub?: string;
  name?: string;
  email?: string;
  picture?: string;
  [key: string]: unknown;
}): AppUser => ({
  id: auth0User.sub ?? crypto.randomUUID(),
  name: auth0User.name ?? auth0User.email?.split("@")[0] ?? "Utilizador",
  email: auth0User.email ?? "",
  avatarUrl: auth0User.picture ?? undefined,
  role: "collaborator",
  title: "Membro da Equipa",
  isActive: true,
  weeklyCapacity: 40,
  timezone: "Africa/Luanda",
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

// ---------------------------------------------------------------------------
// Local-only fallback auth service (used when Auth0 is NOT configured)
// ---------------------------------------------------------------------------

export const localAuthService = {
  async login(email: string, password: string): Promise<AppUser> {
    const database = readDatabase();
    const user = database.users.find(
      (item) => item.email.toLowerCase() === email.toLowerCase(),
    );

    if (
      !user ||
      email.toLowerCase() !== defaultCredentials.email ||
      password !== defaultCredentials.password
    ) {
      throw new Error(
        "Credenciais inválidas. Use admin@projectflow.ao / ProjectFlow@123 para a demo.",
      );
    }

    persistLocalSession(user);
    return user;
  },

  async register(values: {
    name: string;
    email: string;
    password: string;
    title: string;
  }): Promise<AppUser> {
    const database = readDatabase();
    if (
      database.users.some(
        (item) => item.email.toLowerCase() === values.email.toLowerCase(),
      )
    ) {
      throw new Error("Já existe uma conta com este e-mail.");
    }

    const user: AppUser = {
      id: crypto.randomUUID(),
      name: values.name,
      email: values.email,
      role: "collaborator",
      title: values.title,
      isActive: true,
      weeklyCapacity: 40,
      timezone: "Africa/Luanda",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    database.users.unshift(user);
    writeDatabase(database);
    persistLocalSession(user);
    return user;
  },

  async logout(): Promise<void> {
    persistLocalSession(null);
  },

  async resetPassword(email: string): Promise<void> {
    const exists = readDatabase().users.some(
      (item) => item.email.toLowerCase() === email.toLowerCase(),
    );
    if (!exists) {
      throw new Error("Não foi encontrada nenhuma conta com este e-mail.");
    }
  },

  observeSession(callback: (user: AppUser | null) => void): () => void {
    callback(getLocalSession());
    const onStorage = () => callback(getLocalSession());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  },
};
