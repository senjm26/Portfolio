// Run with `npm test`
import { test } from "node:test";
import assert from "node:assert/strict";
import { plural } from "./plural.ts";

test("pluralizes by count", () => {
  assert.equal(plural(0, "part"), "0 parts");
  assert.equal(plural(1, "part"), "1 part");
  assert.equal(plural(2, "part"), "2 parts");
  assert.equal(`${plural(1, "part")} scrapped`, "1 part scrapped");
  assert.equal(plural(3, "study", "studies"), "3 studies");
  assert.equal(plural(1, "study", "studies"), "1 study");
});
