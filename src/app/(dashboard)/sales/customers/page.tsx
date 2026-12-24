import { createMasterRecordAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney } from "@/lib/formatting/money";

export default async function CustomersPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Customers" description="Customer directory with credit limits." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader><CardTitle>Add customer</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createMasterRecordAction.bind(null, "customer")} className="space-y-3">
              <div className="space-y-1"><Label>Code</Label><Input name="code" required /></div>
              <div className="space-y-1"><Label>Name</Label><Input name="name" required /></div>
              <div className="space-y-1"><Label>Phone</Label><Input name="phone" /></div>
              <div className="space-y-1"><Label>Email</Label><Input name="email" type="email" /></div>
              <div className="space-y-1"><Label>Credit limit</Label><Input name="creditLimit" type="number" step="0.01" defaultValue={0} /></div>
              <Button type="submit" className="w-full">Save</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Directory</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {store.customers.map((c) => (
              <div key={c.id} className="rounded-md border border-[var(--border)] p-3 text-sm">
                <p className="font-medium">{c.code} — {c.name}</p>
                <p className="text-[var(--muted-foreground)]">
                  {c.phone || "—"} · Credit {formatMoney(c.creditLimit)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
