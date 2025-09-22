import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Header from "@/components/Header";
import { Editor } from "@/components/notes/Editor";
import { FolderTree } from "@/components/notes/FolderTree";
import { NoteList } from "@/components/notes/NoteList";
import { useAuth } from "@/hooks/useAuth";
import { useNotes } from "@/hooks/useNotes";
import { Role, User } from "@shared/api";
import { useMemo, useState } from "react";
import { Pencil, Eye, EyeOff, Sparkles } from "lucide-react";

export default function Index() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8F0] to-[#F2F6FF]">
      <Header />
      <main className="container mx-auto py-10">
        {user ? <Dashboard user={user} /> : <Landing />}
      </main>
    </div>
  );
}

function Landing() {
  const [page, setPage] = useState<'signin' | 'signup'>('signin');
  const [role, setRole] = useState<Role>('child');
  return (
    <div className="min-h-[70vh] grid place-items-center">
      <div className="w-full max-w-md rounded-3xl border bg-white p-8 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.25)]">
        <div className="mx-auto mb-6 grid place-items-center">
          <div className="mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Note-Making</h1>
          <p className="mt-1 text-center text-muted-foreground">Safe note-taking for children and parents</p>
        </div>
        {page === 'signin' ? (
          <AuthSignIn onSwitch={() => setPage('signup')} />
        ) : (
          <AuthSignUp role={role} setRole={setRole} onSwitch={() => setPage('signin')} />
        )}
      </div>
    </div>
  );
}

function AuthSignIn({ onSwitch }: { onSwitch: () => void }) {
  const { signin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await signin(email, password);
    } catch (e: any) {
      setErr(e.message || 'Invalid credentials');
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-2">
        <Label>Email</Label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-blue-50 border-blue-200 focus-visible:ring-indigo-400" />
      </div>
      <div className="grid gap-2">
        <Label>Password</Label>
        <div className="relative">
          <Input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required className="pr-10 bg-blue-50 border-blue-200 focus-visible:ring-indigo-400" />
          <button type="button" aria-label="Toggle password visibility" onClick={() => setShow(s => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {show ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}
          </button>
        </div>
      </div>
      {err && <div className="text-sm text-destructive">{err}</div>}
      <Button type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600">
        <span className="inline-flex items-center gap-2"><span className="text-lg">↘</span> Sign In</span>
      </Button>
      <div className="text-center text-sm text-blue-700">
        Don’t have an account? <button type="button" onClick={onSwitch} className="font-semibold hover:underline">Sign Up</button>
      </div>
    </form>
  );
}

function AuthSignUp({ role, setRole, onSwitch }: { role: Role; setRole: (r: Role) => void; onSwitch: () => void }) {
  const { signup } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    try {
      await signup(name, email, password, role);
    } catch (e: any) {
      setErr(e.message || 'Something went wrong');
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="grid gap-2">
        <Label>Name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required className="bg-blue-50 border-blue-200 focus-visible:ring-indigo-400" />
      </div>
      <div className="grid gap-2">
        <Label>Email</Label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="bg-blue-50 border-blue-200 focus-visible:ring-indigo-400" />
      </div>
      <div className="grid gap-2">
        <Label>Password</Label>
        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="bg-blue-50 border-blue-200 focus-visible:ring-indigo-400" />
      </div>
      <div className="grid gap-1">
        <Label>I am a</Label>
        <div className="flex gap-2">
          <Button type="button" variant={role==='child'? 'default':'secondary'} onClick={() => setRole('child')}>Child</Button>
          <Button type="button" variant={role==='parent'? 'default':'secondary'} onClick={() => setRole('parent')}>Parent</Button>
        </div>
      </div>
      {err && <div className="text-sm text-destructive">{err}</div>}
      <Button type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600">Create Account</Button>
      <div className="text-center text-sm text-blue-700">
        Already have an account? <button type="button" onClick={onSwitch} className="font-semibold hover:underline">Sign In</button>
      </div>
    </form>
  );
}

function Dashboard({ user }: { user: User }) {
  const isParent = user.role === 'parent';
  const [selectedChild, setSelectedChild] = useState<User | null>(null);

  const childCandidates = useMemo(() => {
    const users = JSON.parse(localStorage.getItem("kidsnotes_users") || "[]") as User[];
    return users.filter(u => u.role === 'child');
  }, []);

  const owner = isParent ? (selectedChild || childCandidates[0] || user) : user;
  const notesHook = useNotes(owner);
  const { activeNote, updateNote, createNote, notes, folders, setActiveFolder, activeFolder } = notesHook;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-3 space-y-6">
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">{isParent ? 'Choose a child' : 'Your space'}</h3>
          </div>
          {isParent ? (
            <select className="w-full rounded-md border bg-background px-3 py-2" value={owner?.id} onChange={(e) => setSelectedChild(childCandidates.find(c => c.id === e.target.value) || null)}>
              {childCandidates.length === 0 && <option>No child accounts found</option>}
              {childCandidates.map((c) => (
                <option key={c.id} value={c.id}>{c.name} — {c.email}</option>
              ))}
            </select>
          ) : (
            <div className="text-sm text-muted-foreground">Signed in as <span className="font-medium text-foreground">{user.name}</span></div>
          )}
        </div>
        <div className="rounded-xl border bg-white p-4 shadow-sm">
          <FolderTree
            folders={folders}
            onCreate={(name) => notesHook.createFolder(name)}
            onSelect={(id) => setActiveFolder(id)}
            selectedId={activeFolder}
            canEdit={!isParent}
          />
        </div>
      </div>
      <div className="lg:col-span-4 rounded-xl border bg-white p-4 shadow-sm h-[70vh] flex flex-col">
        <NoteList
          notes={notes}
          onSelect={(id) => notesHook.setActiveNoteId(id)}
          selectedId={activeNote?.id || null}
          onCreate={() => createNote()}
          canEdit={!isParent}
        />
      </div>
      <div className="lg:col-span-5 rounded-xl border bg-white p-4 shadow-sm h-[70vh]">
        {!activeNote ? (
          <div className="h-full grid place-items-center text-muted-foreground">Select a note to begin</div>
        ) : (
          <Editor
            note={activeNote}
            onChange={(v) => updateNote(activeNote.id, v)}
            onSave={() => createNote()}
            onDelete={() => {
              if (confirm('Delete this note?')) {
                notesHook.deleteNote(activeNote.id);
              }
            }}
            readOnly={isParent}
          />
        )}
      </div>
    </div>
  );
}

function PreviewCard() {
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">KN</div>
        <div>
          <div className="font-bold leading-tight">Note-Making Demo</div>
          <div className="text-xs text-muted-foreground">Child edits · Parent views</div>
        </div>
      </div>
      <div className="rounded-xl border bg-gradient-to-br from-primary/10 to-amber-100 p-4">
        <div className="text-sm text-muted-foreground">Parent cannot edit</div>
        <div className="mt-2 rounded-lg bg-white p-3 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold"><Eye className="h-4 w-4"/> Read-only view</div>
          <div className="mt-2 text-sm text-muted-foreground">Notes are visible but locked.</div>
        </div>
      </div>
    </div>
  );
}
