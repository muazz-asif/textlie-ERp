import { createMasterRecordAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney } from "@/lib/formatting/money";

export default async function AccountsPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Chart of accounts" description="Configurable account groups for double-entry books." />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Add account</CardTitle>
          </CardHeader>
          <CardContent>
            <ActionForm action={createMasterRecordAction.bind(null, "account")} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="code">Code</Label>
                <Input id="code" name="code" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="name">Name</Label>
                <Input id="name" name="name" required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="accountType">Type</Label>
                <select id="accountType" name="accountType" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                  <option value="asset">Asset</option>
                  <option value="liability">Liability</option>
                  <option value="equity">Equity</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="openingBalance">Opening balance</Label>
                <Input id="openingBalance" name="openingBalance" type="number" step="0.01" defaultValue={0} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isCashBank" /> Cash / bank account
              </label>
              <Button type="submit" className="w-full">Save account</Button>
            </ActionForm>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Accounts ({store.accounts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {store.accounts.length === 0 ? (
              <EmptyState title="No accounts yet" description="Add your first ledger account to start posting journals." />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-[var(--muted-foreground)]">
                      <th className="py-2 pr-3">Code</th>
                      <th className="py-2 pr-3">Name</th>
                      <th className="py-2 pr-3">Type</th>
                      <th className="py-2 pr-3">Cash/Bank</th>
                      <th className="py-2 text-right">Opening</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.accounts.map((a) => (
                      <tr key={a.id} className="border-b border-[var(--border)]">
                        <td className="py-2 pr-3 font-mono">{a.code}</td>
                        <td className="py-2 pr-3">{a.name}</td>
                        <td className="py-2 pr-3 capitalize">{a.accountType}</td>
                        <td className="py-2 pr-3">{a.isCashBank ? "Yes" : "No"}</td>
                        <td className="py-2 text-right">{formatMoney(a.openingBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
