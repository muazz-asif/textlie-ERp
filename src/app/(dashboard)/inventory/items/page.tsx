import { createMasterRecordAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney, formatQty } from "@/lib/formatting/money";

export default async function ItemsPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Items" description="Raw materials, yarn, fabric, WIP, finished goods — with optional batch tracking." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader><CardTitle>Add item</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createMasterRecordAction.bind(null, "item")} className="space-y-3">
              <div className="space-y-1"><Label>SKU</Label><Input name="code" required /></div>
              <div className="space-y-1"><Label>Name</Label><Input name="name" required /></div>
              <div className="space-y-1">
                <Label>Type</Label>
                <select name="itemType" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                  {["raw_material","yarn","fabric","dye","chemical","accessory","packing","wip","finished_good","other"].map((t) => (
                    <option key={t} value={t}>{t.replaceAll("_"," ")}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Unit</Label>
                <select name="unitId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                  {store.units.map((u) => <option key={u.id} value={u.id}>{u.code} — {u.name}</option>)}
                </select>
              </div>
              <div className="space-y-1"><Label>Reorder level</Label><Input name="reorderLevel" type="number" step="0.001" defaultValue={0} /></div>
              <div className="space-y-1"><Label>Standard cost</Label><Input name="standardCost" type="number" step="0.01" defaultValue={0} /></div>
              <div className="space-y-1"><Label>Sales price</Label><Input name="salesPrice" type="number" step="0.01" defaultValue={0} /></div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="trackBatch" /> Track batch/lot</label>
              <Button type="submit" className="w-full">Save item</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Item master</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-[var(--muted-foreground)]">
                  <th className="py-2">SKU</th>
                  <th className="py-2">Name</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Unit</th>
                  <th className="py-2 text-right">Reorder</th>
                  <th className="py-2 text-right">Cost</th>
                </tr>
              </thead>
              <tbody>
                {store.items.map((item) => {
                  const unit = store.units.find((u) => u.id === item.unitId);
                  return (
                    <tr key={item.id} className="border-b">
                      <td className="py-2 font-mono">{item.sku}</td>
                      <td className="py-2">{item.name}</td>
                      <td className="py-2">{item.itemType.replaceAll("_", " ")}</td>
                      <td className="py-2">{unit?.code}</td>
                      <td className="py-2 text-right">{formatQty(item.reorderLevel)}</td>
                      <td className="py-2 text-right">{formatMoney(item.standardCost)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
