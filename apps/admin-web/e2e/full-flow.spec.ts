import { test, expect, type Page } from "@playwright/test";

// suite des 10 scenarios exiges explicitement par le document initial
// execution sequentielle, chaque test depend de l etat laisse par le precedent
//
// reecriture complete : les etapes 2 a 6 pilotent desormais la vraie
// interface admin-web (plus d appels api directs comme dans la version
// precedente), maintenant que /design-ux-master a construit ces ecrans.
// l acceptation d invitation (etape 5) passe par mailpit, qui capture
// reellement l e-mail envoye par membershipinvitationnotification,
// exactement comme un vrai parcours utilisateur

// admin.bindora.test, pas localhost : session_domain=.bindora.test exige
// un hote de ce domaine pour que le cookie sanctum soit bien transmis
// a l api, incoherence decouverte en reecrivant ce spec, corrigee ici
const orgSlug = "e2e-tenant";
const ADMIN_URL = process.env.ADMIN_URL ?? "http://admin.bindora.test:3000";
const PUBLIC_URL = process.env.PUBLIC_URL ?? `http://${orgSlug}.bindora.test:3001`;
const MAILPIT_URL = process.env.MAILPIT_URL ?? "http://localhost:8025";

const timestamp = Date.now();
const adminEmail = `e2e-admin-${timestamp}@institut-demo.test`;
const reviewerEmail = `e2e-reviewer-${timestamp}@institut-demo.test`;
const password = "MotDePasseE2E2026";
const reviewerPassword = "MotDePasseReviewer2026";
const articleTitle = `Article E2E ${timestamp}`;


// attend que react ait hydrate la page avant toute interaction : sans cela, un
// clic sur un formulaire pendant la compilation a la demande de next dev
// declenche une soumission native (rechargement) et non le handler react
async function gotoReady(page: Page, url: string): Promise<void> {
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  try {
    await page.waitForFunction(
      () => document.documentElement.dataset.hydrated === "true",
      null,
      { timeout: 60000 }
    );
  } catch (err) {
    const state = await page
      .evaluate(() => ({
        hydrated: document.documentElement.dataset.hydrated,
        title: document.title,
        bodyPreview: document.body?.innerText?.slice(0, 300),
        scripts: Array.from(document.querySelectorAll("script")).map((s) => s.src || "inline"),
      }))
      .catch(() => null);
    console.error(`[GOTO_READY_TIMEOUT] url=${url}, state=${JSON.stringify(state, null, 2)}`);
    throw err;
  }
  await page.waitForTimeout(500);
  const elapsed = Date.now() - t0;
  if (elapsed > 3000) {
    console.log(`[PERF] gotoReady(${url}) pret en ${elapsed}ms`);
  }
}

async function verifyEmailFromMailpit(page: Page, recipientEmail: string): Promise<void> {
  const request = page.request;

  let messageId: string | null = null;

  for (let attempt = 0; attempt < 10 && !messageId; attempt++) {
    const list = await request.get(
      `${MAILPIT_URL}/api/v1/search?query=to:${encodeURIComponent(recipientEmail)}`
    );
    const body = await list.json();

    if (body.messages?.length > 0) {
      messageId = body.messages[0].ID;
    } else {
      await page.waitForTimeout(500);
    }
  }

  if (!messageId) {
    throw new Error(`Aucun e-mail de verification recu par mailpit pour ${recipientEmail}`);
  }

  const message = await request.get(`${MAILPIT_URL}/api/v1/message/${messageId}`);
  const messageBody = await message.json();

  const match = (messageBody.HTML as string).match(/href="([^"]*verify-email[^"]*)"/);

  if (!match) {
    throw new Error("Lien de verification introuvable dans l e-mail");
  }

  const verifyUrl = match[1].replace(/&amp;/g, "&");
  await page.goto(verifyUrl);
}

async function fetchInvitationLinkFromMailpit(page: Page, recipientEmail: string): Promise<string> {
  const request = page.request;

  let messageId: string | null = null;

  for (let attempt = 0; attempt < 10 && !messageId; attempt++) {
    const list = await request.get(
      `${MAILPIT_URL}/api/v1/search?query=to:${encodeURIComponent(recipientEmail)}`
    );
    const body = await list.json();

    if (body.messages?.length > 0) {
      messageId = body.messages[0].ID;
    } else {
      await page.waitForTimeout(500);
    }
  }

  if (!messageId) {
    throw new Error(`Aucun e-mail recu par mailpit pour ${recipientEmail}`);
  }

  const message = await request.get(`${MAILPIT_URL}/api/v1/message/${messageId}`);
  const messageBody = await message.json();

  const match = (messageBody.HTML as string).match(/href="([^"]*accept-invitation[^"]*)"/);

  if (!match) {
    throw new Error("Lien d acceptation introuvable dans l e-mail");
  }

  return match[1].replace(/&amp;/g, "&");
}

test.describe.serial("parcours complet bindora", () => {
  test.beforeEach(async ({ page }) => {
    page.on("console", (msg) => {
      const text = msg.text();
      if (!text.includes("_next/hmr")) {
        if (msg.type() === "error" || msg.type() === "warning") {
          console.log(`[PAGE ${msg.type().toUpperCase()}] ${text}`);
        }
      }
    });
    page.on("pageerror", (err) => {
      if (!err.message.includes("_next/hmr")) {
        console.log(`[PAGE ERROR] ${err.message}`);
      }
    });
    page.on("requestfailed", (req) => {
      if (!req.url().includes("_next/hmr")) {
        console.log(`[REQUEST FAILED] ${req.method()} ${req.url()} => ${req.failure()?.errorText}`);
      }
    });
    page.on("response", async (res) => {
      if (res.status() >= 400 && !res.url().includes("_next/hmr")) {
        const body = await res.text().catch(() => "");
        console.log(`[HTTP ${res.status()}] ${res.url()} => ${body.slice(0, 300)}`);
      }
    });
  });

  test("1. creer un compte", async ({ page }) => {
    await gotoReady(page, `${ADMIN_URL}/register`);
    await page.fill("#name", "Admin E2E");
    await page.fill("#email", adminEmail);
    await page.fill("#password", password);
    await page.fill("#password_confirmation", password);
    await page.click('button[type="submit"]');

    const successHeading = page.getByRole("heading", { name: "Verifiez votre boite e-mail" });
    const errorAlert = page.locator('[role="alert"]');
    const fieldErrors = page.locator("p.text-red-700");

    await expect(successHeading.or(errorAlert).or(fieldErrors.first())).toBeVisible({ timeout: 15000 });

    if (await errorAlert.isVisible()) {
      const errText = await errorAlert.textContent();
      throw new Error(`[REGISTER SERVER ERROR] ${errText}`);
    }

    if (await fieldErrors.first().isVisible()) {
      const errTexts = await fieldErrors.allTextContents();
      throw new Error(`[REGISTER FIELD ERRORS] ${errTexts.join(" | ")}`);
    }

    await expect(successHeading).toBeVisible();
  });

  test("2. creer une organisation", async ({ page }) => {
    await gotoReady(page, `${ADMIN_URL}/login`);
    await page.fill("#email", adminEmail);
    await page.fill("#password", password);
    await page.click('button[type="submit"]');

    await page.waitForURL((url) => url.pathname.includes("onboarding") || url.pathname === "/");
    if (!page.url().includes("/onboarding")) {
      await gotoReady(page, `${ADMIN_URL}/onboarding`);
    }

    // Valide l adresse e-mail recue sur mailpit pour satisfaire le middleware verified
    await verifyEmailFromMailpit(page, adminEmail);
    await gotoReady(page, `${ADMIN_URL}/onboarding`);

    await page.fill("#name", "Institut E2E");
    await page.fill("#slug", orgSlug);
    await page.click('button:has-text("Creer mon organisation")');

    await page.waitForURL(ADMIN_URL + "/");
    await expect(page.getByText("Tableau de bord")).toBeVisible();
  });

  test("3. creer un article", async ({ page }) => {
    await gotoReady(page, `${ADMIN_URL}/contents`);
    await page.click('button:has-text("Nouveau")');

    await expect(page.getByRole("dialog")).toBeVisible();
    await page.fill("#sheet-title", articleTitle);
    await page.fill("#sheet-excerpt", "Resume genere par le test e2e.");
    await page.click('button:has-text("Creer le brouillon")');

    await expect(page.getByRole("dialog")).not.toBeVisible();
    await expect(page.getByText(articleTitle)).toBeVisible();
  });

  test("4. soumettre a relecture", async ({ page }) => {
    await gotoReady(page, `${ADMIN_URL}/contents`);

    const card = page.locator("div", { hasText: articleTitle }).last();
    const transitionDone = page.waitForResponse(
      (res) => res.url().includes("/transition") && res.ok()
    );
    await card.locator("select").selectOption({ label: "Deplacer vers Relecture" });
    await transitionDone;

    await expect(page.locator("text=Relecture").first()).toBeVisible();
  });

  test("5. valider avec un compte reviewer", async ({ page, browser }) => {
    await gotoReady(page, `${ADMIN_URL}/members`);
    await page.click('button:has-text("Inviter un membre")');
    await page.fill("#invite-email", reviewerEmail);
    await page.selectOption("#invite-role", "reviewer");
    await page.click('button:has-text("Envoyer l invitation")');

    await expect(page.getByText("Invitation en attente")).toBeVisible();

    const invitationLink = await fetchInvitationLinkFromMailpit(page, reviewerEmail);

    const reviewerContext = await browser.newContext();
    const reviewerPage = await reviewerContext.newPage();

    await gotoReady(reviewerPage, invitationLink);
    await reviewerPage.fill("#password", reviewerPassword);
    await reviewerPage.fill("#password_confirmation", reviewerPassword);
    await reviewerPage.click('button:has-text("Rejoindre l organisation")');

    await reviewerPage.waitForURL(/\/login/);
    await reviewerPage.fill("#email", reviewerEmail);
    await reviewerPage.fill("#password", reviewerPassword);
    await reviewerPage.click('button[type="submit"]');

    await reviewerPage.waitForURL(ADMIN_URL + "/");
    await gotoReady(reviewerPage, `${ADMIN_URL}/contents`);

    const card = reviewerPage.locator("div", { hasText: articleTitle }).last();
    const transitionDone = reviewerPage.waitForResponse(
      (res) => res.url().includes("/transition") && res.ok()
    );
    await card.locator("select").selectOption({ label: "Deplacer vers Approuve" });
    await transitionDone;

    await expect(reviewerPage.locator("text=Approuve").first()).toBeVisible();

    await reviewerContext.close();
  });

  test("6. publier avec admin", async ({ page }) => {
    await gotoReady(page, `${ADMIN_URL}/contents`);

    const card = page.locator("div", { hasText: articleTitle }).last();
    const transitionDone = page.waitForResponse(
      (res) => res.url().includes("/transition") && res.ok()
    );
    await card.locator("select").selectOption({ label: "Deplacer vers Publie" });
    await transitionDone;

    await expect(page.locator("text=Publie").first()).toBeVisible();
  });

  test("7. verifier l apparition sur le site public", async ({ page }) => {
    await gotoReady(page, `${PUBLIC_URL}`);
    await expect(page.getByText(articleTitle)).toBeVisible();
  });

  test("8. isolation cross-tenant depuis un autre sous domaine", async ({ page }) => {
    await gotoReady(page, "http://association-jappo.bindora.test:3001");
    await expect(page.getByText(articleTitle)).not.toBeVisible();
  });

  test("9. modifier le choix cookies", async ({ page }) => {
    await gotoReady(page, PUBLIC_URL);
    await page.getByRole("button", { name: /Refuser/ }).click();

    await gotoReady(page, `${PUBLIC_URL}/cookie-preferences`);
    const analyticsCheckbox = page.locator('input[type="checkbox"]').nth(1);
    await analyticsCheckbox.check();
    await page.getByRole("button", { name: "Enregistrer mes preferences" }).click();

    await expect(page.getByText("Preferences enregistrees")).toBeVisible();
  });

  test("10. soumettre une demande privacy fictive", async ({ page }) => {
    await gotoReady(page, `${PUBLIC_URL}/privacy-request`);
    await page.fill("#email", "visiteur-e2e@example.test");
    await page.selectOption("#type", "deletion");
    await page.getByRole("button", { name: "Envoyer ma demande" }).click();

    await expect(page.getByText("Demande envoyee")).toBeVisible();
  });
});
