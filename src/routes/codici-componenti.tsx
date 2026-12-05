import { useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from "@/components/ui/alert-dialog";
import { componentCodesQuery, groupComponentCodes, saveComponentCode, deleteComponentCode, type ComponentCode, type ComponentCodeInput } from "@/lib/component-codes";

export const Route = createFileRoute("/codici-componenti")({
  head: () => ({ meta: [
    { title: "Codici Componenti — HORIEN Offer Tracker" },
    { name: "description", content: "Catalogo HORIEN di batterie, monitoring, cavi, junction box, rack e packaging con codici prodotto." },
    { property: "og:title", content: "Codici Componenti — HORIEN Offer Tracker" },
    { property: "og:description", content: "Catalogo HORIEN di componenti e codici prodotto organizzati per famiglia." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  loader: async ({ context }) => { await context.queryClient.ensureQueryData(componentCodesQuery); },
  pendingComponent: () => <p className="text-muted-foreground">Caricamento catalogo…</p>,
  errorComponent: CatalogError,
  notFoundComponent: () => <p>Catalogo non trovato.</p>,
  component: CatalogPage,
});

function CatalogError() {
  const router = useRouter();
  return <div className="space-y-3"><p role="alert">Caricamento del catalogo non riuscito.</p><Button onClick={() => void router.invalidate()}>Riprova</Button></div>;
}

function CatalogPage() {
  const { data: rows } = useSuspenseQuery(componentCodesQuery);
  const qc = useQueryClient();
  const [editMode, setEditMode] = useState(false);
  const [editor, setEditor] = useState<{ id?: string; input: ComponentCodeInput } | null>(null);
  const [deleting, setDeleting] = useState<ComponentCode | null>(null);
  const [busy, setBusy] = useState(false);
  const groups = groupComponentCodes(rows);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!editor || busy) return;
    setBusy(true);
    try {
      await saveComponentCode(editor.input, editor.id);
      await qc.invalidateQueries({ queryKey: ["component-codes"] });
      setEditor(null);
      toast.success("Componente salvato");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Salvataggio non riuscito"); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!deleting || busy) return;
    setBusy(true);
    try {
      await deleteComponentCode(deleting.id);
      await qc.invalidateQueries({ queryKey: ["component-codes"] });
      setDeleting(null);
      toast.success("Componente eliminato");
    } catch { toast.error("Eliminazione non riuscita"); }
    finally { setBusy(false); }
  }

  return <div className="space-y-6">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-bold text-foreground">Codici Componenti</h1><p className="text-sm text-muted-foreground">{rows.length} componenti · {groups.length} famiglie</p></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setEditMode(!editMode)}>{editMode ? <Check className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}{editMode ? "Fine modifiche" : "Modifica"}</Button>
        <Button onClick={() => setEditor({ input: { family: "", product_name: "", code: "" } })}><Plus className="h-4 w-4" />Aggiungi Componente</Button>
      </div>
    </header>
    {rows.length === 0 && <p className="text-muted-foreground">Nessun componente.</p>}
    <div className="grid items-start gap-x-8 gap-y-6 xl:grid-cols-2">
      {groups.map(({ family, items }) => <section key={family} className="min-w-0" aria-label={family}>
        <h2 className="border-b border-primary pb-2 text-lg font-semibold text-foreground">{family}<span className="ml-2 text-sm font-normal text-muted-foreground">{items.length}</span></h2>
        <div className="divide-y divide-border">
          <div className="flex gap-3 py-2 text-xs font-medium text-muted-foreground"><span className="flex-1">Prodotto</span><span className="w-24 text-right">Codice</span>{editMode && <span className="w-20" />}</div>
          {items.map((row) => <div key={row.id} className="flex items-center gap-3 py-3 text-sm">
            <span className="min-w-0 flex-1 break-words font-medium">{row.product_name}</span>
            <span className="w-24 shrink-0 break-all text-right font-mono tabular-nums text-muted-foreground">{row.code}</span>
            {editMode && <div className="flex w-20 shrink-0">
              <Button variant="ghost" size="icon" title={`Modifica ${row.product_name}`} aria-label={`Modifica ${row.product_name}`} onClick={() => setEditor({ id: row.id, input: { family: row.family, product_name: row.product_name, code: row.code } })}><Pencil className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" title={`Elimina ${row.product_name}`} aria-label={`Elimina ${row.product_name}`} onClick={() => setDeleting(row)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>}
          </div>)}
        </div>
      </section>)}
    </div>
    <Dialog open={editor !== null} onOpenChange={(open) => { if (!open && !busy) setEditor(null); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{editor?.id ? "Modifica componente" : "Aggiungi Componente"}</DialogTitle><DialogDescription>Codici Componenti</DialogDescription></DialogHeader>
        {editor && <form onSubmit={save} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="component-family">Famiglia</Label><Input id="component-family" list="component-families" required disabled={busy} value={editor.input.family} onChange={(e) => setEditor({ ...editor, input: { ...editor.input, family: e.target.value } })} /><datalist id="component-families">{groups.map(({ family }) => <option key={family} value={family} />)}</datalist></div>
          <div className="space-y-1.5"><Label htmlFor="component-product">Prodotto</Label><Input id="component-product" required disabled={busy} value={editor.input.product_name} onChange={(e) => setEditor({ ...editor, input: { ...editor.input, product_name: e.target.value } })} /></div>
          <div className="space-y-1.5"><Label htmlFor="component-code">Codice</Label><Input id="component-code" required disabled={busy} value={editor.input.code} onChange={(e) => setEditor({ ...editor, input: { ...editor.input, code: e.target.value } })} /></div>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" disabled={busy} onClick={() => setEditor(null)}>Annulla</Button><Button type="submit" disabled={busy}>{busy ? "Salvataggio…" : "Salva"}</Button></div>
        </form>}
      </DialogContent>
    </Dialog>
    <AlertDialog open={deleting !== null} onOpenChange={(open) => { if (!open && !busy) setDeleting(null); }}>
      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Eliminare {deleting?.product_name}?</AlertDialogTitle><AlertDialogDescription>Il componente verrà rimosso dal catalogo. I listini clienti restano invariati.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel disabled={busy}>Annulla</AlertDialogCancel><Button variant="destructive" disabled={busy} onClick={() => void remove()}>{busy ? "Eliminazione…" : "Elimina"}</Button></AlertDialogFooter></AlertDialogContent>
    </AlertDialog>
  </div>;
}