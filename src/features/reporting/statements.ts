import type { DemoAccount, DemoJournal, DemoStockBalance, DemoItem } from "@/lib/demo/store";
import { sumCredits, sumDebits } from "@/features/finance/journal";

export type TrialBalanceRow = {
  accountId: string;
  code: string;
  name: string;
  accountType: string;
  debit: number;
  credit: number;
};

export function buildTrialBalance(accounts: DemoAccount[], journals: DemoJournal[]): TrialBalanceRow[] {
  const map = new Map<string, TrialBalanceRow>();
  for (const account of accounts) {
    const openingDebit = account.openingBalance > 0 && (account.accountType === "asset" || account.accountType === "expense")
      ? account.openingBalance
      : 0;
    const openingCredit = account.openingBalance > 0 && (account.accountType === "liability" || account.accountType === "equity" || account.accountType === "income")
      ? account.openingBalance
      : account.openingBalance < 0
        ? Math.abs(account.openingBalance)
        : 0;
    map.set(account.id, {
      accountId: account.id,
      code: account.code,
      name: account.name,
      accountType: account.accountType,
      debit: openingDebit,
      credit: openingCredit,
    });
  }

  for (const journal of journals.filter((j) => j.status === "posted")) {
    for (const line of journal.lines) {
      const row = map.get(line.accountId);
      if (!row) continue;
      row.debit += line.debit;
      row.credit += line.credit;
    }
  }

  return [...map.values()]
    .map((row) => {
      const net = row.debit - row.credit;
      if (net >= 0) return { ...row, debit: net, credit: 0 };
      return { ...row, debit: 0, credit: Math.abs(net) };
    })
    .filter((row) => row.debit > 0 || row.credit > 0)
    .sort((a, b) => a.code.localeCompare(b.code));
}

export function buildProfitAndLoss(accounts: DemoAccount[], journals: DemoJournal[]) {
  const tb = buildTrialBalance(accounts, journals);
  const income = tb.filter((r) => r.accountType === "income").reduce((s, r) => s + r.credit - r.debit, 0);
  const expense = tb.filter((r) => r.accountType === "expense").reduce((s, r) => s + r.debit - r.credit, 0);
  return { income, expense, netProfit: income - expense };
}

export function buildBalanceSheet(accounts: DemoAccount[], journals: DemoJournal[]) {
  const tb = buildTrialBalance(accounts, journals);
  const assets = tb.filter((r) => r.accountType === "asset").reduce((s, r) => s + r.debit - r.credit, 0);
  const liabilities = tb.filter((r) => r.accountType === "liability").reduce((s, r) => s + r.credit - r.debit, 0);
  const equity = tb.filter((r) => r.accountType === "equity").reduce((s, r) => s + r.credit - r.debit, 0);
  const { netProfit } = buildProfitAndLoss(accounts, journals);
  return { assets, liabilities, equity: equity + netProfit };
}

export function inventoryValuation(
  balances: DemoStockBalance[],
  items: DemoItem[],
) {
  return balances.map((b) => {
    const item = items.find((i) => i.id === b.itemId);
    return {
      itemId: b.itemId,
      sku: item?.sku ?? "—",
      name: item?.name ?? "Unknown",
      quantity: b.quantity,
      valueAmount: b.valueAmount,
    };
  });
}

export function journalTotals(journals: DemoJournal[]) {
  const posted = journals.filter((j) => j.status === "posted");
  return {
    count: posted.length,
    debit: posted.reduce((s, j) => s + sumDebits(j.lines), 0),
    credit: posted.reduce((s, j) => s + sumCredits(j.lines), 0),
  };
}
