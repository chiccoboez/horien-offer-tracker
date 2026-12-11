import { PRICELIST_SECTIONS, pricelistPrice, type Customer } from "@/lib/customers";
import type { ComponentCode } from "@/lib/component-codes";

const money = new Intl.NumberFormat("it-IT", { style: "currency", currency: "EUR" });
const SECTION_ORDER = ["Batterie", "Packaging", "Monitoring", "Cavi", "Rack", "Junction"];
const teal: [number, number, number] = [0, 165, 139];
const navy: [number, number, number] = [0, 15, 47];

const PRODUCT_ALIASES: Record<string, string[]> = {
  "single packaging": ["Packaging singolo"],
  "double packaging": ["Packaging doppio"],
  "SMC+Connect — Fino a 4 batterie": ["SMC+Connect Kit"],
  "SMC+Connect — Più di 4 batterie": ["SMC+Connect Kit"],
  "SMC+HUB": ["SMC+Hub"],
  "Junction Box per 2 batterie": ["Junction box 2 posizioni + c"],
  "Junction Box per 4 batterie": ["Junction box 4 posizioni + c"],
  "Junction Box per 6 batterie": ["Junction box 6 posizioni + c"],
  "380UP40": ["380UP40H"],
  "450UP40": ["450UP40H"],
  "48UP200": ["48TL200 Canbus", "48TL200 Modbus"],
};

const normalizeProduct = (value: string) => value.trim().toLocaleLowerCase("it").replace(/\s+/g, " ");

/** Returns one unambiguous catalog code; missing and multi-code products use "-". */
export function componentCodeFor(product: string, codes: ComponentCode[]): string {
  const alias = Object.entries(PRODUCT_ALIASES).find(([label]) => normalizeProduct(label) === normalizeProduct(product))?.[1];
  const names = new Set((alias ?? [product]).map(normalizeProduct));
  const matches = [...new Set(codes.filter((row) => names.has(normalizeProduct(row.product_name))).map((row) => row.code.trim()).filter(Boolean))];
  return matches.length === 1 ? matches[0] ?? "-" : "-";
}

export function pricelistExportData(c: Customer, codes: ComponentCode[] = []) {
  const sections = [...PRICELIST_SECTIONS].sort((a, b) => SECTION_ORDER.findIndex((t) => a.title.startsWith(t)) - SECTION_ORDER.findIndex((t) => b.title.startsWith(t)))
    .map((s) => ({
      title: s.title,
      rows: s.items.map((item) => ({ model: item.label, pn: componentCodeFor(item.label, codes), price: pricelistPrice(c.pricelist_data, item.key) })),
    }));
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
  for (const s of d.sections) aoa.push([s.title], ["Prodotto", "Prezzo"], ...s.rows.map((row) => [row.model, row.price === undefined ? "-" : money.format(row.price)]), []);
  aoa.push(["Condizioni del cliente"], ...d.conditions, []);
  if (d.notes) aoa.push(["Note Listino"], [d.notes]);
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 40 }, { wch: 40 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Listino");
  XLSX.writeFile(wb, `${fileBase(c)}.xlsx`);
}

export async function exportPricelistPdf(c: Customer, codes: ComponentCode[] = []) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const d = pricelistExportData(c, codes);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const date = new Intl.DateTimeFormat("it-IT").format(new Date());
  const margin = { top: 48, right: 14, bottom: 20, left: 14 };

  const drawHeader = () => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...navy);
    doc.text("PRICE LIST", 14, 17);
    doc.setFontSize(9);
    doc.setTextColor(70, 78, 88);
    doc.text(`Customer: ${c.company_name}`, 14, 26, { maxWidth: 120 });
    doc.text(`Date / Validity: ${date}`, 14, 33);
    doc.setTextColor(...teal);
    doc.setFontSize(22);
    doc.text("HORIEN", 196, 19, { align: "right" });
    doc.setFontSize(7);
    doc.setTextColor(...navy);
    doc.text("SALT BATTERY", 196, 25, { align: "right", charSpace: 0.5 });
    doc.setDrawColor(...teal);
    doc.setLineWidth(0.8);
    doc.line(14, 40, 196, 40);
  };

  const drawFooter = () => {
    const page = doc.getCurrentPageInfo().pageNumber;
    doc.setDrawColor(220, 228, 226);
    doc.setLineWidth(0.2);
    doc.line(14, 283, 196, 283);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 110, 118);
    doc.text("HORIEN · PRICE LIST", 14, 289);
    doc.text(`Page ${page}`, 196, 289, { align: "right" });
  };

  const pageDecorations = () => { drawHeader(); drawFooter(); };
  let y = 50;
  const pricedSections = d.sections.map((section) => ({ ...section, rows: section.rows.filter((row) => row.price !== undefined) })).filter((section) => section.rows.length > 0);

  for (const section of pricedSections) {
    autoTable(doc, {
      startY: y,
      margin,
      head: [
        [{ content: section.title.toUpperCase(), colSpan: 4, styles: { halign: "left" } }],
        ["ITEM", "Model", "P/N", "Unitary Price"],
      ],
      body: section.rows.map((row, index) => [String(index + 1), row.model, row.pn, money.format(row.price ?? 0)]),
      theme: "grid",
      headStyles: { fillColor: teal, textColor: [255, 255, 255], fontStyle: "bold", fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5, textColor: navy },
      alternateRowStyles: { fillColor: [244, 248, 247] },
      styles: { cellPadding: 2.4, lineColor: [220, 229, 226], lineWidth: 0.12, overflow: "linebreak", valign: "middle" },
      columnStyles: {
        0: { cellWidth: 13, halign: "center" },
        1: { cellWidth: 78 },
        2: { cellWidth: 34 },
        3: { halign: "right" },
      },
      rowPageBreak: "avoid",
      didParseCell: (data) => {
        if (data.section === "head" && data.row.index === 1) data.cell.styles.fillColor = navy;
      },
      didDrawPage: pageDecorations,
    });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
  }

  if (pricedSections.length === 0) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 110, 118);
    doc.text("No prices entered.", 14, y);
    y += 10;
  }

  const terms: [string, string][] = [
    ["Delivery", c.customer_conditions.delivery.trim() || "-"],
    ["Payment Terms", c.customer_conditions.payment_terms.trim() || "-"],
    ["Warranty", c.customer_conditions.warranty.trim() || "-"],
    ["Currency", "Euro (€)"],
  ];
  if (d.notes) terms.push(["Note Listino", d.notes]);
  autoTable(doc, {
    startY: y,
    margin,
    head: [[{ content: "COMMERCIAL TERMS", colSpan: 2, styles: { halign: "left" } }]],
    body: terms,
    theme: "grid",
    headStyles: { fillColor: teal, textColor: [255, 255, 255], fontStyle: "bold", fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: navy },
    alternateRowStyles: { fillColor: [244, 248, 247] },
    styles: { cellPadding: 2.8, lineColor: [220, 229, 226], lineWidth: 0.12, overflow: "linebreak", valign: "top" },
    columnStyles: { 0: { cellWidth: 45, fontStyle: "bold" }, 1: { cellWidth: 137 } },
    rowPageBreak: "avoid",
    didDrawPage: pageDecorations,
  });

  if (doc.getNumberOfPages() === 0) pageDecorations();
  doc.save(`${fileBase(c)}.pdf`);
}
