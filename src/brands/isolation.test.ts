import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { goGlobal } from "./pitches/go-global";
import { indianTours } from "./pitches/indian-tours";
import { mannu } from "./pitches/mannu";
import { vibin } from "./pitches/vibin";
import type { Brand } from "./types";

const out = path.resolve(__dirname, "../../out");
const agencies = [vibin, goGlobal, mannu, indianTours];

function files(dir: string, ext: RegExp): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full, ext) : ext.test(name) ? [full] : [];
  });
}

function fingerprints(brand: Brand) {
  const digitRuns = [brand.contact.phone, brand.contact.whatsapp]
    .filter((n): n is string => !!n)
    .map((n) => new RegExp(n.replace(/\D/g, "").slice(-10).split("").join("[\\s-]?")));
  const literal = [brand.name, brand.pitchId!, brand.contact.email]
    .filter((s): s is string => !!s)
    .map((s) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/&/g, "(?:&|&amp;|\\\\u0026)"), "i"));
  return [...literal, ...digitRuns];
}

function leaks(text: string, brands: Brand[]) {
  return brands.flatMap((b) => fingerprints(b).filter((re) => re.test(text)).map((re) => `${b.id}: ${re.source}`));
}

describe.skipIf(!existsSync(out))("built pages keep agencies separate", () => {
  it.each(agencies.map((a) => [a.id, a] as const))("%s pages mention no other agency", (_, agency) => {
    const pages = files(path.join(out, "for", agency.pitchId!), /\.(html|txt)$/);
    expect(pages.length).toBeGreaterThan(0);
    const others = agencies.filter((a) => a !== agency);
    for (const file of pages) expect(leaks(readFileSync(file, "utf8"), others), file).toEqual([]);
  });

  it("Safarora pages mention no agency", () => {
    const pages = files(out, /\.(html|txt)$/).filter((f) => !f.includes(`${path.sep}for${path.sep}`));
    expect(pages.length).toBeGreaterThan(0);
    for (const file of pages) expect(leaks(readFileSync(file, "utf8"), agencies), file).toEqual([]);
  });

  it("shared scripts mention no agency", () => {
    const scripts = files(path.join(out, "_next"), /\.js$/);
    expect(scripts.length).toBeGreaterThan(0);
    for (const file of scripts) expect(leaks(readFileSync(file, "utf8"), agencies), file).toEqual([]);
  });
});
