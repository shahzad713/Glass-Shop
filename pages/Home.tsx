import { Link } from "react-router-dom";
import { Hero } from "./Hero";
import { Seo } from "../components/Seo";
import { Reveal } from "../components/Reveal";
import { SectionHeading } from "../components/ui/SectionHeading";
import { OptimizedImage } from "../components/ui/OptimizedImage";
import { ProjectGallery } from "../components/ui/ProjectGallery";
import { GoogleRatingBadge } from "../components/ui/GoogleRatingBadge";
import { FAQAccordion } from "../components/ui/FAQAccordion";
import { CTASection } from "../components/ui/CTASection";
import {
  services,
  projects,
  processSteps,
  benefits,
  generalFaqs,
  serviceAreas,
  houseQuote,
  servicePathForCatalogue,
} from "@/config";
import {
  localBusinessSchema,
  websiteSchema,
  faqSchema,
} from "../components/schema";
import { MapPin, Building2, Ruler, FileText, ArrowUpRight } from "lucide-react";

export function Component() {
  const featuredServices = ["a1", "u2", "g2", "g8", "g1", "r1"]
    .map((id) => services.find((s) => s.id === id))
    .filter((service) => !!service);
  const featuredProjects = ["p11", "p2", "p14", "p4", "p13", "p5"]
    .map((id) => projects.find((p) => p.id === id))
    .filter((p) => p && !p.illustration);

  return (
    <>
      <Seo
        title="Glass & Aluminium Work in Bahria Town Lahore — Labbyak"
        rawTitle
        description="Based in Bahria Town, we fit windows, doors and glass across Lahore. Request a whole-house quotation, shop front installation or a single repair."
        path="/"
        image="/images/design/residential-glazing.jpg"
        jsonLd={[
          localBusinessSchema(),
          websiteSchema(),
          faqSchema(generalFaqs),
        ]}
      />

      <Hero />

      {/* Trust strip */}
      <section className="border-b border-graphite-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-3 gap-y-6 px-6 py-7 md:grid-cols-4 md:divide-x md:divide-graphite-100 md:py-9">
          <TrustItem icon={<MapPin />} label="Based in" value="Bahria Town, Lahore" />
          <TrustItem icon={<Building2 />} label="Projects" value="Homes & businesses" />
          <TrustItem icon={<Ruler />} label="Measurements" value="On-site visits" />
          <TrustItem icon={<FileText />} label="Written quotes" value="Materials & fitting" />
        </div>
      </section>

      {/* Services */}
      <section className="bg-surface py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-glass-600">Our services</p>
              <h2 className="text-3xl">Windows, glass &amp; fittings</h2>
            </div>
            <Link className="inline-flex items-center gap-2 border-b border-graphite-400 py-2 text-sm font-semibold hover:text-glass-600" to="/services">
              View all services <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {featuredServices.map((service) => (
              <Link key={service.id} to={servicePathForCatalogue(service.id) ?? "/services"} className="group">
                <div className="aspect-[3/2] overflow-hidden rounded-xl bg-graphite-100">
                  <OptimizedImage
                    src={service.imageUrl}
                    alt=""
                    width={600}
                    height={400}
                    sizes="(min-width: 1280px) 395px, (min-width: 1024px) 32vw, (min-width: 640px) 47vw, 90vw"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-4 flex items-center justify-between gap-2 text-lg font-medium tracking-tight text-graphite-900 group-hover:text-glass-600">
                  {service.title} <ArrowUpRight aria-hidden="true" size={20} />
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured projects */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Our work"
            title="Featured Projects"
            intro="A selection of glass and aluminium work completed for homes and businesses in Lahore."
          />
          <ProjectGallery items={featuredProjects} />
          <div className="mt-10 text-center">
            <Link
              to="/projects"
              className="inline-flex rounded-full border border-graphite-300 px-8 py-3 text-sm font-semibold text-graphite-900 transition-colors hover:bg-graphite-900 hover:text-white"
            >
              View All Projects
            </Link>
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="bg-graphite-900 py-16 text-white md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-12 max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-glass-400">
              Why Labbyak
            </p>
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Practical work, done properly
            </h2>
            <p className="mt-4 text-graphite-200">
              <Link to="/about" className="underline">About Labbyak</Link> · <Link to="/team" className="underline">Meet our team</Link>
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((b, i) => (
              <Reveal key={b.title} delay={(i % 4) * 80}>
                <div className="h-full rounded-2xl border border-graphite-800 bg-graphite-950/40 p-6">
                  <span className="inline-flex rounded-xl bg-glass-500/15 p-3 text-glass-400">
                    <b.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{b.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-graphite-300">
                    {b.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-surface py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="How it works"
            title="Our Process"
            intro="From first call to final inspection — a clear, simple process."
          />
          <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {processSteps.map((step, i) => (
              <li key={step.title} className="h-full">
                <Reveal delay={(i % 3) * 70} className="h-full">
                  <div className="flex h-full gap-4 rounded-2xl border border-graphite-100 bg-white p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-graphite-900 text-sm font-bold text-white">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold text-graphite-900">{step.title}</h3>
                      <p className="mt-1 text-sm text-graphite-500">{step.description}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Areas served */}
      <section id="service-areas" className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Coverage"
            title="Areas We Serve"
            intro="Based in Tauheed Block, Bahria Town and working across Lahore."
          />
          <div className="flex flex-wrap justify-center gap-3">
            {serviceAreas.map((a) => (
              <span
                key={a.name}
                className={`rounded-full border px-4 py-2 text-sm ${
                  a.primary
                    ? "border-glass-200 bg-glass-50 font-medium text-glass-700"
                    : "border-graphite-200 bg-white text-graphite-600"
                }`}
              >
                {a.name}
                {a.phaseNote && <span className="ml-1 font-normal">{a.phaseNote}</span>}
              </span>
            ))}
          </div>
          <div className="mx-auto mt-6 max-w-2xl text-center leading-relaxed text-graphite-600">
            <p>For a site visit, tell us your area, phase and type of work. We’ll confirm timing and any visit charges before you book. You can enter any location on the form.</p>
            <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
              {serviceAreas.map(({ name, example }) => example && (
                <li key={name}>
                  <Link className="underline underline-offset-4" to={"/projects/" + example.id}>{name} · {example.label}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3 font-semibold text-glass-700">
              <Link to={houseQuote}>Request a house quotation</Link>
              <Link to="/contact#quote-form">Ask about another job</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews — link to genuine Google profile, no invented quotes here */}
      <section className="bg-surface py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <SectionHeading
            eyebrow="Reviews"
            title="Customer reviews"
            intro="Read what customers have shared about their experience with Labbyak."
          />
          <div className="flex justify-center">
            <GoogleRatingBadge variant="dark" />
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading eyebrow="Questions" title="Frequently Asked Questions" />
          <FAQAccordion faqs={generalFaqs} />
        </div>
      </section>

      <CTASection />
    </>
  );
}

function TrustItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 sm:gap-4 md:justify-center">
      <span className="hidden shrink-0 text-glass-600 min-[380px]:inline-flex [&>svg]:h-6 [&>svg]:w-6 [&>svg]:stroke-[1.5]">
        {icon}
      </span>
      <div>
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-graphite-500">{label}</p>
        <p className="text-[13px] font-semibold text-graphite-900 lg:text-[15px]">{value}</p>
      </div>
    </div>
  );
}
