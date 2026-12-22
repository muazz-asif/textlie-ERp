import { describe, expect, it } from "vitest";
import {
  buildReversalLines,
  isJournalBalanced,
  sumCredits,
  sumDebits,
  validateJournalLines,
} from "./journal";

describe("journal balancing", () => {
  it("sums debits and credits", () => {
    const lines = [
      { accountId: "a", debit: 100, credit: 0 },
      { accountId: "b", debit: 0, credit: 100 },
    ];
    expect(sumDebits(lines)).toBe(100);
    expect(sumCredits(lines)).toBe(100);
    expect(isJournalBalanced(lines)).toBe(true);
  });

  it("rejects unbalanced or incomplete lines", () => {
    expect(
      validateJournalLines([{ accountId: "a", debit: 50, credit: 0 }]),
    ).toMatch(/two lines/i);
    expect(
      validateJournalLines([
        { accountId: "a", debit: 50, credit: 0 },
        { accountId: "b", debit: 0, credit: 40 },
      ]),
    ).toMatch(/not balanced/i);
    expect(
      validateJournalLines([
        { accountId: "a", debit: 10, credit: 10 },
        { accountId: "b", debit: 0, credit: 0 },
      ]),
    ).toBeTruthy();
  });

  it("builds reversal lines", () => {
    const reversal = buildReversalLines([
      { accountId: "a", debit: 25, credit: 0 },
      { accountId: "b", debit: 0, credit: 25 },
    ]);
    expect(reversal[0]).toMatchObject({ debit: 0, credit: 25 });
    expect(reversal[1]).toMatchObject({ debit: 25, credit: 0 });
  });
});
