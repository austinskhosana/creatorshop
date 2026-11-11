/**
 * Each shot is one screen. The recorder navigates to `path` with
 * the frame clock frozen, then calls `run` to choreograph the cursor.
 * `wait(ms)` and cursor moves advance time; nothing else does.
 *
 * - viewport: CSS pixels; captured at 2× DPR and framed on the portfolio grey.
 * - cursorStart: where the (hidden) pointer sits before its first move.
 * - gif: also export a GIF (pixel-art pieces only).
 */
const DRAWING_SHOTS = [
  "genie-lamp",
  "money-stack",
  "empty-cart",
  "empty-chat",
  "empty-search",
  "empty-bag",
  "empty-storefront",
  "empty-box",
  "empty-bell",
  "wishing-star",
  "empty-envelope",
  "empty-compass",
];

const DRAWING_DURATIONS = {
  "empty-storefront": 11200,
};

function drawingShot(piece) {
  return {
    path: `/showcase/drawings?piece=${piece}`,
    viewport: { width: 1080, height: 1080 },
    cursorStart: { x: -80, y: -80 },
    async run({ page, wait }) {
      await page.locator(`[data-recording-stage="${piece}"]`).waitFor();
      await wait(DRAWING_DURATIONS[piece] ?? 5600);
    },
  };
}

export const SHOTS = {
  "creator-hero": {
    path: "/",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: 1520, y: 84 },
    async run({ page, cursor, wait }) {
      await page.locator("#social-capital-card").waitFor();
      await wait(900);

      const card = await page.locator("#social-capital-card").boundingBox();
      const cx = card.x + card.width / 2;
      const cy = card.y + card.height / 2;

      // Cross the hero slowly so the pixel trail lights up behind the cursor.
      await cursor.moveTo(1240, 180, { duration: 800, arc: 0.12 });
      await cursor.moveTo(350, 320, { duration: 1300, arc: -0.16 });
      await cursor.moveTo(980, 560, { duration: 1100, arc: 0.18 });

      // Hover the card to show its direct tilt, then let the auto-flip land.
      await cursor.moveTo(cx + card.width * 0.34, cy - card.height * 0.16, { duration: 900, arc: -0.12 });
      await cursor.orbit(cx, cy, { rx: card.width * 0.28, ry: card.height * 0.24, duration: 1700 });
      await wait(3100);
      await cursor.moveTo(1450, 850, { duration: 1000, arc: 0.1 });
      await wait(900);
    },
  },
  "landing-b-hero": {
    path: "/lp-b",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: 1520, y: 84 },
    async run({ page, cursor, wait }) {
      await page.locator("#social-capital-card").waitFor();
      await wait(900);

      const card = await page.locator("#social-capital-card").boundingBox();
      const cx = card.x + card.width / 2;
      const cy = card.y + card.height / 2;

      // Sweep through the headline space to show the pixel trail without obscuring the copy for long.
      await cursor.moveTo(1260, 190, { duration: 850, arc: 0.1 });
      await cursor.moveTo(460, 300, { duration: 1200, arc: -0.14 });
      await cursor.moveTo(980, 455, { duration: 950, arc: 0.16 });

      // Hover the card for tilt, then hold through the auto-flip.
      await cursor.moveTo(cx + card.width * 0.3, cy - card.height * 0.12, { duration: 900, arc: -0.1 });
      await cursor.orbit(cx, cy, { rx: card.width * 0.24, ry: card.height * 0.2, duration: 1600 });
      await wait(3100);
      await cursor.moveTo(1470, 860, { duration: 950, arc: 0.08 });
      await wait(900);
    },
  },
  "creator-3d-logo": {
    path: "/showcase/logo-3d",
    viewport: { width: 1080, height: 1080 },
    cursorStart: { x: -80, y: -80 },
    async run({ page, wait, advance }) {
      await page.locator('[data-recording-stage="creator-3d-logo"]').waitFor();
      await advance(1400);
      await wait(7200);
    },
  },
  "creator-fire-section": {
    path: "/",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: -80, y: -80 },
    async run({ page, wait, advance }) {
      await page.locator("text=Ditch the subscription").waitFor();
      await page.evaluate(() => window.scrollTo(0, window.innerHeight));
      await advance(800);
      await wait(7200);
    },
  },
  "explore-ticket-banner": {
    path: "/showcase/explore-ticket",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: -80, y: -80 },
    async run({ page, wait }) {
      await page.locator('[data-recording-stage="explore-ticket-banner"]').waitFor();
      await wait(6400);
    },
  },
  "brand-creator-card": {
    path: "/showcase/brand-creator-card",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: 1510, y: 900 },
    async run({ page, cursor, wait, advance }) {
      await page.locator('[data-recording-stage="brand-creator-card"]').waitFor();
      await page.locator("article[aria-labelledby^='review-name-']").last().waitFor();
      await advance(700);
      await wait(850);

      const firstCard = await page.locator("article[aria-labelledby^='review-name-']").last().boundingBox();
      const firstCx = firstCard.x + firstCard.width / 2;
      const firstCy = firstCard.y + firstCard.height * 0.5;
      await cursor.moveTo(firstCx, firstCy, { duration: 850, arc: -0.1 });
      await page.mouse.down();
      await cursor.moveTo(firstCx + 360, firstCy - 34, { duration: 1000, arc: -0.08 });
      await page.mouse.up();
      await wait(1100);

      const secondCard = await page.locator("article[aria-labelledby^='review-name-']").last().boundingBox();
      const secondCx = secondCard.x + secondCard.width / 2;
      const secondCy = secondCard.y + secondCard.height * 0.5;
      await cursor.moveTo(secondCx, secondCy, { duration: 800, arc: 0.12 });
      await page.mouse.down();
      await cursor.moveTo(secondCx - 360, secondCy - 26, { duration: 1000, arc: 0.1 });
      await page.mouse.up();
      await wait(1300);
    },
  },
  "brand-creator-card-shader": {
    path: "/showcase/brand-creator-card-shader",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: -80, y: -80 },
    async run({ page, wait, advance }) {
      await page.locator('[data-recording-stage="brand-creator-card-shader"]').waitFor();
      await advance(700);
      await wait(7200);
    },
  },
  "how-it-works": {
    path: "/showcase/how-it-works",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: -80, y: -80 },
    async run({ page, wait, advance }) {
      await page.getByRole("heading", { name: "How it works" }).waitFor();
      await advance(900);
      await wait(7600);
    },
  },
  "brand-hero": {
    path: "/brands",
    viewport: { width: 1600, height: 1040 },
    cursorStart: { x: 1380, y: 1036 },
    async run({ page, cursor, wait }) {
      // Let the staggered entrance and the mesh gradient settle in.
      await wait(1600);

      const card = await page.locator("section img[alt^='Creatorshop brand card']").boundingBox();
      const cx = card.x + card.width / 2;
      const cy = card.y + card.height / 2;

      // Drift in from the lower right and play with the card's tilt.
      await cursor.moveTo(cx + card.width * 0.32, cy + card.height * 0.1, { duration: 1300, arc: -0.1 });
      await wait(250);
      await cursor.orbit(cx, cy, { rx: card.width * 0.32, ry: card.height * 0.28, duration: 2600 });
      await cursor.moveTo(cx - card.width * 0.3, cy - card.height * 0.25, { duration: 700, arc: 0.15 });
      await wait(300);

      // Ease off the card and let it settle back flat.
      await cursor.moveTo(card.x + card.width + 220, card.y - 60, { duration: 1100, arc: -0.12 });
      await wait(1400);
    },
  },
  "brand-review-swipe": {
    path: "/brand/review",
    viewport: { width: 1600, height: 1000 },
    cursorStart: { x: 1470, y: 900 },
    async run({ page, cursor, wait, advance }) {
      if ((await page.locator("text=Review shoppers").count()) === 0) {
        const signInUrl = new URL("/brand/signin", page.url()).toString();
        await page.goto(signInUrl, { waitUntil: "load" });
        await page.getByLabel("Work email").fill("demo@fernpad.example");
        await page.getByRole("button", { name: "Sign in" }).click();
        await page.waitForURL(/\/brand$/);
        await page.goto(new URL("/brand/review", page.url()).toString(), { waitUntil: "load" });
      }

      await page.getByRole("heading", { name: "Review shoppers" }).waitFor();
      await page.getByRole("button", { name: /^Approve / }).waitFor();
      await advance(500);
      await wait(900);

      const firstCard = await page.locator("article[aria-labelledby^='review-name-']").last().boundingBox();
      const firstCx = firstCard.x + firstCard.width / 2;
      const firstCy = firstCard.y + firstCard.height * 0.52;
      await cursor.moveTo(firstCx, firstCy, { duration: 900, arc: -0.1 });
      await page.mouse.down();
      await cursor.moveTo(firstCx + 330, firstCy - 34, { duration: 950, arc: -0.08 });
      await page.mouse.up();
      await wait(1100);

      const secondCard = await page.locator("article[aria-labelledby^='review-name-']").last().boundingBox();
      const secondCx = secondCard.x + secondCard.width / 2;
      const secondCy = secondCard.y + secondCard.height * 0.52;
      await cursor.moveTo(secondCx, secondCy, { duration: 850, arc: 0.14 });
      await page.mouse.down();
      await cursor.moveTo(secondCx - 330, secondCy - 28, { duration: 900, arc: 0.1 });
      await page.mouse.up();
      await wait(1400);
    },
  },
  ...Object.fromEntries(DRAWING_SHOTS.map((piece) => [`drawing-${piece}`, drawingShot(piece)])),
};
