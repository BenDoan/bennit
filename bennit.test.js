const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const api = { chrome: { storage: { local: {} } } };
for (const script of ["rules", "time"]) {
  vm.runInNewContext(fs.readFileSync("extension/" + script + ".js", "utf8"), api);
}

test("optional subreddit prefix and case-insensitive full names", () => {
  assert.equal(api.normalize(" /r/Cats/ "), "cats");
  assert.equal(api.matches("cats", "bigcats"), false);
  assert.equal(api.matches("cats", "cats"), true);
});

test("glob matches zero or more characters and single wildcards", () => {
  assert.ok(api.matches("cat*", "cat"));
  assert.ok(api.matches("*c?t*", "bigcats"));
  assert.ok(!api.matches("*c?t", "bigcats"));
  assert.ok(!api.matches("cat?", "cat"));
  assert.ok(api.matches("*cat*dog", "catcatdog"));
});

test("overlapping time updates count only once", () => {
  const start = new Date(2026, 0, 7, 12).getTime();
  const first = api.totals(null, start, start + 5000);
  const second = api.totals(first, start + 3000, start + 8000);
  assert.equal(second.today, 8000);
  assert.equal(second.weekly, 8000);
  assert.equal(api.duration(360000000), "100:00:00");
});

test("local midnight resets the day, Monday also resets the week", () => {
  for (const date of [5, 6]) {
    const midnight = new Date(2026, 0, date).getTime();
    const before = api.totals(null, midnight - 5000, midnight - 1000);
    const after = api.totals(before, midnight - 1000, midnight + 2000);
    assert.equal(after.today, 2000);
    assert.equal(after.weekly, date === 5 ? 2000 : 7000);
  }
});

test("classic feed scripts and styles load on each supported Reddit host", () => {
  const manifest = require("./extension/manifest.json");
  const feed = manifest.content_scripts.find(script => script.js.includes("feed.js"));
  assert.ok(feed.css.includes("feed.css"));
  for (const host of ["reddit.com", "www.reddit.com", "old.reddit.com"]) {
    assert.ok(feed.matches.includes(`https://${host}/*`), host);
  }
});
