import { Fraunces, Geist } from "next/font/google";

export const sans = Geist({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

/** Display serif for headings. */
export const serif = Fraunces({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
});

export const fontVariables = `${sans.variable} ${serif.variable}`;
