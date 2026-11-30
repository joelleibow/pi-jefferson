import assert from "node:assert/strict";
import { test } from "node:test";

import { expiresAt, timed } from "../extensions/jefferson/components/visuals/timed.ts";

test("S14 the hide instant is the datum's change plus the format's seconds", () => {
  assert.equal(expiresAt(1_000, 8), 9_000, "eight seconds after the change");
  assert.equal(expiresAt(0, 10), 10_000, "the shipped notice's ten seconds");
  assert.equal(expiresAt(-1_000, 1), 0, "a negative instant is the clock's to carry");
});

test("the timed visual shows its text while the render's instant is before the datum's", () => {
  assert.equal(timed("Notice: Cache miss: 20k tokens re-billed", 0, 10, 9_999),
    "Notice: Cache miss: 20k tokens re-billed", "one millisecond before the instant");
});

test("the timed visual hands out nothing at the instant and after it", () => {
  assert.equal(timed("Notice: Cache miss: 20k tokens re-billed", 0, 10, 10_000), undefined, "at the instant");
  assert.equal(timed("Notice: Cache miss: 20k tokens re-billed", 0, 10, 10_001), undefined, "after it");
});

test("a missing instant on either side hides the text", () => {
  assert.equal(timed("Notice: 20k", undefined, 10, 0), undefined, "the reading carries no last-change instant");
  assert.equal(timed("Notice: 20k", 2_000, 10, undefined), undefined, "the render carries no instant");
  assert.equal(timed("Notice: 20k", undefined, 10, undefined), undefined, "neither");
});

test("the text it was given comes back unchanged, an empty one included", () => {
  assert.equal(timed("", 1_000, 1, 1_999), "", "an empty text before the instant is the text");
  assert.equal(timed("", 1_000, 1, 2_000), undefined, "and hides at it");
  const text = "Notice: Cache miss after 6m idle: 125k tokens re-billed";
  assert.equal(timed(text, 0, 1, 0), text, "the same string, not a copy of another");
});

test("a second of zero or one is a whole second, and no more", () => {
  assert.equal(timed("x", 1_000, 0, 999), "x", "zero seconds still shows before the change");
  assert.equal(timed("x", 1_000, 0, 1_000), undefined, "and hides at it");
  assert.equal(timed("x", 1_000, 1, 1_999), "x", "one second shows until the next");
  assert.equal(timed("x", 1_000, 1, 2_000), undefined);
});

test("A value that changes restarts the count", () => {
  // The count starts at the datum's last change, so a change four seconds into a ten-second piece
  // starts the ten seconds again (spec "A value that changes restarts the count").
  assert.equal(timed("Notice: 20k", 0, 10, 13_999), undefined, "ten seconds after the first change it is gone");
  assert.equal(timed("Notice: 20k", 4_000, 10, 13_999), "Notice: 20k", "the change four seconds in still shows");
  assert.equal(timed("Notice: 20k", 4_000, 10, 14_000), undefined, "and hides ten seconds after the change");
});
