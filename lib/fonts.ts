import { Cormorant_Garamond, Jost } from "next/font/google";

// Self-hosted at build time by next/font: no request to Google from the visitor's browser,
// no layout shift. The CSS variables feed the font tokens in the @theme of app/globals.css
// (named differently so they do not clash with those theme variables).
//
// Cormorant Garamond is loaded as two families because next/font combines every weight with every style:
// upright text only uses 600 (one static file), italics use 500 (the word mark) and 600 (<em> in headings).
// Loading upright 500 as well would make the upright file the larger variable font.
export const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "600",
  style: "normal",
  display: "swap",
  variable: "--font-cormorant",
});

export const serifItalic = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: "italic",
  display: "swap",
  variable: "--font-cormorant-italic",
});

export const sans = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-jost",
});

/** Class names for <html> that define the font variables. */
export const fontVariables = `${serif.variable} ${serifItalic.variable} ${sans.variable}`;
