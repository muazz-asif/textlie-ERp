import { describe, expect, it } from "vitest";
import { buildTrialBalance, buildProfitAndLoss } from "./statements";
import type { DemoAccount, DemoJournal } from "@/lib/demo/store";

describe("statements", () => {
  const accounts: DemoAccount[] = [
    { id: "cash", code: "1000", name: "Cash", accountType: "asset", isCashBank: true, openingBalance: 1000 },
    { id: "capital", code: "3000", name: "Capital", accountType: "equity", isCashBank: false, openingBalance: 1000 },
    { id: "sales", code: "4000", name: "Sales", accountType: "income", isCashBank: false, openingBalance: 0 },
    { id: "rent", code: "5100", name: "Rent", accountType: "expense", isCashBank: false, openingBalance: 0 },
  ];

  const journals: DemoJournal[] = [
    {
      id: "1",
      entryNumber: "JV-0001",
      entryDate: "2026-01-01",
      status: "posted",
      lines: [
        { id: "l1", accountId: "cash", debit: 500, credit: 0 },
        { id: "l2", accountId: "sales", debit: 0, credit: 500 },
      ],
    },
    {
      id: "2",
      entryNumber: "JV-0002",
      entryDate: "2026-01-02",
      status: "posted",
      lines: [
        { id: "l3", accountId: "rent", debit: 200, credit: 0 },
        { id: "l4", accountId: "cash", debit: 0, credit: 200 },
      ],
    },
  ];

  it("builds trial balance from opening + posted journals", () => {
    const tb = buildTrialBalance(accounts, journals);
    const cash = tb.find((r) => r.code === "1000");
    expect(cash?.debit).toBe(1300);
    expect(tb.reduce((s, r) => s + r.debit, 0)).toBeCloseTo(tb.reduce((s, r) => s + r.credit, 0));
  });

  it("computes P&L", () => {
    const pl = buildProfitAndLoss(accounts, journals);
    expect(pl.income).toBe(500);
    expect(pl.expense).toBe(200);
    expect(pl.netProfit).toBe(300);
  });
});
