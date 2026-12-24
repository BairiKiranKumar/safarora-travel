import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { basePathFor, brandMetadata, demoBrand, imagesFor, siteCloud } from "@/brands";
import { BrandSite } from "@/components/site/brand-site";

export const dynamicParams = false;

export function generateStaticParams() {
  return demoBrand.packages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/packages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return brandMetadata(demoBrand, demoBrand.packages.find((p) => p.slug === slug));
}

export default async function PackagePage({ params }: PageProps<"/packages/[slug]">) {
  const { slug } = await params;
  if (!demoBrand.packages.some((p) => p.slug === slug)) notFound();
  return <BrandSite brand={demoBrand} images={imagesFor(demoBrand)} cloud={siteCloud} basePath={basePathFor(demoBrand)} initialSlug={slug} />;
}
