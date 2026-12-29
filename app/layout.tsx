import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import {
  MOBILE_MEDIA_QUERY,
  MOBILE_SURFACE_COLOR,
} from "@/lib/mobile-screen-frame";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: MOBILE_MEDIA_QUERY, color: MOBILE_SURFACE_COLOR },
    { color: "#ffffff" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Tise's Concert Diary",
  description: "76 shows. 5 years. Every one of them a memory.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Concerts",
    statusBarStyle: "default",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "Tise's Concert Diary",
    description: "76 shows. 5 years. Every one of them a memory.",
    images: ["/og-image.jpg"],
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} antialiased`}>{children}</body>
    </html>
  );
}
