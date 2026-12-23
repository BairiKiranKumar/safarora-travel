import type { Metadata } from "next";
import { demoBrand, imagesFor } from "@/brands";
import { BrandSite } from "@/components/site/brand-site";
import { cloud } from "@/content/images";

export const metadata: Metadata = {
  title: `${demoBrand.name} | ${demoBrand.tagline}`,
  description: "Holiday packages from Hyderabad, planned over WhatsApp.",
};

export default function Home() {
  return <BrandSite brand={demoBrand} images={imagesFor(demoBrand)} cloud={cloud} basePath="/" />;
}
