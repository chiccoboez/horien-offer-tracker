import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type AnnualTarget = { year: number; budget: number; manual_ordered: number | null; manual_forecast: number | null };

const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export const annualTargetsQuery = queryOptions({
  queryKey: ["annual_targets"],
  queryFn: async (): Promise<AnnualTarget[]> => {
    const { data, error } = await supabase.from("annual_targets").select("year,budget,manual_ordered,manual_forecast").order("year");
    if (error) throw error;
    return (data ?? []).map((r) => ({ year: r.year, budget: Number(r.budget) || 0, manual_ordered: num(r.manual_ordered), manual_forecast: num(r.manual_forecast) }));
  },
});

export async function saveAnnualTarget(t: AnnualTarget) {
  const { error } = await supabase.from("annual_targets").upsert(t, { onConflict: "year" });
  if (error) throw error;
}

/** Current and future years are automatic; past years use a manual override when one is stored. */
export function resolvedTotals(year: number, currentYear: number, auto: { forecast: number; ordered: number } | undefined, target: AnnualTarget | undefined) {
  const a = auto ?? { forecast: 0, ordered: 0 };
  if (year >= currentYear || !target) return a;
  return { forecast: target.manual_forecast ?? a.forecast, ordered: target.manual_ordered ?? a.ordered };
}
