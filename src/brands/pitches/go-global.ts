import { catalog } from "../catalog";
import { hyderabadSlide, INK, sunsetAccent } from "../shared";
import type { Brand } from "../types";

export const goGlobal: Brand = {
  id: "go-global",
  kind: "pitch",
  pitchId: "goglobal-x4h8tp",
  name: "Go Global Vacations",
  tagline: "Group tours and holidays from Kukatpally",
  area: "Kukatpally, Hyderabad",
  accent: sunsetAccent,
  onAccent: INK,
  heroSlides: [
    hyderabadSlide("Group tours and family holidays planned in Kukatpally, departing from Hyderabad."),
    {
      title: ["FIND YOUR ESCAPE"],
      image: "thailand-hero",
      thumb: "thailand-2",
      caption: { heading: "Thailand", text: "Beaches, island hopping and night markets, with group departures through the year." },
    },
    {
      title: ["EXPLORE", "SINGAPORE"],
      image: "singapore-hero",
      thumb: "singapore-2",
      caption: { heading: "Malaysia and Singapore", text: "Two cities in one trip, with a tour manager from Hyderabad." },
    },
  ],
  contact: { phone: "+919032000233", email: "info@goglobalvacations.in", address: "Kukatpally, Hyderabad" },
  whatsappMode: "preview",
  proof: [],
  reviews: [],
  services: [
    { title: "Group departures", text: "Fixed dates with a tour manager, Indian meals and coach transfers, so groups travel together without the planning load." },
    { title: "Custom group quotes", text: "Families, friends and colleagues can ask for their own dates and get a quote for the whole group in one message." },
    { title: "Cruises included", text: "Sea holidays sit alongside land tours, with flights, hotels and port transfers in one booking." },
  ],
  packages: [catalog.thailand, catalog.singapore, catalog.cruise, catalog.dubai, catalog.bali, catalog.turkey, catalog.andaman, catalog.kashmir],
};
