import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, NotebookPen } from "lucide-react";

export default function Header() {
  const { user, signout } = useAuth();
  return (
    <header className="sticky top-0 z-30 w-full border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60 dark:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between">
        <a href="/" className="flex items-center gap-2 font-extrabold text-xl">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm"><NotebookPen className="h-5 w-5"/></span>
          <span>Note-Making</span>
        </a>
        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{user.name}</span>
              <span className="mx-2">·</span>
              <span className="capitalize">{user.role}</span>
            </div>
          )}
          {user && (
            <Button variant="secondary" onClick={signout}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
