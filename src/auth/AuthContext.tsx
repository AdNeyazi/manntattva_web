import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, tokenStore, type SignupFields, type User } from "../api";

// ponytail: local UI access only — remove when real login is required everywhere.
const DEV_BYPASS_EMAIL = "admin@manntattva.test";
const DEV_BYPASS_TOKEN = "mt_dev_bypass";
const DEV_BYPASS_USER: User = {
  id: 1,
  email: DEV_BYPASS_EMAIL,
  full_name: "Mann-Tattva Admin",
  phone: null,
  country_code: null,
  role: "admin",
  banner_url: null,
};

function devBypassLogin(email: string): boolean {
  return import.meta.env.DEV && email.trim().toLowerCase() === DEV_BYPASS_EMAIL;
}

function devBypassSession(): boolean {
  return import.meta.env.DEV && tokenStore.get() === DEV_BYPASS_TOKEN;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (fields: SignupFields) => Promise<void>;
  logout: () => Promise<void>;
  replaceUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Only "loading" if there is a saved token to verify.
  const [loading, setLoading] = useState<boolean>(() => Boolean(tokenStore.get()));

  // On first load: if a token is saved, ask the server who we are.
  useEffect(() => {
    const token = tokenStore.get();
    if (!token) return;
    if (devBypassSession()) {
      setUser(DEV_BYPASS_USER);
      setLoading(false);
      return;
    }
    api
      .me()
      .then((d) => setUser(d.user))
      .catch(() => tokenStore.clear()) // expired or revoked token
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    if (devBypassLogin(email)) {
      tokenStore.set(DEV_BYPASS_TOKEN);
      setUser(DEV_BYPASS_USER);
      return;
    }
    const d = await api.login(email, password);
    setUser(d.user);
  }, []);

  const signup = useCallback(async (fields: SignupFields) => {
    const d = await api.signup(fields);
    setUser(d.user);
  }, []);

  const logout = useCallback(async () => {
    if (!devBypassSession()) {
      try { await api.logout(); } catch { /* clear locally even if the server is unreachable */ }
    }
    tokenStore.clear();
    setUser(null);
  }, []);

  const replaceUser = useCallback((next: User) => setUser(next), []);

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, replaceUser }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
