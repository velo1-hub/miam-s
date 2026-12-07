// Essais des mentions de rendez-vous. Lancer : node --test lib/rdv.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { RDV_DOCS, RDV_FORMATS, RDV_TYPES, isRdvConfirmed, parseRdv, setRdvConfirmed, rdvHead, rdvSlot, rdvWish } from "./rdv.ts";

test("une demande complète se relit telle qu'elle a été écrite", () => {
  const msg = rdvHead(RDV_TYPES.consultation, RDV_FORMATS.visio, RDV_DOCS.partie) + "Bonjour,\nje viens d'ouvrir une entreprise." + rdvSlot("2027-01-12", 10 * 60 + 30);
  assert.deepEqual(parseRdv(msg), { day: "2027-01-12", min: 630, part: null, type: RDV_TYPES.consultation, format: "visio", docs: RDV_DOCS.partie, body: "Bonjour,\nje viens d'ouvrir une entreprise." });
});

test("le libellé enregistré ne change pas", () => {
  assert.equal(rdvSlot("2027-01-12", 540), "\n\n[Rendez-vous demandé : 2027-01-12 à 9 h (30 minutes, heure de Montréal). À confirmer par le cabinet.]");
  assert.equal(rdvSlot("2027-01-12", 990), "\n\n[Rendez-vous demandé : 2027-01-12 à 16 h 30 (30 minutes, heure de Montréal). À confirmer par le cabinet.]");
  assert.equal(rdvHead("Suivi d'entreprise", "au téléphone"), "[Demande de rendez-vous : Suivi d'entreprise, au téléphone.]\n\n");
});

test("chaque type, format et état des documents se relit", () => {
  for (const type of Object.values(RDV_TYPES)) for (const f of Object.keys(RDV_FORMATS)) for (const d of ["", ...Object.values(RDV_DOCS)]) {
    const r = parseRdv(rdvHead(type, RDV_FORMATS[f], d) + "x" + rdvSlot("2027-03-01", 9 * 60));
    assert.equal(r.type, type); assert.equal(r.format, f); assert.equal(r.docs, d);
  }
});

test("l'ancienne mention (moment de la journée) se relit, sans heure", () => {
  const r = parseRdv("Bonjour" + rdvWish("2027-02-03", "apres_midi"));
  assert.equal(r.day, "2027-02-03"); assert.equal(r.min, null); assert.equal(r.part, "apres_midi"); assert.equal(r.body, "Bonjour");
  assert.equal(parseRdv("x" + rdvWish("2027-02-03", "indifferent")).part, "indifferent");
});

test("une mention tapée par le client au milieu du message ne compte pas", () => {
  assert.equal(parseRdv("Bonjour [Rendez-vous demandé : 2027-01-12 à 10 h (30 minutes, heure de Montréal). À confirmer par le cabinet.] merci"), null);
  // La vraie mention, ajoutée à la fin par le site, l'emporte.
  const r = parseRdv("[Rendez-vous demandé : 2027-01-12 à 10 h (30 minutes, heure de Montréal). À confirmer par le cabinet.] merci" + rdvSlot("2027-01-14", 14 * 60));
  assert.equal(r.day, "2027-01-14"); assert.equal(r.min, 840);
});

test("un message sans demande, vide ou avec une date impossible ne donne rien", () => {
  assert.equal(parseRdv("Bonjour, j'ai une question."), null);
  assert.equal(parseRdv(""), null);
  assert.equal(parseRdv(null), null);
  assert.equal(parseRdv("x\n\n[Rendez-vous demandé : 2027-13-45 à 10 h (30 minutes, heure de Montréal). À confirmer par le cabinet.]"), null);
});

test("une demande sans message garde un corps vide", () => {
  assert.equal(parseRdv(rdvHead(RDV_TYPES.suivi) + rdvSlot("2027-01-12", 600)).body, "");
});

test("la confirmation du cabinet s'ajoute aux notes et se retire sans toucher au reste", () => {
  const r = { day: "2027-01-12", min: 630 };
  const on = setRdvConfirmed("Rappelée lundi.", r, true);
  assert.equal(on, "[Rendez-vous confirmé par le cabinet : 2027-01-12 à 10 h 30]\nRappelée lundi.");
  assert.equal(isRdvConfirmed(on, r), true);
  assert.equal(isRdvConfirmed(on, { day: "2027-01-12", min: 600 }), false);
  assert.equal(setRdvConfirmed(setRdvConfirmed(on, r, true), r, false), "Rappelée lundi.");
  assert.equal(isRdvConfirmed("", r), false);
});
