import test from "node:test";
import assert from "node:assert/strict";
import { daysBetween, nextFor } from "./profileDeadlines.ts";

test("particulier, 2 décembre 2026 : acompte puis REER et déclarations", () => {
  const r = nextFor("individual", "2026-12-02");
  assert.deepEqual(r.map((x) => x.date), ["2026-12-15", "2027-03-01", "2027-03-15", "2027-04-30"]);
  assert.equal(daysBetween("2026-12-02", "2027-03-01"), 89);
  assert.equal(daysBetween("2026-12-02", "2027-04-30"), 149);
});
test("fin de février un dimanche : reportée au lundi 1er mars 2027", () => {
  assert.ok(nextFor("employer", "2026-12-02", 9).some((x) => x.date === "2027-03-01"));
});
test("31 janvier 2027 (dimanche) reporté au 1er février", () => {
  assert.equal(nextFor("corporation", "2026-12-02", 9)[0].date, "2027-02-01");
});
test("retenues à la source : prochain 15 du mois", () => {
  assert.equal(nextFor("employer", "2026-12-16")[0].date, "2027-01-15");
});
test("le jour même compte encore, le lendemain passe à l'année suivante", () => {
  assert.equal(nextFor("individual", "2027-04-30")[0].date, "2027-04-30");
  assert.ok(nextFor("individual", "2027-05-01", 9).some((x) => x.date === "2028-05-01"));
});
