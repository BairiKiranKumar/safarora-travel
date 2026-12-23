// Renders each brand's hero into its link preview image (public/og/*.jpg, 1200x630, under 300 KB).
// Run against a server that is already running, for example `npm start`.
// Usage: node scripts/build-previews.mjs [baseUrl] [--shots <dir>]
//   --shots also saves 1440 px and 390 px hero screenshots of every agency page into <dir>.
import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const shotsIndex = args.indexOf("--shots");
const shotsDir = shotsIndex >= 0 ? path.resolve(root, args[shotsIndex + 1]) : null;
const base = (args.find((a, i) => !a.startsWith("--") && i !== shotsIndex + 1) ?? "http://localhost:3000").replace(/\/$/, "");
const MAX_BYTES = 300 * 1024;

const agencyIds = await fs.readdir(path.join(root, "out/for")).catch(() => []);
const pages = ["/", ...agencyIds.map((id) => `/for/${id}/`)];

async function heroShot(browser, url, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Pause slideshow" }).click();
  await page.mouse.move(-10, -10);
  await page.waitForTimeout(2600);
  const ogPath = await page.locator('meta[property="og:image"]').getAttribute("content");
  const png = await page.screenshot();
  await page.close();
  return { png, ogPath };
}

async function toJpeg(png) {
  for (let quality = 84; quality >= 50; quality -= 6) {
    const jpg = await sharp(png).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (jpg.length <= MAX_BYTES) return jpg;
  }
  throw new Error("Preview image stays above 300 KB");
}

const browser = await chromium.launch();
await fs.mkdir(path.join(root, "public/og"), { recursive: true });
if (shotsDir) await fs.mkdir(shotsDir, { recursive: true });
for (const route of pages) {
  const { png, ogPath } = await heroShot(browser, base + route, 1200, 630);
  const name = path.basename(new URL(ogPath, base).pathname);
  const jpg = await toJpeg(png);
  await fs.writeFile(path.join(root, "public/og", name), jpg);
  console.log(`${route} -> public/og/${name} (${Math.round(jpg.length / 1024)} KB)`);
  if (shotsDir && route !== "/") {
    const slug = name.replace(/\.jpg$/, "");
    for (const [label, w, h] of [["desktop", 1440, 900], ["mobile", 390, 844]]) {
      const shot = await heroShot(browser, base + route, w, h);
      await fs.writeFile(path.join(shotsDir, `${slug}-${label}.png`), shot.png);
    }
  }
}
await browser.close();
