import { areasPath, business, commercialPath, commercialService, getServicePage, houseFields, housePath, houseService, servicePages, telLink } from "@/config";

type EnquiryEvent =
  | { name: "gbp_visit"; page_type: string }
  | { name: "click_call" | "click_whatsapp" | "click_maps" | "click_directions" | "click_google_profile" | "click_read_reviews" | "click_write_review"; page_type: string; placement: string; service: string }
  | { name: "quote_start"; page_type: "contact"; service: string }
  | { name: "generate_lead"; service: string; project_type: "residential" | "commercial" | "unspecified"; size_band: string; stage: string }
  | { name: "quote_error"; error_class: "validation" | "rate_limit" | "delivery" | "timeout" | "network" };

declare global {
  interface Window {
    labbyakAnalytics?: { hasConsent: () => boolean; track: (event: EnquiryEvent & { source?: "gbp" }) => void };
  }
}

// Only a consented attribution flag survives in memory during client-side navigation.
let fromProfile = false;

function pageType(path: string) {
  if (path === "/") return "home";
  if (path === housePath) return "house";
  if (path === commercialPath) return "commercial";
  if (path === areasPath) return "areas";
  if (path === "/contact") return "contact";
  if (path.startsWith("/projects/")) return "project";
  return getServicePage(path.slice(1)) ? "service" : "other";
}

export function trackProfileVisit(search: string) {
  const params = new URLSearchParams(search);
  if (fromProfile || params.get("utm_source") !== "google" || params.get("utm_medium") !== "organic"
      || params.get("utm_campaign") !== "gbp") return;
  emit({ name: "gbp_visit", page_type: pageType(window.location.pathname) });
}

// No tag or transport by default. Consent is checked on every deliberate action.
export function emit(event: EnquiryEvent) {
  try {
    const adapter = window.labbyakAnalytics;
    if (adapter?.hasConsent() !== true) {
      fromProfile = false;
      return;
    }
    if (event.name === "gbp_visit") fromProfile = true;
    adapter.track(fromProfile && event.name !== "quote_error" ? { ...event, source: "gbp" } : event);
  } catch {
    // A measurement failure must never interrupt a call or enquiry.
  }
}

export function serviceCode(label: string) {
  if (label === commercialService) return "commercial";
  if (label === houseService) return "whole-house";
  return servicePages.find((page) => page.whatsappService === label)?.slug ?? "general";
}

function enumCode(value: FormDataEntryValue | null, options: string[]) {
  return typeof value === "string" && options.includes(value)
    ? value.toLowerCase().replaceAll(" ", "_")
    : "unknown";
}

export function acceptedEnquiry(fields: FormData) {
  const service = serviceCode(String(fields.get("service")));
  emit({
    name: "generate_lead",
    service,
    project_type: service === "whole-house" ? "residential"
      : ["commercial", "glass-shop-front-lahore", "office-glass-partitions-lahore"].includes(service)
      ? "commercial" : "unspecified",
    size_band: enumCode(fields.get("size"), houseFields.size.options),
    stage: enumCode(fields.get("stage"), houseFields.stage.options),
  });
}

export function trackContactClick(event: React.MouseEvent<HTMLDivElement>) {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest("a");
  if (!anchor) return;
  const { maps } = business;
  const name = anchor.href === telLink ? "click_call"
    : anchor.origin === "https://wa.me" ? "click_whatsapp"
    : anchor.href === maps.placeUrl ? "click_maps"
    : anchor.href === maps.directionsUrl ? "click_directions"
    : anchor.href === maps.profileUrl ? "click_google_profile"
    : anchor.href === maps.reviewsUrl || anchor.hasAttribute("data-review-source") ? "click_read_reviews"
    : anchor.href === maps.writeUrl ? "click_write_review" : null;
  if (!name) return;

  const path = window.location.pathname;
  const page = getServicePage(path.slice(1));
  const contact = path === "/contact";
  const service = contact
    ? serviceCode(document.querySelector<HTMLSelectElement>("#service")?.value ?? "")
    : path === housePath ? "whole-house" : path === commercialPath ? "commercial" : page?.slug ?? "general";
  const page_type = pageType(path);
  const placement = anchor.closest(".mobile-contact-actions") ? "mobile_bar"
    : anchor.closest("footer") ? "footer" : anchor.closest("main") ? "content" : "header";
  emit({ name, page_type, placement, service });
}
