import { describe, expect, it } from "vitest";
import { customerRevenue, offerDistribution, offersByGeography } from "./offer-distributions";
import type { Offer } from "./offers";

const offer = (country: string, customer_name: string, region: string, offer_date = "2026-11-01"): Offer => ({
  id: "one", offer_name: "Offer", project_name: "Same project", offer_type: "budgetary", is_alert_dismissed: false,
  created_at: "2026-11-01", offer_date, po_date: null, po_number: null, customer_name, end_customer_name: "", battery_models: [],
  total_amount: 100, notes: "", country, region, status: "Offerta inviata", pdf_url: null, project_files: [], exclude_from_metrics: false, include_in_forecast: false, forecast_year: null, validity_date: null,
});

describe("historical offer distributions", () => {
  it("counts all countries across all years, without collapsing projects", () => {
    const rows = [offer("KSA", "A", "Riyadh", "2025-01-01"), offer("KSA", "A", "Makkah"), offer("UAE", "B", "Dubai")];
    const distribution = offerDistribution(rows, "country");
    expect(distribution[0]?.name).toBe("KSA");
    expect(distribution[0]?.count).toBe(2);
    expect(distribution[0]?.percentage).toBeCloseTo(66.6667);
    expect(distribution[1]?.count).toBe(1);
  });
  it("groups customers using their exact stored names", () => {
    const rows = [offer("KSA", "A", ""), offer("KSA", "A", ""), offer("KSA", "a", "")];
    expect(offerDistribution(rows, "customer_name")).toEqual([
      { name: "A", count: 2, percentage: 2 / 3 * 100 }, { name: "a", count: 1, percentage: 1 / 3 * 100 },
    ]);
  });
  it("nests exact region names under their country without merging Makkah and Mecca", () => {
    const rows = [offer("KSA", "A", "Makkah"), offer("KSA", "A", "Mecca"), offer("UAE", "A", "Makkah")];
    const groups = offersByGeography(rows);
    expect(groups[0]?.count).toBe(2);
    expect(groups[0]?.regions.map((r) => [r.name, r.count])).toEqual([["Makkah", 1], ["Mecca", 1]]);
    expect(groups[1]?.regions[0]?.count).toBe(1);
  });
  it("sums only LOI and ordered revenue after exclusions and latest-project deduplication", () => {
    const old = { ...offer("KSA", "A", ""), id: "old", project_name: "P", created_at: "2026-01-01", status: "Ordinato" as const, total_amount: 100 };
    const latest = { ...old, id: "new", created_at: "2026-02-01", customer_name: "B", status: "LOI" as const, total_amount: 300 };
    const other = { ...offer("UAE", "B", ""), id: "other", project_name: "Q", status: "Ordinato" as const, total_amount: 50 };
    const sent = { ...offer("UAE", "C", ""), id: "sent", project_name: "S", total_amount: 900 };
    const excluded = { ...offer("UAE", "C", ""), id: "excluded", project_name: "X", status: "Ordinato" as const, total_amount: 5000, exclude_from_metrics: true };
    expect(customerRevenue([old, latest, other, sent, excluded])).toEqual([{ name: "B", total: 350, percentage: 100 }]);
  });
  it("keeps missing fields in explicit groups and handles an empty dataset", () => {
    expect(offersByGeography([offer("", "", "")])[0]).toEqual({ country: "Non specificato", count: 1, regions: [{ name: "Non specificato", count: 1, percentage: 100 }] });
    expect(offerDistribution([], "country")).toEqual([]);
    expect(offersByGeography([])).toEqual([]);
  });
});