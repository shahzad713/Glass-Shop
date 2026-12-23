import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Navigation, PenLine } from "lucide-react";
import type { PlacesPanel } from "../../api/google-reviews";
import { business } from "@/config";
import { GoogleRatingBadge } from "./GoogleRatingBadge";

const { maps } = business;
const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const action = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold";

export function MapActions() {
  return (
    <div className="flex flex-wrap gap-3">
      <a {...external} href={maps.directionsUrl} className={action + " bg-graphite-900 text-white hover:bg-glass-700"}>
        <Navigation size={16} aria-hidden="true" /> Get directions
      </a>
      <a {...external} href={maps.placeUrl} className={action + " border border-graphite-200 bg-white text-graphite-900 hover:border-glass-600"}>
        <MapPin size={16} aria-hidden="true" /> Google Maps
      </a>
    </div>
  );
}

export function ReviewActions() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <GoogleRatingBadge />
      <a {...external} href={maps.writeUrl} className={action + " border border-graphite-200 bg-white text-graphite-900 hover:border-glass-600"}>
        <PenLine size={16} aria-hidden="true" /> Write a review
      </a>
    </div>
  );
}

// Only request live content when the visitor reaches this section.
// No API content is written to prerendered HTML, analytics or browser storage.
export function GoogleProfile() {
  const section = useRef<HTMLElement>(null);
  const [panel, setPanel] = useState<PlacesPanel>();
  useEffect(() => {
    if (!section.current || !("IntersectionObserver" in window)) return;
    const controller = new AbortController();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetch("/api/google-reviews", {
        cache: "no-store", headers: { "X-Labbyak-Reviews": "1" }, signal: controller.signal,
      }).then(async (response) => {
        if (response.status === 200) {
          const data: PlacesPanel = await response.json();
          if (data.rating && Array.isArray(data.reviews) && Array.isArray(data.providers)) setPanel(data);
        }
      }).catch(() => { /* Direct Google links remain available. */ });
    });
    observer.observe(section.current);
    return () => { observer.disconnect(); controller.abort(); };
  }, []);

  return (
    <section ref={section} id="google-reviews" aria-labelledby="reviews-heading" className="bg-surface py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[.18em] text-glass-700">Bahria Town, Lahore</p>
            <h2 className="mt-4 text-3xl text-graphite-900" id="reviews-heading">Customer reviews</h2>
            <p className="mb-6 mt-3 max-w-lg leading-relaxed text-graphite-600">
              Read about customers’ experiences with Labbyak. If we’ve worked on your property, we welcome your honest feedback.
            </p>
            <ReviewActions />
          </div>
          <div className="rounded-2xl border border-graphite-100 bg-white p-6 md:p-8">
            <h3 className="text-lg font-semibold text-graphite-900">Find our glass shop</h3>
            <p className="mb-5 mt-2 text-graphite-600">{business.address.full}</p>
            <MapActions />
          </div>
        </div>
        {panel && (
          <div className="mt-7 rounded-2xl border border-graphite-200 bg-white p-5 md:p-8" data-nosnippet>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-medium text-graphite-900">
                <strong className="text-2xl">{panel.rating.toFixed(1)}</strong> / 5 · {panel.count} {panel.count === 1 ? "rating" : "ratings"}
              </p>
              <div className="text-sm font-normal not-italic tracking-normal text-[#1f1f1f]">
                <a {...external} href={maps.placeUrl} translate="no" className="whitespace-nowrap">Google Maps</a>
                {panel.providers.map((p, i) => <span key={i}> · {p.providerUri
                  ? <a {...external} className="underline" href={p.providerUri}>{p.provider}</a> : p.provider}</span>)}
              </div>
            </div>
            {panel.reviews.length > 0 && <>
              <p className="mt-2 text-sm text-graphite-600">Reviews selected and ordered by relevance by Google Maps.</p>
              <div className="mt-5 grid items-start gap-5 md:grid-cols-2">
                {panel.reviews.map((r) => (
                  <article key={r.source} className="min-w-0 border-t border-graphite-100 pt-5 text-sm [overflow-wrap:anywhere]">
                    <div className="flex items-center gap-3">
                      {r.avatar && <img src={r.avatar} referrerPolicy="no-referrer" alt="" width="40" height="40" loading="lazy" className="rounded-full" />}
                      <div>
                        {r.profile ? <a {...external} className="font-semibold underline" href={r.profile}>{r.name}</a> : <strong>{r.name}</strong>}
                        <p className="text-graphite-600">{r.rating} / 5 {r.age && " · " + r.age}</p>
                      </div>
                    </div>
                    {r.text && <blockquote lang={r.language} dir="auto" className="mt-3 whitespace-pre-line leading-relaxed">{r.text}</blockquote>}
                    <a {...external} className="mt-3 inline-flex items-center gap-1 font-semibold text-glass-700 underline" href={r.source} data-review-source>
                      View on Google Maps <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  </article>
                ))}
              </div>
            </>}
            <Link to="/privacy-policy#google-maps" className="mt-5 inline-block text-xs underline">Map terms and privacy</Link>
          </div>
        )}
      </div>
    </section>
  );
}
