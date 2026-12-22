import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";
import { formatQty } from "@/lib/formatting/money";

export default async function GoodsReceiptsPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Goods receipts" description="Posted GRNs update stock ledger and balances." />
      <Card>
        <CardHeader><CardTitle>GRN list</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {store.goodsReceipts.map((grn) => {
            const supplier = store.suppliers.find((s) => s.id === grn.supplierId);
            const wh = store.warehouses.find((w) => w.id === grn.warehouseId);
            return (
              <div key={grn.id} className="rounded-md border border-[var(--border)] p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium">{grn.grnNumber}</p>
                  <StatusBadge status={grn.status} />
                </div>
                <p className="mt-1 text-[var(--muted-foreground)]">
                  {supplier?.name} · {wh?.name} · {grn.receiptDate}
                </p>
                <ul className="mt-2 list-inside list-disc">
                  {grn.lines.map((l) => {
                    const item = store.items.find((i) => i.id === l.itemId);
                    return <li key={l.id}>{item?.sku}: {formatQty(l.quantity)}</li>;
                  })}
                </ul>
              </div>
            );
          })}
          {store.goodsReceipts.length === 0 ? (
            <p className="text-sm text-[var(--muted-foreground)]">Receive a purchase order to create a GRN.</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
