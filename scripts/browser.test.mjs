// Run after npm run build. All contact POSTs and external traffic are intercepted.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { chromium } from "playwright";
import { preview } from "vite";
import { googleLinks } from "../config/googleMaps.js";
import { areasPath, commercialPath, commercialService, housePath, houseQuote, houseService } from "../config/quotation.js";

const canonical = "https://www.labbyakglass.com";
const live = process.env.CHECK_PRODUCTION === "1";
const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

await test("production pages and enquiries", async (t) => {
  const server = live ? null : await preview({
    appType: "mpa",
    preview: { host: "127.0.0.1", port: 0, open: false },
  });
  if (server) t.after(() => server.close());
  const origin = live ? canonical : "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const issues = [];
  const submissions = [];
  const context = await browser.newContext({
    baseURL: origin, reducedMotion: "reduce", viewport: { width: 390, height: 844 }, serviceWorkers: "block",
  });
  await context.route("**/*", async (route) => {
    const req = route.request();
    if (req.url() === origin + "/api/contact" && req.method() === "POST") {
      submissions.push(req.postDataJSON());
      await wait(160);
      return submissions.length === 1
        ? route.fulfill({ status: 502, json: { error: "Offline delivery failure" } })
        : route.fulfill({ status: 200, json: { ok: true } });
    }
    if (req.url() === origin + "/api/google-reviews") return route.fulfill({ status: 204 });
    if (new URL(req.url()).origin !== origin || req.method() !== "GET") return route.abort();
    return route.continue();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.setDefaultNavigationTimeout(30000);
  page.on("pageerror", (err) => issues.push(err.message));
  page.on("console", (line) => {
    if (/hydration|Minified React error|Invalid regular expression/i.test(line.text())) issues.push(line.text().slice(0, 280));
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && ["script", "image", "stylesheet"].includes(response.request().resourceType())) {
      issues.push(response.status() + " " + response.url());
    }
  });
  const fits = async () => {
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(overflow <= 1, page.url() + " overflows by " + overflow + "px");
  };
  async function checkPage(path, reload = false) {
    if (live) await wait(350);
    const res = reload ? await page.reload() : await page.goto(path);
    assert.equal(res.status(), 200, path);
    assert.equal(res.url(), origin + path);
    assert.doesNotMatch(res.headers()["x-robots-tag"] ?? "", /noindex|none/i);
    const html = await res.text();
    await page.waitForTimeout(100);
    const [ssg, rendered] = await page.evaluate((source) => {
      const snapshot = (doc) => {
        // A scripting-enabled browser keeps <noscript> markup as literal text.
        const main = doc.querySelector("main")?.cloneNode(true);
        main?.querySelectorAll("noscript").forEach((el) => el.remove());
        const all = (sel) => [...doc.querySelectorAll(sel)];
        const texts = (sel) => all(sel).map((el) => el.textContent.trim());
        return {
          title: texts("title"), heading: texts("main h1"),
          description: all("meta[name=description]").map((el) => el.content),
          canonical: all("link[rel=canonical]").map((el) => el.href),
          robots: all("meta[name=robots]").map((el) => el.content),
          schema: texts("script[type='application/ld+json']").map((s) => JSON.parse(s)["@type"]).sort(),
          links: all("main a[href]").length, body: main?.textContent.trim().replace(/\s+/g, " "),
        };
      };
      return [snapshot(new DOMParser().parseFromString(source, "text/html")), snapshot(document)];
    }, html);
    for (const data of [ssg, rendered]) {
      assert.deepEqual(data.canonical, [canonical + path], path);
      assert.deepEqual(data.robots, ["index, follow"], path);
      for (const key of ["title", "heading", "description"]) assert.ok(data[key].length === 1 && data[key][0], path + " " + key);
      assert.ok(data.body?.length > 100 && data.links && data.schema.includes("LocalBusiness"), path);
    }
    assert.deepEqual(rendered, ssg, path);
    await fits();
  }

  await t.test("every sitemap entry has matching initial and rendered content", async () => {
    assert.ok(paths.length && paths.includes(housePath) && paths.includes("/projects/p1"));
    assert.equal(new Set(paths).size, paths.length);
    const xml = await context.request.get(origin + "/sitemap.xml");
    assert.equal(xml.status(), 200);
    assert.equal((await xml.text()).replaceAll("\r", ""), sitemap.replaceAll("\r", ""));
    const robots = await context.request.get(origin + "/robots.txt");
    assert.ok((await robots.text()).includes("Sitemap: " + canonical + "/sitemap.xml"));
    for (const path of paths) await checkPage(path);
  });

  await t.test("direct loads, refreshes and real 404s", async () => {
    for (const path of ["/", "/about", "/services", areasPath, commercialPath, housePath, "/projects", "/projects/p1", "/products",
      "/team", "/contact", "/aluminium-windows-lahore"]) {
      await page.goto(path);
      await checkPage(path, true);
    }
    for (const path of ["/projects/p15", "/unknown-test-route"]) {
      assert.equal((await page.goto(path)).status(), 404);
    }
    await page.goto("/privacy-policy");
    assert.match(await page.locator("meta[name=robots]").getAttribute("content"), /noindex/);
  });

  await t.test("team portraits match the published order and labels on mobile and desktop", async () => {
    const names = ["Asif Munir", "Tanzeel Ahmad", "Abrar Hussain", "Shahzad Munir", "Yasir Munir", "Shakeel Ahmad"];
    for (const width of [360, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/team");
      const cards = page.locator("main article");
      assert.deepEqual(await cards.locator("h2").allTextContents(), names);
      for (const [i, name] of names.entries()) {
        const portrait = cards.nth(i).locator("picture img");
        await portrait.scrollIntoViewIfNeeded();
        const photo = await portrait.evaluate(async (img) => {
          await img.decode();
          return { alt: img.alt, path: new URL(img.currentSrc).pathname, ratio: img.clientWidth / img.clientHeight };
        });
        const slug = name.toLowerCase().replaceAll(" ", "-");
        assert.ok(photo.path.startsWith("/images/team/portraits/optimized/" + slug + "-"), photo.path);
        assert.ok(photo.alt.startsWith(name + " "), photo.alt);
        assert.ok(Math.abs(photo.ratio - 4 / 3) < 0.01, name);
      }
      await fits();
      if (process.env.SCREEN_DIR) {
        // Fit the whole grid below the fixed navigation for the saved preview.
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        await page.setViewportSize({ width, height });
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await page.locator("main section").first().screenshot({
          animations: "disabled", path: join(process.env.SCREEN_DIR, "team" + width + ".png"),
        });
      }
    }
  });

  await page.addInitScript(() => {
    window.events = [];
    window.consent = true;
    window.labbyakAnalytics = {
      hasConsent: () => window.consent,
      track: (event) => window.events.push(event),
    };
    document.addEventListener("click", (event) => {
      if (event.target.closest('a[href^="tel:"],a[target="_blank"]')) event.preventDefault();
    });
  });
  const events = () => page.evaluate(() => window.events);
  const service = page.locator("#service");
  const submit = page.locator('form button[type="submit"]');
  const go = async (path) => {
    await page.goto(path);
    await page.waitForTimeout(250);
    await fits();
  };
  const selected = async (expected) => {
    await page.waitForFunction((value) => document.querySelector("#service")?.value === value, expected);
    assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"), canonical + "/contact");
    assert.equal(await page.locator('[name="size"]').isVisible(), expected === houseService);
  };
  for (const width of [360, 390, 1440]) {
    await t.test("navigation, keyboard and layout at " + width + "px", async () => {
      await page.setViewportSize({ width, height: width === 360 ? 760 : 900 });
      await go("/");
      if (width < 1280) {
        const toggle = page.getByRole("button", { name: "Open menu" });
        await toggle.press("Enter");
        await page.waitForSelector("#mobile-navigation a:focus");
        await page.keyboard.press("Escape");
        assert.equal(await toggle.evaluate((el) => el === document.activeElement), true);
      }
      await page.getByText("Request a whole-house quote", { exact: true }).press("Enter");
      await page.waitForURL(origin + housePath);
      await fits();
      await page.locator('main a[href="/projects/p11"]').click();
      await page.waitForURL("**/projects/p11");
      await fits();
      await page.getByText("Request a similar project").click();
      await page.waitForURL(origin + houseQuote);
      await selected(houseService);
      await fits();
      await page.locator("#name").focus();
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement.id), "phone");
      if (width < 1280) {
        const bar = page.locator(".mobile-contact-actions");
        assert.equal(await bar.evaluate((el) => getComputedStyle(el).position), "static");
        assert.ok((await bar.boundingBox()).y > (await page.locator("#message").boundingBox()).y);
      }
      await page.goBack();
      await page.waitForURL("**/projects/p11");
      if (process.env.SCREEN_DIR) {
        for (const [label, path] of [["home", "/"], ["house", housePath], ["quote", houseQuote]]) {
          await go(path);
          await page.screenshot({ path: join(process.env.SCREEN_DIR, label + width + ".png") });
        }
      }
    });
  }

  await t.test("design examples and accessible gallery on mobile and desktop", async () => {
    for (const width of [360, 1440]) {
      await page.setViewportSize({ width, height: width === 360 ? 760 : 900 });
      await go("/");
      const hero = page.locator(".hero-photo");
      const decoded = (img) => img.evaluate(async (el) => {
        await el.decode();
        return el.currentSrc;
      });
      assert.match(await decoded(hero), /residential-glazing/);
      await page.getByRole("button", { name: "Next design" }).press("Enter");
      await page.waitForSelector('.hero-photo[alt*="sliding"]');
      assert.match(await decoded(hero), /aluminium-sliding-windows/);
      await page.getByRole("button", { name: "Previous design" }).click();
      await page.waitForSelector('.hero-photo[alt*="villa"]');
      await page.getByText("See residential projects", { exact: true }).first().click();
      await page.waitForURL("**/projects#residential");
      const expand = page.locator('#residential button[aria-haspopup=dialog]').first();
      await expand.press("Enter");
      const viewer = page.getByRole("dialog", { name: "Project gallery" });
      await viewer.waitFor();
      const link = viewer.getByRole("link");
      const href = await link.getAttribute("href");
      assert.match(href, /^\/projects\/p\d+$/);
      await decoded(viewer.locator("img"));
      await page.keyboard.press("ArrowRight");
      await viewer.locator('a:not([href="' + href + '"])').waitFor();
      await decoded(viewer.locator("img"));
      await fits();
      if (process.env.SCREEN_DIR) await page.screenshot({ path: join(process.env.SCREEN_DIR, "viewer" + width + ".png") });
      await viewer.getByRole("button", { name: "Previous project" }).click();
      assert.equal(await link.getAttribute("href"), href);
      await page.keyboard.press("Escape");
      await viewer.waitFor({ state: "hidden" });
      assert.equal(await expand.evaluate((el) => el === document.activeElement), true);
    }
  });

  await t.test("repair WhatsApp, windows call and commercial quote", async () => {
    await go("/glass-repair-lahore");
    const wa = page.locator('main a[href^="https://wa.me/"]').first();
    const url = new URL(await wa.getAttribute("href"));
    assert.equal(url.pathname, "/923020999713");
    assert.match(url.searchParams.get("text"), /Area:.*damage/);
    assert.doesNotMatch(url.searchParams.get("text"), /kanal/);
    await wa.click();
    assert.deepEqual(await events(), [{ name: "click_whatsapp", page_type: "service", placement: "content", service: "glass-repair-lahore" }]);
    await go("/aluminium-windows-lahore");
    const call = page.locator('main a[href="tel:+923020999713"]').first();
    await call.click();
    await page.evaluate(() => { window.consent = false; });
    await call.click();
    assert.deepEqual(await events(), [{ name: "click_call", page_type: "service", placement: "content", service: "aluminium-windows-lahore" }]);
    await go("/glass-shop-front-lahore");
    await page.locator('main a[href*="contact?service="]').first().click();
    await selected("a glass shop front");
    await go("/contact?service=invalid");
    await selected("");
  });

  await t.test("mock submission, retry, duplicate guard, consent and safe events", async () => {
    await page.setViewportSize({ width: 360, height: 760 });
    await go(houseQuote);
    await selected(houseService);
    assert.equal(await page.locator(".mobile-contact-actions a").last().getAttribute("href"), houseQuote);
    const draft = new URL(await page.locator('form a[href^="https://wa.me/"]').getAttribute("href"));
    assert.equal(draft.pathname, "/923020999713");
    assert.match(draft.searchParams.get("text"), /whole-house.*kanal.*stage/);
    await submit.click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "name");
    await page.fill("#name", "Offline Example");
    await page.fill("#phone", "123");
    await page.fill("#message", "Private request");
    await submit.click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "phone");
    assert.equal(submissions.length, 0);
    await page.fill("#phone", "+1 (202) 555-0100");
    await page.fill("#area", "Example only");
    for (const [key, value] of Object.entries({ size: "1 kanal", stage: "Renovation", start: "Later", drawings: "Yes" })) {
      await page.selectOption('[name="' + key + '"]', value);
    }
    await page.fill('[name="units"]', "3");
    for (const scope of ["Doors", "Railings"]) await page.getByLabel(scope, { exact: true }).check();
    await submit.evaluate((button) => { button.click(); button.click(); });
    await page.waitForSelector("#quote-error:focus");
    assert.equal(submissions.length, 1);
    assert.equal(await page.inputValue("#message"), "Private request");
    assert.equal(await page.inputValue('[name="size"]'), "1 kanal");
    await submit.click();
    await page.waitForSelector("#quote-success:focus");
    assert.equal(submissions.length, 2);
    assert.deepEqual(submissions[0], submissions[1]);
    assert.deepEqual(submissions[1], {
      name: "Offline Example", phone: "+1 (202) 555-0100", email: "", area: "Example only", company: "",
      message: "Private request", service: houseService, size: "1 kanal", stage: "Renovation",
      scope: ["Doors", "Railings"], start: "Later", drawings: "Yes", units: "3",
    });
    assert.deepEqual(await events(), [
      { name: "quote_start", page_type: "contact", service: "whole-house" },
      { name: "quote_error", error_class: "delivery" },
      { name: "generate_lead", service: "whole-house", project_type: "residential", size_band: "1_kanal", stage: "renovation" },
    ]);
    await page.getByText("Send another message").click();
    await page.evaluate(() => { window.consent = false; });
    await service.selectOption("glass repair");
    assert.equal(await page.locator(".mobile-contact-actions a").last().getAttribute("href"), "/contact?service=glass-repair-lahore#quote-form");
    await page.fill("#name", "Second Example");
    await page.fill("#phone", "2025550100");
    await page.fill("#message", "Repair quotation");
    await submit.click();
    await page.waitForSelector("#quote-success");
    assert.equal(submissions.length, 3);
    assert.equal(submissions[2].service, "glass repair");
    assert.ok(!("size" in submissions[2]) && !("scope" in submissions[2]));
    assert.equal((await events()).length, 3);
  });
  await t.test("Lahore visit planning, optional coverage and commercial BOQ on small and large screens", async () => {
    for (const width of [320, 360, 390, 1440]) {
      await page.setViewportSize({ width, height: width < 400 ? 800 : 920 });
      for (const [path, name] of [[areasPath, "areas"], [commercialPath, "commercial"]]) {
        await go(path);
        await page.evaluate(() => document.fonts.ready);
        await fits();
        if (process.env.SCREEN_DIR) await page.screenshot({ path: join(process.env.SCREEN_DIR, name + width + ".png") });
      }
      const draft = new URL(await page.locator('main a[href^="https://wa.me/"]').first().getAttribute("href"));
      assert.match(draft.searchParams.get("text"), /commercial glazing.*BOQ/i);
      await page.getByText("Request a commercial quote", { exact: true }).click();
      await selected(commercialService);
      await page.waitForSelector("#boq-guidance");
      await page.getByText("Request a commercial quotation", { exact: true }).waitFor();
      assert.equal(await service.evaluate((el) => {
        const ctx = document.createElement("canvas").getContext("2d");
        const style = getComputedStyle(el);
        ctx.font = style.fontSize + " " + style.fontFamily;
        const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 24;
        return ctx.measureText(el.selectedOptions[0].textContent).width <= room;
      }), true, "commercial label must fit at " + width + "px");
      await fits();
      await go(areasPath);
      const area = page.getByLabel("Area or society");
      const work = page.getByLabel("Work needed");
      await area.selectOption("Canal Garden");
      await page.getByText(/check whether a visit is possible/).waitFor();
      assert.equal(await page.locator('script[type="application/ld+json"]').evaluateAll((tags) =>
        tags.some((el) => el.textContent.includes("Canal Garden"))), false);
      await area.selectOption("DHA Lahore");
      await work.selectOption("whole-house");
      await page.getByText("Continue to quotation").click();
      await selected(houseService);
      assert.equal(await page.inputValue("#area"), "DHA Lahore");
      await page.fill("#area", "Other city");
      await service.selectOption(commercialService);
      assert.equal(await page.inputValue("#area"), "Other city");
      await fits();
    }
    await go("/contact?area=untrusted&service=invalid");
    assert.equal(await page.inputValue("#area"), "");
  });

  await t.test("verified profile, live content fallback, GBP attribution and commercial lead", async () => {
    const landing = "/?utm_source=google&utm_medium=organic&utm_campaign=gbp";
    const google = googleLinks("Labbyak Glass & Aluminium", "Bahria Town, Lahore");
    await go(landing);
    const profile = page.locator("#google-reviews");
    await profile.scrollIntoViewIfNeeded();
    assert.equal(await page.locator("link[rel=canonical]").getAttribute("href"), canonical + "/");
    const schema = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((s) => JSON.parse(s));
    const entity = schema.find((s) => s["@type"] === "LocalBusiness");
    assert.ok(entity.sameAs.includes(google.profileUrl));
    assert.equal(entity.hasMap, google.placeUrl);
    assert.equal(entity.aggregateRating, undefined);
    assert.equal(new URL(google.writeUrl).searchParams.get("placeid"), google.placeId);
    assert.equal(new URL(google.directionsUrl).searchParams.get("destination_place_id"), google.placeId);
    assert.equal(new URL(entity.hasMap).searchParams.get("query_place_id"), "ChIJoYH72u9VGDkR7vsklhvroBE");
    for (const [label, href] of [
      ["Get directions", google.directionsUrl], ["Google Maps", google.placeUrl],
      ["Read our Google reviews", google.reviewsUrl], ["Write a review", google.writeUrl],
    ]) {
      const button = profile.getByRole("link", { name: label, exact: true }).first();
      assert.equal(await button.getAttribute("href"), href);
      await button.click();
    }
    await page.locator("footer").getByText("Google Business Profile", { exact: true }).click();
    assert.deepEqual((await events()).map((e) => e.name), [
      "gbp_visit", "click_directions", "click_maps", "click_read_reviews", "click_write_review", "click_google_profile",
    ]);
    assert.ok((await events()).every((e) => e.source === "gbp"));
    await page.locator('main a[href="' + commercialPath + '"]').first().click();
    await page.getByText("Request a commercial quote", { exact: true }).click();
    await selected(commercialService);
    await page.fill("#name", "Private business");
    await page.fill("#phone", "2025550100");
    await page.fill("#message", "Private BOQ");
    await submit.click();
    await page.waitForSelector("#quote-success");
    assert.equal(submissions.at(-1).service, commercialService);
    const log = await events();
    assert.equal(log.filter((e) => e.name === "generate_lead").length, 1);
    assert.deepEqual(log.at(-1), { name: "generate_lead", service: "commercial", project_type: "commercial",
      source: "gbp", size_band: "unknown", stage: "unknown" });
    assert.doesNotMatch(JSON.stringify(log), /Private|BOQ|202555|https:|utm_|@/);
    await go("/?utm_source=google&utm_medium=organic&utm_campaign=other");
    assert.deepEqual(await events(), []);
    await page.evaluate(() => { window.consent = false; });
    await profile.getByText("Get directions").click();
    assert.deepEqual(await events(), []);
  });

  await t.test("visitor sees attributed results only when the reviews API is available", async () => {
    await page.setViewportSize({ width: 360, height: 820 });
    let reviewCalls = 0;
    await page.route("**/api/google-reviews", (route) => {
      reviewCalls++;
      return route.fulfill({ json: { rating: 3, count: 2, providers: [], reviews: [{
        name: "Test author", source: "https://www.google.com/maps/reviews/example",
        profile: "https://www.google.com/maps/contrib/example", text: "Test-only <markup>", rating: 1,
      }] } });
    });
    await go("/");
    assert.equal(reviewCalls, 0);
    const panel = page.locator("#google-reviews");
    await panel.scrollIntoViewIfNeeded();
    await panel.getByText("Test-only <markup>", { exact: true }).waitFor();
    assert.equal(await panel.locator("article").count(), 1);
    assert.equal(await panel.locator("article a").count(), 2);
    assert.equal(reviewCalls, 1);
    await fits();
    await page.unroute("**/api/google-reviews");
    await page.route("**/api/google-reviews", (route) => route.fulfill({ status: 502 }));
    await go("/");
    await panel.scrollIntoViewIfNeeded();
    await panel.getByText("Read our Google reviews", { exact: true }).waitFor();
    assert.equal(await panel.locator("article").count(), 0);
    await fits();
  });
  assert.deepEqual(issues, []);
});
