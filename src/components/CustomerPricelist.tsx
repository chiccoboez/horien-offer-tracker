import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Save, X, Eraser, FileSpreadsheet, FileText } from "lucide-react";
import { exportPricelistExcel, exportPricelistPdf } from "@/lib/pricelist-export";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PRICELIST_SECTIONS, emptyConditions, editablePricelist, pricelistPrice, setPricelistPrice, updateCustomerCommercial, type Customer, type CustomerCommercialInput } from "@/lib/customers";
import { componentCodesQuery } from "@/lib/component-codes";

export function CustomerPricelist({ customer }: { customer: Customer }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState<CustomerCommercialInput>({
    pricelist_data: editablePricelist(customer.pricelist_data),
    customer_conditions: { ...customer.customer_conditions },
    pricelist_notes: customer.pricelist_notes,
  });
  const [saving, setSaving] = useState(false);
  const shown = editing ? v : customer;
  const money = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
  function beginEdit() {
    setV({ pricelist_data: editablePricelist(customer.pricelist_data), customer_conditions: { ...customer.customer_conditions }, pricelist_notes: customer.pricelist_notes });
    setEditing(true);
  }

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await updateCustomerCommercial(customer.id, v);
      await qc.invalidateQueries({ queryKey: ["customers"] });
      setEditing(false);
      toast.success("Listino, condizioni e note salvati");
    } catch { toast.error("Salvataggio del listino non riuscito"); }
    finally { setSaving(false); }
  }

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">Listino Prezzi</h2>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={!editing || saving} onClick={() => { if (!window.confirm("Svuotare tutti i prezzi del listino? Le condizioni e le note restano invariate.")) return; setV((current) => ({ ...current, pricelist_data: {} })); }}><Eraser className="h-4 w-4" />Svuota listino</Button>
        <Button type="button" variant="outline" size="sm" onClick={() => exportPricelistExcel(customer).catch(() => toast.error("Esportazione Excel non riuscita"))}><FileSpreadsheet className="h-4 w-4" />Esporta Excel</Button>
        <Button type="button" variant="outline" size="sm" onClick={() => { void qc.fetchQuery(componentCodesQuery).then((codes) => exportPricelistPdf(customer, codes)).catch(() => toast.error("Esportazione PDF non riuscita")); }}><FileText className="h-4 w-4" />Esporta PDF</Button>
        {!editing && <Button type="button" variant="outline" size="sm" onClick={beginEdit}><Pencil className="h-4 w-4" />Modifica</Button>}
      </div>
    </div>
    {PRICELIST_SECTIONS.map((section) => <Card key={section.title}>
      <CardHeader className="pb-3"><CardTitle className="text-base">{section.title}</CardTitle></CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {section.items.map((item) => <div key={item.key} className="space-y-1.5">
          <Label htmlFor={editing ? `price-${item.key}` : undefined}>{item.label}</Label>
          {editing ? <div className="relative"><span className="pointer-events-none absolute left-3 top-2 text-sm text-muted-foreground">€</span><Input id={`price-${item.key}`} aria-label={`Prezzo ${item.label}`} className="pl-7" type="number" min={0} step="0.01" disabled={saving} value={v.pricelist_data[item.key] ?? ""} onChange={(e) => setV({ ...v, pricelist_data: setPricelistPrice(v.pricelist_data, item.key, e.target.value) })} /></div> : <p className="text-sm tabular-nums text-muted-foreground">{pricelistPrice(shown.pricelist_data, item.key) === undefined ? "-" : money.format(pricelistPrice(shown.pricelist_data, item.key) ?? 0)}</p>}
        </div>)}
      </CardContent>
    </Card>)}

    <Card>
      <CardHeader><CardTitle className="text-base">Condizioni del cliente</CardTitle></CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-3">
        {([{ key: "delivery", label: "Consegna" }, { key: "payment_terms", label: "Termini di Pagamento" }, { key: "warranty", label: "Garanzia" }] as const).map(({ key, label }) => <div key={key} className="space-y-1.5"><Label htmlFor={editing ? `customer-${key}` : undefined}>{label}</Label>{editing ? <Input id={`customer-${key}`} disabled={saving} value={v.customer_conditions[key]} onChange={(e) => setV({ ...v, customer_conditions: { ...v.customer_conditions, [key]: e.target.value } })} /> : <p className="break-words whitespace-pre-wrap text-sm text-muted-foreground">{shown.customer_conditions[key].trim() || "-"}</p>}</div>)}
      </CardContent>
    </Card>
    <div className="space-y-1.5"><Label htmlFor={editing ? "pricelist-notes" : undefined}>Note Listino</Label>{editing ? <Textarea id="pricelist-notes" rows={4} disabled={saving} value={v.pricelist_notes ?? ""} onChange={(e) => setV({ ...v, pricelist_notes: e.target.value })} /> : <p className="break-words whitespace-pre-wrap text-sm text-muted-foreground">{shown.pricelist_notes?.trim() || "-"}</p>}</div>
    {editing && <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={saving} onClick={() => setEditing(false)}><X className="h-4 w-4" />Annulla</Button>
      <Button type="button" disabled={saving} onClick={() => void save()}><Save className="h-4 w-4" />{saving ? "Salvataggio…" : "Salva"}</Button>
    </div>}
  </div>;
}

export const emptyCommercialInput = (): CustomerCommercialInput => ({ pricelist_data: {}, customer_conditions: emptyConditions(), pricelist_notes: null });
