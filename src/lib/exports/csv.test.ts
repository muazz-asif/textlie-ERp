import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";

describe("toCsv", () => {
  it("escapes commas and quotes", () => {
    const csv = toCsv(["Name", "Note"], [["Yarn, 30s", 'Said "ok"']]);
    expect(csv).toContain('"Yarn, 30s"');
    expect(csv).toContain('"Said ""ok"""');
  });
});
