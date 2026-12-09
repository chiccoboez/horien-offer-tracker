import { PRICELIST_SECTIONS, pricelistPrice, type Customer } from "@/lib/customers";

const money = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
const SECTION_ORDER = ["Batterie", "Packaging", "Monitoring", "Cavi", "Rack", "Junction"];

export function pricelistExportData(c: Customer) {
  const sections = [...PRICELIST_SECTIONS].sort((a, b) => SECTION_ORDER.findIndex((t) => a.title.startsWith(t)) - SECTION_ORDER.findIndex((t) => b.title.startsWith(t)))
    .map((s) => ({ title: s.title, rows: s.items.map((i) => { const p = pricelistPrice(c.pricelist_data, i.key); return [i.label, p === undefined ? "-" : money.format(p)] as [string, string]; }) }));
  const conditions: [string, string][] = [
    ["Consegna", c.customer_conditions.delivery.trim() || "-"],
    ["Termini di Pagamento", c.customer_conditions.payment_terms.trim() || "-"],
    ["Garanzia", c.customer_conditions.warranty.trim() || "-"],
  ];
  const subtitle = c.customer_type ? `${c.company_name} (${c.customer_type})` : c.company_name;
  return { title: "HORIEN - Listino Prezzi", subtitle, sections, conditions, notes: c.pricelist_notes?.trim() || "" };
}

const fileBase = (c: Customer) => `Listino_${c.company_name.replace(/[^\w-]+/g, "_")}`;

export async function exportPricelistExcel(c: Customer) {
  const XLSX = await import("xlsx");
  const d = pricelistExportData(c);
  const aoa: string[][] = [[d.title], [d.subtitle], []];
  for (const s of d.sections) aoa.push([s.title], ["Prodotto", "Prezzo"], ...s.rows, []);
  aoa.push(["Condizioni del cliente"], ...d.conditions, []);
  if (d.notes) aoa.push(["Note Listino"], [d.notes]);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 40 }, { wch: 40 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Listino");
  XLSX.writeFile(wb, `${fileBase(c)}.xlsx`);
}

export async function exportPricelistPdf(c: Customer) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const d = pricelistExportData(c);
  const doc = new jsPDF();
  const primary: [number, number, number] = [0, 82, 147];
  doc.setFontSize(16); doc.setTextColor(...primary); doc.text(d.title, 14, 18);
  doc.setFontSize(12); doc.setTextColor(40); doc.text(d.subtitle, 14, 26);
  let y = 32;
  const table = (title: string, head: string[] | null, body: string[][]) => {
    autoTable(doc, { startY: y, head: [[title, ""], ...(head ? [head] : [])], body, theme: "grid", headStyles: { fillColor: primary }, columnStyles: { 0: { cellWidth: 100 } }, styles: { fontSize: 9 } });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
  };
  for (const s of d.sections) table(s.title, null, s.rows);
  table("Condizioni del cliente", null, d.conditions);
  if (d.notes) table("Note Listino", null, [[d.notes, ""]]);
  doc.save(`${fileBase(c)}.pdf`);
}
