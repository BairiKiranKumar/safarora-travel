import { describe, expect, it } from "vitest";
import { contrastRatio } from "@/lib/contrast";
import { catalog } from "./catalog";
import { goGlobal } from "./pitches/go-global";
import { indianTours } from "./pitches/indian-tours";
import { mannu } from "./pitches/mannu";
import { vibin } from "./pitches/vibin";
import { safarora } from "./safarora";
import type { Brand } from "./types";
import { assertValidConfigs, findConfigProblems } from "./validate";

const brands = [safarora, vibin, goGlobal, mannu, indianTours];

function referencedImages(list: Brand[]) {
  const keys = new Set<string>();
  for (const b of list) {
    b.heroSlides.forEach((s) => keys.add(s.image).add(s.thumb));
    b.packages.forEach((p) => p.images.forEach((k) => keys.add(k)));
  }
  return keys;
}
const allImages = referencedImages(brands);
const clone = (b: Brand): Brand => structuredClone(b);

describe("brand configs", () => {
  it("are valid as shipped", () => {
    expect(findConfigProblems(brands, allImages)).toEqual([]);
  });

  it("put each brand's featured packages first", () => {
    const first = (b: Brand) => b.packages.slice(0, 3).map((p) => p.slug);
    expect(first(safarora)).toEqual([catalog.thailand.slug, catalog.kashmir.slug, catalog.bali.slug]);
    expect(first(vibin)).toEqual([catalog.turkey.slug, catalog.switzerland.slug, catalog.thailand.slug]);
    expect(first(goGlobal)).toEqual([catalog.thailand.slug, catalog.singapore.slug, catalog.cruise.slug]);
    expect(first(mannu)).toEqual([catalog.manali.slug, catalog.goa.slug, catalog.kerala.slug]);
    expect(first(indianTours).map((s) => s.split("-").at(-1))).toEqual(["offsite", "tour", "pilgrimage"]);
  });

  it("start every brand in preview mode with no proof shown", () => {
    for (const b of brands) {
      expect(b.whatsappMode).toBe("preview");
      expect(b.proof).toEqual([]);
    }
  });

  it("keep reviews to the demo brand only", () => {
    expect(safarora.reviews.length).toBeGreaterThan(0);
    for (const b of [vibin, goGlobal, mannu, indianTours]) expect(b.reviews).toEqual([]);
  });

  it("mark every package price as a sample", () => {
    for (const b of brands) for (const p of b.packages) expect(p.priceIsSample).toBe(true);
  });
});

describe("validation rejects bad configs", () => {
  it("rejects duplicate ids and slugs", () => {
    const dupe = clone(vibin);
    dupe.packages[1] = { ...dupe.packages[1], slug: dupe.packages[0].slug };
    const problems = findConfigProblems([safarora, vibin, dupe], allImages);
    expect(problems.some((p) => p.includes("duplicate id"))).toBe(true);
    expect(problems.some((p) => p.includes("duplicate slug"))).toBe(true);
  });

  it("rejects phone numbers that are not E.164", () => {
    const bad = clone(vibin);
    bad.contact.phone = "089889 56789";
    expect(findConfigProblems([safarora, bad], allImages).join()).toContain("E.164");
  });

  it("rejects unknown images", () => {
    expect(findConfigProblems([safarora], new Set()).join()).toContain("unknown image");
  });

  it("rejects proof without a source and a check date", () => {
    const bad = clone(mannu);
    bad.proof = [{ label: "Google rating", value: "4.9", sourceUrl: "", checkedOn: "" }];
    expect(findConfigProblems([safarora, bad], allImages).join()).toContain("sourceUrl");
    bad.proof = [{ label: "Google rating", value: "4.9", sourceUrl: "https://example.com/listing", checkedOn: "2026-12-24" }];
    expect(findConfigProblems([safarora, bad], allImages)).toEqual([]);
  });

  it("rejects numbers in service points and reviews on agency pages", () => {
    const bad = clone(goGlobal);
    bad.services[0] = { title: "Trusted by many", text: "Over 100 groups a year" };
    bad.reviews = [{ text: "Great", name: "Someone", trip: "Thailand" }];
    const problems = findConfigProblems([safarora, bad], allImages).join();
    expect(problems).toContain("must not contain numbers");
    expect(problems).toContain("no reviews");
  });

  it("rejects live mode without a WhatsApp number, prices that are not samples and wrong itineraries", () => {
    const bad = clone(vibin);
    bad.whatsappMode = "live";
    bad.packages[0] = { ...bad.packages[0], priceIsSample: false, itinerary: bad.packages[0].itinerary.slice(1) };
    const problems = findConfigProblems([safarora, bad], allImages).join();
    expect(problems).toContain("live WhatsApp needs");
    expect(problems).toContain("samples");
    expect(problems).toContain("one entry per day");
  });

  it("rejects malformed pitch ids and throws with every problem listed", () => {
    const bad = clone(indianTours);
    bad.pitchId = "indian-tours";
    expect(() => assertValidConfigs([safarora, bad], allImages)).toThrow(/pitchId/);
  });
});

describe("accent contrast", () => {
  it("reaches 4.5:1 for button text on accent 500 and 600", () => {
    for (const b of brands) {
      expect(contrastRatio(b.onAccent, b.accent[500])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(b.onAccent, b.accent[600])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("rejects an accent that white text cannot sit on", () => {
    const bad = clone(vibin);
    bad.onAccent = "#ffffff";
    expect(findConfigProblems([safarora, bad], allImages).join()).toContain("below 4.5:1");
  });

  it("keeps small text on peach readable", () => {
    expect(contrastRatio("#5c5156", "#f7d9c6")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#1d1a1c", "#f39419")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#8a7f83", "#f7d9c6")).toBeLessThan(4.5);
  });
});
