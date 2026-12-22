import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney, formatQty } from "@/lib/formatting/money";
import { buildBalanceSheet, buildProfitAndLoss, inventoryValuation } from "@/features/reporting/statements";
import { getAppSession } from "@/lib/auth/session";

export default async function DashboardPage() {
  const session = await getAppSession();
  const store = getDemoStore();
  const cashBank = store.accounts
    .filter((a) => a.isCashBank)
    .reduce((s, a) => s + a.openingBalance, 0);
  const receipts = store.vouchers.filter((v) => v.voucherType === "receipt" && v.status === "posted");
  const payments = store.vouchers.filter((v) => v.voucherType === "payment" && v.status === "posted");
  const cashPosition =
    cashBank +
    receipts.reduce((s, v) => s + v.amount, 0) -
    payments.reduce((s, v) => s + v.amount, 0);
  const stockValue = inventoryValuation(store.stockBalances, store.items).reduce((s, r) => s + r.valueAmount, 0);
  const lowStock = store.stockBalances.filter((b) => {
    const item = store.items.find((i) => i.id === b.itemId);
    return item ? b.quantity <= item.reorderLevel : false;
  }).length;
  const pl = buildProfitAndLoss(store.accounts, store.journals);
  const bs = buildBalanceSheet(store.accounts, store.journals);
  const openPOs = store.purchaseOrders.filter((p) => p.status !== "received" && p.status !== "cancelled").length;
  const openSOs = store.salesOrders.filter((s) => s.status !== "invoiced" && s.status !== "cancelled").length;
  const openProd = store.productionOrders.filter((p) => p.status !== "completed" && p.status !== "cancelled").length;

  const kpis = [
    { label: "Cash & bank", value: formatMoney(cashPosition, session?.currencyCode), href: "/finance/vouchers", hint: "Receipts & payments" },
    { label: "Inventory value", value: formatMoney(stockValue, session?.currencyCode), href: "/reports?view=stock", hint: "Stock valuation" },
    { label: "Net profit (books)", value: formatMoney(pl.netProfit, session?.currencyCode), href: "/finance/statements", hint: "P&L statement" },
    { label: "Total assets", value: formatMoney(bs.assets, session?.currencyCode), href: "/finance/statements", hint: "Balance sheet" },
    { label: "Open purchase orders", value: String(openPOs), href: "/procurement/purchase-orders", hint: "Procurement" },
    { label: "Open sales orders", value: String(openSOs), href: "/sales/orders", hint: "Sales" },
    { label: "Production in progress", value: String(openProd), href: "/production/orders", hint: "Work orders" },
    { label: "Low-stock items", value: String(lowStock), href: "/inventory/stock", hint: `${formatQty(store.stockBalances.reduce((s, b) => s + b.quantity, 0))} total units on hand` },
  ];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Business health for ${session?.companyName}. Period: current books · Generated ${new Date().toLocaleString("en-PK")}`}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Link key={kpi.label} href={kpi.href} className="block transition hover:opacity-95">
            <Card className="h-full">
              <CardHeader className="pb-2">
                <CardDescription>{kpi.label}</CardDescription>
                <CardTitle className="text-2xl">{kpi.value}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[var(--muted-foreground)]">{kpi.hint} →</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest audited actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {store.auditEvents.slice(0, 8).map((event) => (
              <div key={event.id} className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-2 text-sm last:border-0">
                <div>
                  <p className="font-medium">{event.action} · {event.entityType}</p>
                  <p className="text-[var(--muted-foreground)]">{event.actorName}</p>
                </div>
                <p className="shrink-0 text-xs text-[var(--muted-foreground)]">
                  {new Date(event.createdAt).toLocaleString("en-PK")}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Enabled textile modules</CardTitle>
            <CardDescription>Configurable process flags</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {Object.entries(store.company.enabledModules).map(([key, on]) => (
              <span
                key={key}
                className={`rounded-md border px-2.5 py-1 text-xs ${on ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-[var(--border)] text-[var(--muted-foreground)]"}`}
              >
                {key}: {on ? "on" : "off"}
              </span>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
