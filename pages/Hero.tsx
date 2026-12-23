import { Link } from "react-router-dom";
import { OptimizedImage } from "../components/ui/OptimizedImage";
import { WhatsAppButton, CallButton } from "../components/ui/Buttons";
import { GoogleRatingBadge } from "../components/ui/GoogleRatingBadge";
import { business, housePath, primaryCity } from "@/config";

/** Premium architectural hero. LCP image loads eagerly. */
export function Hero() {
  return (
    <section className="relative flex min-h-[92vh] w-full items-center overflow-hidden">
      <div className="absolute inset-0">
        <OptimizedImage
          src="/home-page.jpg"
          alt="Glass and aluminium architectural work by Labbyak in Lahore"
          priority
          width={1920}
          height={1280}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-graphite-950/85 via-graphite-950/60 to-graphite-950/30" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-28 pb-16">
        <div className="max-w-3xl">
          <GoogleRatingBadge variant="light" className="mb-6" />
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-white md:text-6xl">
            Glass &amp; Aluminium Work in {primaryCity}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/90 sm:text-lg">
            Building or renovating in Bahria Town, Lahore? Share a room list for
            aluminium or uPVC windows, doors, shower cabins and railings. We can
            arrange a site visit and a written quotation.
          </p>
          <div className="mt-8 flex flex-col flex-wrap gap-3 sm:flex-row">
            <Link to={housePath} className="inline-flex items-center justify-center rounded-full bg-white px-6 py-4 text-center font-semibold text-graphite-900 hover:bg-graphite-100">
              Request a whole-house quote
            </Link>
            <WhatsAppButton size="lg" />
            <CallButton
              size="lg"
              className="hidden border border-white/50 text-white hover:bg-white/10 sm:inline-flex"
            >
              Call {business.phone.display}
            </CallButton>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-white underline underline-offset-4">
            <Link to="/projects#residential">See residential projects</Link>
            <Link to="/glass-repair-lahore">Need a repair?</Link>
            <Link to="/#service-areas">Areas we serve</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
