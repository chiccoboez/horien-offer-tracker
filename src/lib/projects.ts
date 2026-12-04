import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export const PROJECT_STATUSES = ["FEED", "RFQ", "Completato"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];
export type SubmittedOffer = {
  id: string;
  company_name: string;
  total_amount: number;
  pdf_url: string | null;
  pdf_name: string | null;
};
export type Project = Omit<Tables<"projects">, "involved_companies" | "status" | "submitted_offers"> & {
  involved_companies: string[];
  status: ProjectStatus;
  submitted_offers: SubmittedOffer[];
};
export type ProjectInput = Omit<Project, "id" | "created_at">;

export function readSubmittedOffers(value: unknown): SubmittedOffer[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return [];
    const row = entry as Record<string, unknown>;
    const companyName = typeof row["company_name"] === "string" ? row["company_name"].trim() : "";
    if (!companyName) return [];
    const amount = Number(row["total_amount"]);
    return [{
      id: typeof row["id"] === "string" && row["id"] ? row["id"] : `legacy-${index}`,
      company_name: companyName,
      total_amount: Number.isFinite(amount) && amount >= 0 ? amount : 0,
      pdf_url: typeof row["pdf_url"] === "string" && row["pdf_url"] ? row["pdf_url"] : null,
      pdf_name: typeof row["pdf_name"] === "string" && row["pdf_name"] ? row["pdf_name"] : null,
    }];
  });
}

export function projectPayload(input: ProjectInput): ProjectInput {
  return {
    ...input,
    project_name: input.project_name.trim(),
    involved_companies: input.involved_companies.map((n) => n.trim()).filter(Boolean),
    submitted_offers: input.submitted_offers.filter((o) => o.company_name.trim()).map((o) => ({
      ...o,
      company_name: o.company_name.trim(),
      total_amount: Number.isFinite(o.total_amount) && o.total_amount >= 0 ? o.total_amount : 0,
    })),
    winning_company: input.status === "Completato" ? input.winning_company?.trim() || null : null,
  };
}

export function filterProjects(projects: Project[], search: string, status: string) {
  const query = search.toLowerCase();
  return projects.filter((p) => (status === "all" || p.status === status) &&
    [p.project_name, p.end_customer_name, p.country, ...p.involved_companies].some((s) => s.toLowerCase().includes(query)));
}

export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: async (): Promise<Project[]> => {
    const { data, error } = await supabase.from("projects").select("*").order("start_date", { ascending: false }).order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []).map((p) => ({
      ...p,
      status: p.status as ProjectStatus,
      involved_companies: Array.isArray(p.involved_companies) ? p.involved_companies.filter((n): n is string => typeof n === "string") : [],
      submitted_offers: readSubmittedOffers(p.submitted_offers),
    }));
  },
});

export async function saveProject(input: ProjectInput, id?: string) {
  const payload = projectPayload(input);
  const result = id
    ? await supabase.from("projects").update(payload).eq("id", id).select().single()
    : await supabase.from("projects").insert(payload).select().single();
  if (result.error) throw result.error;
  return result.data;
}

/** Changes only submitted offers, preserving every other project field. */
export async function saveSubmittedOffers(projectId: string, submittedOffers: SubmittedOffer[]) {
  const { error } = await supabase.from("projects").update({ submitted_offers: submittedOffers }).eq("id", projectId);
  if (error) throw error;
}

export async function deleteProject(id: string) {
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw error;
}
