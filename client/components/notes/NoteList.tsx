import { FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NoteList({
  notes,
  onSelect,
  selectedId,
  onCreate,
  canEdit,
}: {
  notes: { id: string; title: string; updatedAt: string; tags?: string[] }[];
  onSelect: (id: string) => void;
  selectedId: string | null;
  onCreate: () => void;
  canEdit: boolean;
}) {
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Notes</h3>
        <Button size="sm" onClick={onCreate} disabled={!canEdit}>
          <Plus className="h-4 w-4" />
          New
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        {notes.map((n) => (
          <button key={n.id} onClick={() => onSelect(n.id)} className={`w-full rounded-md px-2 py-2 text-left hover:bg-accent flex items-start gap-2 ${selectedId===n.id? 'bg-accent text-accent-foreground':''}`}>
            <FileText className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <div>
              <div className="font-medium line-clamp-1">{n.title || 'Untitled'}</div>
              <div className="mt-0.5 flex flex-wrap gap-1">
                {(n.tags || []).slice(0,3).map(tag => (
                  <span key={tag} className="rounded bg-secondary px-1.5 py-0.5 text-[10px] text-muted-foreground">{tag}</span>
                ))}
              </div>
              <div className="text-xs text-muted-foreground">{new Date(n.updatedAt).toLocaleString()}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
