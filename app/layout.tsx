import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://algocap.ai"),
  title: "Algorithmic Capital",
  description:
    "Algorithmic Capital LLC is a private investment firm in Las Vegas, Nevada and Newport Beach, California.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, noarchive: true },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Algorithmic Capital",
    title: "Algorithmic Capital",
    description:
      "Algorithmic Capital LLC is a private investment firm in Las Vegas, Nevada and Newport Beach, California.",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#06080c",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
