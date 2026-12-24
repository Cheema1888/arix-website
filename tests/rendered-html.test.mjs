import assert from "node:assert/strict";
import test from "node:test";

const { default: worker } = await import(new URL("../dist/server/index.js", import.meta.url).href);

for (const path of ["/", "/about", "/technology", "/roadmap", "/sub-companies", "/contact", "/solutions", "/arbots", "/arbots/team"]) {
  test(`${path} renders on the server`, async () => {
    const response = await worker.fetch(
      new Request(`http://localhost${path}`, { headers: { accept: "text/html" } }),
      { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
      { waitUntil() {}, passThroughOnException() {} },
    );
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /<h1[\s>]/);
  });
}
