import { getServicePage, houseFields, housePath, houseService, servicePages, telLink } from "@/config";

type EnquiryEvent =
  | { name: "click_call" | "click_whatsapp"; page_type: string; placement: string; service: string }
  | { name: "quote_start"; page_type: "contact"; service: string }
  | { name: "generate_lead"; service: string; size_band: string; stage: string }
  | { name: "quote_error"; error_class: "validation" | "rate_limit" | "delivery" | "timeout" | "network" };

declare global {
  interface Window {
    labbyakAnalytics?: { hasConsent: () => boolean; track: (event: EnquiryEvent) => void };
  }
}

// No tag or transport by default. Consent is checked on every deliberate action.
export function emit(event: EnquiryEvent) {
  try {
    const adapter = window.labbyakAnalytics;
    if (adapter?.hasConsent() === true) adapter.track(event);
  } catch {
    // A measurement failure must never interrupt a call or enquiry.
  }
}

export function serviceCode(label: string) {
  if (label === houseService) return "whole-house";
  return servicePages.find((page) => page.whatsappService === label)?.slug ?? "general";
}

function enumCode(value: FormDataEntryValue | null, options: string[]) {
  return typeof value === "string" && options.includes(value)
    ? value.toLowerCase().replaceAll(" ", "_")
    : "unknown";
}

export function acceptedEnquiry(fields: FormData) {
  emit({
    name: "generate_lead",
    service: serviceCode(String(fields.get("service"))),
    size_band: enumCode(fields.get("size"), houseFields.size.options),
    stage: enumCode(fields.get("stage"), houseFields.stage.options),
  });
}

export function trackContactClick(event: React.MouseEvent<HTMLDivElement>) {
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest("a");
  if (!anchor) return;
  const name = anchor.href === telLink ? "click_call" : anchor.origin === "https://wa.me" ? "click_whatsapp" : null;
  if (!name) return;

  const path = window.location.pathname;
  const page = getServicePage(path.slice(1));
  const contact = path === "/contact";
  const service = contact
    ? serviceCode(document.querySelector<HTMLSelectElement>("#service")?.value ?? "")
    : path === housePath ? "whole-house" : page?.slug ?? "general";
  const page_type = path === "/" ? "home" : contact ? "contact" : path === housePath ? "house"
    : page ? "service" : path.startsWith("/projects/") ? "project" : "other";
  const placement = anchor.closest(".mobile-contact-actions") ? "mobile_bar"
    : anchor.closest("footer") ? "footer" : anchor.closest("main") ? "content" : "header";
  emit({ name, page_type, placement, service });
}
