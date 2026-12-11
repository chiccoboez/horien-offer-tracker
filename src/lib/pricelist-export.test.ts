import { describe, expect, it } from "vitest";
import { componentCodeFor, pricelistExportData } from "./pricelist-export";
import type { ComponentCode } from "./component-codes";
import type { Customer } from "./customers";

const code = (product_name: string, value: string): ComponentCode => ({ id: product_name, family: "Catalog", product_name, code: value, created_at: "2026-01-01" });
const customer: Customer = {
  id: "customer", company_name: "Acme Energy", address: "", contacts: [], created_at: "2026-01-01", notes_history: [],
  customer_type: "OEM", pricelist_data: { "battery.110UP80": 1234.5, "packaging.single": 20 },
  customer_conditions: { delivery: "Ex works", payment_terms: "30 days", warranty: "5 years" }, pricelist_notes: "Test note",
};

describe("price-list component codes", () => {
  it("matches exact products and known catalog aliases", () => {
    const codes = [code("110UP80", "803000760"), code("Packaging singolo", "803000699")];
    expect(componentCodeFor("110UP80", codes)).toBe("803000760");
    expect(componentCodeFor("single packaging", codes)).toBe("803000699");
    const data = pricelistExportData(customer, codes);
    expect(data.sections.find((section) => section.title === "Batterie")?.rows.find((row) => row.model === "110UP80")?.pn).toBe("803000760");
  });
  it("uses a dash for missing or ambiguous product codes", () => {
    expect(componentCodeFor("Unknown", [])).toBe("-");
    expect(componentCodeFor("48UP200", [code("48TL200 Canbus", "1"), code("48TL200 Modbus", "2")])).toBe("-");
  });
});
