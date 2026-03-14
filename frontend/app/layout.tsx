import type { Metadata } from "next";
import { LanguageProvider } from "./context/LanguageContext";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://ftik.unismu.ac.id";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "FTIK UNISMU – Fakultas Teknik dan Ilmu Komputer",
    template: "%s | FTIK UNISMU",
  },
  description:
    "Fakultas Teknik dan Ilmu Komputer Universitas Islam Dr Khez Muttaqien – Unggul, Islami, Berdaya Saing Global. Program studi Teknik Mesin, Teknik Elektro, Sistem Informasi.",
  keywords: ["FTIK UNISMU", "Teknik Mesin", "Teknik Elektro", "Sistem Informasi", "UNISMU", "Purwakarta", "Cianjur"],
  authors: [{ name: "FTIK UNISMU" }],
  creator: "FTIK UNISMU",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "FTIK UNISMU",
    title: "FTIK UNISMU – Fakultas Teknik dan Ilmu Komputer",
    description: "Program studi unggulan: Teknik Mesin, Teknik Elektro, Sistem Informasi. Akreditasi BAN-PT.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "FTIK UNISMU" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FTIK UNISMU",
    description: "Fakultas Teknik dan Ilmu Komputer UNISMU",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Sora:wght@400;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
