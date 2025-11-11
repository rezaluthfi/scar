import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ChatbotWrapper from "@/components/ChatbotWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title:
    "SCAR (Sumatra Carbon Assessment & Restoration) - Peta Restorasi Karbon Indonesia",
  description:
    "Platform interaktif untuk analisis dan visualisasi potensi restorasi karbon (green & blue carbon) di Indonesia. ASEAN Geospatial Challenge 2026.",
  keywords: [
    "carbon restoration",
    "green carbon",
    "blue carbon",
    "Indonesia",
    "geospatial",
    "climate change",
    "mangrove",
    "forest restoration",
  ],
  authors: [{ name: "SCAR Team" }],
  icons: {
    icon: [
      { url: "/icon", type: "image/png", sizes: "32x32" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    title:
      "SCAR (Sumatra Carbon Assessment & Restoration) - Peta Restorasi Karbon Indonesia",
    description:
      "Platform interaktif untuk analisis potensi restorasi karbon di Indonesia",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
        <ChatbotWrapper />
      </body>
    </html>
  );
}
