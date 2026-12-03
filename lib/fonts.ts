import { Cormorant_Garamond, Jost } from "next/font/google";

// Self-hosted at build time by next/font: no request to Google from the visitor's browser,
// no layout shift. The CSS variables are used by --serif / --sans in app/globals.css.
export const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif",
});

export const sans = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-sans",
});
