import { useCallback, useMemo, useState } from "react";
import { ids, load, save } from "@/lib/storage";
import { Folder, Note, User } from "@shared/api";

const LS_NOTES = "kidsnotes_notes";
const LS_FOLDERS = "kidsnotes_folders";

type ById<T extends { id: string }> = Record<string, T>;

interface StoreShape {
  notes: ById<Note>;
  folders: ById<Folder>;
}

function readStore(): StoreShape {
  const notesArr = load<Note[]>(LS_NOTES, []);
  const foldersArr = load<Folder[]>(LS_FOLDERS, []);
  const notes = Object.fromEntries(notesArr.map(n => [n.id, n])) as ById<Note>;
  const folders = Object.fromEntries(foldersArr.map(f => [f.id, f])) as ById<Folder>;
  return { notes, folders };
}

function writeStore(store: StoreShape) {
  save(LS_NOTES, Object.values(store.notes));
  save(LS_FOLDERS, Object.values(store.folders));
}

export function useNotes(user: User) {
  const [store, setStore] = useState<StoreShape>(() => readStore());
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

  const folders = useMemo(() => Object.values(store.folders).filter(f => f.userId === user.id && (f.parentId == null)), [store.folders, user.id]);
  const subfolders = useCallback((parentId: string) => Object.values(store.folders).filter(f => f.userId === user.id && f.parentId === parentId), [store.folders, user.id]);

  const notes = useMemo(() => Object.values(store.notes)
    .filter(n => n.userId === user.id)
    .filter(n => (activeFolder ? n.folderId === activeFolder : true))
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  , [store.notes, user.id, activeFolder]);

  const activeNote = activeNoteId ? store.notes[activeNoteId] ?? null : null;

  const persist = useCallback((next: StoreShape) => {
    setStore(next);
    writeStore(next);
  }, []);

  const createFolder = useCallback((name: string, parentId: string | null = null) => {
    const f: Folder = { id: ids.uid(), userId: user.id, name, parentId, createdAt: new Date().toISOString() };
    const next = { ...store, folders: { ...store.folders, [f.id]: f } };
    persist(next);
    return f;
  }, [persist, store, user.id]);

  const renameFolder = useCallback((id: string, name: string) => {
    const f = store.folders[id];
    if (!f) return;
    const next = { ...store, folders: { ...store.folders, [id]: { ...f, name } } };
    persist(next);
  }, [persist, store]);

  const deleteFolder = useCallback((id: string) => {
    const { [id]: _, ...rest } = store.folders;
    const notesRest = Object.fromEntries(Object.values(store.notes).filter(n => n.folderId !== id).map(n => [n.id, n])) as ById<Note>;
    persist({ notes: notesRest, folders: rest });
    if (activeFolder === id) setActiveFolder(null);
  }, [persist, store, activeFolder]);

  const createNote = useCallback((title = "Untitled", content = "") => {
    const n: Note = { id: ids.uid(), userId: user.id, folderId: activeFolder, title, content, type: "text", tags: [], checklist: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    const next = { ...store, notes: { ...store.notes, [n.id]: n } };
    persist(next);
    setActiveNoteId(n.id);
    return n;
  }, [persist, store, user.id, activeFolder]);

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    const cur = store.notes[id];
    if (!cur) return;
    const n = { ...cur, ...patch, updatedAt: new Date().toISOString() } as Note;
    const next = { ...store, notes: { ...store.notes, [id]: n } };
    persist(next);
  }, [persist, store]);

  const deleteNote = useCallback((id: string) => {
    const { [id]: _, ...rest } = store.notes;
    persist({ ...store, notes: rest });
    if (activeNoteId === id) setActiveNoteId(null);
  }, [persist, store, activeNoteId]);

  return {
    folders,
    subfolders,
    notes,
    activeFolder,
    setActiveFolder,
    activeNote,
    setActiveNoteId,
    createFolder,
    renameFolder,
    deleteFolder,
    createNote,
    updateNote,
    deleteNote,
  };
}
