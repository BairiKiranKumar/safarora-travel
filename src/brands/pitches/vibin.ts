import { catalog } from "../catalog";
import { hyderabadSlide, INK, sunsetAccent } from "../shared";
import type { Brand } from "../types";

export const vibin: Brand = {
  id: "vibin",
  kind: "pitch",
  pitchId: "vibin-k7m2q9",
  name: "Vibin Tours",
  tagline: "International and honeymoon holidays from Banjara Hills",
  area: "Banjara Hills, Hyderabad",
  accent: sunsetAccent,
  onAccent: INK,
  heroSlides: [
    hyderabadSlide("International and honeymoon trips planned in Banjara Hills, with flights from Hyderabad."),
    {
      title: ["FIND YOUR ESCAPE"],
      image: "turkey-hero",
      thumb: "turkey-2",
      caption: { heading: "Istanbul and Cappadocia", text: "Old Istanbul, the Bosphorus at night and a cave hotel in Cappadocia." },
    },
    {
      title: ["EXPLORE", "SWITZERLAND"],
      image: "switzerland-hero",
      thumb: "switzerland-2",
      caption: { heading: "The Swiss Alps", text: "Lakes, cogwheel trains and snow on the peaks, all on one travel pass." },
    },
  ],
  contact: { phone: "+918988956789", email: "vibintours@gmail.com", address: "Banjara Hills, Hyderabad" },
  whatsappMode: "preview",
  proof: [],
  reviews: [],
  services: [
    { title: "Honeymoons, planned properly", text: "Room upgrades, private transfers and a slower pace where it matters, arranged before you fly." },
    { title: "Visas handled", text: "We tell you which documents each country needs and help you file them on time." },
    { title: "One planner on WhatsApp", text: "Ask, change and confirm in one chat, and keep the same person on call while you travel." },
  ],
  packages: [catalog.turkey, catalog.switzerland, catalog.thailand, catalog.bali, catalog.dubai, catalog.maldives, catalog.singapore, catalog.kashmir],
};
