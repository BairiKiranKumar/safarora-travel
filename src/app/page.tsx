import { brandMetadata, demoBrand, imagesFor } from "@/brands";
import { BrandSite } from "@/components/site/brand-site";
import { cloud } from "@/content/images";

export const metadata = brandMetadata(demoBrand);

export default function Home() {
  return <BrandSite brand={demoBrand} images={imagesFor(demoBrand)} cloud={cloud} basePath="/" />;
}
