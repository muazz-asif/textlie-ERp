import { createVoucherAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney } from "@/lib/formatting/money";

export default async function VouchersPage() {
  const store = getDemoStore();
  const cashBanks = store.accounts.filter((a) => a.isCashBank);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <PageHeader title="Receipts & payments" description="Cash and bank vouchers linked to your cash/bank accounts." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader><CardTitle>New voucher</CardTitle></CardHeader>
          <CardContent>
            <ActionForm action={createVoucherAction} className="space-y-3">
              <div className="space-y-1">
                <Label>Type</Label>
                <select name="voucherType" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                  <option value="receipt">Receipt</option>
                  <option value="payment">Payment</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label>Date</Label>
                <Input name="voucherDate" type="date" defaultValue={today} />
              </div>
              <div className="space-y-1">
                <Label>Cash / bank</Label>
                <select name="cashBankAccountId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm" required>
                  {cashBanks.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label>Party</Label>
                <Input name="partyName" placeholder="Customer or supplier name" />
              </div>
              <div className="space-y-1">
                <Label>Amount</Label>
                <Input name="amount" type="number" step="0.01" required />
              </div>
              <div className="space-y-1">
                <Label>Memo</Label>
                <Input name="memo" />
              </div>
              <Button type="submit" className="w-full">Post voucher</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Vouchers</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-[var(--muted-foreground)]">
                  <th className="py-2">Number</th>
                  <th className="py-2">Type</th>
                  <th className="py-2">Date</th>
                  <th className="py-2">Party</th>
                  <th className="py-2">Status</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {store.vouchers.map((v) => (
                  <tr key={v.id} className="border-b">
                    <td className="py-2 font-mono">{v.voucherNumber}</td>
                    <td className="py-2 capitalize">{v.voucherType}</td>
                    <td className="py-2">{v.voucherDate}</td>
                    <td className="py-2">{v.partyName || "—"}</td>
                    <td className="py-2"><StatusBadge status={v.status} /></td>
                    <td className="py-2 text-right">{formatMoney(v.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {store.vouchers.length === 0 ? (
              <p className="py-8 text-center text-sm text-[var(--muted-foreground)]">No vouchers yet.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
