import { createMasterRecordAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";

export default async function WarehousesPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Warehouses" description="Stores and locations for stock movements." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader><CardTitle>Add warehouse</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createMasterRecordAction.bind(null, "warehouse")} className="space-y-3">
              <div className="space-y-1"><Label>Code</Label><Input name="code" required /></div>
              <div className="space-y-1"><Label>Name</Label><Input name="name" required /></div>
              <div className="space-y-1"><Label>Address</Label><Input name="address" /></div>
              <Button type="submit" className="w-full">Save</Button>
            </ActionForm>
            <ActionForm action={createMasterRecordAction.bind(null, "unit")} className="mt-6 space-y-3 border-t border-[var(--border)] pt-4">
              <p className="text-sm font-medium">Add unit of measure</p>
              <div className="space-y-1"><Label>Code</Label><Input name="code" placeholder="KG" required /></div>
              <div className="space-y-1"><Label>Name</Label><Input name="name" placeholder="Kilogram" required /></div>
              <Button type="submit" variant="outline" className="w-full">Save unit</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Warehouses</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {store.warehouses.map((w) => (
                <div key={w.id} className="rounded-md border border-[var(--border)] p-3 text-sm">
                  <p className="font-medium">{w.code} — {w.name}</p>
                  <p className="text-[var(--muted-foreground)]">{w.address || "No address"}</p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Units</CardTitle></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {store.units.map((u) => (
                <span key={u.id} className="rounded-md border border-[var(--border)] px-2.5 py-1 text-sm">{u.code} · {u.name}</span>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
