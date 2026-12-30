import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { words } from "../lib/text.ts";
import { parseLoads } from "../lib/solar.ts";

test("every text key used on the site is editable", () => {
  const known = new Set<string>(words.map((w) => w[0]));
  for (const dir of ["app", "components"])
    for (const f of readdirSync(dir, { recursive: true }) as string[])
      if (f.endsWith(".tsx"))
        for (const m of readFileSync(`${dir}/${f}`, "utf8").matchAll(/\b[st]\.((?:pg|ct|fm|gn|pv)_\w+)/g))
          assert.ok(known.has(m[1]), `${f}: ${m[1]}`);
});
test("appliance list", () => {
  assert.deepEqual(parseLoads("Fan, 70, 8\nbad line"), [{ name: "Fan", watts: 70, qty: 0, hours: 8 }]);
});
