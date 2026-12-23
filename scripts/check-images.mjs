import sharp from "sharp";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
const srcFiles = ["pages/Hero.tsx","pages/Commercial.tsx","pages/Home.tsx","pages/House.tsx","data.ts","config/servicePages.ts","config/business.ts","config/areas.ts","config/content.ts"];
const refs = new Set();
for (const f of srcFiles) {
  if(!existsSync(f)) continue;
  const t = readFileSync(f,"utf8");
  for (const m of t.matchAll(/["'`](\/[^"'`]+\.(?:jpg|jpeg|png|webp|avif|svg))["'`]/gi)) refs.add(m[1]);
}
const manifest = JSON.parse(readFileSync("config/imageManifest.json", "utf8"));
for (const [original, { base, widths }] of Object.entries(manifest)) {
  refs.add(original);
  for (const width of widths) {
    for (const ext of ["avif", "webp"]) refs.add(base + "-" + width + "." + ext);
  }
}
let missing=0, ok=0;
for (const r of [...refs].sort()) {
  const p = join("public", decodeURIComponent(r));
  if (existsSync(p)) { ok++; } else { console.log("MISSING:", r); missing++; }
}
console.log(`\nimage refs: ${refs.size}  ok: ${ok}  missing: ${missing}`);

if (missing) process.exitCode = 1;
const files = readdirSync("public", { recursive: true }).filter((f) => /\.(png|jpe?g|svg|webp|avif)$/i.test(f));
for (const file of files) {
  try {
    await sharp(join("public", file), { failOn: "error" }).resize(32).raw().toBuffer();
  } catch (err) {
    console.error("Cannot decode", file, err.message);
    process.exitCode = 1;
  }
}
console.log("Checked", files.length, "images including responsive derivatives.");
