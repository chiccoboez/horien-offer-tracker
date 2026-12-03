import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PRICELIST_SECTIONS, emptyConditions, setPricelistPrice, updateCustomerCommercial, type Customer, type CustomerCommercialInput } from "@/lib/customers";

export function CustomerPricelist({ customer }: { customer: Customer }) {
  const qc = useQueryClient();
  const [v, setV] = useState<CustomerCommercialInput>({
    pricelist_data: { ...customer.pricelist_data },
    customer_conditions: { ...customer.customer_conditions },
    pricelist_notes: customer.pricelist_notes,
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      await updateCustomerCommercial(customer.id, v);
      await qc.invalidateQueries({ queryKey: ["customers"] });
      toast.success("Listino, condizioni e note salvati");
    } catch { toast.error("Salvataggio del listino non riuscito"); }
    finally { setSaving(false); }
  }

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h2 className="text-lg font-semibold">Listino Prezzi</h2><p className="text-sm text-muted-foreground">Lascia vuoto il prezzo per rimuoverlo dal listino.</p></div>
      <Button type="button" variant="outline" size="sm" onClick={() => setV({ ...v, pricelist_data: {} })}>Svuota listino</Button>
    </div>
    {PRICELIST_SECTIONS.map((section) => <Card key={section.title}>
      <CardHeader className="pb-3"><CardTitle className="text-base">{section.title}</CardTitle></CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {section.items.map((item) => <div key={item.key} className="space-y-1.5">
          <Label htmlFor={`price-${item.key}`}>{item.label}</Label>
          <div className="relative"><span className="pointer-events-none absolute left-3 top-2 text-sm text-muted-foreground">€</span><Input id={`price-${item.key}`} aria-label={`Prezzo ${item.label}`} className="pl-7" type="number" min={0} step="0.01" value={v.pricelist_data[item.key] ?? ""} onChange={(e) => setV({ ...v, pricelist_data: setPricelistPrice(v.pricelist_data, item.key, e.target.value) })} /></div>
        </div>)}
      </CardContent>
    </Card>)}

    <Card>
      <CardHeader><CardTitle className="text-base">Condizioni del cliente</CardTitle></CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5"><Label htmlFor="customer-delivery">Consegna</Label><Input id="customer-delivery" value={v.customer_conditions.delivery} onChange={(e) => setV({ ...v, customer_conditions: { ...v.customer_conditions, delivery: e.target.value } })} /></div>
        <div className="space-y-1.5"><Label htmlFor="customer-payment">Termini di Pagamento</Label><Input id="customer-payment" value={v.customer_conditions.payment_terms} onChange={(e) => setV({ ...v, customer_conditions: { ...v.customer_conditions, payment_terms: e.target.value } })} /></div>
        <div className="space-y-1.5"><Label htmlFor="customer-warranty">Garanzia</Label><Input id="customer-warranty" value={v.customer_conditions.warranty} onChange={(e) => setV({ ...v, customer_conditions: { ...v.customer_conditions, warranty: e.target.value } })} /></div>
      </CardContent>
    </Card>
    <div className="space-y-1.5"><Label htmlFor="pricelist-notes">Note Listino</Label><Textarea id="pricelist-notes" rows={4} placeholder="Note dedicate al listino prezzi…" value={v.pricelist_notes ?? ""} onChange={(e) => setV({ ...v, pricelist_notes: e.target.value })} /></div>
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" onClick={() => setV({ pricelist_data: { ...customer.pricelist_data }, customer_conditions: { ...customer.customer_conditions }, pricelist_notes: customer.pricelist_notes })}>Annulla modifiche</Button>
      <Button type="button" disabled={saving} onClick={() => void save()}>{saving ? "Salvataggio…" : "Salva listino, condizioni e note"}</Button>
    </div>
  </div>;
}

export const emptyCommercialInput = (): CustomerCommercialInput => ({ pricelist_data: {}, customer_conditions: emptyConditions(), pricelist_notes: null });
