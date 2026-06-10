import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { PageFrame } from "@/components/furniture/PageFrame";
import { RunningHead } from "@/components/furniture/RunningHead";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ScribeDrawer } from "@/components/scribe";
import { TelemetryLedger } from "@/components/telemetry";
import "./globals.css";

// Single face on purpose: the masthead is the LCP element and this preload
// is on its critical path. The italic cut (im-fell-english-italic-400.woff2)
// is unused anywhere in the journal — restore it here if display italics
// ever appear, at the cost of LCP headroom.
const fell = localFont({
  src: [
    {
      path: "../public/fonts/im-fell-english-400.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-display",
  display: "swap",
});

const caslon = localFont({
  src: [
    {
      path: "../public/fonts/libre-caslon-text-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/libre-caslon-text-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-heading",
  display: "swap",
  preload: false,
});

const garamond = localFont({
  src: [
    {
      path: "../public/fonts/eb-garamond-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/eb-garamond-500.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/eb-garamond-italic-400.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-body",
  display: "swap",
  // Not preloaded: preloads here compete with IM Fell for bandwidth, and the
  // masthead (Fell) is the LCP element — its swap time sets the LCP.
  preload: false,
});

const marginalia = localFont({
  src: "../public/fonts/homemade-apple-400.woff2",
  variable: "--font-marginalia",
  display: "swap",
  weight: "400",
  preload: false,
});

const ledger = localFont({
  src: [
    {
      path: "../public/fonts/courier-prime-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/courier-prime-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-ledger",
  display: "swap",
  preload: false,
});

const description =
  "A naturalist's record of machine-learning systems observed in production: their anatomy, their habitats, and their failure modes.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Surya Konda — AI Engineer · Field Notes from Latent Space",
  description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Surya Konda — AI Engineer · Field Notes from Latent Space",
    description,
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Surya Konda — AI Engineer · Field Notes from Latent Space",
    description,
    images: ["/opengraph-image.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Surya Konda",
    jobTitle: "AI Engineer",
    email: "mailto:deverakondasuryatheja@gmail.com",
    sameAs: [
      "https://github.com/Suryateja-byte",
      "https://www.linkedin.com/in/surya-theja-konda",
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dallas-Fort Worth",
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: "Field Notes from Latent Space",
    description,
    author: {
      "@type": "Person",
      name: "Surya Konda",
    },
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fell.variable} ${caslon.variable} ${garamond.variable} ${marginalia.variable} ${ledger.variable}`}
    >
      <body>
        <a href="#main-content" className="sr-only skip-link">
          Skip to content
        </a>
        <div className="grain" aria-hidden="true" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <MotionProvider>
          <PageFrame />
          <RunningHead />
          {children}
          <ScribeDrawer />
          <TelemetryLedger />
        </MotionProvider>
      </body>
    </html>
  );
}
