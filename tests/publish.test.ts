import { test } from "node:test";
import assert from "node:assert/strict";
import { canPublish } from "../lib/publish.ts";

test("reviews need text and permission", () => {
  assert.equal(canPublish("review", "Great work", { permission: true }), true);
  assert.equal(canPublish("review", "Great work", {}), false);
  assert.equal(canPublish("review", " ", { permission: true }), false);
  assert.equal(canPublish("product", "", {}), true);
});
