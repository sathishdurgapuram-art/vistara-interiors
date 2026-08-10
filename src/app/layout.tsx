import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vistara — From Land to Dream Home",
  description:
    "A cinematic journey from dream to land, architecture, construction, and interiors.",
  applicationName: "Vistara",
  keywords: [
    "architecture",
    "construction",
    "interior design",
    "real estate",
    "dream home",
  ],
  openGraph: {
    title: "Vistara — From Land to Dream Home",
    description:
      "Experience the journey from land to dream home in one continuous cinematic story.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--brand-ink)] text-[var(--brand-mist)]">
        {children}
      </body>
    </html>
  );
}
