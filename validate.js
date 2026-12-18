import { readFileSync } from "node:fs";
import { catalog, loadLesson } from "./catalog.js";
import assert from "node:assert/strict";
const entries = catalog(
  [..."abcde"].map((c) => readFileSync("openings/" + c + ".tsv", "utf8")),
);
console.log(
  entries.length,
  "unique lines",
  entries.filter((e) => e.count === 1).length,
  "white only",
);
for (const [id, e] of entries.entries()) {
  assert.equal(e.id, id);
  for (const side of e.count === 1 ? ["w"] : ["w", "b"]) {
    const l = loadLesson(e, side);
    assert.equal(l.moves.length, e.count);
    assert.equal(
      l.tips.length,
      Math.ceil(e.count / 2) - (side === "b" ? e.count % 2 : 0),
    );
    assert.ok(l.tips.every(Boolean));
  }
}
console.log("All lines passed");
