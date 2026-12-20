import assert from "node:assert/strict";
import test from "node:test";
import { cachedImage } from "../lib/og/cache";

function request(query: string) {
  return new Request(`https://example.org/api/og/hero?${query}`);
}

test("OG renders are shared by normalized theme and expire", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: 1000 });
  let renders = 0;
  const get = cachedImage(
    async (theme) => new Response(`${theme}-${++renders}`),
  );
  const responses = await Promise.all([
    get(request("theme=dark")),
    get(request("theme=dark&random=1")),
    get(request("theme=invalid")),
    get(request("")),
  ]);
  assert.deepEqual(await Promise.all(responses.map((r) => r.text())), [
    "dark-1",
    "dark-1",
    "light-2",
    "light-2",
  ]);
  t.mock.timers.tick(300000);
  assert.equal(await (await get(request("theme=dark"))).text(), "dark-3");
});

test("a failed OG render does not poison the cache", async () => {
  let attempts = 0;
  const get = cachedImage(async () => {
    if (++attempts === 1) throw new Error("render failed");
    return new Response("ok");
  });
  await assert.rejects(get(request("")), /render failed/);
  assert.equal(await (await get(request(""))).text(), "ok");
});
