import { AuthResponse, AuthSigninRequest, AuthSignupRequest, Folder, Note, User } from "@shared/api";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }
  return (await res.json()) as T;
}

export const api = {
  signup(body: AuthSignupRequest) {
    return json<AuthResponse>("/auth/signup", { method: "POST", body: JSON.stringify(body) });
  },
  signin(body: AuthSigninRequest) {
    return json<AuthResponse>("/auth/signin", { method: "POST", body: JSON.stringify(body) });
  },
  me(token: string) {
    return json<User>("/auth/me", { headers: { Authorization: `Bearer ${token}` } });
  },
  listChildren(token: string) {
    return json<User[]>("/users/children", { headers: { Authorization: `Bearer ${token}` } });
  },
  folders(token: string, userId?: string) {
    const q = userId ? `?userId=${encodeURIComponent(userId)}` : "";
    return json<Folder[]>(`/folders${q}`, { headers: { Authorization: `Bearer ${token}` } });
  },
  createFolder(token: string, payload: Partial<Folder>) {
    return json<Folder>("/folders", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  },
  updateFolder(token: string, id: string, payload: Partial<Folder>) {
    return json<Folder>(`/folders/${id}`, { method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  },
  deleteFolder(token: string, id: string) {
    return json<void>(`/folders/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  },
  notes(token: string, params: { userId?: string; folderId?: string | null } = {}) {
    const usp = new URLSearchParams();
    if (params.userId) usp.set("userId", params.userId);
    if (params.folderId) usp.set("folderId", params.folderId);
    const q = usp.toString();
    return json<Note[]>(`/notes${q ? `?${q}` : ""}`, { headers: { Authorization: `Bearer ${token}` } });
  },
  createNote(token: string, payload: Partial<Note>) {
    return json<Note>("/notes", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  },
  updateNote(token: string, id: string, payload: Partial<Note>) {
    return json<Note>(`/notes/${id}`, { method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  },
  deleteNote(token: string, id: string) {
    return json<void>(`/notes/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  },
};
