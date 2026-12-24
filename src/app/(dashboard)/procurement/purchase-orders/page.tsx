import { createPurchaseOrderAction, receiveAgainstPOAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney, formatQty } from "@/lib/formatting/money";

export default async function PurchaseOrdersPage() {
  const store = getDemoStore();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div>
      <PageHeader title="Purchase orders" description="Approve POs, then receive into stock via GRN." />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader><CardTitle>Create PO</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createPurchaseOrderAction} className="space-y-3">
              <div className="space-y-1">
                <Label>Supplier</Label>
                <select name="supplierId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm" required>
                  {store.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Item</Label>
                <select name="itemId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm" required>
                  {store.items.map((i) => <option key={i.id} value={i.id}>{i.sku} — {i.name}</option>)}
                </select>
              </div>
              <div className="space-y-1"><Label>Date</Label><Input name="orderDate" type="date" defaultValue={today} /></div>
              <div className="space-y-1"><Label>Qty</Label><Input name="quantity" type="number" step="0.001" defaultValue={100} required /></div>
              <div className="space-y-1"><Label>Unit price</Label><Input name="unitPrice" type="number" step="0.01" defaultValue={850} required /></div>
              <Button type="submit" className="w-full">Create & approve</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Orders</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {store.purchaseOrders.map((po) => {
              const supplier = store.suppliers.find((s) => s.id === po.supplierId);
              return (
                <div key={po.id} className="rounded-md border border-[var(--border)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{po.poNumber}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{supplier?.name} · {po.orderDate}</p>
                    </div>
                    <StatusBadge status={po.status} />
                  </div>
                  <p className="mt-2 text-sm">
                    {po.lines.map((l) => {
                      const item = store.items.find((i) => i.id === l.itemId);
                      return `${item?.sku} × ${formatQty(l.quantity)} @ ${formatMoney(l.unitPrice)}`;
                    }).join(", ")}
                  </p>
                  <p className="mt-1 text-sm font-medium">{formatMoney(po.totalAmount)}</p>
                  {po.status !== "received" && po.status !== "cancelled" ? (
                    <ActionForm action={receiveAgainstPOAction.bind(null, po.id)} className="mt-3">
                      <Button type="submit" size="sm">Receive into stock</Button>
                    </ActionForm>
                  ) : null}
                </div>
              );
            })}
            {store.purchaseOrders.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No purchase orders yet.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
