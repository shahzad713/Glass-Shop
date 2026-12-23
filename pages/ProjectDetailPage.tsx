import { useParams, Link } from "react-router-dom";
import { MapPin, Calendar, Building2, Check } from "lucide-react";
import { Seo } from "../components/Seo";
import { Breadcrumbs } from "../components/ui/Breadcrumbs";
import { OptimizedImage } from "../components/ui/OptimizedImage";
import { ProjectCard } from "../components/ui/ProjectCard";
import { CTASection } from "../components/ui/CTASection";
import { Reveal } from "../components/Reveal";
import { absoluteUrl, housePath, houseQuote, projects, servicePathForProject } from "@/config";
import { breadcrumbSchema, localBusinessSchema } from "../components/schema";
import { NotFoundView } from "./NotFound";

export function Component() {
  const { id } = useParams<{ id: string }>();
  const project = projects.find((p) => p.id === id);

  if (!project) return <NotFoundView />;

  const path = `/projects/${project.id}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: project.title, path },
  ];
  const related = projects
    .filter((p) => p.id !== project.id && !!p.residential === !!project.residential && !p.illustration)
    .sort((a, b) => overlap(b.servicesUsed) - overlap(a.servicesUsed))
    .slice(0, 3);

  function overlap(labels: string[] = []) {
    return labels.filter((label) => project.servicesUsed?.includes(label)).length;
  }

  const homeWindows = project.residential && project.servicesUsed?.includes("UPVC Windows");
  const primaryService = servicePathForProject(project.servicesUsed?.[0] ?? "");
  const quoteTo = homeWindows ? houseQuote : primaryService?.endsWith("-lahore")
    ? "/contact?service=" + primaryService.slice(1) + "#quote-form"
    : "/contact#quote-form";

  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.fullDescription ?? project.description,
    ...(!project.illustration && { image: absoluteUrl(project.imageUrl) }),
    locationCreated: { "@type": "Place", name: project.location },
  };

  return (
    <>
      <Seo
        title={`${project.title} — ${project.location}`}
        description={project.fullDescription ?? project.description}
        path={path}
        image={project.illustration ? undefined : project.imageUrl}
        type="article"
        jsonLd={[localBusinessSchema(), breadcrumbSchema(crumbs), projectSchema]}
      />

      <article className="bg-white">
        <div className="mx-auto max-w-5xl px-6 pt-28 pb-10 md:pt-32">
          <Breadcrumbs crumbs={crumbs} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-graphite-900 md:text-5xl">
            {project.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-graphite-500">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-glass-600" aria-hidden="true" />
              {project.location}
            </span>
            {project.date && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-glass-600" aria-hidden="true" />
                {project.date}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-glass-600" aria-hidden="true" />
              {project.propertyType}
            </span>
          </div>
        </div>

        <div className="mx-auto max-w-5xl px-6">
          <div className="overflow-hidden rounded-3xl bg-graphite-100 shadow-elevated">
            <OptimizedImage
              src={project.imageUrl}
              alt={project.illustration ? "Illustrative villa exterior" : `${project.title} — ${project.location}`}
              priority
              sizes="(min-width: 1024px) 976px, calc(100vw - 48px)"
              width={1600}
              height={1000}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-6 py-12 md:py-16">
          {project.illustration && <p className="mb-6 text-sm text-graphite-600">Illustrative view of a villa exterior.</p>}
          {project.need && (
            <>
              <h2 className="text-xl font-bold">What the project needed</h2>
              <p className="mt-2 mb-6 text-graphite-700">{project.need}</p>
            </>
          )}
          <h2 className="mb-2 text-xl font-bold">Scope of work</h2>
          <p className="text-lg leading-relaxed text-graphite-700">
            {project.fullDescription ?? project.description}
          </p>

          {project.servicesUsed && project.servicesUsed.length > 0 && (
            <div className="mt-10">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-glass-600">
                Services used
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {project.servicesUsed.map((s) => (
                  <li
                    key={s}
                    className="flex items-center gap-1.5 rounded-full border border-graphite-200 bg-surface px-4 py-2 text-sm text-graphite-700"
                  >
                    <Check className="h-4 w-4 text-glass-600" aria-hidden="true" />
                    {servicePathForProject(s)
                      ? <Link to={servicePathForProject(s)} className="underline underline-offset-4 hover:text-glass-600">{s}</Link>
                      : s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <aside className="mt-10 rounded-2xl bg-surface p-6">
            <h2 className="text-xl font-bold">Planning similar work?</h2>
            <p className="mt-3 leading-relaxed text-graphite-600">
              {project.planning ?? "Share your area, the approximate dimensions and what you need fitted so we can arrange measurements."}
            </p>
            {homeWindows && (
              <Link className="mt-4 block font-semibold text-glass-700 underline" to={housePath}>
                See the whole-house window schedule
              </Link>
            )}
            {!project.residential && (
              <Link className="mt-4 block font-semibold text-glass-700 underline" to="/commercial-glass-aluminium-lahore">
                Plan a combined glazing quotation for your building
              </Link>
            )}
            <Link className="mt-5 inline-flex rounded-full bg-graphite-900 px-6 py-3 text-center text-sm font-semibold text-white" to={quoteTo}>
              Request a similar project
            </Link>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-surface py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="mb-8 text-2xl font-bold tracking-tight text-graphite-900">
              More projects
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 md:gap-6">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 80}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
            <div className="mt-10">
              <Link
                to="/projects"
                className="inline-flex rounded-full border border-graphite-300 px-8 py-3 text-sm font-semibold text-graphite-900 transition-colors hover:bg-graphite-900 hover:text-white"
              >
                View all projects
              </Link>
            </div>
          </div>
        </section>
      )}

      <CTASection quoteTo={quoteTo} service={project.servicesUsed?.join(", ")} area={project.location} />
    </>
  );
}
