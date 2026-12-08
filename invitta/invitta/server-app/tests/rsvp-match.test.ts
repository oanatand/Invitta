import { asc, eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db/client";
import { guestGroups, guests } from "@/db/schema";
import { emailCoupleAboutAnswer } from "@/lib/rsvp-email";
import { normalizeName, recordPublicRsvp } from "@/lib/rsvp";
import { POST } from "@/app/api/public/invitations/[slug]/rsvp/route";
import { seedGroup, seedInvitation } from "./helpers/fixtures";
import type { TestDb } from "./helpers/test-db";

vi.mock("@/db/client", async () => (await import("./helpers/test-db")).createTestDb());
// The couple's email is checked through this mock; nothing is sent.
vi.mock("@/lib/rsvp-email", () => ({ emailCoupleAboutAnswer: vi.fn(async () => {}) }));
// Outside a Next request `after()` has no scope: run the callback right away and keep its promise.
const afterTasks: Promise<unknown>[] = [];
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  after: (task: () => Promise<unknown>) => void afterTasks.push(task()),
}));
const emailMock = vi.mocked(emailCoupleAboutAnswer);
const flushAfter = () => Promise.all(afterTasks.splice(0));

const tdb = db as unknown as TestDb;

const groupsOf = (invitationId: string) =>
  tdb.select().from(guestGroups).where(eq(guestGroups.invitationId, invitationId)).orderBy(asc(guestGroups.createdAt));
const membersOf = (groupId: string) =>
  tdb.select().from(guests).where(eq(guests.groupId, groupId)).orderBy(asc(guests.position));

describe("normalizeName", () => {
  it("ignoră majuscule, diacritice (ș/ț cu virgulă și sedilă) și spațiile de la capete", () => {
    expect(normalizeName("  Ștefan Rădulescu ")).toBe("stefan radulescu");
    expect(normalizeName("Şerban Ţuţea")).toBe(normalizeName("serban tutea"));
    expect(normalizeName("Ioana Îndrăgită")).toBe("ioana indragita");
  });

  it("nu ignoră spațiile din interior (potrivire exactă)", () => {
    expect(normalizeName("Ana  Maria")).not.toBe(normalizeName("Ana Maria"));
  });
});

describe("RSVP public: potrivire cu invitat existent în așteptare", () => {
  let invitationId: string;

  beforeEach(async () => {
    const { inv } = await seedInvitation(tdb, { paid: true });
    invitationId = inv.id;
  });

  it("potrivire unică → actualizează invitatul existent, păstrează membrii și adaugă +n", async () => {
    const radu = await seedGroup(tdb, invitationId, { name: "Radu Ștefănescu", people: 1 });
    const res = await recordPublicRsvp(invitationId, {
      name: "  radu stefanescu ",
      attend: true,
      people: 3,
      menu: "vegetarian",
      message: "Venim cu copilul",
    });

    expect(res).toMatchObject({ matched: true, groupId: radu.id });
    const all = await groupsOf(invitationId);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({
      name: "Radu Ștefănescu",
      status: "confirmat",
      people: 3,
      menu: "vegetarian",
      message: "Venim cu copilul",
    });
    const members = await membersOf(radu.id);
    expect(members.map((m) => [m.name, m.isPartner])).toEqual([
      ["Radu Ștefănescu", false],
      ["Radu Ștefănescu +1", true],
      ["Radu Ștefănescu +2", true],
    ]);
  });

  it("potrivire unică cu refuz → status Nu, people 0, păstrează doar titularul", async () => {
    const elena = await seedGroup(tdb, invitationId, { name: "Elena Marin", people: 2, members: ["Elena Marin", "Victor"] });
    await recordPublicRsvp(invitationId, { name: "Elena Marin", attend: false, people: 1 });
    const [g] = await groupsOf(invitationId);
    expect(g).toMatchObject({ id: elena.id, status: "refuzat", people: 0, menu: null });
    expect((await membersOf(elena.id)).map((m) => m.name)).toEqual(["Elena Marin"]);
  });

  it("potrivirea cu partener deja numit îl păstrează", async () => {
    const g = await seedGroup(tdb, invitationId, { name: "Maria", people: 2, members: ["Maria", "Paul"] });
    await recordPublicRsvp(invitationId, { name: "maria", attend: true, people: 2 });
    expect((await membersOf(g.id)).map((m) => m.name)).toEqual(["Maria", "Paul"]);
  });

  it("nicio potrivire → creează un invitat nou, ca înainte", async () => {
    await seedGroup(tdb, invitationId, { name: "Andrei" });
    const res = await recordPublicRsvp(invitationId, { name: "Andreea", attend: true, people: 2, menu: null });
    expect(res.matched).toBe(false);
    const all = await groupsOf(invitationId);
    expect(all).toHaveLength(2);
    expect(all[1]).toMatchObject({ name: "Andreea", status: "confirmat", people: 2, menu: "standard" });
    expect((await membersOf(res.groupId)).map((m) => m.name)).toEqual(["Andreea", "Andreea +1"]);
  });

  it("potriviri multiple → creează un invitat nou, nu le atinge pe cele existente", async () => {
    await seedGroup(tdb, invitationId, { name: "Ion Popa" });
    await seedGroup(tdb, invitationId, { name: "ion popă" });
    const res = await recordPublicRsvp(invitationId, { name: "Ion Popa", attend: true, people: 1 });
    expect(res.matched).toBe(false);
    const all = await groupsOf(invitationId);
    expect(all).toHaveLength(3);
    expect(all.filter((g) => g.status === "asteptare")).toHaveLength(2);
  });

  it("ignoră invitații care au răspuns deja și pe cei din alt eveniment", async () => {
    await seedGroup(tdb, invitationId, { name: "Dan", status: "confirmat" });
    const other = await seedInvitation(tdb);
    await seedGroup(tdb, other.inv.id, { name: "Dan" });
    const res = await recordPublicRsvp(invitationId, { name: "Dan", attend: false, people: 1 });
    expect(res.matched).toBe(false);
    expect(await groupsOf(invitationId)).toHaveLength(2);
    expect((await groupsOf(other.inv.id))[0].status).toBe("asteptare");
  });

});

describe("RSVP public: endpoint (plată + email către miri)", () => {
  const post = (slug: string, body: object) =>
    POST(
      new Request("http://test/api", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }),
      { params: Promise.resolve({ slug }) },
    );

  afterEach(() => emailMock.mockClear());

  it("invitație plătită + potrivire: actualizează invitatul existent și trimite emailul către miri", async () => {
    const { inv } = await seedInvitation(tdb, { paid: true });
    const g = await seedGroup(tdb, inv.id, { name: "Radu Ștefănescu" });
    const res = await post(inv.slug, { name: "RADU stefanescu", attend: true, people: 2, menu: "vegan", message: "Venim!" });
    await flushAfter();

    expect(res.status).toBe(201);
    const all = await groupsOf(inv.id);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ id: g.id, status: "confirmat", people: 2, menu: "vegan" });
    expect(emailMock).toHaveBeenCalledTimes(1);
    // The couple sees the name as they wrote it, with the answer that was stored.
    expect(emailMock).toHaveBeenCalledWith(inv.id, {
      name: "Radu Ștefănescu",
      attend: true,
      people: 2,
      menu: "vegan",
      message: "Venim!",
    }, expect.stringMatching(/^https?:\/\//));
  });

  it("invitație plătită fără potrivire: rând nou și email către miri", async () => {
    const { inv } = await seedInvitation(tdb, { paid: true });
    const res = await post(inv.slug, { name: "Ana Nouă", attend: false, people: 1 });
    await flushAfter();

    expect(res.status).toBe(201);
    expect((await groupsOf(inv.id)).map((g) => [g.name, g.status, g.people])).toEqual([["Ana Nouă", "refuzat", 0]]);
    expect(emailMock).toHaveBeenCalledWith(inv.id, { name: "Ana Nouă", attend: false, people: 0, menu: null, message: null }, expect.stringMatching(/^https?:\/\//));
  });

  it("o eroare la email nu strică răspunsul", async () => {
    const { inv } = await seedInvitation(tdb, { paid: true });
    emailMock.mockRejectedValueOnce(new Error("SMTP down"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await post(inv.slug, { name: "Ion", attend: true, people: 1 });
    await flushAfter();
    expect(res.status).toBe(201);
    expect(await groupsOf(inv.id)).toHaveLength(1);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("invitație neplătită → 404, nimic salvat, niciun email", async () => {
    const { inv } = await seedInvitation(tdb, { paid: false });
    await seedGroup(tdb, inv.id, { name: "Radu" });
    const res = await post(inv.slug, { name: "Radu", attend: true, people: 2 });
    await flushAfter();

    expect(res.status).toBe(404);
    const all = await groupsOf(inv.id);
    expect(all).toHaveLength(1);
    expect(all[0].status).toBe("asteptare");
    expect(emailMock).not.toHaveBeenCalled();
  });

  it("slug inexistent → 404", async () => {
    expect((await post("nu-exista", { name: "X", attend: true, people: 1 })).status).toBe(404);
  });
});
