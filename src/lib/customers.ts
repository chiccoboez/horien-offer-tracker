import { useEffect } from "react";
import { queryOptions, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { readCustomerNotes, type CustomerNote } from "@/lib/customer-notes";

export type Contact = { full_name: string; role: string; email: string; phone: string };
export const CUSTOMER_TYPES = ["OEM", "Distributore"] as const;
export type CustomerType = (typeof CUSTOMER_TYPES)[number];
export type PricelistData = Record<string, number>;
export type CustomerConditions = { delivery: string; payment_terms: string; warranty: string };
export type Customer = {
  id: string;
  company_name: string;
  address: string;
  contacts: Contact[];
  created_at: string;
  notes_history: CustomerNote[];
  customer_type: CustomerType | null;
  pricelist_data: PricelistData;
  customer_conditions: CustomerConditions;
  pricelist_notes: string | null;
};
export type CustomerInput = Pick<Customer, "company_name" | "address" | "contacts" | "customer_type">;
export type CustomerCommercialInput = Pick<Customer, "pricelist_data" | "customer_conditions" | "pricelist_notes">;

export type PricelistItem = { key: string; label: string };
export const PRICELIST_SECTIONS: { title: string; items: PricelistItem[] }[] = [
  { title: "Batterie", items: ["24UP200", "48UP200", "110UP80", "125UP80", "220UP40", "250UP40", "380UP40", "450UP40"].map((label) => ({ key: `battery.${label}`, label })) },
  { title: "Packaging", items: [
    { key: "packaging.single", label: "single packaging" },
    { key: "packaging.double", label: "double packaging" },
  ] },
  { title: "Monitoring", items: [
    { key: "monitor.smc-monitor", label: "SMC+Monitor" },
    { key: "monitor.smc-connect.up-to-4", label: "SMC+Connect — Fino a 4 batterie" },
    { key: "monitor.smc-connect.over-4", label: "SMC+Connect — Più di 4 batterie" },
    { key: "monitor.smc-hub", label: "SMC+HUB" },
  ] },
  { title: "Cavi", items: [
    { key: "cable.power-3m", label: "Cavo power 3m" },
    { key: "cable.power-10m", label: "Cavo power 10m" },
    { key: "cable.power-marine-3m", label: "Cavo power marine 3m" },
    { key: "cable.power-marine-10m", label: "Cavo power marine 10m" },
    { key: "cable.signal-3m", label: "Cavo signal 3m" },
    { key: "cable.signal-10m", label: "Cavo signal 10m" },
    { key: "cable.signal-marine-10m", label: "Cavo signal marine 10m" },
  ] },
  { title: "Rack", items: [
    { key: "rack.2", label: "Rack 2 posizioni" },
    { key: "rack.2-seismic", label: "Rack 2 posizioni sismico" },
    { key: "rack.4", label: "Rack 4 posizioni" },
    { key: "rack.4-seismic", label: "Rack 4 posizioni sismico" },
    { key: "rack.6", label: "Rack 6 posizioni" },
    { key: "rack.6-seismic", label: "Rack 6 posizioni sismico" },
  ] },
  { title: "Junction Box (con comunicazione)", items: [
    { key: "junction.2", label: "Junction Box per 2 batterie" },
    { key: "junction.4", label: "Junction Box per 4 batterie" },
    { key: "junction.6", label: "Junction Box per 6 batterie" },
  ] },
];

export const emptyContact = (): Contact => ({ full_name: "", role: "", email: "", phone: "" });
export const emptyConditions = (): CustomerConditions => ({ delivery: "", payment_terms: "", warranty: "" });

/** Prefer the single price; retain legacy split entries unchanged for compatibility. */
export function pricelistPrice(prices: PricelistData, key: string): number | undefined {
  if (key !== "monitor.smc-monitor") return prices[key];
  return prices[key] ?? prices["monitor.smc-monitor.up-to-4"] ?? prices["monitor.smc-monitor.over-4"];
}

export function editablePricelist(prices: PricelistData): PricelistData {
  const next = { ...prices };
  const monitor = pricelistPrice(prices, "monitor.smc-monitor");
  if (monitor !== undefined) next["monitor.smc-monitor"] = monitor;
  return next;
}

export function readPricelist(value: unknown): PricelistData {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([key, price]) => {
    const amount = Number(price);
    return Number.isFinite(amount) && amount >= 0 ? [[key, amount]] : [];
  }));
}

/** An empty price input removes that catalog entry instead of storing a zero. */
export function setPricelistPrice(prices: PricelistData, key: string, value: string): PricelistData {
  const next = { ...prices };
  if (!value.trim()) {
    delete next[key];
    if (key === "monitor.smc-monitor") {
      delete next["monitor.smc-monitor.up-to-4"];
      delete next["monitor.smc-monitor.over-4"];
    }
    return next;
  }
  const amount = Number(value);
  if (Number.isFinite(amount) && amount >= 0) next[key] = amount;
  return next;
}

export function readCustomerConditions(value: unknown): CustomerConditions {
  if (!value || typeof value !== "object" || Array.isArray(value)) return emptyConditions();
  const row = value as Record<string, unknown>;
  return {
    delivery: typeof row["delivery"] === "string" ? row["delivery"] : "",
    payment_terms: typeof row["payment_terms"] === "string" ? row["payment_terms"] : "",
    warranty: typeof row["warranty"] === "string" ? row["warranty"] : "",
  };
}

/** Drops contact rows where every field is blank. */
export const cleanContacts = (contacts: Contact[]) =>
  contacts.map((c) => ({ full_name: c.full_name.trim(), role: c.role.trim(), email: c.email.trim(), phone: c.phone.trim() }))
    .filter((c) => c.full_name || c.role || c.email || c.phone);

/** Offers linked by exact customer_name text, newest offer_date first. */
export const customerOffers = <T extends { customer_name: string; offer_date: string }>(offers: T[], companyName: string) =>
  offers.filter((o) => o.customer_name === companyName).sort((a, b) => b.offer_date.localeCompare(a.offer_date));

export const customersQuery = queryOptions({
  queryKey: ["customers"],
  queryFn: async (): Promise<Customer[]> => {
    const { data, error } = await supabase.from("customers").select("*").order("company_name");
    if (error) throw error;
    return (data ?? []).map((c) => ({
      ...c,
      customer_type: CUSTOMER_TYPES.includes(c.customer_type as CustomerType) ? c.customer_type as CustomerType : null,
      contacts: (Array.isArray(c.contacts) ? c.contacts : []) as Contact[],
      notes_history: readCustomerNotes(c.notes_history),
      pricelist_data: readPricelist(c.pricelist_data),
      customer_conditions: readCustomerConditions(c.customer_conditions),
    }));
  },
});

export async function createCustomer(input: CustomerInput) {
  const { data, error } = await supabase.from("customers")
    .insert({ ...input, company_name: input.company_name.trim(), contacts: cleanContacts(input.contacts) })
    .select().single();
  if (error) throw error.code === "23505" ? new Error("Esiste già un cliente con questo nome") : error;
  return data;
}

/** Basic customer edits never overwrite notes or commercial data. */
export async function updateCustomer(id: string, input: CustomerInput) {
  const { data, error } = await supabase.from("customers")
    .update({ ...input, company_name: input.company_name.trim(), contacts: cleanContacts(input.contacts) })
    .eq("id", id).select().single();
  if (error) throw error.code === "23505" ? new Error("Esiste già un cliente con questo nome") : error;
  return data;
}

/** Commercial edits never overwrite contacts or the notes history. */
export async function updateCustomerCommercial(id: string, input: CustomerCommercialInput) {
  const { error } = await supabase.from("customers").update({
    pricelist_data: input.pricelist_data,
    customer_conditions: {
      delivery: input.customer_conditions.delivery.trim(),
      payment_terms: input.customer_conditions.payment_terms.trim(),
      warranty: input.customer_conditions.warranty.trim(),
    },
    pricelist_notes: input.pricelist_notes?.trim() || null,
  }).eq("id", id);
  if (error) throw error;
}

/** Deletes only the customer record; offers keep their customer_name text. */
export async function deleteCustomer(id: string) {
  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) throw error;
}

export function useCustomersRealtime() {
  const qc = useQueryClient();
  useEffect(() => {
    const ch = supabase.channel(`customers-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "customers" }, () => qc.invalidateQueries({ queryKey: ["customers"] }))
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [qc]);
}
