import { commercialService, houseService, repairService } from "./quotation.js";
import { business } from "./business";

/**
 * Canonical site-level configuration. The production site is the www domain;
 * the non-www domain and any Vercel preview URLs must never be treated as
 * canonical.
 */

/** Canonical production origin — no trailing slash. */
export const SITE_URL = "https://www.labbyakglass.com";

/** Default social sharing image (served from /public — real project photo). */
export const DEFAULT_OG_IMAGE = "/home-page.jpg";

export const site = {
  url: SITE_URL,
  name: business.name,
  shortName: business.shortName,
  locale: "en_PK",
  lang: "en",
  themeColor: "#0B1F2A", // architectural charcoal (brand)
  defaultTitle: `${business.tagline} | ${business.shortName}`,
  titleTemplate: `%s | ${business.name}`,
  defaultDescription: business.description,
} as const;

/** Build an absolute canonical URL from a route path. */
export function absoluteUrl(path = "/"): string {
  if (!path.startsWith("/")) path = `/${path}`;
  const clean = path.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
  return `${SITE_URL}${clean}`;
}

/**
 * Build a prefilled, correctly URL-encoded WhatsApp link.
 * Example service/area produce a natural Urdu-English greeting.
 */
export function whatsappLink(service?: string, area?: string): string {
  const svc = service ?? "your services";
  const loc = area ? ` in ${area}` : "";
  let text = `Assalam-o-Alaikum, I visited the ${business.name} website. I need a quotation for ${svc}${loc}.`;
  if (service === houseService) {
    text = "Assalam-o-Alaikum, I need a whole-house quotation. Area / phase: __. House size: __ kanal. Current stage: __. Work needed: __. Drawing or window list: yes / no. What do you need for a site visit?";
  } else if (service === commercialService) {
    text = "Assalam-o-Alaikum, I need a commercial glazing quotation. Site / phase: __. Building type and floors: __. Work and quantities: __. BOQ / drawings available: __. Required date: __. Please confirm the next step for measurements.";
  } else if (service === repairService) {
    text = "Assalam-o-Alaikum, I need a glass repair. Area: __. Affected window or door: __. Type of damage: __.";
  }
  return `https://wa.me/${business.phone.tel.slice(1)}?text=${encodeURIComponent(text)}`;
}

/** Click-to-call href. */
export const telLink = `tel:${business.phone.tel}`;
