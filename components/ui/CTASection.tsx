import { WhatsAppButton, CallButton } from "./Buttons";
import { business } from "@/config";
import { Link } from "react-router-dom";

/** Strong final call-to-action band. Reused across pages. */
export function CTASection({
  heading = "Get a Quotation",
  subtext = "Call or WhatsApp us with your requirement and location. We measure on site and send you a clear quotation.",
  service,
  area,
  quoteTo = "/contact#quote-form",
  quoteLabel = "Request a quote online",
}: {
  heading?: string;
  subtext?: string;
  service?: string;
  area?: string;
  quoteTo?: string;
  quoteLabel?: string;
}) {
  return (
    <section className="bg-graphite-900 text-white">
      <div className="mx-auto max-w-5xl px-6 py-16 md:py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
          {heading}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-graphite-300 leading-relaxed">
          {subtext}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
          <WhatsAppButton service={service} area={area} size="lg" />
          <CallButton
            size="lg"
            className="bg-white text-graphite-900 hover:bg-graphite-100"
          >
            Call {business.phone.display}
          </CallButton>
          <Link to={quoteTo} className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/40 px-7 py-4 font-semibold text-white hover:bg-white/10">{quoteLabel}</Link>
        </div>
      </div>
    </section>
  );
}
