import type { Metadata, Viewport } from "next";
import { Inter, Inter_Tight } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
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
        <Header />
        <main
          id="main"
          tabIndex={-1}
          className="relative z-10 flex-1 rounded-b-[2rem] bg-paper pb-10 outline-none"
        >
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
