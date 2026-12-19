import { contactItems, profile } from "@/lib/profile";

export const SITE_URL = "https://gorkemkaryol.dev";
export const SITE_NAME = profile.name;
export const SITE_DESCRIPTION = `${profile.name}, a ${profile.role} in ${profile.city} building web apps end to end. Founding engineer at KaBooom, open to full-time and freelance work.`;
export const OG_IMAGE = { url: `${SITE_URL}/brand/og.png`, width: 1200, height: 630 };

export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE_NAME,
  alternateName: profile.asciiName,
  url: `${SITE_URL}/`,
  jobTitle: profile.role.replace(/(^|[\s-])\w/g, (c) => c.toUpperCase()),
  worksFor: {
    "@type": "Organization",
    name: "KaBooom",
    url: "https://kabooom.live/",
  },
  homeLocation: { "@type": "Place", name: profile.location },
  sameAs: contactItems
    .filter((item) => item.icon === "github" || item.icon === "linkedin")
    .map((item) => item.href),
};
