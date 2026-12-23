import type { IncomingMessage, ServerResponse } from "node:http";
import { placeId } from "../config/googleMaps.js";

export const config = { runtime: "nodejs" };

// This endpoint serves exactly one shop. Do not accept a caller-supplied place or field mask.
const fields = "id,rating,userRatingCount,reviews,attributions";
const details = "https://places.googleapis.com/v1/places/" + placeId + "?languageCode=en";
let windowStart = 0;
let requests = 0;

function link(value: unknown, photo = false) {
  if (typeof value !== "string") return;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return;
    if (photo ? url.hostname.endsWith(".googleusercontent.com")
      : ["www.google.com", "maps.google.com", "maps.app.goo.gl"].includes(url.hostname)) return url.href;
  } catch { /* Omit invalid links. */ }
}

type Review = {
  rating?: number;
  originalText?: { text: string; languageCode: string };
  text?: { text: string; languageCode: string };
  relativePublishTimeDescription?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  googleMapsUri?: string;
};

function projectReview(review: Review) {
  const author = review.authorAttribution;
  const source = link(review.googleMapsUri);
  if (!author?.displayName || !source || !(review.rating >= 1 && review.rating <= 5)) return [];
  const text = review.originalText ?? review.text;
  return [{
    name: author.displayName,
    profile: link(author.uri),
    avatar: link(author.photoUri, true),
    source,
    rating: review.rating,
    text: text?.text,
    language: text?.languageCode,
    age: review.relativePublishTimeDescription,
  }];
}

type Provider = { provider?: string; providerUri?: string };
export type PlacesPanel = {
  rating: number;
  count: number;
  reviews: ReturnType<typeof projectReview>;
  providers: Provider[];
};

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  const end = (status: number) => { res.statusCode = status; res.end(); };
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return end(405);
  }
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!key) return end(204);
  if (req.headers["sec-fetch-site"] !== "same-origin" || req.headers["x-labbyak-reviews"] !== "1") return end(403);

  // Limit bursts on a warm instance. Also set a project quota in Google Cloud.
  if (Date.now() - windowStart >= 60000) {
    windowStart = Date.now();
    requests = 0;
  }
  if (++requests > 30) return end(429);

  try {
    const response = await fetch(details, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": fields },
      signal: AbortSignal.timeout(4500), redirect: "error", cache: "no-store",
    });
    if (!response.ok) return end(502);
    const place = await response.json();
    if (place.id !== placeId || typeof place.rating !== "number" || place.rating < 1 || place.rating > 5
      || !Number.isInteger(place.userRatingCount) || place.userRatingCount < 1) return end(204);
    const providers: Provider[] = place.attributions ?? [];
    const panel: PlacesPanel = {
      rating: place.rating,
      count: place.userRatingCount,
      providers: providers.map(({ provider, providerUri }) => ({
        provider, providerUri: typeof providerUri === "string" && /^https:\/\//i.test(providerUri) ? providerUri : undefined,
      })),
      reviews: (place.reviews ?? []).flatMap(projectReview),
    };
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify(panel));
  } catch {
    // Keep the static profile links available even when the provider is unavailable.
    return end(502);
  }
}
