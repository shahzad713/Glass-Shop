import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Seo } from "../components/Seo";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { CTASection } from "../components/ui/CTASection";
import { FAQAccordion } from "../components/ui/FAQAccordion";
import { MapActions } from "../components/ui/GoogleProfile";
import { breadcrumbSchema, faqSchema, localBusinessSchema } from "../components/schema";
import { areaCode, areasPath, business, commercialPath, housePath, serviceAreas, visitRequests } from "@/config";

const crumbs = [{ name: "Home", path: "/" }, { name: "Service areas", path: areasPath }];
const questions = [
  { question: "Can you visit my sector in Bahria Town?", answer: "Include both the sector and block, for example Jasmine Block in Sector C, Jinnah Block in Sector E or Tauheed Block in Sector F. If your block is different, type its name and a nearby landmark. For a gated site, check entry arrangements with your builder or building manager. We’ll confirm access and a time with you." },
  { question: "Is there a site visit charge?", answer: "Please ask before booking. We confirm availability, any travel or measurement charge and what we need to see based on your location and scope." },
  { question: "Can I request work outside Lahore?", answer: "Yes. Choose Other location, enter your city and describe the work and approximate quantities. We’ll discuss travel, timing and whether we can arrange a visit." },
];

const label = "block text-sm font-semibold text-graphite-900";
const field = "mt-2 min-h-12 w-full min-w-0 rounded-lg border border-graphite-200 bg-white px-3 text-base text-graphite-900";
const link = "font-semibold text-glass-700 underline underline-offset-4";

function VisitPlanner() {
  const [area, setArea] = useState("");
  const [service, setService] = useState("");
  const params = new URLSearchParams();
  if (area) params.set("area", areaCode(area));
  if (service) params.set("service", service);
  const quote = "/contact" + (params.size ? "?" + params.toString() : "") + "#quote-form";
  const needsCheck = visitRequests.includes(area);

  return (
    <div className="min-w-0 space-y-5 rounded-2xl bg-white p-5 text-graphite-900 md:p-8">
      <h2 className="text-2xl">Plan your visit</h2>
      <label className={label}>Area or society
        <select className={field} value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">Other location or unsure</option>
          <optgroup label="Areas we serve">
            {serviceAreas.map(({ name }) => <option key={name}>{name}</option>)}
          </optgroup>
          <optgroup label="Ask about availability">
            {visitRequests.map((name) => <option key={name}>{name}</option>)}
          </optgroup>
        </select>
      </label>
      <label className={label}>Work needed
        <select className={field} value={service} onChange={(e) => setService(e.target.value)}>
          <option value="">General enquiry</option>
          <option value="whole-house">Whole-house quotation</option>
          <option value="aluminium-windows-lahore">Aluminium windows</option>
          <option value="upvc-windows-lahore">uPVC windows</option>
          <option value="glass-repair-lahore">Glass repair</option>
          <option value="commercial">Commercial project</option>
        </select>
      </label>
      <p className="text-sm leading-relaxed text-graphite-600" aria-live="polite">
        {needsCheck ? "We’ll need to check whether a visit is possible here. Include your phase and approximate quantities."
          : area ? "Add your block or phase on the form. We’ll confirm timing and any charges before booking."
          : "Enter any area or city on the next screen. We’ll confirm availability before you book."}
      </p>
      <Link to={quote} className="gold-action w-full">Continue to quotation <ArrowUpRight size={17} aria-hidden="true" /></Link>
    </div>
  );
}

export function Component() {
  return <>
    <Seo title="Lahore Service Areas & Site Visits | Labbyak Glass" rawTitle
      description="Plan a glass or window measurement from our Bahria Town shop. Check site visits in Lahore, including Bahria Orchard, Lake City, DHA and Valencia Town."
      path={areasPath} jsonLd={[localBusinessSchema(), breadcrumbSchema(crumbs), faqSchema(questions)]} />
    <header className="bg-graphite-900 pb-16 pt-28 text-white md:pt-36">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-20">
        <div>
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-6">Glass and window site visits in Lahore</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed md:text-lg text-white/85">
            We arrange measurements from our shop in Tauheed Block, Bahria Town. Choose your area and the work you need, then tell us when the site will be ready.
          </p>
        </div>
        <VisitPlanner />
      </div>
    </header>
    <section className="mx-auto max-w-7xl px-6 py-14 md:py-20">
      <h2 className="text-3xl">Where we work</h2>
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl bg-surface p-6">
          <h3 className="text-xl font-semibold">Bahria Town &amp; Bahria Orchard</h3>
          <p className="my-4 leading-relaxed text-graphite-600">
            For any Bahria Town sector, add your block to the quotation form. For Bahria Orchard, give the phase and gate. For a new home, group openings by floor so we can plan which rooms to measure together.
          </p>
          <Link className={link} to={housePath + "#window-schedule"}>Example for 1 and 2 kanal homes</Link>
        </div>
        <div className="rounded-xl bg-surface p-6">
          <h3 className="text-xl font-semibold">DHA Lahore</h3>
          <p className="my-4 leading-relaxed text-graphite-600">
            Check your phase before arranging access. For an occupied office, tell us about working hours, the service lift and any restrictions on bringing panels into the building.
          </p>
          <Link className={link} to="/projects/p2">Phase 6 office partitions</Link>
        </div>
        <div className="rounded-xl bg-surface p-6">
          <h3 className="text-xl font-semibold">Valencia Town &amp; Lake City</h3>
          <p className="mt-4 leading-relaxed text-graphite-600">
            For <Link className={link} to="/projects/p11">window replacement in Valencia Town</Link>, note which existing frames need checking.
            Our <Link className={link} to="/projects/p14">Lake City parking shed</Link> is a separate example. For a similar canopy, share the parking bay dimensions and vehicle access.
          </p>
        </div>
      </div>
      <p className="mt-7 max-w-3xl leading-relaxed text-graphite-600">
        We also work in {serviceAreas.filter(({ name }) => !["Bahria Town Lahore", "Bahria Orchard", "DHA Lahore", "Valencia Town", "Lake City"].includes(name)).map(({ name }) => name).join(", ")}. For a different society, ask us to check travel and scheduling for your project.
      </p>
    </section>
    <section className="bg-surface py-14">
      <div className="mx-auto grid max-w-7xl items-start gap-8 px-6 lg:grid-cols-2">
        <div className="space-y-4 leading-relaxed text-graphite-700">
          <h2 className="text-2xl text-graphite-900">Before we measure</h2>
          <p>For <Link className={link} to="/aluminium-windows-lahore">aluminium</Link> or <Link className={link} to="/upvc-windows-lahore">uPVC windows</Link>, tell us if plaster and sills are finished. Approximate sizes help with planning. Final dimensions are checked on site before fabrication.</p>
          <p>For a <Link className={link} to="/glass-repair-lahore">broken pane</Link>, describe the damage and floor level. Only take a photo from a safe distance.</p>
          <p>For a <Link className={link} to={commercialPath}>commercial site</Link>, include the person responsible for site access and your handover window.</p>
        </div>
        <div className="rounded-2xl bg-white p-6 md:p-8">
          <h2 className="text-2xl">Our Bahria Town shop</h2>
          <p className="mb-5 mt-3 text-graphite-600">{business.address.full}. Please call before bringing a drawing or sample.</p>
          <MapActions />
        </div>
      </div>
    </section>
    <section className="px-6 py-14 md:py-20">
      <h2 className="mb-7 text-center text-3xl">Site visit questions</h2>
      <FAQAccordion faqs={questions} />
    </section>
    <CTASection heading="Check availability for your site" subtext="Include the area, type of work and preferred visit time. We’ll confirm the arrangements with you." />
  </>;
}
