import { describe, expect, it } from "vitest";
import { cleanComponentInput, groupComponentCodes } from "./component-codes";

describe("component catalog", () => {
  it("keeps product codes as strings including leading zeroes", () => {
    expect(cleanComponentInput({ family: " Rack ", product_name: " Rack 2 posizioni ", code: " 001234 " })).toEqual({ family: "Rack", product_name: "Rack 2 posizioni", code: "001234" });
  });
  it("supports a new family without combining exact family names", () => {
    const rows = ["Nuova famiglia", "Rack", "Batterie", "rack"].map((family, index) => ({ id: String(index), family, product_name: "Prodotto", code: "803000849", created_at: "2026-12-05" }));
    expect(groupComponentCodes(rows).map((group) => group.family)).toEqual(["Batterie", "Rack", "Nuova famiglia", "rack"]);
  });
  it("rejects incomplete components", () => {
    expect(() => cleanComponentInput({ family: " ", product_name: "24UP200", code: "803000849" })).toThrow();
    expect(() => cleanComponentInput({ family: "Batterie", product_name: " ", code: "803000849" })).toThrow();
    expect(() => cleanComponentInput({ family: "Batterie", product_name: "24UP200", code: " " })).toThrow();
  });
});