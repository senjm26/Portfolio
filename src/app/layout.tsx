import type { Metadata } from "next";
import { Architects_Daughter, Barlow_Condensed, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/data/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-display",
  weight: ["500", "600", "700"],
  subsets: ["latin"],
});

// Engineering hand lettering for the notes on the Education computation pad.
// Decorative and below the fold, so it isn't preloaded.
const handLettering = Architects_Daughter({
  variable: "--font-architects",
  weight: "400",
  subsets: ["latin"],
  preload: false,
});

const description = `${siteConfig.discipline} at ${siteConfig.school}. ${siteConfig.seeking}.`;

export const metadata: Metadata = {
  title: `${siteConfig.name} | ${siteConfig.discipline}`,
  description,
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.discipline}`,
    description,
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${barlowCondensed.variable} ${handLettering.variable}`}
    >
      <body
        className="bg-background text-foreground antialiased font-sans"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
