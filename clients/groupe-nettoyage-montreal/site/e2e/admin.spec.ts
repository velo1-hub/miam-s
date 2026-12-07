import { test, expect, type Page } from "@playwright/test";

// The local server is started with ADMIN_PASSWORD=demo1234 (see package scripts / CI).
async function login(page: Page) {
  await page.goto("/admin/connexion");
  await page.fill("input[type=password]", "demo1234");
  await page.getByRole("button", { name: "Entrer" }).click();
  await expect(page).toHaveURL(/\/admin$/);
}
test.describe.configure({ mode: "serial" });

test("anonymous visitors are redirected to the login page and the API refuses them", async ({ page, request }) => {
  await page.goto("/admin/pipeline"); await expect(page).toHaveURL(/\/admin\/connexion\?next=/);
  expect((await request.get("/api/admin/export?table=clients")).status()).toBe(401);
  const bad = await request.post("/api/admin/session", { data: { password: "wrong" } }); expect(bad.status()).toBe(401);
});

test("owner logs in, loads the demo and sees a live dashboard", async ({ page }) => {
  await login(page);
  const loadDemo = page.getByRole("button", { name: /Charger la démonstration/ });
  if (await loadDemo.count()) { await loadDemo.click(); await expect(loadDemo).toHaveCount(0, { timeout: 120_000 }); await expect(page.getByText("Le système est vide")).toHaveCount(0); }
  await expect(page.getByText("Revenu mensuel récurrent")).toBeVisible();
  await expect(page.getByText("Feuille de route du jour")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Bonjour/ })).toBeVisible();
});

test("pipeline shows stages and a lead can be opened and updated", async ({ page }) => {
  await login(page); await page.goto("/admin/pipeline");
  await expect(page.getByText("Visite planifiée").first()).toBeVisible();
  await page.getByRole("link", { name: /Northstar Logistics/ }).first().click();
  await expect(page.getByRole("heading", { name: "Northstar Logistics" })).toBeVisible();
  await page.fill("input[name=next_action]", "Rappeler jeudi"); await page.getByRole("button", { name: "Enregistrer" }).click();
  await expect(page.locator("input[name=next_action]")).toHaveValue("Rappeler jeudi");
  await page.fill("input[name=body]", "Appel: décideur = directeur des opérations."); await page.getByRole("button", { name: "Ajouter" }).click();
  await expect(page.getByText("décideur = directeur des opérations").first()).toBeVisible();
});

test("a sent quote is accepted: agreement, schedule and won lead follow", async ({ page }) => {
  await login(page); await page.goto("/admin/soumissions");
  const row = page.getByRole("row").filter({ hasText: "Studio Coworking Griffintown" }).first();
  const already = await row.getByText("Acceptée").count();
  await row.getByRole("link").first().click();
  if (!already) {
    await page.getByRole("button", { name: /Accepter et créer l'entente/ }).click();
    await expect(page).toHaveURL(/\/admin\/contrats\//);
  }
  await page.goto("/admin/contrats"); await expect(page.getByRole("row").filter({ hasText: "Studio Coworking Griffintown" }).first()).toContainText("Actif");
  await page.goto("/admin/pipeline?archive=1"); await expect(page.getByRole("link", { name: /Studio Coworking Griffintown/ }).first()).toBeVisible();
  await page.goto("/admin/horaire"); await expect(page.getByText("Espace Griffintown").first()).toBeVisible();
});

test("a visit run sheet: tasks are ticked, the visit is completed and the report is logged", async ({ page }) => {
  await login(page); await page.goto("/admin/horaire");
  const card = page.locator("a[href^='/admin/passages/']").filter({ hasText: "Clinique" }).first();
  await card.click(); await expect(page).toHaveURL(/\/admin\/passages\//);
  const first = page.locator("button", { hasText: /Postes de travail/ }).first();
  const wasDone = /border-leaf/.test((await first.getAttribute("class")) ?? "");
  await first.click(); if (wasDone) await expect(first).not.toHaveClass(/border-leaf/); else await expect(first).toHaveClass(/border-leaf/);
  await page.fill("textarea[name=notes]", "Papier à mains à réapprovisionner."); await page.getByRole("button", { name: "Enregistrer" }).first().click();
  await expect(page.locator("textarea[name=notes]")).toHaveValue("Papier à mains à réapprovisionner.");
  page.once("dialog", (d) => d.accept());
  const finish = page.getByRole("button", { name: /Terminer et envoyer le rapport|Envoyer le rapport|Renvoyer le rapport/ }).first();
  await finish.click();
  await expect(page.getByText("Effectué").first()).toBeVisible();
});

test("invoices are generated for the month with GST and QST, and a client page shows everything", async ({ page }) => {
  await login(page); await page.goto("/admin/factures");
  await expect(page.getByRole("row").filter({ hasText: "FAC-" }).first()).toBeVisible();
  await page.getByRole("row").filter({ hasText: "FAC-" }).first().getByRole("link").first().click();
  await expect(page.getByText("TPS")).toBeVisible(); await expect(page.getByText("TVQ")).toBeVisible();
  await page.goto("/admin/clients"); await page.getByRole("link", { name: "Clinique Mont-Royal" }).click();
  await expect(page.getByText("Portail client")).toBeVisible();
  for (const tab of ["sites", "ententes", "passages", "factures", "problemes"]) { await page.goto(`${page.url().split("?")[0]}?tab=${tab}`); await expect(page.locator("main")).toBeVisible(); }
});

test("the client portal opens with the secret link, shows reports and accepts an issue report", async ({ page }) => {
  await login(page); await page.goto("/admin/clients"); await page.getByRole("link", { name: "Clinique Mont-Royal" }).click();
  const link = await page.locator("code").first().textContent(); expect(link).toMatch(/\/portail\//);
  await page.context().clearCookies();
  await page.goto(link!.replace(/^https?:\/\/[^/]+/, ""));
  await expect(page.getByText("Portail client")).toBeVisible(); await expect(page.getByText("Rapports de passage")).toBeVisible();
  await page.locator("form").filter({ hasText: "Qu'est-ce qui ne va pas?" }).locator("input[name=title]").fill("Vitres d'entrée");
  await page.getByRole("button", { name: "Signaler" }).click();
  await expect(page.getByText("Vitres d'entrée").first()).toBeVisible();
  await expect(page.getByText("Ouvert").first()).toBeVisible();
  await page.goto("/portail/not-a-real-token-xxxx"); await expect(page.locator("body")).toContainText(/404|introuvable|not found/i);
});

test("a cleaner signs in with a PIN and only sees their own visits", async ({ page, request }) => {
  const staff = (await (await request.get("/api/admin/session")).json()).staff as { id: string; name: string }[];
  const marc = staff.find((s) => s.name.startsWith("Marc"))!; expect(marc).toBeTruthy();
  await page.goto("/admin/connexion"); await page.getByRole("button", { name: "Équipe" }).click();
  await page.selectOption("select", marc.id); await page.fill("input[type=password]", "2345"); await page.getByRole("button", { name: "Entrer" }).click();
  await expect(page).toHaveURL(/\/admin\/mes-passages/);
  await page.goto("/admin/parametres"); await expect(page).toHaveURL(/\/admin\/mes-passages/);
  await page.goto("/admin/factures"); await expect(page).toHaveURL(/\/admin\/mes-passages/);
});
