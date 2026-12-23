import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { FAQAccordion } from "../components/ui/FAQAccordion";
import { OptimizedImage } from "../components/ui/OptimizedImage";
import { CTASection } from "../components/ui/CTASection";
import { WhatsAppButton } from "../components/ui/Buttons";
import { breadcrumbSchema, faqSchema, localBusinessSchema, serviceSchema } from "../components/schema";
import { housePath, houseQuote, houseService } from "@/config";

const heading = "Glass and window work for 1 and 2 kanal homes in Lahore";
const description = "Planning windows, doors, shower cabins or railings in Bahria Town or DHA Lahore? Share your area and room list to request a site visit and written quote.";
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services" },
  { name: "Whole-house quotations", path: housePath },
];
const columns = ["Room or elevation", "Openings", "Width × height (approx.)", "Frame", "Glass", "Fitting notes"];
const example = [
  ["Bedrooms, rear", "2", "4 ft × 5 ft each", "uPVC", "Clear", "Sliding, include locks"],
  ["Lounge, front", "1", "8 ft × 6 ft", "Aluminium", "Compare double glazing", "Discuss fixed and opening panels"],
];
const startingPoints = [
  ["Grey structure or finishing", "Mark each room and floor. Tell us which openings are ready and whether plaster, tiles or sills will change their size. Ask when to arrange final measurements."],
  ["Renovating an occupied home", "List the frames to keep or replace. Note sticking panels, broken glass and access to upper floors. Ask who will remove old frames and make good the edges."],
  ["Architects and builders", "If you have a window schedule or bill of quantities (BOQ), mention the revision, unit count and repeated layouts. We can agree how to review the relevant details privately."],
];
const faqs = [
  { question: "Can I request a quote before plaster?", answer: "Yes. Include your stage and rough opening sizes. We’ll discuss the work first and arrange a site visit to check dimensions before the written quotation." },
  { question: "What if I only have drawings?", answer: "Start with the room names and window counts you can read from the drawings. Tell us which dimensions are missing. You can request a call without uploading a plan." },
  { question: "Can I compare aluminium and uPVC for the same openings?", answer: "Yes. Ask for both options against the same room list. Keep the glass, opening style and fittings consistent where possible and check any differences in the written quote." },
];
const linkStyle = "font-semibold text-glass-700 underline underline-offset-4";

export function Component() {
  return (
    <>
      <Seo
        title="Glass & Windows for 1 & 2 Kanal Homes in Lahore"
        rawTitle
        description={description}
        path={housePath}
        image="/images/design/residential-glazing.jpg"
        jsonLd={[
          localBusinessSchema(),
          serviceSchema({ name: heading, description, path: housePath }),
          breadcrumbSchema(crumbs),
          faqSchema(faqs),
        ]}
      />
      <header className="relative isolate overflow-hidden bg-graphite-900 pt-28 pb-16 text-white md:pt-36 md:pb-20">
        <div className="absolute inset-0 -z-10">
          <OptimizedImage src="/images/design/residential-glazing.jpg" alt="" priority sizes="(max-width: 767px) and (min-resolution: 2dppx) 480px, (max-width: 767px) 960px, 100vw" width={1672} height={941} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-graphite-950/95 via-graphite-950/75 to-graphite-950/30" />
        </div>
        <div className="mx-auto max-w-7xl px-6">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-5 max-w-4xl text-balance text-3xl font-bold tracking-tight md:text-5xl">{heading}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85">
            Send your area and a list of rooms for an itemised quotation. Add doors, shower cabins or railings to the same request so you can plan measurements together.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to={houseQuote} className="gold-action">
              Request a house quotation
            </Link>
            <WhatsAppButton service={houseService} size="lg">Start a WhatsApp draft</WhatsAppButton>
          </div>
          <Link to="#window-schedule" className="mt-6 inline-block text-sm font-semibold underline underline-offset-4">
            See an example window schedule
          </Link>
        </div>
      </header>

      <section id="window-schedule" className="mx-auto max-w-7xl px-6 py-14 md:py-20">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">List your openings room by room</h2>
        <p className="mt-4 max-w-3xl leading-relaxed text-graphite-600">
          Two houses on the same plot size can have very different window counts and glass areas.
          Group identical windows together and give a large lounge opening its own line. Use one unit throughout and leave unknown sizes blank.
        </p>
        <table className="mt-6 block w-full text-left text-sm lg:table">
          <caption className="mb-3 block text-left font-semibold text-glass-700 lg:table-caption">Example only · three openings across two rooms</caption>
          <thead className="sr-only bg-graphite-900 text-white lg:not-sr-only lg:table-header-group">
            <tr>{columns.map((label) => <th key={label} scope="col" className="p-4">{label}</th>)}</tr>
          </thead>
          <tbody className="grid gap-4 sm:grid-cols-2 lg:table-row-group">
            {example.map((row) => (
              <tr key={row[0]} className="block rounded-xl border border-graphite-200 bg-surface p-4 lg:table-row">
                {row.map((value, i) => (
                  <td key={columns[i]} className="grid grid-cols-2 gap-3 py-2 lg:table-cell lg:p-4">
                    <span aria-hidden="true" className="font-semibold lg:hidden">{columns[i]}</span>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 max-w-3xl leading-relaxed text-graphite-600">
          Compare <Link className={linkStyle} to="/aluminium-windows-lahore">aluminium</Link> and{" "}
          <Link className={linkStyle} to="/upvc-windows-lahore">uPVC windows</Link> for the same rooms.
          For <Link className={linkStyle} to="/double-glazed-windows-lahore">double glazing</Link>, ask for the pane and gap specifications.
          List <Link className={linkStyle} to="/aluminium-doors-lahore">doors</Link>,{" "}
          <Link className={linkStyle} to="/shower-glass-cabins-lahore">shower cabins</Link> and{" "}
          <Link className={linkStyle} to="/glass-railings-lahore">railings</Link> separately.
        </p>
      </section>

      <section className="bg-surface py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">What to share at your stage</h2>
          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {startingPoints.map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-graphite-100 bg-white p-6 shadow-card">
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-3 leading-relaxed text-graphite-600">{body}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 max-w-3xl space-y-4 leading-relaxed text-graphite-600">
            <h2 className="text-2xl font-bold text-graphite-900">Before you agree a price</h2>
            <p>Ask for the quantity and cost per opening, frame profile and finish, glass, locks, hinges, fitting and removal. Check exclusions, delivery and installation timing. Site measurements confirm the final sizes before fabrication.</p>
            <p>For a villa with double-height glazing, mark the elevation, access for lifting and which panels need to open. Ask your architect to identify privacy glass, matching frame finishes and any openings that need their own detail before comparing bids.</p>
            <p>For several buildings, use the <Link className={linkStyle} to="/commercial-glass-aluminium-lahore">project BOQ guide</Link> to separate repeated units from one-off openings.</p>
            <p>For a renovation, see the <Link className={linkStyle} to="/projects/p11">Valencia Town window replacement</Link>. For new units, see the <Link className={linkStyle} to="/projects/p4">Askari 11 apartment windows</Link>.</p>
            <p>Based in Bahria Town, we arrange visits across Lahore. <Link className={linkStyle} to="/service-areas-lahore">Check areas we serve</Link> and include your phase if you’re in DHA.</p>
          </div>
        </div>
      </section>
      <section className="px-6 py-14 md:py-20">
        <h2 className="mb-8 text-center text-2xl font-bold md:text-3xl">Questions before a site visit</h2>
        <FAQAccordion faqs={faqs} />
      </section>
      <CTASection
        heading="Ready to discuss your room list?"
        subtext="Share your area and stage to arrange measurements and request a written quotation."
        service={houseService}
        quoteTo={houseQuote}
        quoteLabel="Request a house quotation"
      />
    </>
  );
}
