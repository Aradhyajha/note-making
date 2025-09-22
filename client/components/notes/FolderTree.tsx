import { Folder as FolderIcon, FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export function FolderTree({
  folders,
  onCreate,
  onSelect,
  selectedId,
  canEdit,
}: {
  folders: { id: string; name: string }[];
  onCreate: (name: string) => void;
  onSelect: (id: string | null) => void;
  selectedId: string | null;
  canEdit: boolean;
}) {
  const [newName, setNewName] = useState("");
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Folders</h3>
        <Button size="sm" variant="ghost" disabled={!canEdit} onClick={() => {
          const n = newName.trim() || "New Folder";
          onCreate(n);
          setNewName("");
        }}>
          <FolderPlus className="h-4 w-4" />
        </Button>
      </div>
      <div className="space-y-1">
        <button onClick={() => onSelect(null)} className={`w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent ${selectedId==null? 'bg-accent text-accent-foreground':'text-muted-foreground'}`}>
          <FolderIcon className="h-4 w-4"/>
          All Notes
        </button>
        {folders.map((f) => (
          <button key={f.id} onClick={() => onSelect(f.id)} className={`w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-left hover:bg-accent ${selectedId===f.id? 'bg-accent text-accent-foreground':'text-muted-foreground'}`}>
            <FolderIcon className="h-4 w-4"/>
            {f.name}
          </button>
        ))}
      </div>
      <div className="mt-3">
        <Input placeholder="Folder name" value={newName} onChange={(e) => setNewName(e.target.value)} disabled={!canEdit} />
      </div>
    </div>
  );
}
