import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney, formatQty } from "@/lib/formatting/money";

export default async function StockPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader
        title="Stock balances"
        description={`Negative stock ${store.company.allowNegativeStock ? "allowed" : "blocked"} · Costing: ${store.company.costingMethod.replaceAll("_", " ")}`}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>On hand</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-[var(--muted-foreground)]">
                  <th className="py-2">Item</th>
                  <th className="py-2">Warehouse</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Value</th>
                  <th className="py-2">Alert</th>
                </tr>
              </thead>
              <tbody>
                {store.stockBalances.map((b) => {
                  const item = store.items.find((i) => i.id === b.itemId);
                  const wh = store.warehouses.find((w) => w.id === b.warehouseId);
                  const low = item ? b.quantity <= item.reorderLevel : false;
                  return (
                    <tr key={b.id} className="border-b">
                      <td className="py-2">{item?.sku} {item?.name}</td>
                      <td className="py-2">{wh?.code}</td>
                      <td className="py-2 text-right">{formatQty(b.quantity)}</td>
                      <td className="py-2 text-right">{formatMoney(b.valueAmount)}</td>
                      <td className="py-2">{low ? <span className="text-amber-700">Low stock</span> : "OK"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Recent movements</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {store.stockMovements.slice(0, 12).map((m) => {
              const item = store.items.find((i) => i.id === m.itemId);
              return (
                <div key={m.id} className="border-b border-[var(--border)] pb-2 text-sm">
                  <p className="font-medium">{m.movementNumber} · {m.movementType}</p>
                  <p className="text-[var(--muted-foreground)]">
                    {item?.sku} · qty {formatQty(m.quantity)} · {m.movementDate}
                  </p>
                </div>
              );
            })}
            {store.stockMovements.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No movements yet. Receive a PO or complete production.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
