import { createSalesOrderAction, dispatchAndInvoiceAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney, formatQty } from "@/lib/formatting/money";

export default async function SalesOrdersPage() {
  const store = getDemoStore();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div>
      <PageHeader title="Sales orders" description="Confirm orders, then dispatch and invoice (issues stock)." />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <Card>
          <CardHeader><CardTitle>Create order</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createSalesOrderAction} className="space-y-3">
              <div className="space-y-1">
                <Label>Customer</Label>
                <select name="customerId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm" required>
                  {store.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Item</Label>
                <select name="itemId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm" required>
                  {store.items.map((i) => <option key={i.id} value={i.id}>{i.sku} — {i.name}</option>)}
                </select>
              </div>
              <div className="space-y-1"><Label>Date</Label><Input name="orderDate" type="date" defaultValue={today} /></div>
              <div className="space-y-1"><Label>Qty</Label><Input name="quantity" type="number" step="0.001" defaultValue={50} required /></div>
              <div className="space-y-1"><Label>Unit price</Label><Input name="unitPrice" type="number" step="0.01" defaultValue={180} required /></div>
              <Button type="submit" className="w-full">Create order</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Orders</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {store.salesOrders.map((so) => {
              const customer = store.customers.find((c) => c.id === so.customerId);
              return (
                <div key={so.id} className="rounded-md border border-[var(--border)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{so.soNumber}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{customer?.name} · {so.orderDate}</p>
                    </div>
                    <StatusBadge status={so.status} />
                  </div>
                  <p className="mt-2 text-sm">
                    {so.lines.map((l) => {
                      const item = store.items.find((i) => i.id === l.itemId);
                      return `${item?.sku} × ${formatQty(l.quantity)}`;
                    }).join(", ")} · {formatMoney(so.totalAmount)}
                  </p>
                  {so.status !== "invoiced" && so.status !== "cancelled" ? (
                    <ActionForm action={dispatchAndInvoiceAction.bind(null, so.id)} className="mt-3">
                      <Button type="submit" size="sm">Dispatch & invoice</Button>
                    </ActionForm>
                  ) : null}
                </div>
              );
            })}
            {store.salesOrders.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No sales orders yet.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
