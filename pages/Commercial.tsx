import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Seo } from "../components/Seo";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { CTASection } from "../components/ui/CTASection";
import { FAQAccordion } from "../components/ui/FAQAccordion";
import { OptimizedImage } from "../components/ui/OptimizedImage";
import { ProjectCard } from "../components/ui/ProjectCard";
import { breadcrumbSchema, faqSchema, localBusinessSchema, serviceSchema } from "../components/schema";
import { areasPath, commercialPath, commercialQuote, commercialService, housePath, projects } from "@/config";

const heading = "Commercial glass and aluminium work in Lahore";
const description = "Request an itemised quotation for glazing across offices, retail units or developments in Lahore. Plan site measurements and compare a BOQ by floor or unit.";
const crumbs = [{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: "Commercial projects", path: commercialPath }];
const scopes = [
  ["Offices and meeting rooms", "Mark glass partition runs on the floor plan. List doors separately, with swing direction, privacy film and access hardware. Note any ceiling work still in progress.", "/office-glass-partitions-lahore", "Office partition options"],
  ["Retail and building entrances", "Separate fixed display panels from moving doors. Give the opening width and height, floor finish, signage allowance and the hours allowed for fitting.", "/glass-shop-front-lahore", "Shop fronts and entrances"],
  ["Apartments and developments", "Group repeated windows by unit type. Flag mirrored layouts, changes on corner flats and the floors ready for measurement. Ask for a unit price and a separate total.", "/aluminium-windows-lahore", "Compare window openings"],
];
const faqs = [
  { question: "Can I ask for a quote before the BOQ is complete?", answer: "Yes. Start with the building type, site area, floor count and approximate quantities. Identify provisional sizes so they can be checked before you agree to fabrication." },
  { question: "What should I include for an occupied building?", answer: "List access hours, occupied work areas, storage and lift restrictions, and any removal work. Tell us whether rooms or floors must be handed over in stages." },
  { question: "How should we compare two quotations?", answer: "Use the same drawing revision and quantities. Check the glass specification, profile, finish, fittings, delivery, installation and exclusions on each line. Ask how changes after measurement affect the price." },
];

export function Component() {
  return <>
    <Seo title="Commercial Glass & Aluminium Contractor in Lahore" rawTitle description={description}
      path={commercialPath} image="/images/glass-mirrors/office-glass-partitions.png"
      jsonLd={[localBusinessSchema(), serviceSchema({ name: heading, description, path: commercialPath }), breadcrumbSchema(crumbs), faqSchema(faqs)]} />
    <header className="relative overflow-hidden bg-graphite-900 text-white">
      <OptimizedImage priority src="/images/glass-mirrors/office-glass-partitions.png" alt="" width={800} height={534}
        className="absolute inset-0 h-full w-full object-cover" />
      <div className="service-shade absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-6 pb-16 pt-28 md:pb-24 md:pt-36">
        <Breadcrumbs crumbs={crumbs} />
        <h1 className="mt-6 max-w-3xl">{heading}</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/90">
          Planning a fit-out or several floors of glazing? Bring your window schedule or bill of quantities (BOQ) to the conversation. We’ll discuss the work by floor, room or unit.
        </p>
        <Link to={commercialQuote} className="gold-action mt-8 max-[359px]:gap-2 max-[359px]:px-3">Request a commercial quote <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
    </header>
    <section className="mx-auto max-w-7xl px-6 py-14 md:py-20">
      <h2 className="text-3xl">Build a clear scope of work</h2>
      <p className="mt-4 max-w-3xl leading-relaxed text-graphite-600">
        For architects, builders and interior designers, a revision number helps everyone price the same drawing. Identify which items are supply only and which need fitting.
      </p>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {scopes.map(([title, text, href, label]) => <div className="flex flex-col rounded-2xl bg-surface p-6" key={title}>
          <h3 className="text-xl font-semibold">{title}</h3>
          <p className="mb-6 mt-3 flex-1 leading-relaxed text-graphite-600">{text}</p>
          <Link to={href} className="font-semibold text-glass-700 underline">{label}</Link>
        </div>)}
      </div>
      <div className="mt-8 rounded-2xl border border-graphite-200 p-6 md:p-8">
        <h2 className="text-2xl">An example BOQ line</h2>
        <p className="mt-4 max-w-4xl leading-relaxed text-graphite-700">
          Level 2, meeting rooms · four fixed panels, 1,200 × 2,400 mm each · two hinged glass doors priced separately · privacy film to a marked height. Confirm glass specification, door fittings and final sizes on site.
        </p>
        <p className="mt-4 text-sm text-graphite-600">This example shows how to list quantities. Your drawings can be discussed privately after the first enquiry.</p>
      </div>
      <p className="mt-6 leading-relaxed">Check <Link to={areasPath} className="underline">site visit arrangements</Link> or use our <Link to={housePath} className="underline">whole-house schedule for a single villa</Link>.</p>
    </section>
    <section className="bg-surface py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="mb-8 text-3xl">Office, retail and apartment examples</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.filter(({ id }) => ["p2", "p4", "p5"].includes(id)).map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      </div>
    </section>
    <section className="px-6 py-14 md:py-20">
      <h2 className="mb-7 text-center text-3xl">Before you send a project brief</h2>
      <FAQAccordion faqs={faqs} />
    </section>
    <CTASection heading="Discuss your glazing schedule" service={commercialService} quoteTo={commercialQuote}
      quoteLabel="Request a project quotation" subtext="Share the site area, drawing revision if available, approximate quantities and target handover date." />
  </>;
}
