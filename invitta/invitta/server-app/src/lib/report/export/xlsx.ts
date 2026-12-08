import ExcelJS from "exceljs";
import { FUNNEL_ORDER } from "../compute";
import { formatGeneratedAt, SCOPE_LABEL, type ExportData } from "./prepare";

export const GUESTS_SHEET = "Invitați";
export const SUMMARY_SHEET = "Sumar";

/** Columns of „Invitați”, the same as the dashboard table. */
export const GUEST_COLUMNS = ["Nume", "Status RSVP", "Meniu ales", "+1 / Nr. participanți", "Mențiuni speciale"] as const;

const DASH = "—";
const HEADER_FILL: ExcelJS.Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE6DED0" } };
const BOLD: Partial<ExcelJS.Font> = { bold: true };

function styleHeader(row: ExcelJS.Row) {
  row.font = BOLD;
  row.eachCell((c) => {
    c.fill = HEADER_FILL;
    c.alignment = { vertical: "middle" };
  });
}

/** The RSVP report as .xlsx: „Invitați” (the table) and „Sumar” (KPIs, response rate, menus). */
export async function buildXlsx(data: ExportData): Promise<Buffer> {
  const { report } = data;
  const wb = new ExcelJS.Workbook();
  wb.creator = "Invitta";
  wb.created = data.generatedAt;
  wb.title = `Raport RSVP - ${data.eventName}`;

  // ── Invitați ──────────────────────────────────────────────────────────────────────────────
  const guests = wb.addWorksheet(GUESTS_SHEET, { views: [{ state: "frozen", ySplit: 1 }] });
  guests.columns = [
    { header: GUEST_COLUMNS[0], key: "name", width: 30 },
    { header: GUEST_COLUMNS[1], key: "status", width: 16 },
    { header: GUEST_COLUMNS[2], key: "menu", width: 16 },
    { header: GUEST_COLUMNS[3], key: "attendees", width: 22 },
    { header: GUEST_COLUMNS[4], key: "mentions", width: 60 },
  ];
  styleHeader(guests.getRow(1));
  for (const r of report.rows) {
    const row = guests.addRow({
      name: r.name,
      status: r.statusLabel,
      menu: r.menuLabel ?? DASH,
      // A number for „Da” (so it can be summed), „—” for „Nu” and „Fără răspuns”.
      attendees: r.attendees ?? DASH,
      // Mentions in full, line breaks kept.
      mentions: r.mentions ?? DASH,
    });
    row.alignment = { vertical: "top" };
    row.getCell("attendees").alignment = { vertical: "top", horizontal: "center" };
    row.getCell("mentions").alignment = { vertical: "top", wrapText: true };
  }

  // ── Sumar ─────────────────────────────────────────────────────────────────────────────────
  const sum = wb.addWorksheet(SUMMARY_SHEET);
  sum.columns = [{ width: 34 }, { width: 44 }, { width: 30 }];
  sum.addRow(["Raport RSVP"]).font = { bold: true, size: 14 };
  sum.addRow(["Eveniment", data.eventName]);
  sum.addRow(["Generat la", formatGeneratedAt(data.generatedAt)]);
  sum.addRow(["Date exportate", SCOPE_LABEL[data.filtered ? "filtered" : "all"]]);
  data.filterLines.forEach((line, i) => sum.addRow([i === 0 ? "Filtre aplicate" : "", line]));
  for (let r = 2; r <= sum.rowCount; r++) sum.getCell(r, 1).font = BOLD;

  sum.addRow([]);
  styleHeader(sum.addRow(["Indicator", "Valoare"]));
  const labels = Object.fromEntries(report.funnel.map((f) => [f.key, f.label]));
  for (const key of FUNNEL_ORDER) sum.addRow([labels[key], report.kpis[key]]);
  const rate = report.responseRate;
  const rateRow = sum.addRow([
    "Rata de răspuns",
    rate.percent / 100,
    `${rate.responses} din ${rate.sent} ${rate.sent === 1 ? "invitație trimisă" : "invitații trimise"}`,
  ]);
  // As on the dashboard: „100%”, „66,7%” (one decimal only when there is one).
  rateRow.getCell(2).numFmt = Number.isInteger(rate.percent) ? "0%" : "0.0%";

  sum.addRow([]);
  styleHeader(sum.addRow(["Meniu", "Porții"]));
  for (const m of report.menus) sum.addRow([m.label, m.portions]);
  const total = report.menus.reduce((s, m) => s + m.portions, 0);
  sum.addRow(["Total porții (= Participanți reali)", total]).font = BOLD;
  sum.getColumn(2).alignment = { horizontal: "left" };

  return Buffer.from(await wb.xlsx.writeBuffer());
}
