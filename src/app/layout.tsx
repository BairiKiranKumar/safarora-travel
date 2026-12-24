import type { Metadata, Viewport } from "next";
import { Gilda_Display, Urbanist } from "next/font/google";
import localFont from "next/font/local";
import "@/styles/globals.css";
import "@/styles/main.scss";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const rupee = localFont({
  variable: "--font-rupee",
  src: [
    { path: "./fonts/rupee-400.woff2", weight: "400" },
    { path: "./fonts/rupee-500.woff2", weight: "500" },
    { path: "./fonts/rupee-600.woff2", weight: "600" },
    { path: "./fonts/rupee-700.woff2", weight: "700" },
  ],
  declarations: [{ prop: "unicode-range", value: "U+20B9" }],
  preload: false,
  adjustFontFallback: false,
  display: "swap",
});

const gilda = Gilda_Display({
  variable: "--font-gilda",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f7d9c6",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${urbanist.variable} ${rupee.variable} ${gilda.variable}`}>
      <body>{children}</body>
    </html>
  );
}
