import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney, formatQty } from "@/lib/formatting/money";
import {
  buildProfitAndLoss,
  buildTrialBalance,
  inventoryValuation,
} from "@/features/reporting/statements";
import { toCsv } from "@/lib/exports/csv";

const catalogue = [
  { id: "trial-balance", name: "Trial balance", href: "/finance/statements", module: "Finance" },
  { id: "pnl", name: "Profit & loss", href: "/finance/statements", module: "Finance" },
  { id: "balance-sheet", name: "Balance sheet", href: "/finance/statements", module: "Finance" },
  { id: "stock", name: "Stock valuation", href: "/inventory/stock", module: "Inventory" },
  { id: "low-stock", name: "Low stock", href: "/inventory/stock", module: "Inventory" },
  { id: "po", name: "Purchase orders", href: "/procurement/purchase-orders", module: "Procurement" },
  { id: "sales", name: "Sales orders", href: "/sales/orders", module: "Sales" },
  { id: "production", name: "Production plan vs actual", href: "/production/orders", module: "Production" },
];

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const store = getDemoStore();
  const generatedAt = new Date().toLocaleString("en-PK");
  const tb = buildTrialBalance(store.accounts, store.journals);
  const pl = buildProfitAndLoss(store.accounts, store.journals);
  const valuation = inventoryValuation(store.stockBalances, store.items);
  const stockCsv = toCsv(
    ["SKU", "Name", "Qty", "Value"],
    valuation.map((r) => [r.sku, r.name, r.quantity, r.valueAmount]),
  );
  const tbCsv = toCsv(
    ["Code", "Name", "Debit", "Credit"],
    tb.map((r) => [r.code, r.name, r.debit, r.credit]),
  );

  return (
    <div>
      <PageHeader
        title="Reports"
        description={`Catalogue · Company: ${store.company.displayName} · ${store.company.currencyCode} · Generated ${generatedAt}`}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {catalogue.map((report) => (
          <Card key={report.id}>
            <CardHeader>
              <CardDescription>{report.module}</CardDescription>
              <CardTitle className="text-base">{report.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm">
                <Link href={report.href}>Open</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick P&L</CardTitle>
            <CardDescription>Same filters as statements screen</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Income</span><span>{formatMoney(pl.income)}</span></div>
            <div className="flex justify-between"><span>Expense</span><span>{formatMoney(pl.expense)}</span></div>
            <div className="flex justify-between font-medium"><span>Net</span><span>{formatMoney(pl.netProfit)}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Stock valuation {view === "stock" ? "(from dashboard)" : ""}</CardTitle>
            <CardDescription>Export uses the same on-hand balances</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {valuation.map((row) => (
                <li key={row.itemId} className="flex justify-between gap-3">
                  <span>{row.sku} {row.name}</span>
                  <span>{formatQty(row.quantity)} · {formatMoney(row.valueAmount)}</span>
                </li>
              ))}
            </ul>
            {valuation.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No stock balances match.</p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                className="inline-flex h-8 items-center rounded-md border border-[var(--border)] px-3 text-xs"
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(stockCsv)}`}
                download="stock-valuation.csv"
              >
                Export stock CSV
              </a>
              <a
                className="inline-flex h-8 items-center rounded-md border border-[var(--border)] px-3 text-xs"
                href={`data:text/csv;charset=utf-8,${encodeURIComponent(tbCsv)}`}
                download="trial-balance.csv"
              >
                Export trial balance CSV
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
