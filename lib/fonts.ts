import { Handjet, Hanken_Grotesk } from "next/font/google";

/** Pixel type for the hero letters and big numbers. */
export const handjet = Handjet({
  variable: "--font-handjet",
  subsets: ["latin"],
  weight: "500",
  adjustFontFallback: false,
});

export const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});
