import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const AGENCY = "/for/vibin-k7m2q9/";

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

const results = (page: Page) => page.getByRole("status").filter({ hasText: /shown|No packages/ });

async function noSidewaysScroll(page: Page) {
  const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scroll).toBeLessThanOrEqual(client);
}

test.describe("layout", () => {
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    test(`home, detail and agency pages fit ${width}px`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
      for (const url of ["/", "/packages/thailand-island-escape/", AGENCY]) {
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        await noSidewaysScroll(page);
      }
      expect(errors).toEqual([]);
    });
  }

  test("every image on the home page loads", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    });
    await page.waitForLoadState("networkidle");
    const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc));
    expect(broken).toEqual([]);
  });
});

test.describe("search and packages", () => {
  test("destination search filters and scrolls to the packages", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /^Destination/ }).click();
    await page.getByRole("dialog", { name: "Choose a destination" }).getByRole("button", { name: "Kashmir" }).click();
    await page.getByRole("button", { name: "Search packages" }).click();
    await expect(results(page)).toHaveText("1 package shown");
    await expect(page.getByRole("link", { name: /Kashmir Valley Retreat/ })).toBeInViewport();
  });

  test("dates, travellers and the empty state", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /^Leaving/ }).click();
    await page.getByRole("button", { name: /December 28, 2026/ }).click();
    await page.getByRole("button", { name: /December 31, 2026/ }).click();
    await expect(page.getByRole("button", { name: /^Leaving Dec 28/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /More adults/ }).first()).toBeVisible();
    await page.getByRole("button", { name: /More adults/ }).first().click();
    await page.getByRole("button", { name: "Done" }).click();
    await expect(page.getByRole("button", { name: /^Travellers 3 travellers/ })).toBeVisible();
    await page.getByRole("button", { name: /^Destination/ }).click();
    await page.getByRole("dialog", { name: "Choose a destination" }).getByRole("button", { name: "Kashmir" }).click();
    await page.getByRole("button", { name: "Search packages" }).click();
    await expect(page.getByText("Nothing matches yet")).toBeVisible();
    await page.getByRole("button", { name: "Ask for a custom trip" }).click();
    const dialog = page.getByRole("dialog", { name: "Your WhatsApp message" });
    await expect(dialog).toContainText("Kashmir");
    await expect(dialog).toContainText("3 adults");
  });

  test("filters and hearts work", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "International" }).click();
    const intl = await results(page).textContent();
    await page.getByRole("button", { name: "India" }).click();
    const india = await results(page).textContent();
    expect(intl).not.toEqual(india);
    await page.getByRole("button", { name: "Under ₹30k" }).click();
    await expect(results(page)).toContainText("shown");
    const heart = page.getByRole("button", { name: /^Save / }).first();
    await expect(heart).toHaveAttribute("aria-pressed", "false");
    await heart.click();
    await expect(heart).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("package detail", () => {
  test("card opens the detail, Back returns with focus on the card", async ({ page }) => {
    await page.goto("/");
    const card = page.getByRole("link", { name: /Bali Highlands and Beaches/ });
    await card.click();
    await expect(page).toHaveURL(/\/packages\/bali-highlands-and-beaches\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Bali Highlands and Beaches" })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(/localhost:3000\/$/);
    await expect(card).toBeFocused();
  });

  test("direct link, gallery and breadcrumb", async ({ page }) => {
    await page.goto("/packages/thailand-island-escape/");
    await expect(page.getByRole("heading", { level: 1, name: "Thailand Island Escape" })).toBeVisible();
    const opener = page.getByRole("button", { name: /Open photos of Thailand Island Escape/ });
    await opener.click();
    await expect(page.getByRole("dialog", { name: /^Photos of/ })).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /^Photos of/ })).toBeHidden();
    await expect(opener).toBeFocused();
    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/localhost:3000\/$/);
  });
});

test.describe("enquiry", () => {
  test("form errors, preview dialog and copy", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    const submit = page.getByRole("button", { name: "Preview WhatsApp message" });
    await submit.click();
    await expect(page.getByText("Please tell us your name.")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Your name" })).toBeFocused();
    await page.getByRole("textbox", { name: "Your name" }).fill("Asha");
    await page.getByRole("textbox", { name: "Destination" }).fill("Goa");
    await submit.click();
    const dialog = page.getByRole("dialog", { name: "Your WhatsApp message" });
    await expect(dialog).toContainText("Demo: nothing has been sent.");
    await expect(dialog).toContainText("Destination: Goa");
    await dialog.getByRole("button", { name: "Copy message" }).click();
    await expect(dialog.getByRole("button", { name: "Copied" })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Asha");
    await page.keyboard.press("Escape");
    await expect(submit).toBeFocused();
  });

  test("no WhatsApp or phone links on any brand", async ({ page }) => {
    for (const url of ["/", AGENCY, "/for/mannu-r3w6zn/", "/for/goglobal-x4h8tp/", "/for/indiantours-b9f2kd/"]) {
      await page.goto(url);
      expect(await page.locator('a[href*="wa.me"], a[href*="whatsapp.com"], a[href^="tel:"]').count()).toBe(0);
    }
  });
});

test.describe("navigation and access", () => {
  test("mobile drawer menu links to sections", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("navigation", { name: "Menu" });
    await expect(menu).toBeVisible();
    await menu.getByRole("link", { name: "How it works" }).click();
    await expect(page.getByRole("heading", { name: /Three messages/ })).toBeInViewport();
  });

  test("keyboard users can skip to packages", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to packages" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#packages$/);
  });

  test("agency page shows its own footer line and no reviews", async ({ page }) => {
    await page.goto(AGENCY);
    await expect(page.getByText("Concept prepared by Kiran for Vibin Tours. Not the official website.")).toBeVisible();
    await expect(page.getByText("Sample review")).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex, nofollow/);
  });

  test("unknown pages show the friendly 404", async ({ page }) => {
    const res = await page.goto("/for/not-a-page/");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "This page has wandered off." })).toBeVisible();
    expect(await page.content()).not.toMatch(/\/for\/[a-z]+-[a-z0-9]{6}/);
  });

  for (const url of ["/", "/packages/kerala-hills-and-backwaters/", AGENCY]) {
    test(`no serious accessibility issues on ${url}`, async ({ page }) => {
      await page.goto(url);
      await page.waitForTimeout(1500);
      const { violations } = await new AxeBuilder({ page }).analyze();
      const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
    });
  }
});
