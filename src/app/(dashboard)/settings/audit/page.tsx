import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";

export default async function AuditPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Audit trail" description="Sensitive actions with actor and timestamp." />
      <Card>
        <CardHeader><CardTitle>Events</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-[var(--muted-foreground)]">
                <th className="py-2">When</th>
                <th className="py-2">Actor</th>
                <th className="py-2">Action</th>
                <th className="py-2">Entity</th>
              </tr>
            </thead>
            <tbody>
              {store.auditEvents.map((e) => (
                <tr key={e.id} className="border-b">
                  <td className="py-2 whitespace-nowrap">{new Date(e.createdAt).toLocaleString("en-PK")}</td>
                  <td className="py-2">{e.actorName}</td>
                  <td className="py-2">{e.action}</td>
                  <td className="py-2">{e.entityType}{e.entityId ? ` · ${e.entityId.slice(0, 8)}` : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
