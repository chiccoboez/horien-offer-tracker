import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Download } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SubmittedOffersEditor } from "@/components/SubmittedOffersEditor";
import { openAttachment } from "@/lib/attachments";
import { projectsQuery, saveSubmittedOffers } from "@/lib/projects";

export const Route = createFileRoute("/progetti/$id")({
  head: () => ({ meta: [
    { title: "Dettaglio progetto — HORIEN Offer Tracker" },
    { name: "description", content: "Dettaglio del progetto HORIEN con offerte presentate, importi e PDF." },
    { property: "og:title", content: "Dettaglio progetto — HORIEN Offer Tracker" },
    { property: "og:description", content: "Dettaglio del progetto HORIEN con offerte presentate, importi e PDF." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProjectDetail,
});

function ProjectDetail() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const { data: projects = [], isLoading } = useQuery(projectsQuery);
  const project = projects.find((p) => p.id === id);
  if (isLoading) return <p className="text-muted-foreground">Caricamento…</p>;
  if (!project) return <p className="text-muted-foreground">Progetto non trovato. <Link to="/progetti" className="text-primary underline">Torna ai progetti</Link></p>;

  return <div className="mx-auto max-w-5xl space-y-6">
    <Link to="/progetti" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Progetti</Link>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-2xl font-bold">{project.project_name}</h1><p className="mt-1 text-sm text-muted-foreground">Inizio: {project.start_date}{project.end_customer_name ? ` · Cliente finale: ${project.end_customer_name}` : ""}</p></div>
      <Badge variant={project.status === "Completato" ? "default" : project.status === "RFQ" ? "secondary" : "outline"}>{project.status}</Badge>
    </div>
    <Card>
      <CardHeader><CardTitle>Offerte presentate</CardTitle></CardHeader>
      <CardContent><SubmittedOffersEditor offers={project.submitted_offers} companies={project.involved_companies} onChange={async (offers) => {
        await saveSubmittedOffers(project.id, offers);
        await qc.invalidateQueries({ queryKey: ["projects"] });
        toast.success("Offerte presentate aggiornate");
      }} /></CardContent>
    </Card>
    <div className="grid gap-4 md:grid-cols-2">
      <Card><CardHeader><CardTitle className="text-base">Aziende coinvolte</CardTitle></CardHeader><CardContent>{project.involved_companies.length ? <ul className="list-inside list-disc space-y-1 text-sm">{project.involved_companies.map((company, index) => <li key={`${company}-${index}`}>{company}</li>)}</ul> : <p className="text-sm text-muted-foreground">Nessuna azienda coinvolta.</p>}</CardContent></Card>
      <Card><CardHeader><CardTitle className="text-base">Specifiche</CardTitle></CardHeader><CardContent className="space-y-3"><p className="whitespace-pre-wrap break-words text-sm">{project.specifications_text || "Nessuna specifica testuale."}</p>{project.specifications_file_url && <Button variant="outline" size="sm" onClick={() => project.specifications_file_url && openAttachment(project.specifications_file_url).catch(() => toast.error("Impossibile aprire l'allegato"))}><Download className="h-4 w-4" />{project.specifications_file_name || "Apri allegato"}</Button>}</CardContent></Card>
    </div>
    {project.notes && <Card><CardHeader><CardTitle className="text-base">Note</CardTitle></CardHeader><CardContent><p className="whitespace-pre-wrap break-words text-sm">{project.notes}</p></CardContent></Card>}
  </div>;
}
