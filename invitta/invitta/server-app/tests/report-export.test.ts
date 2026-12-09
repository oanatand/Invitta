import ExcelJS from "exceljs";
import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db/client";
import { guestGroups, invitations } from "@/db/schema";
import { GET as getReport } from "@/app/api/invitations/[id]/report/route";
import { GET as getExport } from "@/app/api/invitations/[id]/report/export/route";
import { KPI_LABEL, SHOWN_KPIS, type Report } from "@/lib/report/compute";
import {
  contentDisposition,
  describeFilters,
  exportFileName,
  formatGeneratedAt,
  parseExportRequest,
} from "@/lib/report/export/prepare";
import { GUEST_COLUMNS, GUESTS_SHEET, SUMMARY_SHEET } from "@/lib/report/export/xlsx";
import { seedGroup, seedInvitation } from "./helpers/fixtures";
import { row } from "./helpers/rows";
import { callWithId, signInAs, signOut } from "./helpers/session";
import type { TestDb } from "./helpers/test-db";

vi.mock("@/db/client", async () => (await import("./helpers/test-db")).createTestDb());
vi.mock("next/headers", async () => (await import("./helpers/session")).nextHeaders);

const tdb = db as unknown as TestDb;

let owner: { userId: string; invitationId: string };
let bigEvent: string;
let intruder: { userId: string; invitationId: string };

beforeAll(async () => {
  const a = await seedInvitation(tdb);
  await tdb
    .update(invitations)
    .set({ content: { brideFirst: "Ioana", groomFirst: "Andrei", date: "2027-06-12" } })
    .where(eq(invitations.id, a.inv.id));
  // Da: 1 + 2 + 4 people (standard, vegetarian, no menu); Nu: 1; Fără răspuns: 2.
  await seedGroup(tdb, a.inv.id, { name: "Maria Popescu", status: "confirmat", people: 1, menu: "standard" });
  await seedGroup(tdb, a.inv.id, {
    name: "Radu Ștefănescu",
    status: "confirmat",
    people: 2,
    menu: "vegetarian",
    message: "Soția e alergică la nuci.\nVenim după ceremonie.",
  });
  await seedGroup(tdb, a.inv.id, { name: "Familia Țurcanu", status: "confirmat", people: 4, menu: null });
  await seedGroup(tdb, a.inv.id, { name: "Șerban Dinu", status: "refuzat", people: 0, message: "Ne pare rău!" });
  await seedGroup(tdb, a.inv.id, { name: "Cristina Bălan", status: "asteptare", people: 1 });
  await seedGroup(tdb, a.inv.id, { name: "Ioana Vasile", status: "asteptare", people: 2, message: "   " });
  owner = { userId: a.user.id, invitationId: a.inv.id };

  // Many guests with long mentions: the PDF table must continue on following pages.
  const [big] = await tdb
    .insert(invitations)
    .values({ userId: a.user.id, slug: "eveniment-mare", modelSlug: "minimal-ivory", content: { headerReplacement: "Nunta mare" } })
    .returning();
  await tdb.insert(guestGroups).values(
    Array.from({ length: 90 }, (_, i) => ({
      invitationId: big.id,
      name: `Invitat ${String(i + 1).padStart(2, "0")} Țăranu`,
      status: (["confirmat", "refuzat", "asteptare"] as const)[i % 3],
      people: i % 3 === 0 ? 1 + (i % 4) : 0,
      menu: i % 3 === 0 ? ("vegan" as const) : null,
      message: i % 5 === 0 ? "Mențiune lungă: ".repeat(12) + `#${i}` : null,
    })),
  );
  bigEvent = big.id;

  const b = await seedInvitation(tdb);
  await seedGroup(tdb, b.inv.id, { name: "Secret Guest", status: "confirmat", people: 1 });
  intruder = { userId: b.user.id, invitationId: b.inv.id };
});

beforeEach(() => signOut());

const exportOf = (id: string, query: string) => callWithId(getExport, id, `/export?${query}`);

async function readXlsx(res: Response) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await res.arrayBuffer());
  return wb;
}

/** Sheet → array of rows (cell values, 1-based columns dropped). */
const values = (ws: ExcelJS.Worksheet) =>
  ws.getSheetValues().slice(1).map((r) => (Array.isArray(r) ? r.slice(1) : []));

/** „Sumar” as label → value pairs (column A → column B). */
function summaryMap(ws: ExcelJS.Worksheet): Map<string, unknown> {
  const m = new Map<string, unknown>();
  ws.eachRow((r) => {
    const k = r.getCell(1).value;
    if (typeof k === "string" && k) m.set(k, r.getCell(2).value);
  });
  return m;
}

async function reportJson(id: string, query = ""): Promise<Report> {
  const res = await callWithId(getReport, id, `/report?${query}`);
  return ((await res.json()) as { report: Report }).report;
}

const pageCount = (pdf: Buffer) => (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;

describe("US-11: Excel", () => {
  it("2 foi, „Sumar” prima, apoi „Invitați”; coloanele tabelului și regulile pentru „—”", async () => {
    await signInAs(owner.userId);
    const res = await exportOf(owner.invitationId, "format=xlsx&scope=all");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("spreadsheetml");
    const wb = await readXlsx(res);
    // The file opens on the summary.
    expect(wb.worksheets.map((w) => w.name)).toEqual([SUMMARY_SHEET, GUESTS_SHEET]);
    expect(GUESTS_SHEET).toBe("Invitați");

    const rows = values(wb.getWorksheet(GUESTS_SHEET)!);
    expect(rows[0]).toEqual(["Nume", "Status RSVP", "Meniu ales", "+1 / Nr. participanți", "Mențiuni speciale"]);
    expect(rows[0]).toEqual([...GUEST_COLUMNS]);
    const byName = Object.fromEntries(rows.slice(1).map((r) => [r[0], r]));
    expect(rows).toHaveLength(1 + 6);
    expect(byName["Maria Popescu"]).toEqual(["Maria Popescu", "Confirmat", "Standard", 1, "—"]);
    // Mentions in full, with the line break; diacritics kept as Unicode text.
    expect(byName["Radu Ștefănescu"]).toEqual([
      "Radu Ștefănescu",
      "Confirmat",
      "Vegetarian",
      2,
      "Soția e alergică la nuci.\nVenim după ceremonie.",
    ]);
    expect(byName["Familia Țurcanu"]).toEqual(["Familia Țurcanu", "Confirmat", "—", 4, "—"]);
    expect(byName["Șerban Dinu"]).toEqual(["Șerban Dinu", "Refuzat", "—", "—", "Ne pare rău!"]);
    expect(byName["Cristina Bălan"]).toEqual(["Cristina Bălan", "Fără răspuns", "—", "—", "—"]);
    expect(byName["Ioana Vasile"]).toEqual(["Ioana Vasile", "Fără răspuns", "—", "—", "—"]);
  });

  it("„Sumar”: 4 KPI ca în dashboard (fără Invitații trimise / rata de răspuns), 4 meniuri (inclusiv 0), suma meniurilor = Participanți reali", async () => {
    await signInAs(owner.userId);
    const wb = await readXlsx(await exportOf(owner.invitationId, "format=xlsx&scope=all"));
    const m = summaryMap(wb.getWorksheet(SUMMARY_SHEET)!);
    expect(m.get("Eveniment")).toBe("Ioana & Andrei · 12 iunie 2027");
    expect(m.get("Date exportate")).toBe("Toate datele");
    expect(m.has("Filtre aplicate")).toBe(false);
    expect(m.get("Invitații totale")).toBe(6);
    expect(m.get("Invitații fără răspuns")).toBe(2);
    expect(m.has("Răspunsuri primite")).toBe(false);
    expect(m.get("Invitații confirmate")).toBe(3);
    expect(m.get("Persoane confirmate")).toBe(7);
    expect(m.has("Invitații trimise")).toBe(false);
    expect(m.has("Rata de răspuns")).toBe(false);
    // Familia Țurcanu is confirmed without a chosen menu: counted as Standard (1 + 4).
    expect(m.get("Standard")).toBe(5);
    expect(m.get("Vegetarian")).toBe(2);
    expect(m.get("Vegan")).toBe(0);
    expect(m.has("Fără meniu")).toBe(false);
    expect(m.get("Total porții (= Persoane confirmate)")).toBe(7);
  });

  it("numele fișierului conține evenimentul și data exportului, cu diacritice", async () => {
    await signInAs(owner.userId);
    const res = await exportOf(owner.invitationId, "format=xlsx");
    const cd = res.headers.get("content-disposition")!;
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest" }).format(new Date());
    const utf8 = decodeURIComponent(/filename\*=UTF-8''(.+)$/.exec(cd)![1]);
    expect(utf8).toBe(`Raport RSVP - Ioana & Andrei - 12 iunie 2027 - ${day}.xlsx`);
    expect(cd).toContain(`filename="Raport RSVP - Ioana & Andrei - 12 iunie 2027 - ${day}.xlsx"`);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});

describe("US-10: date filtrate vs. toate datele", () => {
  const filter = "status=da&menu=standard&menu=fara_meniu";

  it("filtrat: aceleași rânduri și cifre ca dashboardul cu aceleași filtre, iar Sumarul listează filtrele", async () => {
    await signInAs(owner.userId);
    const dashboard = await reportJson(owner.invitationId, filter);
    const wb = await readXlsx(await exportOf(owner.invitationId, `format=xlsx&scope=filtered&${filter}`));

    const names = values(wb.getWorksheet(GUESTS_SHEET)!).slice(1).map((r) => r[0]);
    expect(names).toEqual(dashboard.rows.map((r) => r.name));
    // Newest entry first, as in the dashboard list.
    expect(names).toEqual(["Familia Țurcanu", "Maria Popescu"]);

    const sum = wb.getWorksheet(SUMMARY_SHEET)!;
    const m = summaryMap(sum);
    for (const key of SHOWN_KPIS) expect(m.get(KPI_LABEL[key])).toBe(dashboard.kpis[key]);
    for (const menu of dashboard.menus) expect(m.get(menu.label)).toBe(menu.portions);
    expect(m.get("Persoane confirmate")).toBe(5);
    expect(m.get("Total porții (= Persoane confirmate)")).toBe(5);

    expect(m.get("Date exportate")).toBe("Datele filtrate");
    const lines = values(sum).filter((r) => r[0] === "Filtre aplicate" || (r[0] === "" && r[1]));
    expect(lines.map((r) => r[1])).toEqual(["Participare: Confirmat", "Tip meniu: Standard, Fără meniu"]);
  });

  it("toate datele: ignoră filtrele trimise și dă aceleași cifre ca dashboardul nefiltrat", async () => {
    await signInAs(owner.userId);
    const dashboard = await reportJson(owner.invitationId);
    const wb = await readXlsx(await exportOf(owner.invitationId, `format=xlsx&scope=all&${filter}`));
    expect(values(wb.getWorksheet(GUESTS_SHEET)!)).toHaveLength(1 + dashboard.rows.length);
    const m = summaryMap(wb.getWorksheet(SUMMARY_SHEET)!);
    for (const key of SHOWN_KPIS) expect(m.get(KPI_LABEL[key])).toBe(dashboard.kpis[key]);
    expect(m.get("Date exportate")).toBe("Toate datele");
    expect(m.has("Filtre aplicate")).toBe(false);
  });

  it("filtrat fără niciun filtru activ = toate datele", async () => {
    await signInAs(owner.userId);
    const wb = await readXlsx(await exportOf(owner.invitationId, "format=xlsx&scope=filtered"));
    expect(summaryMap(wb.getWorksheet(SUMMARY_SHEET)!).get("Date exportate")).toBe("Toate datele");
  });

  it("niciun rezultat: foaia „Invitați” are doar antetul, meniurile tot 4 cu 0", async () => {
    await signInAs(owner.userId);
    const wb = await readXlsx(await exportOf(owner.invitationId, "format=xlsx&q=nimeni"));
    expect(values(wb.getWorksheet(GUESTS_SHEET)!)).toHaveLength(1);
    const m = summaryMap(wb.getWorksheet(SUMMARY_SHEET)!);
    for (const label of ["Standard", "Vegetarian", "Vegan", "Invitații totale", "Invitații fără răspuns", "Persoane confirmate"]) {
      expect(m.get(label)).toBe(0);
    }
    expect(m.get("Filtre aplicate")).toBe("Nume conține: „nimeni”");
  });
});

describe("US-12: PDF", () => {
  it("se generează fără erori, cu fontul Manrope încorporat", async () => {
    await signInAs(owner.userId);
    const res = await exportOf(owner.invitationId, "format=pdf&scope=all");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/pdf");
    expect(res.headers.get("content-disposition")).toContain(".pdf");
    const pdf = Buffer.from(await res.arrayBuffer());
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.toString("latin1")).toMatch(/\/BaseFont\s*\/[A-Z]{6}\+Manrope/);
    // Page 1: header, KPIs and charts; page 2: the guest table.
    expect(pageCount(pdf)).toBe(2);
  });

  it("filtrat: se generează, cu aceleași reguli", async () => {
    await signInAs(owner.userId);
    const res = await exportOf(owner.invitationId, "format=pdf&scope=filtered&mentions=1");
    expect(res.status).toBe(200);
    expect(pageCount(Buffer.from(await res.arrayBuffer()))).toBe(2);
  });

  it("tabelul lung continuă pe paginile următoare", async () => {
    await signInAs(owner.userId);
    const res = await exportOf(bigEvent, "format=pdf&scope=all");
    expect(res.status).toBe(200);
    expect(pageCount(Buffer.from(await res.arrayBuffer()))).toBeGreaterThanOrEqual(4);
  });

  it("eveniment fără rezultate: PDF valid", async () => {
    await signInAs(owner.userId);
    const res = await exportOf(owner.invitationId, "format=pdf&q=nimeni");
    expect(res.status).toBe(200);
    expect(pageCount(Buffer.from(await res.arrayBuffer()))).toBe(2);
  });
});

describe("US-10: autorizare și validare (ca raportul)", () => {
  for (const format of ["xlsx", "pdf"]) {
    it(`${format}: neautentificat → 401`, async () => {
      const res = await exportOf(owner.invitationId, `format=${format}`);
      expect(res.status).toBe(401);
      expect(res.headers.get("content-type")).toContain("application/json");
    });

    it(`${format}: evenimentul altcuiva → 404, fără date`, async () => {
      await signInAs(intruder.userId);
      const res = await exportOf(owner.invitationId, `format=${format}`);
      expect(res.status).toBe(404);
      expect(JSON.stringify(await res.json())).not.toContain("Maria");
    });
  }

  it("id invalid → 404", async () => {
    await signInAs(owner.userId);
    expect((await exportOf("nu-e-uuid", "format=pdf")).status).toBe(404);
  });

  it("format, scope sau filtru necunoscut → 422", async () => {
    await signInAs(owner.userId);
    expect((await exportOf(owner.invitationId, "format=csv")).status).toBe(422);
    expect((await exportOf(owner.invitationId, "")).status).toBe(422);
    expect((await exportOf(owner.invitationId, "format=pdf&scope=unele")).status).toBe(422);
    expect((await exportOf(owner.invitationId, "format=xlsx&status=poate")).status).toBe(422);
  });
});

describe("export: utilitare", () => {
  const at = new Date("2026-12-08T22:30:00Z"); // already 9 December in Bucharest

  it("numele fișierului: data din București, fără caractere interzise de Windows", () => {
    expect(exportFileName("Ioana & Andrei · 12 iunie 2027", "pdf", at)).toBe(
      "Raport RSVP - Ioana & Andrei - 12 iunie 2027 - 2026-12-09.pdf",
    );
    expect(exportFileName('A/B: "C"?', "xlsx", at)).toBe("Raport RSVP - AB C - 2026-12-09.xlsx");
  });

  it("data generării, în ora României", () => {
    expect(formatGeneratedAt(at)).toBe("9 decembrie 2026, ora 00:30");
    expect(formatGeneratedAt(new Date("2027-06-12T07:05:00Z"))).toBe("12 iunie 2027, ora 10:05");
  });

  it("Content-Disposition: fallback ASCII + numele UTF-8", () => {
    expect(contentDisposition("Raport RSVP - Țurcanu (1).pdf")).toBe(
      `attachment; filename="Raport RSVP - Turcanu (1).pdf"; filename*=UTF-8''Raport%20RSVP%20-%20%C8%9Aurcanu%20%281%29.pdf`,
    );
  });

  it("filtrele descrise cu etichetele din Raport", () => {
    const rows = [row({ id: "00000000-0000-4000-8000-000000000001", name: "Radu Ștefănescu", status: "confirmat" })];
    expect(
      describeFilters(
        {
          q: "rad",
          guests: ["00000000-0000-4000-8000-000000000001"],
          status: ["da", "fara_raspuns"],
          menu: ["vegan", "fara_meniu"],
          mentions: true,
          plusOne: true,
        },
        rows,
      ),
    ).toEqual([
      "Nume conține: „rad”",
      "Invitați aleși: Radu Ștefănescu",
      "Participare: Confirmat, Fără răspuns",
      "Tip meniu: Vegan, Fără meniu",
      "Doar cu mențiuni speciale",
      "Cu însoțitori",
    ]);
  });

  it("parseExportRequest: „toate” golește filtrele, implicit e „filtrate”", () => {
    expect(parseExportRequest(new URLSearchParams("format=pdf&scope=all&status=da"))).toEqual({
      format: "pdf",
      scope: "all",
      filters: {},
    });
    expect(parseExportRequest(new URLSearchParams("format=xlsx&status=da"))).toEqual({
      format: "xlsx",
      scope: "filtered",
      filters: { status: ["da"] },
    });
  });
});
