import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";

export default async function UsersPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Users & roles" description="Company membership. Live mode uses Supabase Auth + RLS." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Users</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {store.users.map((u) => {
              const role = store.roles.find((r) => r.id === u.roleId);
              return (
                <div key={u.id} className="rounded-md border border-[var(--border)] p-3 text-sm">
                  <p className="font-medium">{u.fullName}</p>
                  <p className="text-[var(--muted-foreground)]">{u.email} · {role?.name}</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Roles</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {store.roles.map((r) => (
              <div key={r.id} className="rounded-md border border-[var(--border)] px-3 py-2 text-sm">
                <span className="font-mono text-xs text-[var(--muted-foreground)]">{r.code}</span>
                <p className="font-medium">{r.name}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
