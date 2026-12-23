import { catalog } from "../catalog";
import { hyderabadSlide, INK, sunsetAccent } from "../shared";
import type { Brand } from "../types";

export const mannu: Brand = {
  id: "mannu",
  kind: "pitch",
  pitchId: "mannu-r3w6zn",
  name: "Mannu Tours & Travels",
  tagline: "Value holidays across India from Secunderabad",
  area: "Secunderabad",
  accent: sunsetAccent,
  onAccent: INK,
  heroSlides: [
    hyderabadSlide("Holidays across India planned in Secunderabad, starting from Hyderabad."),
    {
      title: ["FIND YOUR ESCAPE"],
      image: "manali-hero",
      thumb: "manali-2",
      caption: { heading: "Manali", text: "Snow at Solang, the Atal Tunnel and riverside cafés in Old Manali." },
    },
    {
      title: ["EXPLORE", "GOA"],
      image: "goa-hero",
      thumb: "goa-2",
      caption: { heading: "Goa", text: "Beach stays, old churches and a sunset cruise on the Mandovi." },
    },
  ],
  contact: { whatsapp: "+919951666426", address: "Secunderabad" },
  whatsappMode: "preview",
  proof: [],
  reviews: [],
  priceNote: "Packages from ₹7,200",
  services: [
    { title: "Trips that fit the budget", text: "Tell us what you want to spend and we plan around it, with clear inclusions and no surprises." },
    { title: "Across India", text: "Hills, beaches and backwaters, by road, rail or air, depending on what suits your group." },
    { title: "Easy on WhatsApp", text: "Send a message, get an itinerary, and confirm when you are ready." },
  ],
  packages: [catalog.manali, catalog.goa, catalog.kerala, catalog.kashmir, catalog.rajasthan, catalog.andaman, catalog.ladakh, catalog.ootyGroup],
};
