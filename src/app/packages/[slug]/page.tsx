import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoBrand, imagesFor } from "@/brands";
import { BrandSite } from "@/components/site/brand-site";
import { cloud } from "@/content/images";

export const dynamicParams = false;

export function generateStaticParams() {
  return demoBrand.packages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/packages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const pkg = demoBrand.packages.find((p) => p.slug === slug);
  return pkg ? { title: `${pkg.title} | ${demoBrand.name}`, description: pkg.summary } : {};
}

export default async function PackagePage({ params }: PageProps<"/packages/[slug]">) {
  const { slug } = await params;
  if (!demoBrand.packages.some((p) => p.slug === slug)) notFound();
  return <BrandSite brand={demoBrand} images={imagesFor(demoBrand)} cloud={cloud} basePath="/" initialSlug={slug} />;
}
