import { signOutAction } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import type { AppSession } from "@/lib/auth/session";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function Topbar({ session, title }: { session: AppSession; title: string }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/95 px-4 backdrop-blur">
      <div>
        <h2 className="text-sm font-semibold sm:text-base">{title}</h2>
        <p className="text-xs text-[var(--muted-foreground)]">
          {session.roleName} · {session.currencyCode} · {session.timezone}
          {session.demo ? " · Demo mode" : ""}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <span className="hidden text-sm text-[var(--muted-foreground)] sm:inline">{session.fullName}</span>
        <form action={signOutAction}>
          <Button type="submit" variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
