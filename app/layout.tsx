import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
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
    default: "Website Speed Checker — Free Core Web Vitals & Lighthouse Test",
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
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
