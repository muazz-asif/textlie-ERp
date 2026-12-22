import { describe, expect, it } from "vitest";
import { canApplyStockMovement, weightedAverageCost } from "./stock";

describe("stock safeguards", () => {
  it("blocks negative stock by default", () => {
    const result = canApplyStockMovement({
      allowNegative: false,
      currentQty: 10,
      deltaQty: -12,
    });
    expect(result.ok).toBe(false);
  });

  it("allows negative when configured", () => {
    const result = canApplyStockMovement({
      allowNegative: true,
      currentQty: 10,
      deltaQty: -12,
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.nextQty).toBe(-2);
  });

  it("computes weighted average cost", () => {
    expect(weightedAverageCost(100, 10000, 100, 120)).toBe(110);
  });
});
