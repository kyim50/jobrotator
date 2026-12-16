import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Spotlight } from "@/components/layout/Spotlight";
import { StructuredData } from "@/components/layout/StructuredData";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Job Rotator | Connecting Talent with Opportunity",
    template: "%s | Job Rotator",
  },
  description:
    "Job Rotator connects people with work that fits and helps employers find, screen and place the talent they need.",
  openGraph: {
    type: "website",
    siteName: "Job Rotator",
    locale: "en_CA",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en-CA"
      data-scroll-behavior="smooth"
      className={`${interTight.variable} ${inter.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <StructuredData />
        <Spotlight />
        <AnnouncementBar />
        <Header />
        <main
          id="main"
          tabIndex={-1}
          className="flex-1 pb-16 outline-none sm:pb-24"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
