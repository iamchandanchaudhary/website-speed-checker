import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Website Speed Checker — C2Codebase",
    template: "%s · Website Speed Checker",
  },
  description:
    "Test any website's loading speed with Google Lighthouse and real Chrome user data. Get Core Web Vitals, performance, accessibility, best-practices and SEO scores plus prioritised fixes — free, no signup.",
  keywords: [
    "website speed test",
    "page speed checker",
    "core web vitals",
    "lighthouse audit",
    "pagespeed insights",
    "largest contentful paint",
    "Chandan Chaudhary",
    "C2Codebase",
  ],
  applicationName: "Website Speed Checker",
  openGraph: {
    title: "Website Speed Checker — Free Core Web Vitals & Lighthouse Test",
    description:
      "Analyse any URL with Google Lighthouse and real-world Chrome data. Scores, Core Web Vitals and prioritised fixes in under a minute.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Website Speed Checker",
    description:
      "Analyse any URL with Google Lighthouse and real-world Chrome data.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f6fa" },
    { media: "(prefers-color-scheme: dark)", color: "#070a11" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
