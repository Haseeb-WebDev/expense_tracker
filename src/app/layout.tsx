import type { Metadata, Viewport } from "next";
import { Figtree, Libre_Baskerville } from "next/font/google";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const libre = Libre_Baskerville({
  variable: "--font-libre",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: "Flat Ledger — Shared Expense Tracker",
  description:
    "Track, split, and settle shared living expenses for the flat.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Flat Ledger",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1f5f58",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${figtree.variable} ${libre.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
