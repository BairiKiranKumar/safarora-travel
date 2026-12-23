import "server-only";
import { images } from "@/content/images";
import { goGlobal } from "./pitches/go-global";
import { indianTours } from "./pitches/indian-tours";
import { mannu } from "./pitches/mannu";
import { vibin } from "./pitches/vibin";
import { safarora } from "./safarora";
import type { Brand } from "./types";
import { assertValidConfigs } from "./validate";

const pitches: Brand[] = [vibin, goGlobal, mannu, indianTours];

assertValidConfigs([safarora, ...pitches], new Set(Object.keys(images)));

export const demoBrand = safarora;

export const pitchIds = () => pitches.map((b) => b.pitchId as string);

export const brandByPitchId = (pitchId: string) => pitches.find((b) => b.pitchId === pitchId);

/** Only the images a brand uses, so each page ships its own manifest and nothing else. */
export function imagesFor(brand: Brand) {
  const keys = new Set<string>();
  brand.heroSlides.forEach((s) => keys.add(s.image).add(s.thumb));
  brand.packages.forEach((p) => p.images.forEach((k) => keys.add(k)));
  return Object.fromEntries([...keys].map((k) => [k, images[k]]));
}
