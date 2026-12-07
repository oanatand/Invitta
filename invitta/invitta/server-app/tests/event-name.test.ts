import { describe, expect, it } from "vitest";
import { eventName, formatRoDate } from "@/lib/report/event-name";

describe("numele evenimentului", () => {
  it("miri + dată în română", () => {
    expect(eventName({ brideFirst: "Ioana", groomFirst: "Andrei", date: "2027-06-12" })).toBe(
      "Ioana & Andrei · 12 iunie 2027",
    );
  });

  it("fallback: textul din antet și eticheta de dată", () => {
    expect(eventName({ headerReplacement: "Maria & Paul", dateLabel: "Vara lui 2027" })).toBe("Maria & Paul · Vara lui 2027");
  });

  it("un singur nume, fără dată", () => {
    expect(eventName({ brideFirst: " Ștefania " })).toBe("Ștefania");
  });

  it("nimic setat", () => {
    expect(eventName({})).toBe("Eveniment fără nume");
  });

  it("date invalide sunt ignorate", () => {
    expect(formatRoDate("mâine")).toBeNull();
    expect(eventName({ brideFirst: "A", groomFirst: "B", date: 42 })).toBe("A & B");
  });

  it("toate lunile au diacritice corecte", () => {
    expect(formatRoDate("2027-01-01")).toBe("1 ianuarie 2027");
    expect(formatRoDate("2027-12-31")).toBe("31 decembrie 2027");
  });
});
