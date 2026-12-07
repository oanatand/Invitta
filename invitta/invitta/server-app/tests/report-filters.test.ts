import { describe, expect, it } from "vitest";
import { computeReport, type ReportRow } from "@/lib/report/compute";
import { applyFilters, hasActiveFilters, parseReportFilters, type ReportFilters } from "@/lib/report/filters";
import { row } from "./helpers/fixtures";

const rows: ReportRow[] = [
  row({ name: "Radu Ștefănescu", status: "confirmat", people: 2, menu: "vegan", message: "Soția e vegetariană" }),
  row({ name: "Radu Pop", status: "confirmat", people: 1, menu: "standard" }),
  row({ name: "Familia Țurcanu", status: "confirmat", people: 3, menu: null }),
  row({ name: "Cristina Bălan", status: "refuzat", people: 0, message: "Suntem plecați" }),
  row({ name: "Mihai Grigore", status: "asteptare", people: 1, message: "  " }),
  row({ name: "Șerban Dinu", status: "asteptare", people: 2 }),
  row({ name: "Andrei Ionescu", status: "confirmat", people: 1, menu: "vegetarian" }),
];
const names = (f: ReportFilters) => applyFilters(rows, f).map((r) => r.name);
const id = (name: string) => rows.find((r) => r.name === name)!.id;

describe("AC9.1 filtru nume", () => {
  it("căutare parțială: „Rad” găsește „Radu …”", () => {
    expect(names({ q: "Rad" })).toEqual(["Radu Ștefănescu", "Radu Pop"]);
  });

  it("fără diferență de majuscule", () => {
    expect(names({ q: "rAdU" })).toEqual(["Radu Ștefănescu", "Radu Pop"]);
  });

  it("fără diferență de diacritice, în ambele sensuri", () => {
    expect(names({ q: "stefanescu" })).toEqual(["Radu Ștefănescu"]);
    expect(names({ q: "ȚURC" })).toEqual(["Familia Țurcanu"]);
    expect(names({ q: "Bălan" })).toEqual(["Cristina Bălan"]);
    expect(names({ q: "serban" })).toEqual(["Șerban Dinu"]);
  });

  it("caută și în mijlocul numelui; spațiile de la capete sunt ignorate", () => {
    expect(names({ q: "  grig " })).toEqual(["Mihai Grigore"]);
  });

  it("listă de selecție multiplă (după id)", () => {
    expect(names({ guests: [id("Radu Pop"), id("Șerban Dinu")] })).toEqual(["Radu Pop", "Șerban Dinu"]);
  });
});

describe("AC9.2 filtru participare", () => {
  it("Vine", () => {
    expect(names({ status: ["da"] })).toEqual(["Radu Ștefănescu", "Radu Pop", "Familia Țurcanu", "Andrei Ionescu"]);
  });
  it("Nu vine", () => {
    expect(names({ status: ["nu"] })).toEqual(["Cristina Bălan"]);
  });
  it("Fără răspuns", () => {
    expect(names({ status: ["fara_raspuns"] })).toEqual(["Mihai Grigore", "Șerban Dinu"]);
  });
  it("mai multe valori în același filtru se combină cu SAU", () => {
    expect(names({ status: ["nu", "fara_raspuns"] })).toEqual(["Cristina Bălan", "Mihai Grigore", "Șerban Dinu"]);
  });
});

describe("AC9.3 filtru tip meniu", () => {
  it("un meniu", () => {
    expect(names({ menu: ["vegan"] })).toEqual(["Radu Ștefănescu"]);
  });
  it("Fără meniu = grupuri fără meniu ales", () => {
    expect(names({ menu: ["fara_meniu"] })).toEqual(["Familia Țurcanu", "Cristina Bălan", "Mihai Grigore", "Șerban Dinu"]);
  });
  it("Fără meniu + Vine = exact bara „Fără meniu”", () => {
    const r = computeReport(applyFilters(rows, { menu: ["fara_meniu"], status: ["da"] }));
    const all = computeReport(rows);
    expect(r.kpis.attendees).toBe(all.menus.find((m) => m.menu === "fara_meniu")!.portions);
  });
});

describe("AC9.4 / AC9.5", () => {
  it("doar cu mențiuni speciale (ignoră mențiunile goale)", () => {
    expect(names({ mentions: true })).toEqual(["Radu Ștefănescu", "Cristina Bălan"]);
  });
  it("mențiunile rămân vizibile în tabel", () => {
    expect(computeReport(applyFilters(rows, { mentions: true })).rows[0].mentions).toBe("Soția e vegetariană");
  });
  it("doar cu +1: confirmați ȘI people > 1", () => {
    expect(names({ plusOne: true })).toEqual(["Radu Ștefănescu", "Familia Țurcanu"]);
  });
  it("+1 exclude grupurile în așteptare sau refuzate, chiar cu people > 1", () => {
    const extra = [
      ...rows,
      row({ name: "Refuz cu 2", status: "refuzat", people: 2 }),
      row({ name: "Confirmat singur", status: "confirmat", people: 1 }),
    ];
    const got = applyFilters(extra, { plusOne: true }).map((r) => r.name);
    expect(got).not.toContain("Șerban Dinu");
    expect(got).not.toContain("Refuz cu 2");
    expect(got).not.toContain("Confirmat singur");
  });
  it("+1 singur = Vine + +1", () => {
    expect(names({ plusOne: true })).toEqual(names({ status: ["da"], plusOne: true }));
  });
});

describe("AC9.6 combinare cu ȘI", () => {
  it("Vine ȘI +1", () => {
    expect(names({ status: ["da"], plusOne: true })).toEqual(["Radu Ștefănescu", "Familia Țurcanu"]);
  });
  it("nume ȘI meniu ȘI mențiuni", () => {
    expect(names({ q: "radu", menu: ["vegan", "standard"], mentions: true })).toEqual(["Radu Ștefănescu"]);
  });
  it("selecție de nume ȘI participare", () => {
    expect(names({ guests: [id("Radu Pop"), id("Cristina Bălan")], status: ["da"] })).toEqual(["Radu Pop"]);
  });
  it("toate filtrele deodată", () => {
    expect(
      names({ q: "radu", guests: [id("Radu Ștefănescu")], status: ["da"], menu: ["vegan"], mentions: true, plusOne: true }),
    ).toEqual(["Radu Ștefănescu"]);
  });
  it("AC9.9: nicio potrivire → listă goală, raport cu 0 fără erori", () => {
    const f: ReportFilters = { status: ["nu"], plusOne: true };
    expect(names(f)).toEqual([]);
    const r = computeReport(applyFilters(rows, f));
    expect(r.kpis).toEqual({ totalGuests: 0, invitationsSent: 0, responses: 0, yes: 0, attendees: 0 });
    expect(r.responseRate.percent).toBe(0);
  });
});

describe("AC9.7 filtrele recalculează KPI, grafice și tabel", () => {
  it("toate secțiunile raportului folosesc rândurile filtrate", () => {
    const r = computeReport(applyFilters(rows, { status: ["da"], plusOne: true }));
    expect(r.kpis).toEqual({ totalGuests: 2, invitationsSent: 2, responses: 2, yes: 2, attendees: 5 });
    expect(r.funnel.map((s) => s.value)).toEqual([2, 2, 2, 2, 5]);
    expect(r.status.map((s) => s.count)).toEqual([2, 0, 0]);
    expect(r.menus.map((m) => m.portions)).toEqual([0, 0, 2, 3]);
    expect(r.rows.map((x) => x.name)).toEqual(["Radu Ștefănescu", "Familia Țurcanu"]);
  });
});

describe("AC9.8 resetare", () => {
  it("filtre goale = toate datele", () => {
    expect(applyFilters(rows, {})).toEqual(rows);
    expect(computeReport(applyFilters(rows, {}))).toEqual(computeReport(rows));
  });
  it("hasActiveFilters", () => {
    expect(hasActiveFilters({})).toBe(false);
    expect(hasActiveFilters({ q: "   " })).toBe(false);
    expect(hasActiveFilters({ guests: [] })).toBe(false);
    expect(hasActiveFilters({ plusOne: true })).toBe(true);
  });
});

describe("parseReportFilters (query params)", () => {
  const p = (qs: string) => parseReportFilters(new URLSearchParams(qs));

  it("fără parametri → fără filtre", () => {
    expect(p("")).toEqual({});
  });

  it("toți parametrii, cu valori repetate", () => {
    const g1 = "6f1c2a1e-1b2c-4d3e-8f90-123456789abc";
    const g2 = "7f1c2a1e-1b2c-4d3e-8f90-123456789abc";
    expect(p(`q=%C8%98t&guest=${g1}&guest=${g2}&status=da&status=nu&menu=fara_meniu&mentions=1&plusOne=true`)).toEqual({
      q: "Șt",
      guests: [g1, g2],
      status: ["da", "nu"],
      menu: ["fara_meniu"],
      mentions: true,
      plusOne: true,
    });
  });

  it("valori necunoscute sunt respinse", () => {
    expect(() => p("status=poate")).toThrow();
    expect(() => p("menu=peste")).toThrow();
    expect(() => p("guest=nu-e-uuid")).toThrow();
  });
});
