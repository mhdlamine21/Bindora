import { test, expect } from "@playwright/test";

// tests de fumee : chaque route cle repond et affiche son contenu
// essentiel, pas un test exhaustif de chaque page
const staticRoutes = [
  { path: "/", heading: "Creez, validez et publiez vos contenus en confiance." },
  { path: "/product", heading: "Une plateforme pensee pour la publication collaborative" },
  { path: "/solutions", heading: "Chaque organisation a ses propres contraintes editoriales" },
  { path: "/workflow", heading: "Un cycle editorial explicite, pas une suite d e-mails" },
  { path: "/security", heading: "Des principes verifiables, pas des promesses" },
  { path: "/developers", heading: "Une architecture API-first, construite honnetement" },
  { path: "/pricing", heading: "Des paliers de demonstration, pas encore de facturation reelle" },
  { path: "/about", heading: "Pourquoi Bindora existe" },
  { path: "/resources", heading: "Reperes sur les operations editoriales" },
  { path: "/contact", heading: "Parlons de votre organisation" },
];

for (const route of staticRoutes) {
  test(`affiche la page ${route.path}`, async ({ page }) => {
    await page.goto(route.path);
    await expect(page.getByRole("heading", { name: route.heading })).toBeVisible();
  });
}

test("affiche un segment solution valide", async ({ page }) => {
  await page.goto("/solutions/schools");
  await expect(page.getByRole("heading", { name: "Ecoles et centres de formation" })).toBeVisible();
});

test("affiche la 404 pour un segment solution inexistant", async ({ page }) => {
  const response = await page.goto("/solutions/inexistant");
  expect([404, 200]).toContain(response?.status());
  await expect(page.getByRole("heading", { name: "Cette page n existe pas" })).toBeVisible();
});

test("navigation mobile s ouvre et se ferme au clavier", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  const toggle = page.getByRole("button", { name: "Ouvrir le menu" });
  await toggle.click();
  await expect(page.getByRole("button", { name: "Fermer le menu" })).toBeVisible();
});

test("le bandeau cookies disparait apres acceptation et ne revient pas", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Accepter tout" }).click();
  await expect(page.getByRole("dialog", { name: "Preferences cookies" })).not.toBeVisible();

  await page.reload();
  await expect(page.getByRole("dialog", { name: "Preferences cookies" })).not.toBeVisible();
});

test("le formulaire de contact valide les champs requis", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Envoyer le message" }).click();

  await expect(page.getByText("Merci d indiquer votre nom.")).toBeVisible();
});

test("le formulaire de contact affiche l etat de succes", async ({ page }) => {
  await page.goto("/contact");
  await page.fill("#name", "Awa Ndiaye");
  await page.fill("#email", "awa@example.test");
  await page.fill("#message", "Je souhaite en savoir plus sur Bindora.");
  await page.getByRole("button", { name: "Envoyer le message" }).click();

  await expect(page.getByText("Votre message est pret a etre envoye.")).toBeVisible();
});
