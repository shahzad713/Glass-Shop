import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { OptimizedImage } from "../components/ui/OptimizedImage";
import { housePath } from "@/config";

const views = [
  { src: "/images/design/residential-glazing.jpg", alt: "Design example of a glazed villa with floor-to-ceiling windows at dusk", width: 1672, height: 941 },
  { src: "/images/design/aluminium-sliding-windows.jpg", alt: "Design example of slim aluminium sliding windows facing a garden", width: 1536, height: 1024 },
  { src: "/images/design/balcony-glass.jpg", alt: "Design example of a clear glass balcony balustrade", width: 1536, height: 1024 },
];

/** One priority image. Further design examples load only on request. */
export function Hero() {
  const [index, setIndex] = useState(0);
  const view = views[index];
  const step = (change: number) => setIndex((i) => (i + change + views.length) % views.length);
  return (
    <section className="home-hero relative isolate flex flex-col justify-center overflow-hidden bg-graphite-950 text-white" aria-label="Residential glazing">
      <div className="absolute inset-0 -z-10">
        <OptimizedImage {...view} priority sizes="(max-width: 767px) and (min-resolution: 2dppx) 480px, (max-width: 767px) 960px, 100vw" className="hero-photo h-full w-full object-cover" />
        <div className="hero-shade absolute inset-0" />
      </div>
      <div className="mx-auto w-full max-w-7xl px-6 pt-28 pb-32 md:pt-36 md:pb-40">
        <div className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze-100">
          <span className="h-px w-10 bg-bronze-200" aria-hidden="true" />
          Bahria Town, Lahore
        </div>
        <h1 className="mt-7 font-display text-[clamp(2.55rem,6.25vw,5.9rem)] leading-[1.04] tracking-[-0.035em]">
          Glass &amp; Aluminium{" "}
          <em className="block tracking-[-0.018em] text-bronze-100">Work in Lahore</em>
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-white/90 md:text-lg md:leading-relaxed">
          Building or renovating a 1 or 2 kanal home? Share your room list for a written quote on windows, doors, shower cabins and railings.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-5">
          <Link to={housePath} className="gold-action max-[359px]:gap-2 max-[359px]:px-4">
            Request a whole-house quote <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
          <Link to="/projects#residential" className="inline-flex items-center gap-2 border-b border-white/60 pb-1 text-sm font-medium hover:border-white">
            See residential projects <ArrowDownRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-6 pb-7 md:pb-10">
        <div className="flex items-center gap-5 text-sm">
          <Link to="/glass-repair-lahore" className="inline-flex min-h-11 items-center gap-2 hover:underline">
            Need a repair? <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/#service-areas" className="hidden border-l border-white/40 pl-5 hover:underline sm:block">Areas we serve</Link>
        </div>
        <div role="group" aria-label="Design examples" className="flex items-center gap-2">
          <span aria-live="polite" className="mr-2 whitespace-nowrap text-xs font-medium tabular-nums max-[359px]:sr-only tracking-widest">
            <span className="sr-only">{view.alt}, </span>0{index + 1} <span className="text-white/70">/ 0{views.length}</span>
          </span>
          <button type="button" className="gallery-control" aria-label="Previous design" onClick={() => step(-1)}><ArrowLeft size={19} /></button>
          <button type="button" className="gallery-control" aria-label="Next design" onClick={() => step(1)}><ArrowRight size={19} /></button>
        </div>
      </div>
    </section>
  );
}
