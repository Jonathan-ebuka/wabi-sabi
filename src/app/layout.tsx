import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Shippori_Mincho } from "next/font/google";
import { restaurant } from "@/lib/restaurant";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const shippori = Shippori_Mincho({
  variable: "--font-shippori",
  subsets: ["latin"],
  weight: ["500"],
  preload: false,
});

const description = `${restaurant.tagline} ${restaurant.address.line1}, ${restaurant.address.locality}, ${restaurant.address.city}.`;

export const metadata: Metadata = {
  title: {
    default: `${restaurant.name} (${restaurant.nameJapanese}) · Lagos`,
    template: `%s · ${restaurant.name}`,
  },
  description,
  openGraph: {
    title: `${restaurant.name} (${restaurant.nameJapanese})`,
    description,
    type: "website",
    locale: "en_NG",
  },
};

export const viewport: Viewport = {
  themeColor: "#14110f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable} ${shippori.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
