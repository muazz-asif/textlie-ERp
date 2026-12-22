export type StockApplyInput = {
  allowNegative: boolean;
  currentQty: number;
  deltaQty: number;
};

export function canApplyStockMovement(input: StockApplyInput): { ok: true; nextQty: number } | { ok: false; error: string } {
  const nextQty = Number((input.currentQty + input.deltaQty).toFixed(4));
  if (!input.allowNegative && nextQty < -0.00005) {
    return { ok: false, error: "Negative stock is not allowed for this company" };
  }
  return { ok: true, nextQty: Math.abs(nextQty) < 0.00005 ? 0 : nextQty };
}

export function weightedAverageCost(
  currentQty: number,
  currentValue: number,
  incomingQty: number,
  incomingUnitCost: number,
): number {
  if (incomingQty <= 0) {
    return currentQty > 0 ? currentValue / currentQty : 0;
  }
  const nextQty = currentQty + incomingQty;
  if (nextQty <= 0) return incomingUnitCost;
  const nextValue = currentValue + incomingQty * incomingUnitCost;
  return Number((nextValue / nextQty).toFixed(4));
}
