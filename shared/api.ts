/**
 * Shared types for the note making app
 */

export type Role = "child" | "parent";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Folder {
  id: string;
  userId: string;
  name: string;
  parentId?: string | null;
  createdAt: string;
}

export type NoteType = "text" | "checklist";

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Note {
  id: string;
  userId: string;
  folderId?: string | null;
  title: string;
  content: string;
  type: NoteType;
  tags: string[];
  checklist?: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthSignupRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface AuthSigninRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
