import { describe, expect, it } from "vitest";
import { cleanContacts, customerOffers, setPricelistPrice } from "./customers";

describe("customers", () => {
  it("lists only offers with the exact company name, newest first", () => {
    const offers = [
      { customer_name: "ACME", offer_date: "2026-01-01" },
      { customer_name: "acme", offer_date: "2026-05-01" },
      { customer_name: "ACME", offer_date: "2026-03-01" },
    ];
    expect(customerOffers(offers, "ACME").map((o) => o.offer_date)).toEqual(["2026-03-01", "2026-01-01"]);
  });
  it("drops empty contact rows", () => {
    expect(cleanContacts([{ full_name: " ", role: "", email: "", phone: "" }, { full_name: "Ada", role: "", email: "", phone: "" }])).toHaveLength(1);
  });
  it("stores entered euro prices and removes cleared prices", () => {
    const priced = setPricelistPrice({}, "battery.24UP200", "1234.50");
    expect(priced["battery.24UP200"]).toBe(1234.50);
    expect(setPricelistPrice(priced, "battery.24UP200", "")).toEqual({});
  });
});
