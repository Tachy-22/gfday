import type { Metadata } from "next";
import { Playfair_Display, Inter, Caveat, DM_Serif_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Sweetheart Studio — Create Your Girlfriend's Day Gift",
  description:
    "Design a personalised, beautiful love letter for Girlfriend's Day. Upload photos, pick a theme colour, and play your favourite song.",
  keywords: ["girlfriend's day", "love letter", "personalized gift", "romantic template"],
  openGraph: {
    title: "Sweetheart Studio — Create Your Girlfriend's Day Gift",
    description: "A beautiful, personalised love story template for your special someone.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSerif.variable} ${inter.variable} ${caveat.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
