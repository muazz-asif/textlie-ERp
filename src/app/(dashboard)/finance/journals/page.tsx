import {
  createJournalAction,
  postJournalAction,
  reverseJournalAction,
} from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney } from "@/lib/formatting/money";
import { sumCredits, sumDebits } from "@/features/finance/journal";

export default async function JournalsPage() {
  const store = getDemoStore();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <PageHeader
        title="Journal entries"
        description="Draft → post → reverse. Posted entries stay balanced and are never silently edited."
      />
      <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>New journal (2 lines)</CardTitle>
          </CardHeader>
          <CardContent>
            <ActionForm action={createJournalAction} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="entryDate">Date</Label>
                <Input id="entryDate" name="entryDate" type="date" defaultValue={today} required />
              </div>
              <div className="space-y-1">
                <Label htmlFor="memo">Memo</Label>
                <Input id="memo" name="memo" placeholder="Optional" />
              </div>
              {[0, 1].map((i) => (
                <div key={i} className="rounded-md border border-[var(--border)] p-3 space-y-2">
                  <Label>Line {i + 1}</Label>
                  <select name="accountId" className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm" required>
                    {store.accounts.map((a) => (
                      <option key={a.id} value={a.id}>{a.code} — {a.name}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <Input name="debit" type="number" step="0.01" placeholder="Debit" defaultValue={i === 0 ? 1000 : 0} />
                    <Input name="credit" type="number" step="0.01" placeholder="Credit" defaultValue={i === 1 ? 1000 : 0} />
                  </div>
                </div>
              ))}
              <Button type="submit" className="w-full">Create draft</Button>
            </ActionForm>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Entries</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {store.journals.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">No journals yet. Create a balanced draft to begin.</p>
            ) : (
              store.journals.map((j) => (
                <div key={j.id} className="rounded-md border border-[var(--border)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{j.entryNumber}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{j.entryDate} · {j.memo || "No memo"}</p>
                    </div>
                    <StatusBadge status={j.status} />
                  </div>
                  <p className="mt-2 text-sm">
                    Dr {formatMoney(sumDebits(j.lines))} / Cr {formatMoney(sumCredits(j.lines))}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {j.status === "draft" || j.status === "approved" ? (
                      <ActionForm action={postJournalAction.bind(null, j.id)}>
                        <Button type="submit" size="sm">Post</Button>
                      </ActionForm>
                    ) : null}
                    {j.status === "posted" ? (
                      <ActionForm action={reverseJournalAction.bind(null, j.id)}>
                        <Button type="submit" size="sm" variant="outline">Reverse</Button>
                      </ActionForm>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
