import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { MessageCircle, Phone, ClipboardList } from "lucide-react";
import { getServicePage, primaryCity, telLink, whatsappLink } from "@/config";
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

function MobileContactActions() {
  const { pathname, search } = useLocation();
  const service = getServicePage(pathname.replace(/^\/|\/$/g, ""))
    ?? (pathname === "/contact" ? getServicePage(new URLSearchParams(search).get("service") ?? "") : undefined);
  const quoteLink = service
    ? `/contact?service=${encodeURIComponent(service.slug)}#quote-form`
    : "/contact#quote-form";
  const actionClass = "flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-semibold sm:text-sm";

  return (
    <nav aria-label="Quick contact" className="mobile-contact-actions fixed inset-x-0 bottom-0 z-30 border-t border-graphite-200 bg-white/95 px-3 pt-2 backdrop-blur-md xl:hidden">
      <div className="mx-auto grid max-w-xl grid-cols-3 gap-2">
        <a href={telLink} className={`${actionClass} bg-surface text-graphite-900`}>
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call
        </a>
        <a href={whatsappLink(service?.whatsappService, primaryCity)} target="_blank" rel="noopener noreferrer" className={`${actionClass} bg-[#25D366] text-graphite-950`}>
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

/** Root layout: header + routed content + footer. */
export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Header />
      <div id="page-content" className="mobile-action-clearance flex flex-grow flex-col">
        <main id="main" tabIndex={-1} className="flex-grow">
          <Outlet />
        </main>
        <Footer />
        <MobileContactActions />
      </div>
    </div>
  );
}