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
import { expand } from "./catalog.js";
import { Chess } from "chess.js";
const expanded = expand(
  entries,
  JSON.parse(readFileSync("openings/branches.json", "utf8")),
);
assert.equal(new Set(expanded.map((e) => e.san)).size, expanded.length);
for (const root of entries) {
  const game = new Chess();
  for (const san of root.san.split(" ")) game.move(san);
  assert.equal(!root.variations.length, game.isCheckmate());
  for (const v of root.variations) {
    const branch = new Chess(game.fen());
    assert.equal(expanded[v.id], v);
    for (const san of v.tail.split(" "))
      assert.equal(branch.move(san).san, san);
  }
}
console.log(
  expanded.length,
  "unique legal lines across",
  new Set(entries.map((e) => e.name)).size,
  "families",
);

import { buildStudies } from "./studies.js";
for (const entry of buildStudies(entries, entries.length)) {
  const { moves } = loadLesson(entry, entry.side);
  assert.notEqual(moves[entry.start].color, entry.side);
  assert.equal(moves.at(-1).color, entry.side);
  assert.equal(moves.map((m) => m.san).join(" "), entry.san);
}
