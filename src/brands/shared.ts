import type { AccentRamp, HeroSlide } from "./types";

/** The design.md orange. Brands keep it until an agency supplies its own colour. */
export const sunsetAccent: AccentRamp = {
  50: "#fef6ec",
  100: "#fde9cf",
  200: "#fbd29f",
  300: "#f8b766",
  400: "#f6a43c",
  500: "#f39419",
  600: "#e5870c",
  700: "#b9630c",
  800: "#934e11",
  900: "#774112",
  950: "#432006",
};

export const INK = "#1d1a1c";

export const hyderabadSlide = (text: string): HeroSlide => ({
  title: ["FROM HYDERABAD"],
  image: "hyderabad-hero",
  thumb: "hyderabad-thumb",
  caption: { heading: "From Hyderabad", text },
});
