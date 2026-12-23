import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import type { ProjectItem } from "@/types";
import { OptimizedImage } from "./OptimizedImage";

/** Reusable project card linking to the project detail page. */
export function ProjectCard({ project }: { project: ProjectItem }) {
  return (
    <Link
      to={`/projects/${project.id}`}
      className="group relative block aspect-[5/4] overflow-hidden rounded-2xl bg-graphite-100 shadow-card"
    >
      <OptimizedImage
        src={project.imageUrl}
        alt={project.illustration ? "Illustrative villa exterior" : `${project.title} — ${project.location}`}
        width={800}
        sizes="(min-width: 1280px) 395px, (min-width: 1024px) 32vw, (min-width: 640px) 47vw, 90vw"
        height={600}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-graphite-950/95 via-graphite-950/25 to-transparent" />
      <div className="absolute bottom-0 left-0 w-full p-5 md:p-6">
        <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-white/80 md:text-xs">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {project.location}
        </span>
        {project.illustration && <span className="text-xs text-white">Illustration</span>}
        <h3 className="mt-1 text-xl font-medium leading-tight tracking-tight text-white">
          {project.title}
        </h3>
      </div>
    </Link>
  );
}
