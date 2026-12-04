import { useState } from "react";
import { Download, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { openAttachment, uploadAttachment } from "@/lib/attachments";
import { eur } from "@/lib/offers";
import type { SubmittedOffer } from "@/lib/projects";

const emptyOffer = (companyName = ""): SubmittedOffer => ({ id: crypto.randomUUID(), company_name: companyName, total_amount: 0, pdf_url: null, pdf_name: null });

export function SubmittedOffersEditor({ offers, companies, onChange }: {
  offers: SubmittedOffer[];
  companies: string[];
  onChange: (offers: SubmittedOffer[]) => void | Promise<void>;
}) {
  const [editing, setEditing] = useState<SubmittedOffer | null>(null);
  const [deleting, setDeleting] = useState<SubmittedOffer | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const companyOptions = [...new Set([...companies, ...(editing?.company_name ? [editing.company_name] : [])])];

  function open(offer: SubmittedOffer) {
    setFile(null);
    setEditing({ ...offer });
  }

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    if (!editing || busy) return;
    if (!editing.company_name) { toast.error("Seleziona l'azienda"); return; }
    setBusy(true);
    try {
      const uploaded = file ? { pdf_url: await uploadAttachment(file, "project-submitted-offers"), pdf_name: file.name } : {};
      const nextOffer = { ...editing, ...uploaded };
      const next = offers.some((o) => o.id === nextOffer.id)
        ? offers.map((o) => o.id === nextOffer.id ? nextOffer : o)
        : [...offers, nextOffer];
      await onChange(next);
      setEditing(null);
      setFile(null);
    } catch {
      toast.error("Salvataggio non riuscito. Controlla anche il PDF, se presente.");
    } finally { setBusy(false); }
  }

  async function remove() {
    if (!deleting || busy) return;
    setBusy(true);
    try {
      await onChange(offers.filter((o) => o.id !== deleting.id));
      setDeleting(null);
    } catch { toast.error("Impossibile eliminare l'offerta presentata"); }
    finally { setBusy(false); }
  }

  return <section className="space-y-3" aria-label="Offerte presentate">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold">Offerte presentate</h2><p className="text-sm text-muted-foreground">Una riga per ogni azienda coinvolta.</p></div>
      <Button type="button" size="sm" disabled={companies.length === 0 || busy} onClick={() => open(emptyOffer(companies[0]))}><Plus className="h-4 w-4" />Aggiungi offerta</Button>
    </div>
    {companies.length === 0 && <p className="text-sm text-muted-foreground">Aggiungi prima un'azienda coinvolta per inserire un'offerta.</p>}
    {offers.length === 0 ? <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">Nessuna offerta presentata.</p> : <div className="divide-y divide-border rounded-md border border-border">
      {offers.map((offer) => <div key={offer.id} className="flex flex-wrap items-center gap-3 p-3">
        <div className="min-w-0 flex-1"><p className="break-words font-medium">{offer.company_name}</p><p className="text-sm font-semibold text-primary">{eur(offer.total_amount)}</p></div>
        {offer.pdf_url && <Button type="button" variant="outline" size="sm" className="max-w-full" onClick={() => offer.pdf_url && openAttachment(offer.pdf_url).catch(() => toast.error("Impossibile aprire il PDF"))}><Download className="h-4 w-4 shrink-0" /><span className="truncate">{offer.pdf_name || "Apri PDF"}</span></Button>}
        <Button type="button" variant="ghost" size="icon" aria-label={`Modifica offerta ${offer.company_name}`} onClick={() => open(offer)}><Pencil className="h-4 w-4" /></Button>
        <Button type="button" variant="ghost" size="icon" aria-label={`Elimina offerta ${offer.company_name}`} onClick={() => setDeleting(offer)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
      </div>)}
    </div>}

    <Dialog open={!!editing} onOpenChange={(openState) => { if (!openState && !busy) { setEditing(null); setFile(null); } }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>{offers.some((o) => o.id === editing?.id) ? "Modifica offerta presentata" : "Nuova offerta presentata"}</DialogTitle><DialogDescription>Azienda, importo e PDF facoltativo.</DialogDescription></DialogHeader>
        {editing && <div className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="submitted-company">Azienda *</Label><Select value={editing.company_name} onValueChange={(company_name) => setEditing({ ...editing, company_name })}><SelectTrigger id="submitted-company"><SelectValue placeholder="Seleziona azienda" /></SelectTrigger><SelectContent>{companyOptions.map((company) => <SelectItem key={company} value={company}>{company}</SelectItem>)}</SelectContent></Select></div>
          <div className="space-y-1.5"><Label htmlFor="submitted-amount">Importo totale (€) *</Label><Input id="submitted-amount" type="number" min={0} step="0.01" required value={editing.total_amount} onChange={(e) => setEditing({ ...editing, total_amount: Number(e.target.value) })} /></div>
          <div className="space-y-1.5"><Label htmlFor="submitted-pdf">PDF offerta</Label><Input id="submitted-pdf" type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            {(file || editing.pdf_name) && <div className="flex items-center gap-2 text-sm"><span className="min-w-0 flex-1 break-all text-muted-foreground">{file?.name || editing.pdf_name}</span><Button type="button" variant="ghost" size="icon" aria-label="Rimuovi PDF offerta presentata" onClick={() => { setFile(null); setEditing({ ...editing, pdf_url: null, pdf_name: null }); }}><X className="h-4 w-4" /></Button></div>}
          </div>
          <Button type="button" disabled={busy} onClick={() => void save()}>{busy ? "Salvataggio…" : "Salva offerta presentata"}</Button>
        </div>}
      </DialogContent>
    </Dialog>
    <AlertDialog open={!!deleting} onOpenChange={(openState) => { if (!openState && !busy) setDeleting(null); }}>
      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Eliminare l'offerta presentata?</AlertDialogTitle><AlertDialogDescription>La riga di “{deleting?.company_name}” verrà rimossa. Il PDF eventualmente caricato resta nello storage.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>Annulla</AlertDialogCancel><AlertDialogAction disabled={busy} onClick={(e) => { e.preventDefault(); void remove(); }}>Elimina</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
    </AlertDialog>
  </section>;
}
