import assert from "node:assert/strict";
import test from "node:test";
import handler from "../api/google-reviews.ts";
import { placeId } from "../config/googleMaps.js";

const previousKey = process.env.GOOGLE_PLACES_API_KEY;
const key = "offline-only";
const requests = [];
const headers = { "sec-fetch-site": "same-origin", "x-labbyak-reviews": "1" };

async function call(method = "GET", requestHeaders = headers) {
  const response = {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    end(body) { this.body = body; },
  };
  await handler({ method, headers: requestHeaders, url: "/api/google-reviews?place=ignored" }, response);
  assert.equal(response.headers["Cache-Control"], "private, no-store");
  assert.equal(response.headers["X-Robots-Tag"], "noindex");
  assert.ok(!response.body?.includes(key));
  return response;
}

await test("Google Places panel (network disabled)", async (t) => {
  let reply;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    requests.push({ url, options });
    return reply();
  });
  t.after(() => {
    if (previousKey === undefined) delete process.env.GOOGLE_PLACES_API_KEY;
    else process.env.GOOGLE_PLACES_API_KEY = previousKey;
  });
  delete process.env.GOOGLE_PLACES_API_KEY;
  await t.test("no key, non-GET and cross-site requests never call the provider", async () => {
    assert.equal((await call()).statusCode, 204);
    process.env.GOOGLE_PLACES_API_KEY = key;
    assert.equal((await call("POST")).statusCode, 405);
    assert.equal((await call("GET", {})).statusCode, 403);
    assert.equal((await call("GET", { ...headers, "sec-fetch-site": "cross-site" })).statusCode, 403);
    assert.equal(requests.length, 0);
  });
  await t.test("only the pinned place, expected fields and safe source links reach the panel", async () => {
    const source = "https://www.google.com/maps/reviews/example";
    const author = { displayName: "Test author", uri: "https://www.google.com/maps/contrib/example", photoUri: "https://lh3.googleusercontent.com/example" };
    const example = { authorAttribution: author, rating: 1, originalText: { text: "Test fixture", languageCode: "en" }, googleMapsUri: source };
    reply = () => Response.json({
      id: placeId, rating: 3, userRatingCount: 7, privateField: key,
      reviews: [example, { ...example, googleMapsUri: "https://www.google.com.invalid/" },
        { ...example, authorAttribution: {} }, { ...example, rating: 5, googleMapsUri: source + "2",
          authorAttribution: { ...author, photoUri: "https://unrelated.invalid", uri: "javascript:bad" } }],
      attributions: [{ provider: "Test provider", providerUri: "https://example.invalid/" }],
    });
    const result = await call();
    assert.equal(result.statusCode, 200);
    const data = JSON.parse(result.body);
    assert.deepEqual(data.reviews.map((r) => r.rating), [1, 5]);
    assert.equal(data.reviews[0].avatar, author.photoUri);
    assert.equal(data.reviews[0].profile, author.uri);
    assert.equal(data.reviews[0].source, source);
    assert.equal(data.reviews[1].profile, undefined);
    assert.equal(data.reviews[1].avatar, undefined);
    assert.equal(data.providers[0].provider, "Test provider");
    const { url, options } = requests[0];
    assert.equal(url, "https://places.googleapis.com/v1/places/" + placeId + "?languageCode=en");
    assert.equal(options.headers["X-Goog-Api-Key"], key);
    assert.equal(options.headers["X-Goog-FieldMask"], "id,rating,userRatingCount,reviews,attributions");
    assert.equal(options.cache, "no-store");
  });
  await t.test("foreign place, absent rating, failures and timeout do not leak provider content", async () => {
    for (const id of ["unrelated", placeId]) {
      reply = () => Response.json({ id, rating: id === placeId ? null : 4, userRatingCount: 9 });
      assert.equal((await call()).statusCode, 204);
    }
    reply = () => new Response(key, { status: 403 });
    assert.equal((await call()).statusCode, 502);
    reply = () => { throw new Error(key); };
    assert.equal((await call()).statusCode, 502);
  });
  await t.test("warm-instance request ceiling limits upstream calls", async () => {
    reply = () => Response.json({});
    for (let i = 0; i < 32; i++) await call();
    assert.equal((await call()).statusCode, 429);
    assert.equal(requests.length, 30);
  });
});
