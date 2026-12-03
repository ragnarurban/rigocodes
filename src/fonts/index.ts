import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";

// Site typefaces. Each font exposes a CSS variable; globals.css maps those
// variables to the Tailwind tokens `font-sans`, `font-serif`, `font-heading`
// and `font-mono`, so components never reference a font by name.
//
// To add a weight: drop the file in ./files and add an entry to `src`.
// To swap a typeface: change it here; no component needs to change.

/** Primary: UI and body copy. */
export const sans = localFont({
  variable: "--font-manrope",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
  src: [
    { path: "./files/Manrope-Regular.ttf", weight: "400", style: "normal" },
    { path: "./files/Manrope-Medium.ttf", weight: "500", style: "normal" },
    { path: "./files/Manrope-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./files/Manrope-Bold.ttf", weight: "700", style: "normal" },
  ],
});

/** Secondary: headings, pull quotes and editorial accents. */
export const serif = localFont({
  variable: "--font-newsreader",
  display: "swap",
  fallback: ["ui-serif", "Georgia", "serif"],
  src: [
    { path: "./files/Newsreader-Regular.ttf", weight: "400", style: "normal" },
    { path: "./files/Newsreader-Medium.ttf", weight: "500", style: "normal" },
    { path: "./files/Newsreader-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "./files/Newsreader-Bold.ttf", weight: "700", style: "normal" },
  ],
});

/** Code blocks, dates and small labels. */
export const mono = Geist_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  display: "swap",
});

/** Class names that define every font variable; put them on <html>. */
export const fontVariables = [sans.variable, serif.variable, mono.variable];
