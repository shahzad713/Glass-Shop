import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { ProjectCard } from "../components/ui/ProjectCard";
import { CTASection } from "../components/ui/CTASection";
import { Reveal } from "../components/Reveal";
import { housePath, projects } from "@/config";
import { breadcrumbSchema, localBusinessSchema } from "../components/schema";

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Projects", path: "/projects" },
];

export function Component() {
  return (
    <>
      <Seo
        title="Our Projects in Lahore"
        description="Completed glass and aluminium projects across Lahore — villas, offices, shop fronts, apartments and commercial buildings in Bahria Town, DHA and beyond."
        path="/projects"
        jsonLd={[localBusinessSchema(), breadcrumbSchema(crumbs)]}
      />

      <header className="bg-graphite-900 pt-28 pb-16 text-white md:pt-32 md:pb-20">
        <div className="mx-auto max-w-7xl px-6">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight md:text-5xl">
            Our Projects
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">
            A selection of glass and aluminium work completed for homes and
            businesses across Lahore.
          </p>
        </div>
      </header>

      {[
        { id: "residential", name: "Residential projects", residential: true },
        { id: "commercial", name: "Commercial and public projects", residential: false },
      ].map((group) => (
        <section key={group.id} id={group.id} className="bg-surface py-12 md:py-16">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{group.name}</h2>
            {group.residential && (
              <Link className="mt-4 inline-block font-semibold text-glass-700 underline" to={housePath}>
                Plan a whole-house quotation for your home
              </Link>
            )}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
              {projects.filter((p) => !!p.residential === group.residential).map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 70}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}

      <CTASection />
    </>
  );
}
