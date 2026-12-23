import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from "lucide-react";
import type { ProjectItem } from "@/types";
import { OptimizedImage } from "./OptimizedImage";
import { ProjectCard } from "./ProjectCard";

/** Keep every detail page linked in the static grid, with a separate full-image view. */
export function ProjectGallery({ items }: { items: ProjectItem[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);
  const project = index === null ? null : items[index];
  const step = (delta: number) => setIndex((i) => ((i ?? 0) + delta + items.length) % items.length);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {items.map((item, i) => (
          <div key={item.id} className="relative">
            <ProjectCard project={item} />
            <button
              type="button"
              aria-label={"Enlarge " + item.title}
              aria-haspopup="dialog"
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-graphite-950/45 text-white backdrop-blur-sm transition-colors hover:bg-graphite-950/80"
              onClick={() => {
                setIndex(i);
                dialog.current?.showModal();
              }}
            >
              <Expand size={17} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Project gallery"
        className="m-auto w-[min(94vw,64rem)] max-w-none overflow-y-auto rounded-xl bg-graphite-950 p-4 text-white backdrop:bg-graphite-950/85 sm:p-6"
        onClose={() => setIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(1);
          if (event.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <span className="ml-1 text-xs uppercase tracking-widest text-bronze-100">
            {project?.illustration ? "Illustration" : "Project gallery"} · {(index ?? 0) + 1} / {items.length}
          </span>
          <button className="gallery-control" aria-label="Close gallery" onClick={() => dialog.current?.close()}><X size={19} /></button>
        </div>
        {project && (
          <figure>
            <OptimizedImage
              src={project.imageUrl}
              width={960}
              height={600}
              sizes="(min-width: 1024px) 960px, 90vw"
              priority
              alt={project.illustration ? "Illustrative villa exterior" : project.title}
              className="h-[min(56svh,600px)] w-full object-contain"
            />
            <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div aria-live="polite">
                <Link to={"/projects/" + project.id} className="inline-flex items-center gap-2 text-lg font-semibold hover:underline">
                  {project.title} <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <p className="mt-1 text-sm text-white/80">{project.location}</p>
              </div>
              <div className="flex gap-2">
                <button className="gallery-control" aria-label="Previous project" onClick={() => step(-1)}><ArrowLeft size={20} /></button>
                <button className="gallery-control" aria-label="Next project" onClick={() => step(1)}><ArrowRight size={20} /></button>
              </div>
            </figcaption>
          </figure>
        )}
      </dialog>
    </>
  );
}
