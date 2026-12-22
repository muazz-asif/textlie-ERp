import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney } from "@/lib/formatting/money";
import {
  buildBalanceSheet,
  buildProfitAndLoss,
  buildTrialBalance,
} from "@/features/reporting/statements";

export default async function StatementsPage() {
  const store = getDemoStore();
  const tb = buildTrialBalance(store.accounts, store.journals);
  const pl = buildProfitAndLoss(store.accounts, store.journals);
  const bs = buildBalanceSheet(store.accounts, store.journals);
  const generatedAt = new Date().toLocaleString("en-PK");

  return (
    <div>
      <PageHeader
        title="Financial statements"
        description={`Company: ${store.company.displayName} · Currency: ${store.company.currencyCode} · Generated ${generatedAt}`}
        actions={<Link className="text-sm text-[var(--secondary)] underline" href="/reports">Open reports catalogue</Link>}
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Income</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{formatMoney(pl.income)}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Expenses</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{formatMoney(pl.expense)}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Net profit</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{formatMoney(pl.netProfit)}</CardContent>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Balance sheet summary</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Assets</span><span>{formatMoney(bs.assets)}</span></div>
            <div className="flex justify-between"><span>Liabilities</span><span>{formatMoney(bs.liabilities)}</span></div>
            <div className="flex justify-between font-medium"><span>Equity (incl. P&L)</span><span>{formatMoney(bs.equity)}</span></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Trial balance</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-[var(--muted-foreground)]">
                  <th className="py-2">Account</th>
                  <th className="py-2 text-right">Debit</th>
                  <th className="py-2 text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {tb.map((row) => (
                  <tr key={row.accountId} className="border-b">
                    <td className="py-2">{row.code} {row.name}</td>
                    <td className="py-2 text-right">{row.debit ? formatMoney(row.debit) : ""}</td>
                    <td className="py-2 text-right">{row.credit ? formatMoney(row.credit) : ""}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-medium">
                  <td className="py-2">Total</td>
                  <td className="py-2 text-right">{formatMoney(tb.reduce((s, r) => s + r.debit, 0))}</td>
                  <td className="py-2 text-right">{formatMoney(tb.reduce((s, r) => s + r.credit, 0))}</td>
                </tr>
              </tfoot>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
