import { catalog } from "../catalog";
import { hyderabadSlide, INK, sunsetAccent } from "../shared";
import type { Brand } from "../types";

export const indianTours: Brand = {
  id: "indian-tours",
  kind: "pitch",
  pitchId: "indiantours-b9f2kd",
  name: "Indian Tours & Travels",
  tagline: "Corporate, group and pilgrimage tours from Hyderabad",
  area: "Hyderabad",
  accent: sunsetAccent,
  onAccent: INK,
  heroSlides: [
    hyderabadSlide("Corporate outings, group tours and pilgrimages, planned and driven from Hyderabad."),
    {
      title: ["FIND YOUR ESCAPE"],
      image: "coorg-hero",
      thumb: "coorg-2",
      caption: { heading: "Team offsites", text: "Plantation resorts with a meeting hall, team activities and a bonfire night." },
    },
    {
      title: ["EXPLORE", "VARANASI"],
      image: "varanasi-hero",
      thumb: "varanasi-2",
      caption: { heading: "Pilgrimages", text: "Ganga aarti, a dawn boat ride and darshan, with travel and stays arranged." },
    },
  ],
  contact: { phone: "+919000117186", address: "Hyderabad" },
  whatsappMode: "preview",
  proof: [],
  reviews: [],
  services: [
    { title: "Groups of any size", text: "Coaches and cars for families, schools and companies, with drivers who know the routes." },
    { title: "Corporate outings", text: "Offsites with meeting rooms, meals and activities, quoted per person for the whole team." },
    { title: "Pilgrimages with care", text: "Darshan help, vegetarian meals and a pace that suits elders." },
  ],
  packages: [catalog.coorg, catalog.ootyGroup, catalog.varanasi, catalog.tirumala, catalog.amritsar, catalog.goaOffsite, catalog.rishikesh, catalog.kerala],
};
