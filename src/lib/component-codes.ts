import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ComponentCode = { id: string; family: string; product_name: string; code: string; created_at: string };
export type ComponentCodeInput = Pick<ComponentCode, "family" | "product_name" | "code">;
export const COMPONENT_FAMILIES = ["Batterie", "Monitoring", "Cavi", "Junction box", "Rack", "Packaging"];

export function groupComponentCodes(rows: ComponentCode[]) {
  const families = [...new Set(rows.map((row) => row.family))];
  families.sort((a, b) => {
    const ai = COMPONENT_FAMILIES.indexOf(a);
    const bi = COMPONENT_FAMILIES.indexOf(b);
    if (ai >= 0 && bi >= 0) return ai - bi;
    if (ai >= 0) return -1;
    if (bi >= 0) return 1;
    return a.localeCompare(b, "it");
  });
  return families.map((family) => ({ family, items: rows.filter((row) => row.family === family) }));
}

export function cleanComponentInput(input: ComponentCodeInput): ComponentCodeInput {
  const row = { family: input.family.trim(), product_name: input.product_name.trim(), code: input.code.trim() };
  if (!row.family || !row.product_name || !row.code) throw new Error("Compila famiglia, prodotto e codice");
  return row;
}

export const componentCodesQuery = queryOptions({
  queryKey: ["component-codes"],
  queryFn: async (): Promise<ComponentCode[]> => {
    const { data, error } = await supabase.from("component_codes").select("*").order("created_at").order("product_name");
    if (error) throw error;
    return data ?? [];
  },
});

export async function saveComponentCode(input: ComponentCodeInput, id?: string) {
  const row = cleanComponentInput(input);
  const result = id
    ? await supabase.from("component_codes").update(row).eq("id", id).select().single()
    : await supabase.from("component_codes").insert(row).select().single();
  if (result.error) throw result.error;
  return result.data;
}

export async function deleteComponentCode(id: string) {
  const { error } = await supabase.from("component_codes").delete().eq("id", id);
  if (error) throw error;
}