import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Header from "@/components/header/page";
import Footer from "@/components/footer/page";
import { businessJsonLd, JsonLd, siteMetadata } from "./seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = siteMetadata;

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* browser extensions add their own attributes to body */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <Header />

        <main className="flex-1">{children}</main>

        <Footer />
        <JsonLd data={businessJsonLd} />
      </body>
    </html>
  );
}