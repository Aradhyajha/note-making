import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import { load, save } from "@/lib/storage";
import { Role, User } from "@shared/api";

interface AuthState {
  user: User | null;
  token: string | null;
}

interface AuthContextValue extends AuthState {
  signin(email: string, password: string): Promise<void>;
  signup(name: string, email: string, password: string, role: Role): Promise<void>;
  signout(): void;
}

const AuthCtx = createContext<AuthContextValue | null>(null);

const LS_USERS = "kidsnotes_users";
const LS_SESSION = "kidsnotes_session";

interface LocalUser extends User { passwordHash: string }

async function sha256(text: string) {
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [state, setState] = useState<AuthState>(() => load<AuthState>(LS_SESSION, { user: null, token: null }));

  const signout = useCallback(() => {
    setState({ user: null, token: null });
    save(LS_SESSION, { user: null, token: null });
  }, []);

  const tryRemoteSignin = useCallback(async (email: string, password: string) => {
    const res = await api.signin({ email, password });
    setState({ user: res.user, token: res.access_token });
    save(LS_SESSION, { user: res.user, token: res.access_token });
  }, []);

  const tryRemoteSignup = useCallback(async (name: string, email: string, password: string, role: Role) => {
    const res = await api.signup({ name, email, password, role });
    setState({ user: res.user, token: res.access_token });
    save(LS_SESSION, { user: res.user, token: res.access_token });
  }, []);

  const signin = useCallback(async (email: string, password: string) => {
    try {
      await tryRemoteSignin(email, password);
      return;
    } catch {
      const users = load<LocalUser[]>(LS_USERS, []);
      const ph = await sha256(password);
      const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.passwordHash === ph);
      if (!found) throw new Error("Invalid credentials");
      setState({ user: found, token: "dev-local" });
      save(LS_SESSION, { user: found, token: "dev-local" });
    }
  }, [tryRemoteSignin]);

  const signup = useCallback(async (name: string, email: string, password: string, role: Role) => {
    try {
      await tryRemoteSignup(name, email, password, role);
      return;
    } catch {
      const users = load<LocalUser[]>(LS_USERS, []);
      if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) throw new Error("Email already registered");
      const newUser: LocalUser = { id: crypto.randomUUID(), name, email, role, passwordHash: await sha256(password) };
      users.push(newUser);
      save(LS_USERS, users);
      setState({ user: newUser, token: "dev-local" });
      save(LS_SESSION, { user: newUser, token: "dev-local" });
    }
  }, [tryRemoteSignup]);

  useEffect(() => {
    const s = load<AuthState>(LS_SESSION, { user: null, token: null });
    if (s.user) setState(s);
  }, []);

  const value = useMemo(() => ({ ...state, signin, signup, signout }), [state, signin, signup, signout]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
