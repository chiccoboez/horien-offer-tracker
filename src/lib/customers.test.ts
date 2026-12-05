import { describe, expect, it } from "vitest";
import { cleanContacts, customerOffers, setPricelistPrice, pricelistPrice, editablePricelist, PRICELIST_SECTIONS } from "./customers";

describe("customers", () => {
  it("has one Monitor price and retains two separate Connect prices", () => {
    const keys = PRICELIST_SECTIONS.flatMap((section) => section.items.map((item) => item.key));
    expect(keys.filter((key) => key.startsWith("monitor.smc-monitor"))).toEqual(["monitor.smc-monitor"]);
    expect(keys.filter((key) => key.startsWith("monitor.smc-connect"))).toEqual(["monitor.smc-connect.up-to-4", "monitor.smc-connect.over-4"]);
  });
  it("preserves legacy Monitor prices while preferring the single value", () => {
    const legacy = { "monitor.smc-monitor.up-to-4": 100, "monitor.smc-monitor.over-4": 150 };
    expect(editablePricelist(legacy)).toEqual({ ...legacy, "monitor.smc-monitor": 100 });
    expect(pricelistPrice({ ...legacy, "monitor.smc-monitor": 0 }, "monitor.smc-monitor")).toBe(0);
    expect(pricelistPrice({ "monitor.smc-monitor.over-4": 150 }, "monitor.smc-monitor")).toBe(150);
    expect(legacy).toEqual({ "monitor.smc-monitor.up-to-4": 100, "monitor.smc-monitor.over-4": 150 });
  });
  it("clears a single Monitor price without restoring legacy split values", () => {
    expect(pricelistPrice(setPricelistPrice({ "monitor.smc-monitor": 100, "monitor.smc-monitor.up-to-4": 100 }, "monitor.smc-monitor", ""), "monitor.smc-monitor")).toBeUndefined();
  });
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
