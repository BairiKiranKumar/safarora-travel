import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { basePathFor, brandByPitchId, brandMetadata, imagesFor, pitchIds } from "@/brands";
import { BrandSite } from "@/components/site/brand-site";
import { cloud } from "@/content/images";

export const dynamicParams = false;

export function generateStaticParams() {
  return pitchIds().flatMap((pitchId) => brandByPitchId(pitchId)!.packages.map((p) => ({ pitchId, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/for/[pitchId]/packages/[slug]">): Promise<Metadata> {
  const { pitchId, slug } = await params;
  const brand = brandByPitchId(pitchId);
  return brand ? brandMetadata(brand, brand.packages.find((p) => p.slug === slug)) : {};
}

export default async function AgencyPackage({ params }: PageProps<"/for/[pitchId]/packages/[slug]">) {
  const { pitchId, slug } = await params;
  const brand = brandByPitchId(pitchId);
  if (!brand || !brand.packages.some((p) => p.slug === slug)) notFound();
  return <BrandSite brand={brand} images={imagesFor(brand)} cloud={cloud} basePath={basePathFor(brand)} initialSlug={slug} />;
}
