import { Phone, MessageCircle } from "lucide-react";
import { createContext, useContext } from "react";
import { whatsappLink, telLink } from "@/config";

export const PageService = createContext<string | undefined>(undefined);
export function usePageService() {
  return useContext(PageService);
}

/** Prefilled WhatsApp CTA. `service`/`area` build the prefilled message. */
export function WhatsAppButton({
  service,
  area,
  className = "",
  children,
  size = "md",
}: {
  service?: string;
  area?: string;
  className?: string;
  children?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const context = usePageService();
  const pad =
    size === "lg" ? "px-7 py-4 text-base" : size === "sm" ? "px-4 py-2 text-sm" : "px-6 py-3 text-sm";
  return (
    <a
      href={whatsappLink(service ?? context, area)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#126654] font-semibold text-white transition-colors hover:bg-[#0e5042] ${pad} ${className}`}
    >
      <MessageCircle className="w-5 h-5" aria-hidden="true" />
      {children ?? "WhatsApp Quote"}
    </a>
  );
}

/** Click-to-call CTA. */
export function CallButton({
  className = "",
  children,
  size = "md",
}: {
  className?: string;
  children?: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  const pad =
    size === "lg" ? "px-7 py-4 text-base" : size === "sm" ? "px-4 py-2 text-sm" : "px-6 py-3 text-sm";
  return (
    <a
      href={telLink}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors ${pad} ${className}`}
    >
      <Phone className="w-5 h-5" aria-hidden="true" />
      {children ?? "Call Now"}
    </a>
  );
}
