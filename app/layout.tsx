import type { Metadata, Viewport } from "next";
import { JsonLd } from "@/components/json-ld";
import { FolioNav } from "@/components/layout/folio-nav";
import { tools } from "@/data/jobs";
import { agency, EMAIL, socials } from "@/data/links";
import { site } from "@/data/site";
import { handjet, hanken } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s, ${site.name}` },
  description: site.description,
  applicationName: site.domain,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  robots: { "max-image-preview": "large", "max-snippet": -1 },
  formatDetection: { email: false, address: false, telephone: false },
  // Search Console ownership: set GOOGLE_SITE_VERIFICATION to the token Google gives you.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

const person = { "@id": `${site.url}/#person` };

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      ...person,
      name: site.name,
      alternateName: site.shortName,
      url: site.url,
      image: `${site.url}/og.jpg`,
      jobTitle: site.jobTitle,
      description: site.description,
      email: `mailto:${EMAIL}`,
      address: {
        "@type": "PostalAddress",
        addressRegion: site.location.region,
        addressCountry: site.location.country,
      },
      alumniOf: { "@type": "CollegeOrUniversity", name: "National Institute of Technology Rourkela" },
      knowsAbout: ["Backend engineering", "AI engineering", "UI/UX design", ...tools.flat()],
      makesOffer: site.services.map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name, provider: person },
      })),
      sameAs: socials.map((link) => link.href),
      owns: { "@type": "Organization", name: agency.label, url: agency.href },
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      alternateName: site.domain,
      description: site.description,
      inLanguage: "en",
      author: person,
    },
  ],
};

export const viewport: Viewport = { themeColor: "#090a13" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${handjet.variable} ${hanken.variable}`}>
      {/* Themes: "dusk" (live), "silver", "gold", "emerald". See the tokens in globals.css. */}
      <body className="pf dusk">
        <FolioNav />
        {children}
        <JsonLd data={structuredData} />
      </body>
    </html>
  );
}
