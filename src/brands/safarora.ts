import { catalog } from "./catalog";
import { hyderabadSlide, INK, sunsetAccent } from "./shared";
import type { Brand } from "./types";

export const safarora: Brand = {
  id: "safarora",
  kind: "demo",
  name: "Safarora",
  tagline: "Holidays planned from Hyderabad",
  area: "Hyderabad",
  accent: sunsetAccent,
  onAccent: INK,
  heroSlides: [
    hyderabadSlide("Holidays planned from Hyderabad for families, couples and friends, with flights from your own city."),
    {
      title: ["FIND YOUR ESCAPE"],
      image: "thailand-hero",
      thumb: "thailand-2",
      caption: { heading: "Island time", text: "Long beach days in Phuket and Krabi, with private transfers and one day kept free." },
    },
    {
      title: ["EXPLORE", "KASHMIR"],
      image: "kashmir-hero",
      thumb: "kashmir-2",
      caption: { heading: "Into the valley", text: "A houseboat on Dal Lake, the Gulmarg gondola and pine forests in Pahalgam." },
    },
  ],
  contact: { address: "Hyderabad, Telangana" },
  whatsappMode: "preview",
  proof: [],
  reviews: [
    {
      text: "They planned Kashmir around my parents' pace. Short drives, warm rooms and a driver who waited without fuss.",
      name: "Sample traveller",
      trip: "Kashmir Valley Retreat",
    },
    {
      text: "We asked on WhatsApp on Monday and had a day-by-day plan for Bali by Wednesday, with two hotel options to pick from.",
      name: "Sample traveller",
      trip: "Bali Highlands and Beaches",
    },
    {
      text: "The free day in Phuket was the best idea. Nobody rushed us, and the airport pickup was on time both ways.",
      name: "Sample traveller",
      trip: "Thailand Island Escape",
    },
  ],
  services: [
    { title: "Planned on WhatsApp", text: "Send your dates and budget in a message. You get a day-by-day plan back, and every change happens in the same chat." },
    { title: "Flights from Hyderabad", text: "Trips start and end at Rajiv Gandhi International, with transfers arranged at both ends so you never land without a ride." },
    { title: "A person, not a portal", text: "One planner looks after your trip from the first message to the flight home, and is reachable while you travel." },
  ],
  packages: [catalog.thailand, catalog.kashmir, catalog.bali, catalog.kerala, catalog.dubai, catalog.manali, catalog.goa, catalog.rajasthan],
};
