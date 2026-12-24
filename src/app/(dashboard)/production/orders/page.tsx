import { completeProductionAction, createProductionOrderAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatQty } from "@/lib/formatting/money";

export default async function ProductionOrdersPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Production / work orders" description="Consume BOM materials, record output, update WIP/finished stock." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader><CardTitle>Release order</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createProductionOrderAction} className="space-y-3">
              <div className="space-y-1">
                <Label>BOM</Label>
                <select name="bomId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm" required>
                  {store.boms.map((b) => <option key={b.id} value={b.id}>{b.code} — {b.name}</option>)}
                </select>
              </div>
              <div className="space-y-1"><Label>Planned qty</Label><Input name="plannedQty" type="number" step="0.001" defaultValue={100} required /></div>
              <Button type="submit" className="w-full">Release</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Orders</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {store.productionOrders.map((order) => {
              const item = store.items.find((i) => i.id === order.finishedItemId);
              return (
                <div key={order.id} className="rounded-md border border-[var(--border)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {item?.sku} · planned {formatQty(order.plannedQty)} · {order.processStage || "general"}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  {order.status !== "completed" && order.status !== "cancelled" ? (
                    <ActionForm action={completeProductionAction.bind(null, order.id)} className="mt-3">
                      <Button type="submit" size="sm">Complete (consume + output)</Button>
                    </ActionForm>
                  ) : (
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                      Completed {formatQty(order.completedQty)}
                    </p>
                  )}
                </div>
              );
            })}
            {store.productionOrders.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No production orders yet.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
