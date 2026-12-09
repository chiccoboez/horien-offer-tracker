import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { achievement, annualTotals, eur, type Offer } from "@/lib/offers";
import { annualTargetsQuery, resolvedTotals, saveAnnualTarget, type AnnualTarget } from "@/lib/annual-targets";

type Field = "budget" | "manual_ordered" | "manual_forecast";

export function AnnualSummary({ offers }: { offers: Offer[] }) {
  const qc = useQueryClient();
  const { data: targets = [] } = useQuery(annualTargetsQuery);
  const [newYear, setNewYear] = useState("");
  const currentYear = new Date().getFullYear();
  const auto = annualTotals(offers);
  const years = [...new Set([...auto.keys(), ...targets.map((t) => t.year), currentYear])].sort((a, b) => a - b);
  const rows = years.map((year) => {
    const target = targets.find((t) => t.year === year);
    const totals = resolvedTotals(year, currentYear, auto.get(year), target);
    return { year, label: String(year), target, ...totals, budget: target?.budget ?? 0 };
  });

  async function save(year: number, field: Field, raw: string) {
    const existing: AnnualTarget = targets.find((t) => t.year === year) ?? { year, budget: 0, manual_ordered: null, manual_forecast: null };
    const value = raw.trim() === "" ? (field === "budget" ? 0 : null) : Number(raw);
    if (value !== null && !Number.isFinite(value)) return;
    if (existing[field] === value && targets.some((t) => t.year === year)) return;
    try {
      await saveAnnualTarget({ ...existing, [field]: value });
      await qc.invalidateQueries({ queryKey: ["annual_targets"] });
      toast.success(`Anno ${year} aggiornato`);
    } catch { toast.error("Salvataggio non riuscito"); }
  }

  async function addYear() {
    const y = Number(newYear);
    if (!Number.isInteger(y) || y < 2000 || y > 2100) { toast.error("Inserisci un anno valido"); return; }
    if (years.includes(y) && targets.some((t) => t.year === y)) { toast.error("Anno già presente"); return; }
    await save(y, "budget", "0");
    setNewYear("");
  }

  const cell = (year: number, field: Field, value: number | null, placeholder: string) => (
    <Input key={`${year}-${field}-${value ?? ""}`} aria-label={`${field} ${year}`} type="number" min={0} step="0.01" className="ml-auto h-8 w-36 text-right"
      defaultValue={value ?? ""} placeholder={placeholder} onBlur={(e) => void save(year, field, e.target.value)}
      onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} />
  );

  return (
    <section className="space-y-5 border-t pt-6" aria-label="Riepilogo annuale">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">Riepilogo annuale: Forecast, Ordinato e Budget</CardTitle>
          <div className="flex gap-2">
            <Input aria-label="Nuovo anno" type="number" placeholder="Anno" className="h-9 w-24" value={newYear} onChange={(e) => setNewYear(e.target.value)} />
            <Button type="button" size="sm" onClick={() => void addYear()}><Plus className="h-4 w-4" />Aggiungi Anno</Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Anno</TableHead><TableHead className="text-right">Totale Forecast (€)</TableHead><TableHead className="text-right">Totale Ordinato (€)</TableHead><TableHead className="text-right">Budget (€)</TableHead><TableHead className="text-right">% Achievement</TableHead></TableRow></TableHeader>
            <TableBody>
              {[...rows].reverse().map((r) => {
                const past = r.year !== currentYear;
                const autoRow = auto.get(r.year) ?? { forecast: 0, ordered: 0 };
                const pct = achievement(r.ordered, r.budget);
                return <TableRow key={r.year}>
                  <TableCell className="font-medium">{r.year}</TableCell>
                  <TableCell className="text-right">{past ? cell(r.year, "manual_forecast", r.target?.manual_forecast ?? null, eur(autoRow.forecast)) : <span className="font-semibold">{eur(r.forecast)}</span>}</TableCell>
                  <TableCell className="text-right">{past ? cell(r.year, "manual_ordered", r.target?.manual_ordered ?? null, eur(autoRow.ordered)) : <span className="font-semibold">{eur(r.ordered)}</span>}</TableCell>
                  <TableCell className="text-right">{cell(r.year, "budget", r.target ? r.budget : null, "0")}</TableCell>
                  <TableCell className="text-right tabular-nums font-semibold">{pct === null ? "-" : `${pct.toLocaleString("it-IT", { maximumFractionDigits: 1 })}%`}</TableCell>
                </TableRow>;
              })}
            </TableBody>
          </Table>
          <p className="px-4 py-3 text-xs text-muted-foreground">Anno corrente calcolato automaticamente. Per gli anni passati, lascia vuoto per usare il valore calcolato (mostrato in grigio).</p>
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
