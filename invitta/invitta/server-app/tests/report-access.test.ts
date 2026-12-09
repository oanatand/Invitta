import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db/client";
import { invitations } from "@/db/schema";
import { GET as getReport } from "@/app/api/invitations/[id]/report/route";
import { GET as getStats } from "@/app/api/invitations/[id]/stats/route";
import { GET as getEvents } from "@/app/api/reports/events/route";
import { seedGroup, seedInvitation } from "./helpers/fixtures";
import { callWithId, signInAs, signOut } from "./helpers/session";
import type { TestDb } from "./helpers/test-db";

vi.mock("@/db/client", async () => (await import("./helpers/test-db")).createTestDb());
vi.mock("next/headers", async () => (await import("./helpers/session")).nextHeaders);

const tdb = db as unknown as TestDb;

let owner: { userId: string; invitationId: string };
let ownerSecond: string;
let intruder: { userId: string; invitationId: string };

beforeAll(async () => {
  const a = await seedInvitation(tdb);
  await tdb
    .update(invitations)
    .set({ content: { brideFirst: "Ioana", groomFirst: "Andrei", date: "2027-06-12" } })
    .where(eq(invitations.id, a.inv.id));
  await seedGroup(tdb, a.inv.id, { name: "Radu", status: "confirmat", people: 2, menu: "standard" });
  await seedGroup(tdb, a.inv.id, { name: "Ioana V.", status: "refuzat", people: 0 });
  await seedGroup(tdb, a.inv.id, { name: "Elena", status: "asteptare" });
  owner = { userId: a.user.id, invitationId: a.inv.id };

  // A second event of the same organizer.
  const [second] = await tdb
    .insert(invitations)
    .values({ userId: a.user.id, slug: "al-doilea", modelSlug: "minimal-ivory", content: { headerReplacement: "Botez Matei" } })
    .returning();
  await seedGroup(tdb, second.id, { name: "Bunica", status: "confirmat", people: 1, menu: "vegan" });
  ownerSecond = second.id;

  const b = await seedInvitation(tdb);
  await seedGroup(tdb, b.inv.id, { name: "Secret Guest", status: "confirmat", people: 1 });
  intruder = { userId: b.user.id, invitationId: b.inv.id };
});

beforeEach(() => signOut());

describe("US-2: acces restricționat (verificat pe backend)", () => {
  const endpoints = [
    ["raport", getReport],
    ["stats", getStats],
  ] as const;

  for (const [label, handler] of endpoints) {
    it(`${label}: neautentificat → 401, fără date`, async () => {
      const res = await callWithId(handler, owner.invitationId);
      expect(res.status).toBe(401);
      expect(JSON.stringify(await res.json())).not.toContain("Radu");
    });

    it(`${label}: alt utilizator → 404 (răspunsul existent pentru resurse străine), fără date`, async () => {
      await signInAs(intruder.userId);
      const res = await callWithId(handler, owner.invitationId);
      expect(res.status).toBe(404);
      const body = JSON.stringify(await res.json());
      expect(body).not.toContain("Radu");
      expect(body).not.toContain("Ioana");
    });

    it(`${label}: id invalid → 404`, async () => {
      await signInAs(owner.userId);
      expect((await callWithId(handler, "nu-e-uuid")).status).toBe(404);
    });

    it(`${label}: organizatorul → 200`, async () => {
      await signInAs(owner.userId);
      expect((await callWithId(handler, owner.invitationId)).status).toBe(200);
    });
  }

  it("lista de evenimente: neautentificat → 401", async () => {
    expect((await getEvents(new Request("http://test/"), undefined)).status).toBe(401);
  });
});

describe("US-1: selectarea evenimentului", () => {
  it("AC1.1/AC1.4: selectorul primește doar evenimentele organizatorului, cu nume compus", async () => {
    await signInAs(owner.userId);
    const { events } = await (await getEvents(new Request("http://test/"), undefined)).json();
    expect(events).toHaveLength(2);
    expect(events.map((e: { id: string }) => e.id).sort()).toEqual([owner.invitationId, ownerSecond].sort());
    expect(events.map((e: { name: string }) => e.name)).toEqual(
      expect.arrayContaining(["Ioana & Andrei · 12 iunie 2027", "Botez Matei"]),
    );
    expect(events.some((e: { id: string }) => e.id === intruder.invitationId)).toBe(false);
  });

  it("AC1.2/AC1.3: raportul conține numele evenimentului și doar datele lui", async () => {
    await signInAs(owner.userId);
    const first = await (await callWithId(getReport, owner.invitationId)).json();
    expect(first.event).toEqual({ id: owner.invitationId, name: "Ioana & Andrei · 12 iunie 2027", totalGuests: 3 });
    expect(first.report.kpis).toEqual({ totalGuests: 3, invitationsSent: 2, responses: 2, pending: 1, yes: 1, attendees: 2 });

    const second = await (await callWithId(getReport, ownerSecond)).json();
    expect(second.event.name).toBe("Botez Matei");
    expect(second.report.rows.map((r: { name: string }) => r.name)).toEqual(["Bunica"]);
  });

  it("filtrele vin prin query params și recalculează raportul; lista de nume rămâne completă", async () => {
    await signInAs(owner.userId);
    const res = await callWithId(getReport, owner.invitationId, "/?status=da&plusOne=1");
    const body = await res.json();
    expect(body.filtered).toBe(true);
    expect(body.filters).toEqual({ status: ["da"], plusOne: true });
    expect(body.event.totalGuests).toBe(3);
    expect(body.report.kpis).toEqual({ totalGuests: 1, invitationsSent: 1, responses: 1, pending: 0, yes: 1, attendees: 2 });
    expect(body.report.rows.map((r: { name: string }) => r.name)).toEqual(["Radu"]);
    expect(body.guests.map((g: { name: string }) => g.name)).toEqual(["Elena", "Ioana V.", "Radu"]);
  });

  it("filtrul cu nume din alt eveniment nu întoarce nimic", async () => {
    await signInAs(owner.userId);
    const { guests } = await (await callWithId(getReport, ownerSecond)).json();
    const body = await (await callWithId(getReport, owner.invitationId, `/?guest=${guests[0].id}`)).json();
    expect(body.report.rows).toEqual([]);
  });

  it("filtru invalid → 422", async () => {
    await signInAs(owner.userId);
    expect((await callWithId(getReport, owner.invitationId, "/?status=poate")).status).toBe(422);
  });

  it("/stats arată aceleași cifre ca raportul", async () => {
    await signInAs(owner.userId);
    const stats = await (await callWithId(getStats, owner.invitationId)).json();
    const { report } = await (await callWithId(getReport, owner.invitationId)).json();
    expect(stats).toEqual({ ...report.kpis, no: 1, pending: 1 });
  });
});
