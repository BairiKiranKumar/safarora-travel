import "server-only";
import type { Metadata } from "next";
import type { ImageEntry } from "@/content/image-types";
import { cloud as rawCloud, images } from "@/content/images";
import { withBasePath } from "@/lib/paths";
import { goGlobal } from "./pitches/go-global";
import { indianTours } from "./pitches/indian-tours";
import { mannu } from "./pitches/mannu";
import { vibin } from "./pitches/vibin";
import { safarora } from "./safarora";
import type { Brand, TravelPackage } from "./types";
import { assertValidConfigs } from "./validate";

const pitches: Brand[] = [vibin, goGlobal, mannu, indianTours];

assertValidConfigs([safarora, ...pitches], new Set(Object.keys(images)));

function prefixEntry(entry: ImageEntry): ImageEntry {
  return {
    ...entry,
    large: { ...entry.large, src: withBasePath(entry.large.src) },
    small: { ...entry.small, src: withBasePath(entry.small.src) },
    ...(entry.mobile ? { mobile: { ...entry.mobile, src: withBasePath(entry.mobile.src) } } : {}),
  };
}

export const siteCloud = prefixEntry(rawCloud);

export const demoBrand = safarora;

export const pitchIds = () => pitches.map((b) => b.pitchId as string);

export const brandByPitchId = (pitchId: string) => pitches.find((b) => b.pitchId === pitchId);

export const basePathFor = (brand: Brand) =>
  brand.kind === "pitch" ? withBasePath(`/for/${brand.pitchId}/`) : withBasePath("/");

export function brandMetadata(brand: Brand, pkg?: TravelPackage): Metadata {
  const title = pkg ? `${pkg.title} | ${brand.name}` : `${brand.name} | ${brand.tagline}`;
  const description = pkg ? pkg.summary : `${brand.tagline}. Holiday packages planned over WhatsApp.`;
  const url = pkg ? `${basePathFor(brand)}packages/${pkg.slug}/` : basePathFor(brand);
  const ogImage = withBasePath(`/og/${brand.id}.jpg`);
  return {
    title,
    description,
    robots: { index: false, follow: false },
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: brand.name,
      type: "website",
      locale: "en_IN",
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${brand.name}: ${brand.tagline}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

/** Only the images a brand uses, so each page ships its own manifest and nothing else. */
export function imagesFor(brand: Brand) {
  const keys = new Set<string>();
  brand.heroSlides.forEach((s) => keys.add(s.image).add(s.thumb));
  brand.packages.forEach((p) => p.images.forEach((k) => keys.add(k)));
  return Object.fromEntries([...keys].map((k) => [k, prefixEntry(images[k])]));
}
