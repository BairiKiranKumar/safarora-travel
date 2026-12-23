export type AccentStep = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;
export type AccentRamp = Record<AccentStep, string>;

export type PackageType = "domestic" | "international" | "honeymoon" | "group" | "corporate" | "pilgrimage" | "cruise";

export type ItineraryDay = { day: number; title: string; detail: string };

export type TravelPackage = {
  slug: string;
  title: string;
  /** Name used by the destination search, e.g. "Thailand". */
  place: string;
  /** Short place label shown under the card title, e.g. "Phuket and Krabi". */
  destination: string;
  type: PackageType;
  days: number;
  nights: number;
  /** INR per person. */
  price: number;
  priceIsSample: boolean;
  /** Best months to travel, 1 to 12. */
  months: number[];
  /** Keys into src/content/images.ts. The first is the card and main photo. */
  images: string[];
  summary: string;
  highlights: string[];
  included: string[];
  notIncluded: string[];
  itinerary: ItineraryDay[];
};

export type HeroSlide = {
  /** Title lines. One line, or two for the "EXPLORE / place" slide. */
  title: string[];
  image: string;
  thumb: string;
  caption: { heading: string; text: string };
};

export type Proof = { label: string; value: string; sourceUrl: string; checkedOn: string };

export type Contact = {
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  instagram?: string;
};

export type Brand = {
  id: string;
  kind: "demo" | "pitch";
  /** Only for pitch pages: short name plus a random suffix, used in the URL. */
  pitchId?: string;
  name: string;
  tagline: string;
  area: string;
  accent: AccentRamp;
  /** Text colour used on the accent fill. Must reach 4.5:1 on accent 500 and 600. */
  onAccent: string;
  heroSlides: [HeroSlide, HeroSlide, HeroSlide];
  contact: Contact;
  whatsappMode: "preview" | "live";
  /** Verified facts only. Each needs a source link and the date it was checked. */
  proof: Proof[];
  /** Shown only on the demo brand, each labelled "Sample review". */
  reviews: { text: string; name: string; trip: string }[];
  /** One honest price line from a real source, shown once. */
  priceNote?: string;
  services: { title: string; text: string }[];
  packages: TravelPackage[];
};
