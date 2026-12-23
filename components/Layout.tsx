import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { MessageCircle, Phone, ClipboardList } from "lucide-react";
import { PageService } from "./ui/Buttons";
import { trackContactClick, trackProfileVisit } from "./enquiryEvents";
import { commercialPath, commercialQuote, commercialService, housePath, houseQuote, houseService, servicePages, getServicePage, primaryCity, telLink, whatsappLink } from "@/config";
import { Header } from "./Header";
import { Footer } from "./Footer";

/** Resolve hash targets after routed content has mounted. */
function ScrollToTop() {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    let targetId: string;
    try {
      targetId = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }
    let observer: MutationObserver | undefined;
    let timeout: number | undefined;
    const scrollToTarget = () => {
      const target = document.getElementById(targetId);
      if (!target) return false;
      if (target instanceof HTMLElement && target.hasAttribute("tabindex")) target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
      observer?.disconnect();
      window.clearTimeout(timeout);
      return true;
    };
    const frame = window.requestAnimationFrame(() => {
      if (scrollToTarget()) return;
      observer = new MutationObserver(scrollToTarget);
      observer.observe(document.getElementById("main") ?? document.body, { childList: true, subtree: true });
      timeout = window.setTimeout(() => observer?.disconnect(), 2000);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      observer?.disconnect();
    };
  }, [pathname, hash, key]);
  return null;
}

function MobileContactActions({ service }: { service?: string }) {
  const { pathname } = useLocation();
  const slug = servicePages.find((page) => page.whatsappService === service)?.slug;
  const quoteLink = service === houseService ? houseQuote : service === commercialService ? commercialQuote : slug
    ? "/contact?service=" + slug + "#quote-form"
    : "/contact#quote-form";
  const actionClass = "flex min-h-11 items-center justify-center gap-1 rounded-xl px-1 text-xs min-[360px]:gap-1.5 min-[360px]:px-2 font-semibold sm:text-sm";

  return (
    <nav aria-label="Quick contact" className={
      "mobile-contact-actions inset-x-0 bottom-0 z-30 border-t border-graphite-200 bg-white/95 px-3 pt-2 backdrop-blur-md xl:hidden" +
      (pathname === "/contact" ? "" : " fixed")
    }>
      <div className="mx-auto grid max-w-xl grid-cols-3 gap-2">
        <a href={telLink} className={`${actionClass} bg-surface text-graphite-900`}>
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call
        </a>
        <a href={whatsappLink(service, primaryCity)} target="_blank" rel="noopener noreferrer" className={`${actionClass} bg-[#126654] text-white`}>
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
        <Link to={quoteLink} className={`${actionClass} bg-graphite-900 text-white`}>
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          Get Quote
        </Link>
      </div>
    </nav>
  );
}

export interface ContactSelection {
  initialService: string;
  service: string;
  setService: (value: string) => void;
}

/** Root layout: header + routed content + footer. */
export default function Layout() {
  const { pathname, search } = useLocation();
  const preset = pathname === "/contact" ? new URLSearchParams(search).get("service") : null;
  const initialService = preset === "whole-house" ? houseService : preset === "commercial"
    ? commercialService : getServicePage(preset ?? "")?.whatsappService ?? "";
  useEffect(() => { trackProfileVisit(search); }, [search]);
  // All query variants hydrate from the same static /contact document.
  const [service, setService] = useState("");
  useEffect(() => { setService(initialService); }, [initialService, pathname]);
  const context = pathname === "/contact" ? service || undefined
    : pathname === housePath ? houseService : pathname === commercialPath ? commercialService : getServicePage(pathname.slice(1))?.whatsappService;
  return (
    <PageService.Provider value={context}>
      <div className="flex min-h-screen flex-col" onClickCapture={trackContactClick}>
        <ScrollToTop />
        <Header />
        <div id="page-content" className="mobile-action-clearance flex flex-grow flex-col">
          <main id="main" tabIndex={-1} className="flex-grow">
            <Outlet context={{ initialService, service, setService } satisfies ContactSelection} />
          </main>
          <Footer />
          <MobileContactActions service={context} />
        </div>
      </div>
    </PageService.Provider>
  );
}