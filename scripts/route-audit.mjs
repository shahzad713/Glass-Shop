// Audit generated HTML: node scripts/route-audit.mjs [dist-directory] > ROUTE_AUDIT.csv
// parse5/entities are already present in the locked SSG dependency tree.
// This is an offline audit; live HTTP responses and external URLs are not tested.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, extname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { googleLinks } from "../config/googleMaps.js";
import { parse } from "parse5";
import { decodeXML } from "entities";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = resolve(process.argv[2] || join(ROOT, "dist"));
const SITE = readFileSync(join(ROOT, "config/site.ts"), "utf8").match(/export const SITE_URL = "([^"]+)"/)?.[1];
if (!SITE || !existsSync(DIST)) {
  console.error("Route audit failed: production SITE_URL or built dist directory is missing.");
  process.exit(1);
}
const google = googleLinks("Labbyak Glass & Aluminium", "Bahria Town, Lahore");
const ORIGIN = new URL(SITE).origin;
const NOINDEX_ROUTES = new Set(["/404", "/privacy-policy"]);
const globalErrors = [];
const compact = (value) => String(value || "").replace(/\s+/g, " ").trim();
const attr = (node, name) => node.attrs?.find((a) => a.name === name)?.value;
const words = (value) => compact(value).toLowerCase().split(/[\s,]+/);
const content = (node) => node.nodeName === "#text" ? node.value : (node.childNodes || []).map(content).join("");
const descendants = (node) => [node, ...(node.childNodes || []).flatMap(descendants)];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : entry.isFile() && entry.name.endsWith(".html") ? [path] : [];
  });
}
function routeFor(file) {
  return ("/" + relative(DIST, file).replaceAll("\\", "/"))
    .replace(/\/index\.html$/, "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
}
function normalizeUrl(value, base = ORIGIN) {
  const url = new URL(value, base);
  return url.origin + (url.pathname === "/" ? "/" : url.pathname.replace(/\/$/, "")) + url.search + url.hash;
}
function documentFor(file) {
  const nodes = descendants(parse(readFileSync(file, "utf8")));
  return { nodes, ids: new Set(nodes.flatMap((node) => [attr(node, "id"), node.tagName === "a" ? attr(node, "name") : undefined]).filter(Boolean)) };
}
const documents = new Map();
const pages = walk(DIST).sort().map((file) => {
  const document = documentFor(file);
  documents.set(file, document);
  const route = routeFor(file);
  const head = document.nodes.find((node) => node.tagName === "head");
  const headNodes = head ? descendants(head) : [];
  const tags = (name) => headNodes.filter((node) => node.tagName === name);
  const titles = tags("title");
  const descriptions = tags("meta").filter((node) => attr(node, "name")?.toLowerCase() === "description");
  const canonicals = tags("link").filter((node) => words(attr(node, "rel")).includes("canonical"));
  const robotTags = tags("meta").filter((node) => ["robots", "googlebot"].includes(attr(node, "name")?.toLowerCase()));
  const robots = robotTags.map((node) => attr(node, "content") || "").join(", ");
  const h1s = document.nodes.filter((node) => node.tagName === "h1");
  const errors = [];
  const main = document.nodes.find((node) => node.tagName === "main");
  const headings = main ? descendants(main).filter((n) => /^h[1-6]$/.test(n.tagName)) : [];
  let lastLevel = 0;
  for (const heading of headings) {
    const level = Number(heading.tagName[1]);
    if (level > lastLevel + 1) errors.push("Heading skips a level at " + compact(content(heading)));
    lastLevel = level;
  }
  for (const img of document.nodes.filter((n) => n.tagName === "img")) {
    if (attr(img, "alt") === undefined) errors.push("Image missing alt attribute");
    if (!(Number(attr(img, "width")) > 0 && Number(attr(img, "height")) > 0)) errors.push("Image missing dimensions " + attr(img, "src"));
  }
  for (const [label, matches] of [["title", titles], ["meta description", descriptions], ["canonical", canonicals]]) {
    if (matches.length !== 1) errors.push("Expected one " + label + "; found " + matches.length);
  }
  if (h1s.length !== 1 || !compact(content(h1s[0] || {}))) errors.push("Expected one nonempty H1; found " + h1s.length);
  if (robotTags.filter((node) => attr(node, "name")?.toLowerCase() === "robots").length !== 1) errors.push("Expected one robots meta tag");
  const social = tags("meta").filter((node) => attr(node, "property") === "og:url");
  if (social.length !== 1 || attr(social[0], "content") !== attr(canonicals[0] || {}, "href")) errors.push("Social URL must match canonical");
  const robotWords = words(robots);
  const noindex = robotWords.includes("noindex") || robotWords.includes("none");
  if (noindex !== NOINDEX_ROUTES.has(route)) errors.push("Expected " + (NOINDEX_ROUTES.has(route) ? "noindex" : "index") + " robots directive");
  if (!robotWords.includes(noindex ? "noindex" : "index")) errors.push("Missing explicit index/noindex directive");
  if (!robotWords.includes("follow") || robotWords.includes("nofollow") || robotWords.includes("none")) errors.push("Expected follow robots directive");
  if (robotWords.includes("index") && noindex) errors.push("Conflicting index/noindex directives");
  const title = compact(content(titles[0] || {}));
  const description = compact(attr(descriptions[0] || {}, "content"));
  const canonical = attr(canonicals[0] || {}, "href") || "";
  if (!title) errors.push("Empty title");
  if (!description) errors.push("Empty meta description");
  try {
    const url = new URL(canonical);
    if (url.origin !== ORIGIN || url.search || url.hash || normalizeUrl(url.href) !== normalizeUrl(route, ORIGIN)) {
      errors.push("Canonical must match this route on the production origin");
    }
  } catch { errors.push("Canonical must be an absolute URL"); }
  return { file, route, document, title, description, canonical, robots, noindex,
    h1: compact(content(h1s[0] || {})), errors, brokenLinks: new Set(), brokenImages: new Set(), schemaTypes: new Set() };
});
if (!pages.length) globalErrors.push("No generated HTML pages found");
for (const route of ["/", ...NOINDEX_ROUTES]) {
  if (!pages.some((page) => page.route === route)) globalErrors.push("Missing built route " + route);
}
for (const key of ["route", "title", "description", "canonical", "h1"]) {
  const groups = new Map();
  for (const page of pages) {
    let value = compact(page[key]);
    if (key === "canonical" && value) {
      try { value = normalizeUrl(value); } catch { /* Already reported above. */ }
    }
    if (!value) continue;
    const group = groups.get(value) || [];
    group.push(page);
    groups.set(value, group);
  }
  for (const group of groups.values()) {
    if (group.length > 1) group.forEach((page) => page.errors.push("Duplicate " + key + ": " + group.filter((other) => other !== page).map((other) => other.route).join(", ")));
  }
}

function internalFile(url) {
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return null; }
  const candidate = resolve(DIST, "." + pathname);
  const within = relative(DIST, candidate);
  if (within.startsWith("..") || isAbsolute(within)) return null;
  return [candidate, candidate + ".html", join(candidate, "index.html")]
    .find((path) => existsSync(path) && statSync(path).isFile()) || null;
}
function checkReference(page, value, kind, label) {
  const broken = kind === "image" ? page.brokenImages : page.brokenLinks;
  const fail = (reason) => broken.add(label + ": " + (value || "(empty)") + " (" + reason + ")");
  if (typeof value !== "string" || !value.trim()) return fail("empty URL");
  let url;
  try { url = new URL(value, new URL(page.route, ORIGIN)); } catch { return fail("invalid URL"); }
  if (!["http:", "https:"].includes(url.protocol)) return;
  if (url.hostname.replace(/^www\./, "") !== new URL(ORIGIN).hostname.replace(/^www\./, "")) return;
  if (url.origin !== ORIGIN) fail("noncanonical internal origin");
  const target = internalFile(url);
  if (!target) return fail("file not found");
  if (kind === "image" && [".html", ".js", ".css"].includes(extname(target).toLowerCase())) fail("image resolves to a non-image file");
  if (url.hash && [".html", ".svg"].includes(extname(target).toLowerCase())) {
    let fragment;
    try { fragment = decodeURIComponent(url.hash.slice(1)).split(":~:text=")[0]; } catch { return fail("invalid fragment encoding"); }
    if (!fragment || fragment === "top") return;
    if (!documents.has(target)) documents.set(target, documentFor(target));
    if (!documents.get(target).ids.has(fragment)) fail("missing fragment #" + fragment);
  }
}
// URL/descriptor candidates; commas within a data URL are kept intact.
function checkSrcset(page, srcset, label) {
  let rest = srcset.trim();
  if (!rest) page.brokenImages.add(label + ": empty srcset");
  while (rest) {
    rest = rest.replace(/^[\s,]+/, "");
    if (!rest) break;
    const url = rest.match(/^\S+/)?.[0] || "";
    rest = rest.slice(url.length);
    if (url.endsWith(",")) {
      checkReference(page, url.replace(/,+$/, ""), "image", label);
      continue;
    }
    const comma = rest.indexOf(",");
    const descriptor = (comma < 0 ? rest : rest.slice(0, comma)).trim();
    rest = comma < 0 ? "" : rest.slice(comma + 1);
    if (descriptor && !/^(?:[1-9]\d*w|(?:\d+(?:\.\d+)?|\.\d+)x)$/.test(descriptor)) {
      page.brokenImages.add(label + ": invalid descriptor '" + descriptor + "' for " + url);
    }
    checkReference(page, url, "image", label);
  }
}
const knownTypes = new Set([
  "HomeAndConstructionBusiness", "LocalBusiness", "Organization", "WebSite",
  "BreadcrumbList", "ListItem", "Service", "FAQPage", "Question", "Answer",
  "PostalAddress", "City", "CreativeWork", "Place", "ImageObject",
]);
const hasType = (node, type) => [node?.["@type"]].flat().includes(type);
const nonempty = (value) => typeof value === "string" && Boolean(value.trim());
function validateSchema(page, node) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) return node.forEach((item) => validateSchema(page, item));
  const types = node["@type"] === undefined ? [] : [node["@type"]].flat();
  if (node["@type"] !== undefined && (!types.length || types.some((type) => !nonempty(type)))) page.errors.push("JSON-LD contains invalid @type");
  for (const type of types) {
    page.schemaTypes.add(String(type));
    if (!knownTypes.has(type)) page.errors.push("Unsupported JSON-LD type: " + type);
  }
  if ("aggregateRating" in node || "review" in node || hasType(node, "Review") || hasType(node, "AggregateRating")) {
    page.errors.push("Rating/review schema is forbidden: no verified eligible rating source is configured");
  }
  if (hasType(node, "LocalBusiness")) {
    if (node.hasMap !== google.placeUrl || !Array.isArray(node.sameAs) ||
        !node.sameAs.includes(google.profileUrl) || !node.sameAs.includes(google.placeUrl)) {
      page.errors.push("Business identity does not link to its verified profile and map");
    }
    for (const field of ["@id", "name", "url", "telephone", "email", "logo", "image"]) {
      if (!nonempty(node[field])) page.errors.push("Business schema missing " + field);
    }
    if (!/^\+\d{7,15}$/.test(node.telephone || "")) page.errors.push("Business schema telephone must use international format");
    if (!hasType(node.address, "PostalAddress")) page.errors.push("Business schema requires PostalAddress");
    for (const field of ["streetAddress", "addressLocality", "addressRegion", "addressCountry"]) {
      if (!nonempty(node.address?.[field])) page.errors.push("Business address missing " + field);
    }
    if (node["@id"] !== ORIGIN + "/#localbusiness") page.errors.push("Unexpected business ID");
    if (!node.areaServed) page.errors.push("Business schema missing areaServed");
  }
  if (hasType(node, "BreadcrumbList")) {
    const items = node.itemListElement;
    if (!Array.isArray(items) || items.length < 2) page.errors.push("BreadcrumbList requires at least two items");
    else items.forEach((item, index) => {
      if (!hasType(item, "ListItem") || item.position !== index + 1 || !nonempty(item.name)) {
        page.errors.push("Invalid breadcrumb item " + (index + 1) + ": require ListItem, sequential position and name");
      }
      const value = typeof item.item === "string" ? item.item : item.item?.["@id"];
      try {
        const url = new URL(value);
        if (url.origin !== ORIGIN || !internalFile(url)) throw new Error();
        if (index === items.length - 1 && normalizeUrl(url.href) !== normalizeUrl(page.route, ORIGIN)) throw new Error();
      } catch { page.errors.push("Invalid breadcrumb item URL at position " + (index + 1)); }
    });
  }
  if (hasType(node, "Service") && (!nonempty(node.name) || !nonempty(node.description) || !nonempty(node.url) || node.provider?.["@id"] !== ORIGIN + "/#localbusiness")) {
    page.errors.push("Service schema requires name, description, url and provider @id");
  }
  if (hasType(node, "WebSite") && (!nonempty(node.name) || !nonempty(node.url) || !node.publisher?.["@id"])) {
    page.errors.push("WebSite schema requires name, url and publisher @id");
  }
  if (hasType(node, "FAQPage")) {
    if (!Array.isArray(node.mainEntity) || !node.mainEntity.length) page.errors.push("FAQPage requires questions");
    else node.mainEntity.forEach((question) => {
      if (!hasType(question, "Question") || !nonempty(question.name) || !hasType(question.acceptedAnswer, "Answer") || !nonempty(question.acceptedAnswer.text)) {
        page.errors.push("FAQPage question requires name and acceptedAnswer text");
      }
    });
  }
  for (const field of ["image", "logo", "url"]) {
    for (const value of [node[field]].flat().filter((value) => typeof value === "string")) {
      checkReference(page, value, field === "url" ? "link" : "image", "JSON-LD " + field);
    }
  }
  Object.values(node).forEach((value) => validateSchema(page, value));
}
for (const page of pages) {
  for (const node of page.document.nodes) {
    if (!node.tagName) continue;
    const href = attr(node, "href");
    if (href !== undefined) checkReference(page, href, node.tagName === "image" ? "image" : "link", node.tagName + " href");
    const src = attr(node, "src");
    if (src !== undefined) checkReference(page, src, ["img", "source", "image"].includes(node.tagName) ? "image" : "link", node.tagName + " src");
    if (node.tagName === "img" && src === undefined && attr(node, "srcset") === undefined) page.brokenImages.add("img has neither src nor srcset");
    for (const attribute of ["srcset", "imagesrcset"]) {
      if (attr(node, attribute) !== undefined) checkSrcset(page, attr(node, attribute), node.tagName + " " + attribute);
    }
    if (node.tagName === "meta" && ["og:image", "twitter:image"].includes(attr(node, "property") || attr(node, "name"))) {
      checkReference(page, attr(node, "content"), "image", "social image");
    }
    if (node.tagName === "script" && attr(node, "type")?.toLowerCase() === "application/ld+json") {
      try {
        const schema = JSON.parse(content(node));
        const roots = Array.isArray(schema) ? schema : [schema];
        if (!roots.length || roots.some((root) => !root || typeof root !== "object" || (!root["@type"] && !Array.isArray(root["@graph"])))) {
          page.errors.push("JSON-LD root must contain @type or @graph");
        }
        roots.forEach((root) => {
          if (root?.["@context"] !== "https://schema.org") page.errors.push("JSON-LD root requires https://schema.org context");
        });
        validateSchema(page, schema);
      } catch (error) { page.errors.push("Invalid JSON-LD: " + error.message); }
    }
  }
  if (!page.noindex && page.route !== "/" && !pages.some((source) =>
    !source.noindex && source !== page && source.document.nodes.some((node) => {
      if (node.tagName !== "a") return false;
      try { return new URL(attr(node, "href"), source.canonical).pathname === page.route; }
      catch { return false; }
    })
  )) page.errors.push("No incoming crawlable links");
  if (["/", "/contact"].includes(page.route)) {
    const hrefs = new Set(page.document.nodes.filter((n) => n.tagName === "a").map((n) => attr(n, "href")));
    for (const key of ["profileUrl", "placeUrl", "directionsUrl", "reviewsUrl", "writeUrl"]) {
      if (!hrefs.has(google[key])) page.errors.push("Missing profile action " + key);
    }
  }
  if (page.route.endsWith("-lahore") && page.route !== "/service-areas-lahore" && !page.schemaTypes.has("Service")) {
    page.errors.push("Missing service schema");
  }
  if (!page.noindex && !page.schemaTypes.has("LocalBusiness")) page.errors.push("Indexable page missing LocalBusiness schema");
  if (!page.noindex && page.route !== "/" && !page.schemaTypes.has("BreadcrumbList")) page.errors.push("Indexable inner page missing BreadcrumbList schema");
  if (page.route === "/" && !page.schemaTypes.has("WebSite")) page.errors.push("Homepage missing WebSite schema");
}
// Require exactly the canonical URLs of generated, indexable documents.
const sitemapPath = join(DIST, "sitemap.xml");
if (!existsSync(sitemapPath)) globalErrors.push("Missing built sitemap.xml");
else {
  const xml = readFileSync(sitemapPath, "utf8");
  if (!/<urlset\b[^>]*xmlns=["']http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9["']/.test(xml) || !/<\/urlset>\s*$/.test(xml)) globalErrors.push("Invalid sitemap urlset envelope");
  const sitemapUrls = new Set();
  const entries = [...xml.matchAll(/<loc\b[^>]*>([\s\S]*?)<\/loc>/g)];
  if (!entries.length) globalErrors.push("Sitemap contains no URLs");
  for (const [, raw] of entries) {
    const value = decodeXML(raw.trim());
    try {
      const url = new URL(value);
      const normalized = normalizeUrl(url.href);
      if (url.origin !== ORIGIN || url.search || url.hash) globalErrors.push("Noncanonical sitemap URL: " + value);
      if (sitemapUrls.has(normalized)) globalErrors.push("Duplicate sitemap URL: " + value);
      sitemapUrls.add(normalized);
      const page = pages.find((candidate) => normalizeUrl(candidate.route, ORIGIN) === normalized);
      if (!page) globalErrors.push("Sitemap URL has no generated HTML: " + value);
      else if (page.noindex) page.errors.push("Noindex page is included in sitemap");
    } catch { globalErrors.push("Invalid sitemap URL: " + value); }
  }
  for (const page of pages) {
    if (!page.noindex && !sitemapUrls.has(normalizeUrl(page.route, ORIGIN))) page.errors.push("Indexable page missing from sitemap");
  }
}
const rows = [["URL", "Status", "Indexable", "Title", "MetaDescription", "H1", "Canonical", "Robots", "Schema", "BrokenLinks", "BrokenImages", "Notes"]];
for (const page of pages) {
  const notes = [...new Set([...page.errors, ...page.brokenLinks, ...page.brokenImages])];
  rows.push([
    page.route, page.route === "/404" ? "404 template; HTTP untested" : "HTML present; HTTP untested",
    page.noindex ? "No" : "Yes", page.title, page.description, page.h1,
    page.canonical, page.robots, [...page.schemaTypes].sort().join(" "),
    page.brokenLinks.size, page.brokenImages.size, notes.join("; ") || "PASS (static checks)",
  ]);
}
if (globalErrors.length) rows.push(["[build]", "FAIL", "", "", "", "", "", "", "", "", "", globalErrors.join("; ")]);
process.stdout.write(rows.map((row) => row.map((cell) => '"' + String(cell).replaceAll('"', '""') + '"').join(",")).join("\n") + "\n");
const failed = globalErrors.length + pages.reduce((count, page) => count + page.errors.length + page.brokenLinks.size + page.brokenImages.size, 0);
console.error("Route audit: " + pages.length + " generated pages, " + pages.filter((page) => !page.noindex).length + " indexable, " + failed + " violation(s). HTTP responses and external URLs were not tested.");
process.exitCode = failed ? 1 : 0;
