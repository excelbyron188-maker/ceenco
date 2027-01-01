import test from "node:test";
import assert from "node:assert/strict";
import { toNigerian, fill, waLink } from "../lib/whatsapp.ts";
import { price } from "../lib/price.ts";
import { estimate } from "../lib/solar.ts";

test("Nigerian number formats", () => {
  for (const n of ["08031234567", "+234 803 123 4567", "2348031234567", "002348031234567", "803-123-4567"])
    assert.equal(toNigerian(n), "2348031234567");
  for (const n of ["", "12345", "0603123456"]) assert.equal(toNigerian(n), "");
});
test("empty template lines are left out", () => {
  assert.equal(fill("Hi\nName: {name}\nLocation: {location}", { name: "Ada" }), "Hi\nName: Ada");
});
test("WhatsApp link is encoded", () => {
  assert.equal(waLink("2348031234567", "a & b\nc"), "https://wa.me/2348031234567?text=a%20%26%20b%0Ac");
});
test("price", () => {
  assert.equal(price(null), "Request price");
  assert.match(price(25000000), /250,000/);
});
test("battery estimate uses daily energy spread across the backup window, not peak watts for every hour", () => {
  assert.deepEqual(
    estimate([{ name: "TV", watts: 100, qty: 2, hours: 5 }], 4, 4),
    { daily: 1, panels: 0.4, inverter: 0.4, battery: 0.3 },
  );
});

test("actual appliance runtime during backup overrides the even-use starting estimate", () => {
  const result = estimate([{ name: "TV", watts: 100, qty: 2, hours: 5, backupRunHours: 3 }], 4, 4);
  assert.equal(result.battery, 0.9);
});

test("appliance backup runtime cannot exceed the selected backup window", () => {
  const result = estimate([{ name: "TV", watts: 100, qty: 2, hours: 5, backupRunHours: 5 }], 4, 4);
  assert.equal(result.battery, 1.2);
});
