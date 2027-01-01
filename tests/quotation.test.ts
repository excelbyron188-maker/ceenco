import test from "node:test";
import assert from "node:assert/strict";
import { createQuotationReference } from "../lib/quotation-image.ts";

test("quotation references include the date and an eight-character unique token", () => {
  const date = new Date(2027, 0, 1, 12, 0, 0);
  const first = createQuotationReference(date, () => 0.25);
  const second = createQuotationReference(date, () => 0.75);
  assert.match(first, /^CS-20270101-[A-Z0-9]{8}$/);
  assert.match(second, /^CS-20270101-[A-Z0-9]{8}$/);
  assert.notEqual(first, second);
});

test("quotation references are valid at the lower random boundary", () => {
  const reference = createQuotationReference(new Date(2027, 0, 1), () => 0);
  assert.match(reference, /^CS-20270101-[A-Z0-9]{8}$/);
});
