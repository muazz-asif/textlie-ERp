import { decimalEqual } from "@/lib/formatting/money";

export type JournalLineInput = {
  accountId: string;
  description?: string;
  debit: number;
  credit: number;
};

export function sumDebits(lines: JournalLineInput[]) {
  return lines.reduce((sum, line) => sum + (Number(line.debit) || 0), 0);
}

export function sumCredits(lines: JournalLineInput[]) {
  return lines.reduce((sum, line) => sum + (Number(line.credit) || 0), 0);
}

export function isJournalBalanced(lines: JournalLineInput[]) {
  const debit = sumDebits(lines);
  const credit = sumCredits(lines);
  return debit > 0 && decimalEqual(debit, credit);
}

export function validateJournalLines(lines: JournalLineInput[]): string | null {
  if (lines.length < 2) return "At least two lines are required";
  for (const line of lines) {
    if (!line.accountId) return "Each line needs an account";
    if ((line.debit > 0 && line.credit > 0) || (line.debit <= 0 && line.credit <= 0)) {
      return "Each line must have either debit or credit (not both)";
    }
  }
  if (!isJournalBalanced(lines)) return "Journal is not balanced";
  return null;
}

export function buildReversalLines(lines: JournalLineInput[]): JournalLineInput[] {
  return lines.map((line) => ({
    accountId: line.accountId,
    description: line.description ? `Reversal: ${line.description}` : "Reversal",
    debit: line.credit,
    credit: line.debit,
  }));
}
