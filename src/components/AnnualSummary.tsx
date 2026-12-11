import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Pencil, Plus, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { achievement, annualTotals, eur, type Offer } from "@/lib/offers";
import { annualTargetsQuery, resolvedTotals, saveAnnualTarget, type AnnualTarget } from "@/lib/annual-targets";

type Field = "budget" | "manual_ordered" | "manual_forecast";
const blankTarget = (year: number): AnnualTarget => ({ year, budget: 0, manual_ordered: null, manual_forecast: null });

export function AnnualSummary({ offers }: { offers: Offer[] }) {
  const qc = useQueryClient();
  const { data: targets = [] } = useQuery(annualTargetsQuery);
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<Record<number, AnnualTarget>>({});
  const [newYear, setNewYear] = useState("");
  const [saving, setSaving] = useState(false);
  const currentYear = new Date().getFullYear();
  const auto = annualTotals(offers);
  const years = [...new Set([...auto.keys(), ...targets.map((t) => t.year), currentYear, ...(editing ? Object.keys(drafts).map(Number) : [])])].sort((a, b) => a - b);
  const rows = years.map((year) => {
    const saved = targets.find((t) => t.year === year);
    const target = editing ? drafts[year] ?? saved : saved;
    const totals = resolvedTotals(year, currentYear, auto.get(year), target);
    return { year, label: String(year), target, ...totals, budget: target?.budget ?? 0 };
  });

  function beginEdit() {
    setDrafts(Object.fromEntries(targets.map((target) => [target.year, { ...target }])));
    setEditing(true);
  }

  function cancelEdit() {
    setEditing(false);
    setDrafts({});
    setNewYear("");
  }

  function updateDraft(year: number, field: Field, raw: string) {
    const value = raw.trim() === "" ? (field === "budget" ? 0 : null) : Number(raw);
    if (value !== null && (!Number.isFinite(value) || value < 0)) return;
    setDrafts((current) => ({
      ...current,
      [year]: { ...(current[year] ?? targets.find((t) => t.year === year) ?? blankTarget(year)), [field]: value },
    }));
  }

  function addYear() {
    const year = Number(newYear);
    if (!Number.isInteger(year) || year < 2000 || year > 2100) { toast.error("Inserisci un anno valido"); return; }
    if (years.includes(year)) { toast.error("Anno già presente"); return; }
    setDrafts((current) => ({ ...current, [year]: blankTarget(year) }));
    setNewYear("");
  }

  async function saveAll() {
    if (saving) return;
    const fields: Field[] = ["budget", "manual_ordered", "manual_forecast"];
    const changed = Object.values(drafts).filter((draft) => {
      const existing = targets.find((target) => target.year === draft.year);
      return !existing || fields.some((field) => draft[field] !== existing[field]);
    });
    if (changed.length === 0) { cancelEdit(); return; }
    setSaving(true);
    try {
      await Promise.all(changed.map(saveAnnualTarget));
      await qc.invalidateQueries({ queryKey: ["annual_targets"] });
      toast.success("Riepilogo annuale aggiornato");
      cancelEdit();
    } catch {
      toast.error("Salvataggio non riuscito");
    } finally {
      setSaving(false);
    }
  }

  const cell = (year: number, field: Field, value: number | null, placeholder: string) => (
    <Input key={`${year}-${field}-${value ?? ""}`} aria-label={`${field} ${year}`} type="number" min={0} step="0.01" className="ml-auto h-8 w-36 text-right"
      defaultValue={value ?? ""} placeholder={placeholder} onBlur={(e) => updateDraft(year, field, e.target.value)}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
  );

  return (
    <section className="space-y-5" aria-label="Riepilogo annuale">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">Riepilogo annuale: Forecast, Ordinato e Budget</CardTitle>
          {editing ? <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" disabled={saving} onClick={cancelEdit}><X className="h-4 w-4" />Annulla</Button>
            <Button type="button" size="sm" disabled={saving} onClick={() => void saveAll()}><Save className="h-4 w-4" />{saving ? "Salvataggio…" : "Salva"}</Button>
          </div> : <Button type="button" variant="outline" size="sm" onClick={beginEdit}><Pencil className="h-4 w-4" />Modifica</Button>}
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Anno</TableHead><TableHead className="text-right">Totale Forecast (€)</TableHead><TableHead className="text-right">Totale Ordinato (€)</TableHead><TableHead className="text-right">Budget (€)</TableHead><TableHead className="text-right">% Achievement</TableHead></TableRow></TableHeader>
            <TableBody>
              {[...rows].reverse().map((r) => {
                const editablePast = editing && r.year < currentYear;
                const autoRow = auto.get(r.year) ?? { forecast: 0, ordered: 0 };
                const pct = achievement(r.ordered, r.budget);
                return <TableRow key={r.year}>
                  <TableCell className="font-medium">{r.year}</TableCell>
                  <TableCell className="text-right">{editablePast ? cell(r.year, "manual_forecast", r.target?.manual_forecast ?? null, eur(autoRow.forecast)) : <span className="font-semibold tabular-nums">{eur(r.forecast)}</span>}</TableCell>
                  <TableCell className="text-right">{editablePast ? cell(r.year, "manual_ordered", r.target?.manual_ordered ?? null, eur(autoRow.ordered)) : <span className="font-semibold tabular-nums">{eur(r.ordered)}</span>}</TableCell>
                  <TableCell className="text-right">{editing ? cell(r.year, "budget", r.target ? r.budget : null, "0") : <span className="tabular-nums">{eur(r.budget)}</span>}</TableCell>
                  <TableCell className="text-right tabular-nums font-semibold">{pct === null ? "-" : `${pct.toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`}</TableCell>
                </TableRow>;
              })}
            </TableBody>
          </Table>
          {editing && <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
            <Input aria-label="Nuovo anno" type="number" placeholder="Anno" className="h-9 w-28" value={newYear} onChange={(e) => setNewYear(e.target.value)} />
            <Button type="button" variant="outline" size="sm" onClick={addYear}><Plus className="h-4 w-4" />Aggiungi Anno</Button>
          </div>}
          <p className="px-4 py-3 text-xs text-muted-foreground">Anno corrente e futuri calcolati automaticamente. Per gli anni passati, lascia vuoto per usare il valore calcolato (mostrato in grigio).</p>
        </CardContent>
      </Card>
      <div className="grid gap-5 md:grid-cols-2">
        <CompareChart title="Ordinato vs Budget" rows={rows} dataKey="ordered" name="Totale Ordinato" />
        <CompareChart title="Forecast vs Budget" rows={rows} dataKey="forecast" name="Totale Forecast" />
      </div>
    </section>
  );
}

function CompareChart({ title, rows, dataKey, name }: { title: string; rows: { label: string; ordered: number; forecast: number; budget: number }[]; dataKey: "ordered" | "forecast"; name: string }) {
  return <Card>
    <CardHeader><CardTitle className="text-base">{title}</CardTitle></CardHeader>
    <CardContent className="h-72">
      <ResponsiveContainer>
        <BarChart data={rows}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="label" fontSize={12} />
          <YAxis fontSize={12} tickFormatter={(v: number) => `€${Math.round(v / 1000)}k`} />
          <Tooltip formatter={(v: number) => eur(v)} />
          <Legend />
          <Bar dataKey={dataKey} name={name} fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="budget" name="Budget" fill="var(--chart-3)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </CardContent>
  </Card>;
}
