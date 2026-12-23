import { Star } from "lucide-react";
import { business } from "@/config";

/** Link to current reviews without caching a rating or count. */
export function GoogleRatingBadge({
  variant = "dark",
  className = "",
}: {
  variant?: "light" | "dark";
  className?: string;
}) {
  const light = variant === "light";
  return (
    <a
      href={business.maps.reviewsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-2.5 rounded-full border px-4 py-2 ${
        light
          ? "border-white/25 bg-white/10 backdrop-blur-sm text-white"
          : "border-graphite-200 bg-white text-graphite-800 shadow-card"
      } ${className}`}
    >
      <Star className="h-4 w-4 text-bronze-400" aria-hidden="true" />
      <span className="text-sm font-medium">Read our Google reviews</span>
    </a>
  );
}
