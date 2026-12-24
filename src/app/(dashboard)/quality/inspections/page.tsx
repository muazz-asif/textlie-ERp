import { createQualityInspectionAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";

export default async function QualityPage() {
  const store = getDemoStore();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div>
      <PageHeader title="Quality inspections" description="Incoming, in-process, and final checks linked to items/batches." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader><CardTitle>Record inspection</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createQualityInspectionAction} className="space-y-3">
              <div className="space-y-1">
                <Label>Type</Label>
                <select name="inspectionType" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                  <option value="incoming">Incoming</option>
                  <option value="in_process">In process</option>
                  <option value="final">Final</option>
                </select>
              </div>
              <div className="space-y-1"><Label>Date</Label><Input name="inspectionDate" type="date" defaultValue={today} /></div>
              <div className="space-y-1">
                <Label>Item</Label>
                <select name="itemId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                  {store.items.map((i) => <option key={i.id} value={i.id}>{i.sku}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Result</Label>
                <select name="result" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                  {["pending","passed","failed","hold","rework"].map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="space-y-1"><Label>Notes</Label><Input name="defectNotes" /></div>
              <Button type="submit" className="w-full">Save</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Inspections</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {store.qualityInspections.map((qc) => {
              const item = store.items.find((i) => i.id === qc.itemId);
              return (
                <div key={qc.id} className="rounded-md border border-[var(--border)] p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{qc.inspectionNumber}</p>
                    <StatusBadge status={qc.result} />
                  </div>
                  <p className="text-[var(--muted-foreground)]">
                    {qc.inspectionType.replaceAll("_", " ")} · {item?.sku} · {qc.inspectionDate}
                  </p>
                  {qc.defectNotes ? <p className="mt-1">{qc.defectNotes}</p> : null}
                </div>
              );
            })}
            {store.qualityInspections.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No inspections recorded.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
