import { basePathFor, brandMetadata, demoBrand, imagesFor, siteCloud } from "@/brands";
import { BrandSite } from "@/components/site/brand-site";

export const metadata = brandMetadata(demoBrand);

export default function Home() {
  return <BrandSite brand={demoBrand} images={imagesFor(demoBrand)} cloud={siteCloud} basePath={basePathFor(demoBrand)} />;
}
