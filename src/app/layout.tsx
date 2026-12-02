import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const cooperFallback = Fraunces({
  subsets: ["latin"],
  weight: ["900"],
  variable: "--font-cooper-fallback",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "SSF Thenhippalam Division — Students' Council",
  description:
    "04 December 2026, Friday • 04:00 PM • Najath, Peruvallur — Councillor Registration & Digital Pass Portal",
  icons: {
    icon: "/jeevithamavuka.png",
    shortcut: "/jeevithamavuka.png",
    apple: "/jeevithamavuka.png",
  },
  openGraph: {
    title: "SSF Thenhippalam Division — Students' Council",
    description:
      "04 December 2026, Friday • 10:00 AM • Parambil Peedika — Councillor Registration & Digital Pass Portal",
    url: siteUrl,
    siteName: "SSF Thenhippalam Division",
    images: [
      {
        url: "/poster.jpg",
        width: 1080,
        height: 1200,
        alt: "SSF Thenhippalam Division Students' Council",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "SSF Thenhippalam Division — Students' Council",
    description:
      "04 December 2026, Friday • 04:00 PM • Najath, Peruvallur",
    images: ["/poster.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${jakarta.variable} ${cooperFallback.variable} font-sans antialiased bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200`}
      >
        {children}
      </body>
    </html>
  );
}