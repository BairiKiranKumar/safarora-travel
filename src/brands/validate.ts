import { contrastRatio } from "@/lib/contrast";
import type { Brand } from "./types";

const E164 = /^\+[1-9]\d{7,14}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PITCH_ID = /^[a-z]+-[a-z0-9]{6}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HEX = /^#[0-9a-f]{6}$/i;

/** Returns every problem found. An empty list means the configs are valid. */
export function findConfigProblems(brands: Brand[], imageKeys: ReadonlySet<string>): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const pitchIds = new Set<string>();
  const image = (owner: string, key: string) => {
    if (!imageKeys.has(key)) problems.push(`${owner}: unknown image "${key}"`);
  };

  if (brands.filter((b) => b.kind === "demo").length !== 1) problems.push("There must be exactly one demo brand");

  for (const brand of brands) {
    const at = `brand ${brand.id}`;
    if (!SLUG.test(brand.id)) problems.push(`${at}: id must be a lowercase slug`);
    if (ids.has(brand.id)) problems.push(`${at}: duplicate id`);
    ids.add(brand.id);

    if (brand.kind === "pitch") {
      if (!brand.pitchId || !PITCH_ID.test(brand.pitchId)) problems.push(`${at}: pitchId must be a short name plus a 6-character suffix`);
      else if (pitchIds.has(brand.pitchId)) problems.push(`${at}: duplicate pitchId`);
      else pitchIds.add(brand.pitchId);
    } else if (brand.pitchId) {
      problems.push(`${at}: the demo brand has no pitchId`);
    }

    if (!brand.name.trim() || !brand.tagline.trim()) problems.push(`${at}: name and tagline are required`);

    for (const [step, value] of Object.entries(brand.accent)) {
      if (!HEX.test(value)) problems.push(`${at}: accent ${step} must be a 6-digit hex colour`);
    }
    if (!HEX.test(brand.onAccent)) {
      problems.push(`${at}: onAccent must be a 6-digit hex colour`);
    } else {
      for (const step of [500, 600] as const) {
        if (HEX.test(brand.accent[step]) && contrastRatio(brand.onAccent, brand.accent[step]) < 4.5) {
          problems.push(`${at}: onAccent on accent ${step} is below 4.5:1`);
        }
      }
    }

    for (const field of ["phone", "whatsapp"] as const) {
      const value = brand.contact[field];
      if (value !== undefined && !E164.test(value)) problems.push(`${at}: contact.${field} must be E.164, like +919876543210`);
    }
    if (brand.contact.email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(brand.contact.email)) {
      problems.push(`${at}: contact.email is not an email address`);
    }
    if (brand.whatsappMode === "live" && !brand.contact.whatsapp) problems.push(`${at}: live WhatsApp needs contact.whatsapp`);

    for (const proof of brand.proof) {
      const complete = proof.label.trim() && proof.value.trim() && /^https:\/\//.test(proof.sourceUrl) && ISO_DATE.test(proof.checkedOn);
      if (!complete) problems.push(`${at}: proof "${proof.label}" needs a value, an https sourceUrl and a checkedOn date`);
    }

    if (brand.kind === "pitch" && brand.reviews.length > 0) problems.push(`${at}: agency pages show no reviews until real ones are permitted`);
    if (brand.services.length !== 3) problems.push(`${at}: needs exactly three service points`);
    for (const service of brand.services) {
      if (/\d/.test(service.title + service.text)) problems.push(`${at}: service point "${service.title}" must not contain numbers`);
    }

    if (brand.heroSlides.length !== 3) problems.push(`${at}: needs three hero slides`);
    brand.heroSlides.forEach((slide, i) => {
      if (slide.title.length < 1 || slide.title.length > 2) problems.push(`${at}: slide ${i + 1} title needs one or two lines`);
      image(`${at} slide ${i + 1}`, slide.image);
      image(`${at} slide ${i + 1} thumb`, slide.thumb);
    });

    if (brand.packages.length !== 8) problems.push(`${at}: needs eight packages, found ${brand.packages.length}`);
    const slugs = new Set<string>();
    for (const pkg of brand.packages) {
      const where = `${at} package ${pkg.slug}`;
      if (!SLUG.test(pkg.slug)) problems.push(`${where}: slug must be lowercase words joined by hyphens`);
      if (slugs.has(pkg.slug)) problems.push(`${where}: duplicate slug`);
      slugs.add(pkg.slug);
      if (pkg.days < 1 || pkg.nights < 0 || pkg.nights > pkg.days) problems.push(`${where}: days and nights do not add up`);
      if (!(pkg.price > 0)) problems.push(`${where}: price must be positive`);
      if (!pkg.priceIsSample) problems.push(`${where}: package prices are samples until an agency confirms them`);
      if (pkg.months.length === 0 || pkg.months.some((m) => !Number.isInteger(m) || m < 1 || m > 12)) problems.push(`${where}: months must be 1 to 12`);
      if (pkg.images.length === 0) problems.push(`${where}: needs at least one image`);
      pkg.images.forEach((key) => image(where, key));
      if (pkg.itinerary.length !== pkg.days) problems.push(`${where}: itinerary needs one entry per day`);
      pkg.itinerary.forEach((day, i) => {
        if (day.day !== i + 1) problems.push(`${where}: itinerary days must run 1 to ${pkg.days}`);
      });
      if (pkg.included.length < 1) problems.push(`${where}: list what is included`);
    }
  }
  return problems;
}

export function assertValidConfigs(brands: Brand[], imageKeys: ReadonlySet<string>) {
  const problems = findConfigProblems(brands, imageKeys);
  if (problems.length) throw new Error(`Brand config is invalid:\n- ${problems.join("\n- ")}`);
}
