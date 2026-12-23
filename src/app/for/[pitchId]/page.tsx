import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { basePathFor, brandByPitchId, brandMetadata, imagesFor, pitchIds } from "@/brands";
import { BrandSite } from "@/components/site/brand-site";
import { cloud } from "@/content/images";

export const dynamicParams = false;

export function generateStaticParams() {
  return pitchIds().map((pitchId) => ({ pitchId }));
}

export async function generateMetadata({ params }: PageProps<"/for/[pitchId]">): Promise<Metadata> {
  const brand = brandByPitchId((await params).pitchId);
  return brand ? brandMetadata(brand) : {};
}

export default async function AgencyHome({ params }: PageProps<"/for/[pitchId]">) {
  const brand = brandByPitchId((await params).pitchId);
  if (!brand) notFound();
  return <BrandSite brand={brand} images={imagesFor(brand)} cloud={cloud} basePath={basePathFor(brand)} />;
}
