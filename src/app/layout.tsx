import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Diamond Store — Top Up Diamond Mobile Legends",
    template: "%s | Diamond Store",
  },
  description:
    "Top up diamond Mobile Legends dengan harga tetap Rp1.000 per diamond. Pembayaran manual, verifikasi admin, dan pengiriman diamond yang aman.",
  keywords: [
    "top up diamond",
    "mobile legends",
    "diamond mlbb",
    "diamond store",
    "top up ml",
  ],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#08060d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
