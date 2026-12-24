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
