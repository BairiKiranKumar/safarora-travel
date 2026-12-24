import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

const AGENCY = "/for/vibin-k7m2q9/";
const PACKAGE = "/packages/thailand-island-escape/";

async function pixels(page: Page, clip: { x: number; y: number; width: number; height: number }) {
  const png = await page.screenshot({ clip, animations: "disabled", caret: "hide" });
  return sharp(png).removeAlpha().raw().toBuffer();
}

function changed(a: Buffer, b: Buffer) {
  let count = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i += 3) {
    if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) count++;
  }
  return count;
}

const PAGES = ["/", PACKAGE, AGENCY];

test.describe("no sideways scroll", () => {
  test.use({ reducedMotion: "reduce" });

  for (const [width, height] of [
    [320, 800],
    [360, 800],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1440, 900],
    [1920, 1080],
    [844, 390],
  ] as const) {
    test(`pages fit ${width}x${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      for (const url of PAGES) {
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        const { scroll, client } = await page.evaluate(() => ({
          scroll: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
          client: document.documentElement.clientWidth,
        }));
        expect(scroll, url).toBeLessThanOrEqual(client);
      }
    });
  }

  test("the enquiry calendar stays on screen at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const button = page.locator(".enquire__date-button").first();
    await button.scrollIntoViewIfNeeded();
    await button.click();
    const box = (await page.locator(".enquire__calendar").boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  });
});

test.describe("minimum text size", () => {
  test.use({ reducedMotion: "reduce" });

  for (const [width, body] of [
    [390, 16],
    [1440, 15],
  ] as const) {
    test(`text meets the minimums at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const url of [...PAGES, "/for/not-a-page/"]) {
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        const result = await page.evaluate(() => {
          const visible = (el: Element) => {
            for (let node: Element | null = el; node; node = node.parentElement) {
              const cs = getComputedStyle(node);
              if (cs.display === "none" || cs.visibility === "hidden" || node.getAttribute("aria-hidden") === "true") return false;
              if (cs.position === "absolute" && cs.clipPath.includes("inset(50%)")) return false;
            }
            const r = el.getBoundingClientRect();
            return r.width > 1 && r.height > 1;
          };
          const small: string[] = [];
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            const el = node.parentElement;
            if (!el || !node.textContent?.trim() || el.closest("script, style, noscript")) continue;
            if (!visible(el)) continue;
            const size = parseFloat(getComputedStyle(el).fontSize);
            if (size < 12) small.push(`${node.textContent.trim().slice(0, 30)} (${size}px)`);
          }
          const fields = Array.from(document.querySelectorAll("input:not([type=hidden]), textarea, select"))
            .filter(visible)
            .map((el) => parseFloat(getComputedStyle(el).fontSize));
          return { body: parseFloat(getComputedStyle(document.body).fontSize), small, fields };
        });
        expect(result.body, url).toBeGreaterThanOrEqual(body);
        expect(result.small, url).toEqual([]);
        for (const size of result.fields) expect(size, url).toBeGreaterThanOrEqual(16);
      }
    });
  }
});

test.describe("touch targets", () => {
  test.use({ reducedMotion: "reduce", hasTouch: true });

  test("interactive elements give at least 44 x 44px to tap on phones", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const url of PAGES) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      const small = await page.evaluate(() => {
        const out: string[] = [];
        const targets = document.querySelectorAll('a[href], button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])');
        for (const el of targets) {
          const r = el.getBoundingClientRect();
          if (r.width <= 1 || r.height <= 1) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || el.closest('[aria-hidden="true"], [inert], [role="gridcell"]')) continue;
          if (cs.position === "absolute" && cs.clipPath.includes("inset(50%)")) continue;
          const hit = ["::before", "::after"]
            .map((pseudo) => getComputedStyle(el, pseudo))
            .filter((p) => p.position === "absolute" && p.content !== "none" && p.content !== "normal")
            .map((p) => ({ w: parseFloat(p.width) || 0, h: parseFloat(p.height) || 0 }));
          const w = Math.max(r.width, ...hit.map((h) => h.w));
          const h = Math.max(r.height, ...hit.map((h) => h.h));
          if (w < 43.5 || h < 43.5) {
            const name = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 30);
            out.push(`${name} ${Math.round(w)}x${Math.round(h)}`);
          }
        }
        return out;
      });
      expect(small, url).toEqual([]);
    }
  });
});

test.describe("keyboard focus", () => {
  test.describe.configure({ mode: "serial" });
  test.use({ reducedMotion: "reduce" });

  for (const [url, stops] of [
    ["/", 70],
    [PACKAGE, 30],
    [AGENCY, 40],
  ] as const) {
    test(`every tab stop shows a visible focus ring on ${url}`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.goto(url);
      await page.waitForLoadState("networkidle");
      const viewport = page.viewportSize()!;
      const seen = new Set<string>();
      const faint: string[] = [];
      for (let i = 0; i < stops; i++) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          const r = el.getBoundingClientRect();
          const name = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40);
          return { key: `${el.tagName}:${name}:${Math.round(r.x)}:${Math.round(r.y + window.scrollY)}`, name, x: r.x, y: r.y, w: r.width, h: r.height };
        });
        if (!info || seen.has(info.key)) continue;
        seen.add(info.key);
        if (info.w < 2 || info.h < 2 || info.y + info.h < 0 || info.y > viewport.height) continue;
        const pad = 12;
        const clip = {
          x: Math.max(0, info.x - pad),
          y: Math.max(0, info.y - pad),
          width: Math.min(viewport.width, info.x + info.w + pad) - Math.max(0, info.x - pad),
          height: Math.min(viewport.height, info.y + info.h + pad) - Math.max(0, info.y - pad),
        };
        const focused = await pixels(page, clip);
        await page.evaluate(() => (document.activeElement as HTMLElement).blur());
        const blurred = await pixels(page, clip);
        await page.evaluate((key) => {
          const target = Array.from(document.querySelectorAll<HTMLElement>("a, button, input, textarea, [tabindex]")).find((el) => {
            const r = el.getBoundingClientRect();
            const name = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40);
            return `${el.tagName}:${name}:${Math.round(r.x)}:${Math.round(r.y + window.scrollY)}` === key;
          });
          target?.focus({ preventScroll: true });
        }, info.key);
        const perimeter = 2 * (Math.min(info.w, clip.width) + Math.min(info.h, clip.height));
        if (changed(focused, blurred) < perimeter * 0.5) faint.push(info.name);
      }
      expect(seen.size).toBeGreaterThan(5);
      expect(faint).toEqual([]);
    });
  }
});
