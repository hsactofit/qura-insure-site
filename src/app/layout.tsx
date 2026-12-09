import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import WebVitals from "@/components/Analytics/WebVitals";
import { RANKMESH_BEACON_URL } from "@/lib/rankmesh/config.server";
import { HOME_DESCRIPTION, HOME_TITLE, OG_DEFAULTS, resolveSiteUrl, serializeJsonLd, siteJsonLd } from "@/lib/site";

const inclusiveSans = localFont({
  src: [
    { path: "./fonts/InclusiveSans.woff2", weight: "300 700", style: "normal" },
    { path: "./fonts/InclusiveSans-Italic.woff2", weight: "300 700", style: "italic" },
  ],
  display: "swap",
  variable: "--font-inclusive-sans",
});

const zalandoSansExpanded = localFont({
  src: [
    { path: "./fonts/ZalandoSansExpanded.woff2", weight: "200 900", style: "normal" },
    { path: "./fonts/ZalandoSansExpanded-Italic.woff2", weight: "200 900", style: "italic" },
  ],
  display: "swap",
  variable: "--font-zalando-sans-expanded",
});

export const metadata: Metadata = {
  metadataBase: new URL(resolveSiteUrl()),
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  openGraph: { ...OG_DEFAULTS, type: "website", title: HOME_TITLE, description: HOME_DESCRIPTION },
  // No title/description here: pages don't set `twitter`, so crawlers fall
  // back to each page's own og:title / og:description.
  twitter: {
    card: "summary_large_image",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inclusiveSans.variable} ${zalandoSansExpanded.variable}`}>
      <body className="font-sans min-h-screen flex flex-col overflow-x-hidden">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(siteJsonLd()) }} />
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
        <WebVitals />
        <Script src={RANKMESH_BEACON_URL} strategy="afterInteractive" />
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-87PDS2ZV3J"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-87PDS2ZV3J');
          `}
        </Script>
      </body>
    </html>
  );
}
