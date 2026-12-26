// Run: node --test "qa/*.test.ts"
import { test } from "node:test";
import assert from "node:assert/strict";
import { beginLoader, endLoader, holdRemaining, loaderPhase, MIN_HOLD_MS, revealLoader, subscribeLoader } from "../src/shared/loader/gate.ts";

// The store is module state, so these run in order as one story of a page load.

test("starts loading with a 4 s hold from first show", () => {
  assert.equal(MIN_HOLD_MS, 4000);
  assert.equal(loaderPhase(), "loading");
  beginLoader(1000);
  assert.equal(holdRemaining(2500), 2500);
  assert.equal(holdRemaining(6000), 0);
  beginLoader(3000); // a second begin before any reveal keeps the first start
  assert.equal(holdRemaining(2500), 2500);
});

test("subscribers hear every phase change until they unsubscribe", () => {
  const heard: string[] = [];
  const off = subscribeLoader(() => heard.push(loaderPhase()));
  revealLoader();
  endLoader();
  off();
  beginLoader(9000);
  assert.deepEqual(heard, ["revealing", "done"]);
  assert.equal(loaderPhase(), "loading");
});

test("after the first reveal, coming back to the home page has no hold", () => {
  assert.equal(holdRemaining(9001), 0);
});

test("keep watching during a load holds the loader; leaving lets the city reveal itself", async () => {
  const g = await import("../src/shared/loader/gate.ts");
  g.beginLoader(20000); // a fresh visit to the home page
  assert.equal(g.cityShown(), false);
  g.watchSpiral();
  assert.equal(g.isWatching(), true);
  assert.equal(g.loaderPhase(), "loading");
  g.leaveSpiral();
  assert.equal(g.isWatching(), false);
  assert.equal(g.loaderPhase(), "loading"); // the city reveals via useLoaderReveal when it is ready
});

test("reopening from the footer after the city is shown, then leaving, fades straight back", async () => {
  const g = await import("../src/shared/loader/gate.ts");
  g.revealLoader();
  g.endLoader();
  assert.equal(g.cityShown(), true);
  const heard: string[] = [];
  const off = g.subscribeLoader(() => heard.push(`${g.loaderPhase()}/${g.isWatching()}`));
  g.watchSpiral();
  g.leaveSpiral();
  off();
  assert.deepEqual(heard, ["loading/true", "revealing/false"]);
  g.beginLoader(30000); // re-entering the home page from another page
  assert.equal(g.cityShown(), false);
});

test("re-entering the home page always starts a normal loader, never a stuck endless view", async () => {
  const g = await import("../src/shared/loader/gate.ts");
  g.watchSpiral(); // e.g. the footer viewer was open when the visitor pressed Back
  g.beginLoader(40000);
  assert.equal(g.isWatching(), false);
  assert.equal(g.loaderPhase(), "loading");
});

test("reopening from the footer during the closing fade starts a fresh viewing", async () => {
  const g = await import("../src/shared/loader/gate.ts");
  g.revealLoader(); // the city is shown and the loader is fading out
  const fading = g.loaderRun();
  g.watchSpiral(); // ζ pressed again before the fade finished
  assert.equal(g.loaderPhase(), "loading");
  assert.notEqual(g.loaderRun(), fading); // the loader is keyed by this, so it remounts from t = 0
});

test("keep watching during a normal load continues the same spiral", async () => {
  const g = await import("../src/shared/loader/gate.ts");
  g.beginLoader(50000);
  const run = g.loaderRun();
  g.watchSpiral();
  assert.equal(g.loaderRun(), run);
});

test("coming back to the home page starts a new run; a remount before the reveal does not", async () => {
  const g = await import("../src/shared/loader/gate.ts");
  g.beginLoader(60000);
  const run = g.loaderRun();
  g.endLoader(); // React's development double-mount: unmounted and remounted at once
  g.beginLoader(60001);
  assert.equal(g.loaderRun(), run);
  g.revealLoader();
  g.endLoader(); // the visitor goes to another page…
  g.beginLoader(70000); // …and returns
  assert.equal(g.loaderRun(), run + 1);
});
