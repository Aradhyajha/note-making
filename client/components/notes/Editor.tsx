import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useEffect, useMemo, useState } from "react";
import { ChecklistItem, Note } from "@shared/api";
import { X, Plus, CheckSquare, Type, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

export function Editor({
  note,
  onChange,
  onSave,
  onDelete,
  readOnly,
}: {
  note: Note;
  onChange: (patch: Partial<Note>) => void;
  onSave: () => void;
  onDelete: () => void;
  readOnly?: boolean;
}) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [tagInput, setTagInput] = useState("");
  const [items, setItems] = useState<ChecklistItem[]>(note.checklist || []);
  const isChecklist = note.type === "checklist";

  useEffect(() => setTitle(note.title), [note.title]);
  useEffect(() => setContent(note.content), [note.content]);
  useEffect(() => setItems(note.checklist || []), [note.checklist]);

  useEffect(() => {
    const id = setTimeout(() => onChange({ title }), 300);
    return () => clearTimeout(id);
  }, [title]);

  useEffect(() => {
    const id = setTimeout(() => onChange({ content }), 300);
    return () => clearTimeout(id);
  }, [content]);

  useEffect(() => {
    const id = setTimeout(() => onChange({ checklist: items }), 200);
    return () => clearTimeout(id);
  }, [items]);

  const addTag = () => {
    const v = tagInput.trim();
    if (!v) return;
    const next = Array.from(new Set([...(note.tags || []), v]));
    onChange({ tags: next });
    setTagInput("");
  };

  const removeTag = (t: string) => {
    const next = (note.tags || []).filter((x) => x !== t);
    onChange({ tags: next });
  };

  const addItem = () => {
    const newItem: ChecklistItem = { id: crypto.randomUUID(), text: "", done: false };
    setItems((arr) => [...arr, newItem]);
  };

  const updateItem = (id: string, patch: Partial<ChecklistItem>) => {
    setItems((arr) => arr.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const removeItem = (id: string) => {
    setItems((arr) => arr.filter((it) => it.id !== id));
  };

  return (
    <div className="h-full flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-md border p-1">
          <button
            type="button"
            disabled={readOnly}
            onClick={() => onChange({ type: "text" })}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-sm ${!isChecklist ? 'bg-secondary' : ''}`}
          >
            <Type className="h-4 w-4" /> Text
          </button>
          <button
            type="button"
            disabled={readOnly}
            onClick={() => onChange({ type: "checklist" })}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-sm ${isChecklist ? 'bg-secondary' : ''}`}
          >
            <CheckSquare className="h-4 w-4" /> Checklist
          </button>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <Button type="button" onClick={() => { onChange({ title, content, checklist: items }); toast.success("Saved"); onSave(); }} disabled={readOnly}>
            <Save className="h-4 w-4 mr-2"/> Save
          </Button>
          <Input
            placeholder="Add tag"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault();
                addTag();
              }
            }}
            disabled={readOnly}
            className="h-9 w-40"
          />
          <Button size="sm" type="button" onClick={addTag} disabled={readOnly}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(note.tags || []).map((t) => (
          <Badge key={t} variant="secondary" className="flex items-center gap-1">
            {t}
            {!readOnly && (
              <button type="button" aria-label={`Remove ${t}`} onClick={() => removeTag(t)} className="ml-1 text-muted-foreground hover:text-foreground">
                <X className="h-3 w-3" />
              </button>
            )}
          </Badge>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <Input className="flex-1 text-xl h-12 font-semibold" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} disabled={readOnly} />
        {!readOnly && (
          <Button type="button" variant="destructive" onClick={() => onDelete()}>
            <Trash2 className="h-4 w-4 mr-2"/> Delete
          </Button>
        )}
      </div>

      {isChecklist ? (
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="space-y-2">
            {items.map((it) => (
              <div key={it.id} className="flex items-center gap-2">
                <input type="checkbox" className="h-5 w-5" checked={it.done} onChange={(e) => updateItem(it.id, { done: e.target.checked })} disabled={readOnly} />
                <Input value={it.text} onChange={(e) => updateItem(it.id, { text: e.target.value })} placeholder="List item" disabled={readOnly} />
                {!readOnly && (
                  <button type="button" onClick={() => removeItem(it.id)} className="text-muted-foreground hover:text-destructive"><X className="h-4 w-4"/></button>
                )}
              </div>
            ))}
          </div>
          {!readOnly && (
            <Button type="button" className="mt-3" onClick={addItem}>
              <Plus className="h-4 w-4"/> Add item
            </Button>
          )}
        </div>
      ) : (
        <Textarea className="flex-1 resize-none min-h-[400px]" placeholder="Start writing..." value={content} onChange={(e) => setContent(e.target.value)} disabled={readOnly} />
      )}
    </div>
  );
}
