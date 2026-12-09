import { describe, expect, it } from "vitest";
import {
  computeKpis,
  computeReport,
  percent,
  sentFromResponses,
  type ReportRow,
  type SentSource,
} from "@/lib/report/compute";
import { row } from "./helpers/rows";

// 6 groups: 3 Da (1 + 2 + 4 people), 1 Nu, 2 Fără răspuns.
const sample: ReportRow[] = [
  row({ name: "Andrei", status: "confirmat", people: 1, menu: "vegetarian" }),
  row({ name: "Radu", status: "confirmat", people: 2, menu: "standard", message: "Soția e alergică la nuci" }),
  row({ name: "Familia Dumitrescu", status: "confirmat", people: 4, menu: "standard" }),
  row({ name: "Ioana", status: "refuzat", people: 0 }),
  row({ name: "Elena", status: "asteptare", people: 2 }),
  row({ name: "Mihai", status: "asteptare", people: 1, message: "   " }),
];

describe("Definiții / KPI", () => {
  const k = computeKpis(sample);

  it("Total invitați = numărul de invitați titulari (grupuri)", () => {
    expect(k.totalGuests).toBe(6);
  });

  it("Răspunsuri primite = Da + Nu", () => {
    expect(k.responses).toBe(4);
  });

  it("Răspunsuri „Da” = grupurile confirmate", () => {
    expect(k.yes).toBe(3);
  });

  it("Participanți reali = suma people pentru Da", () => {
    expect(k.attendees).toBe(1 + 2 + 4);
  });

  it("Invitații trimise = Răspunsuri primite (faza 1)", () => {
    expect(k.invitationsSent).toBe(k.responses);
    expect(sentFromResponses(sample)).toBe(4);
  });

  it("sursa pentru „trimise” se poate înlocui", () => {
    const allSent: SentSource = (rows) => rows.length;
    const r = computeReport(sample, allSent);
    expect(r.kpis.invitationsSent).toBe(6);
    expect(r.responseRate).toEqual({ percent: 66.7, responses: 4, sent: 6 });
  });

  it("AC3.3: Radu răspunde „Da” cu +1 → Da crește cu 1, Participanți reali cu 2", () => {
    const before = computeKpis([row({ name: "Ana", status: "confirmat", people: 1 })]);
    const after = computeKpis([
      row({ name: "Ana", status: "confirmat", people: 1 }),
      row({ name: "Radu", status: "confirmat", people: 2 }),
    ]);
    expect(after.yes - before.yes).toBe(1);
    expect(after.attendees - before.attendees).toBe(2);
  });

  it("schimbarea Radu din „Fără răspuns” în „Da” cu soția", () => {
    const pending = computeKpis([row({ name: "Radu", status: "asteptare", people: 2 })]);
    const yes = computeKpis([row({ name: "Radu", status: "confirmat", people: 2 })]);
    expect(pending).toMatchObject({ yes: 0, attendees: 0, pending: 1 });
    expect(yes).toMatchObject({ yes: 1, attendees: 2 });
  });
});

describe("Rata de răspuns", () => {
  it("faza 1: 100% când există răspunsuri", () => {
    expect(computeReport(sample).responseRate).toEqual({ percent: 100, responses: 4, sent: 4 });
  });

  it("numitor 0 → 0%, fără eroare", () => {
    const r = computeReport([row({ name: "Elena", status: "asteptare" })]);
    expect(r.responseRate).toEqual({ percent: 0, responses: 0, sent: 0 });
    expect(percent(0, 0)).toBe(0);
    expect(percent(5, 0)).toBe(0);
  });

  it("procent cu o zecimală", () => {
    expect(percent(1, 3)).toBe(33.3);
    expect(percent(2, 3)).toBe(66.7);
  });
});

describe("computeReport", () => {
  const r = computeReport(sample);

  it("pâlnia are etapele în ordine, iar ultima poate depăși penultima", () => {
    expect(r.funnel.map((f) => f.label)).toEqual([
      "Invitații totale",
      "Invitații trimise",
      "Răspunsuri primite",
      "Invitații confirmate",
      "Persoane confirmate",
    ]);
    expect(r.funnel.map((f) => f.value)).toEqual([6, 4, 4, 3, 7]);
  });

  it("donut: 3 segmente Da / Nu / Fără răspuns, suma = Total invitați", () => {
    expect(r.status.map((s) => [s.label, s.count, s.percent])).toEqual([
      ["Confirmat", 3, 50],
      ["Refuzat", 1, 16.7],
      ["Fără răspuns", 2, 33.3],
    ]);
    expect(r.status.reduce((s, x) => s + x.count, 0)).toBe(r.kpis.totalGuests);
  });

  it("meniuri: mereu cele 3 tipuri de meniu (fără bara „Fără meniu”), porții = people, doar pentru Confirmat", () => {
    expect(r.menus).toEqual([
      { menu: "standard", label: "Standard", portions: 2 + 4 },
      { menu: "vegetarian", label: "Vegetarian", portions: 1 },
      { menu: "vegan", label: "Vegan", portions: 0 },
    ]);
  });

  it("confirmații fără meniu ales se numără la Standard; suma barelor = Persoane confirmate", () => {
    const rows = [
      ...sample,
      row({ name: "Confirmat manual", status: "confirmat", people: 2, menu: null }),
      row({ name: "În așteptare fără meniu", status: "asteptare", people: 3, menu: null }),
    ];
    const rep = computeReport(rows);
    expect(rep.menus.map((m) => m.menu)).toEqual(["standard", "vegetarian", "vegan"]);
    expect(rep.menus.find((m) => m.menu === "standard")?.portions).toBe(2 + 4 + 2);
    expect(rep.menus.reduce((s, m) => s + m.portions, 0)).toBe(rep.kpis.attendees);
    expect(rep.kpis.attendees).toBe(9);
    // also for the base sample and an empty list
    for (const x of [r, computeReport([])]) {
      expect(x.menus.reduce((s, m) => s + m.portions, 0)).toBe(x.kpis.attendees);
    }
  });

  it("meniul unui grup care nu vine nu se contorizează", () => {
    const m = computeReport([row({ name: "X", status: "refuzat", people: 2, menu: "vegan" })]).menus;
    expect(m.find((x) => x.menu === "vegan")?.portions).toBe(0);
  });

  it("tabel: Nr. participanți doar pentru Da (1 sau 2), „—” (null) altfel", () => {
    const byName = Object.fromEntries(r.rows.map((x) => [x.name, x]));
    expect(byName["Andrei"].attendees).toBe(1);
    expect(byName["Radu"].attendees).toBe(2);
    expect(byName["Ioana"].attendees).toBeNull();
    expect(byName["Elena"].attendees).toBeNull();
  });

  it("tabel: statusuri, meniuri și mențiuni speciale integrale", () => {
    const radu = r.rows.find((x) => x.name === "Radu")!;
    expect(radu).toMatchObject({
      statusLabel: "Confirmat",
      menuLabel: "Standard",
      mentions: "Soția e alergică la nuci",
    });
    expect(r.rows.find((x) => x.name === "Mihai")!.mentions).toBeNull();
    expect(r.rows.find((x) => x.name === "Ioana")!).toMatchObject({ statusLabel: "Refuzat", menuLabel: null });
  });

  it("listă goală: totul 0, fără erori", () => {
    const empty = computeReport([]);
    expect(empty.kpis).toEqual({ totalGuests: 0, invitationsSent: 0, responses: 0, pending: 0, yes: 0, attendees: 0 });
    expect(empty.status.every((s) => s.count === 0 && s.percent === 0)).toBe(true);
    expect(empty.menus).toHaveLength(3);
    expect(empty.rows).toEqual([]);
  });
});
