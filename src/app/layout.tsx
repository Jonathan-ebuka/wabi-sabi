import type { Metadata, Viewport } from "next";
import { Inter, Shippori_Mincho, Unbounded } from "next/font/google";
import Script from "next/script";
import { BottomNav } from "@/components/BottomNav";
import { Motion } from "@/components/Motion";
import { Preloader } from "@/components/Preloader";
import { introScript } from "@/lib/intro";
import { restaurant } from "@/lib/restaurant";
import "./globals.css";

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["500", "800", "900"],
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

// Flair visit tracking settings (trimmed, in case of a stray space in Vercel).
const flairPublicKey = process.env.NEXT_PUBLIC_FLAIR_KEY?.trim();
const flairPublicUrl = process.env.NEXT_PUBLIC_FLAIR_URL?.trim();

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
  themeColor: "#f7f3e4",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The intro script may add data-intro before React hydrates.
      suppressHydrationWarning
      className={`${unbounded.variable} ${inter.variable} ${shippori.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        {children}
        <BottomNav />
        <Motion />
        <Preloader />
        {/* Flair visit tracking (only once the public key is set) */}
        {flairPublicKey && flairPublicUrl && (
          <Script
            src={`${flairPublicUrl}/t.js`}
            data-site={flairPublicKey}
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
