/** Brand details shown across the site. Contact values come from environment variables. */
export const site = {
  name: "Navyara",
  tagline: "Affordable anti-tarnish jewellery",
  description:
    "Everyday jewellery that keeps its shine. Anti-tarnish pieces, shipped across India.",
  instagram: "https://www.instagram.com/navyara.jewels/",
  instagramHandle: "@navyara.jewels",
  /** Digits only, with country code, e.g. 919876543210. */
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, ""),
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  policies: [
    "Prepaid orders only (no cash on delivery)",
    "Shipping across India",
    "No returns or exchanges",
  ],
};

export const categories = [
  "Necklaces",
  "Earrings",
  "Rings",
  "Bracelets",
  "Brooches",
  "Hair accessories",
  "Sets",
] as const;

export function formatPrice(rupees: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

/** Displays 919876543210 as +91 98765 43210. */
export function formatPhone(digits: string) {
  if (digits.startsWith("91") && digits.length === 12) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return digits ? `+${digits}` : "";
}
