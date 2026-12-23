import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Phone, ChevronDown } from "lucide-react";
import { areasPath, commercialPath, housePath, mainNav, servicePages, telLink, business } from "@/config";
import { WhatsAppButton } from "./ui/Buttons";

/** Sticky header with services dropdown + accessible mobile navigation. */
export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const location = useLocation();
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const servicesLinkRef = useRef<HTMLAnchorElement>(null);
  const isHome = location.pathname === "/";
  // Solid header everywhere except the top of the home page (transparent hero).
  const solid = scrolled || !isHome || mobileOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus even when navigating to a different section of the same page.
  useEffect(() => {
    const moveFocus = mobileMenuRef.current?.contains(document.activeElement);
    setMobileOpen(false);
    setServicesOpen(false);
    if (moveFocus) {
      const frame = window.requestAnimationFrame(() => {
        document.getElementById("main")?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, [location.key]);

  useEffect(() => {
    if (!mobileOpen) return;

    const content = document.getElementById("page-content");
    const previousInert = content?.inert ?? false;
    const previousOverflow = document.body.style.overflow;
    if (content) content.inert = true;
    document.body.style.overflow = "hidden";
    mobileMenuRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        mobileToggleRef.current?.focus();
        setMobileOpen(false);
      }
      if (event.key !== "Tab") return;
      const links = Array.from(mobileMenuRef.current?.querySelectorAll<HTMLAnchorElement>("a[href]") ?? []);
      const first = mobileToggleRef.current;
      const last = links.at(-1);
      if (event.shiftKey && document.activeElement === first && last) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last && first) {
        event.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onDesktop = () => {
      if (desktop.matches) {
        setMobileOpen(false);
        window.requestAnimationFrame(() => document.getElementById("main")?.focus({ preventScroll: true }));
      }
    };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktop);
    return () => {
      if (content) content.inert = previousInert;
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [mobileOpen]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:left-4 focus:top-4 focus:rounded focus:bg-graphite-900 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <header
        className={`fixed top-0 left-0 z-50 w-full transition-colors duration-300 ${
          solid
            ? "bg-white/95 backdrop-blur-md border-b border-graphite-200 shadow-sm"
            : "border-b border-white/20 bg-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 md:px-6 md:py-5">
          <Link
            to="/"
            className={`flex min-w-0 items-center gap-2 text-sm leading-tight sm:gap-2.5 sm:text-lg xl:text-xl font-bold tracking-tight ${
              solid ? "text-graphite-900" : "text-white"
            }`}
            aria-label={`${business.name} — home`}
          >
            <img
              src="/brand/labbyak-logo-mark.svg"
              alt=""
              width={36}
              height={36}
              className="h-10 w-10 shrink-0 md:h-11 md:w-11"
            />
            <span className="grid gap-1 uppercase">
              <span className="text-lg font-bold leading-none tracking-[0.08em] md:text-xl">{business.wordmark.title}</span>
              <span className="text-[9px] font-semibold leading-none tracking-[0.18em] md:text-[10px]">{business.wordmark.subtitle}</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-7" aria-label="Primary">
            {mainNav.map((item) =>
              item.href === "/services" ? (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                  onFocus={() => setServicesOpen(true)}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setServicesOpen(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      servicesLinkRef.current?.focus();
                      setServicesOpen(false);
                    }
                  }}
                >
                  <Link
                    to="/services"
                    ref={servicesLinkRef}
                    className={`flex items-center gap-1 text-sm font-medium transition-colors hover:text-glass-600 ${
                      solid ? "text-graphite-600" : "text-white/90"
                    }`}
                    aria-controls="desktop-services"
                    aria-expanded={servicesOpen}
                  >
                    Services
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </Link>
                  {servicesOpen && (
                    <div id="desktop-services" className="absolute left-1/2 top-full -translate-x-1/2 pt-3">
                      <div className="grid max-h-[calc(100svh-7rem)] w-[30rem] grid-cols-2 gap-1 overflow-y-auto rounded-xl border border-graphite-200 bg-white p-2 shadow-elevated">
                        <Link className="col-span-2 rounded-lg bg-surface px-3 py-3 text-sm font-semibold text-graphite-900 hover:text-glass-700" to={housePath}>
                          Whole-house glass &amp; windows
                        </Link>
                        <Link className="rounded-lg bg-surface px-3 py-3 text-sm font-semibold hover:text-glass-700" to={commercialPath}>Commercial projects</Link>
                        <Link className="rounded-lg bg-surface px-3 py-3 text-sm font-semibold hover:text-glass-700" to={areasPath}>Site visits &amp; areas</Link>
                        {servicePages.map((sp) => (
                          <Link
                            key={sp.slug}
                            to={`/${sp.slug}`}
                            className="rounded-lg px-3 py-2 text-sm text-graphite-600 hover:bg-surface hover:text-glass-600"
                          >
                            {sp.h1.replace(" in Lahore", "")}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    `text-sm font-medium transition-colors hover:text-glass-600 ${
                      isActive
                        ? (solid ? "text-glass-600" : "text-glass-200")
                        : solid
                          ? "text-graphite-600"
                          : "text-white/90"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ),
            )}
            <a
              href={telLink}
              className={`flex items-center gap-1.5 text-sm font-semibold ${
                solid ? "text-graphite-900" : "text-white"
              }`}
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              {business.phone.display}
            </a>
            <WhatsAppButton size="sm" className="header-whatsapp">WhatsApp</WhatsAppButton>
          </nav>

          {/* Mobile actions */}
          <div className="flex shrink-0 items-center gap-2 xl:hidden">
            <button
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              ref={mobileToggleRef}
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-lg p-2"
            >
              {mobileOpen ? (
                <X className="w-7 h-7 text-graphite-900" />
              ) : (
                <Menu className={`w-7 h-7 ${solid ? "text-graphite-900" : "text-white"}`} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && <div
        id="mobile-navigation"
        ref={mobileMenuRef}
        className="fixed inset-0 z-40 bg-white xl:hidden"
      >
        <div className="mobile-menu-content flex h-full flex-col overflow-y-auto overscroll-contain px-6 pt-24">
          <nav className="flex flex-col" aria-label="Mobile">
            {[...mainNav,
              { label: "Whole-house quotations", href: housePath },
              { label: "Commercial projects", href: commercialPath },
              { label: "Site visits & areas", href: areasPath },
            ].map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  `border-b border-graphite-100 py-4 text-lg font-semibold ${
                    isActive ? "text-glass-600" : "text-graphite-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6">
            <WhatsAppButton size="lg" className="w-full">
              Get a Quotation
            </WhatsAppButton>
          </div>
        </div>
      </div>}
    </>
  );
}
