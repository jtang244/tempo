import { readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import { catalog } from "./catalog.js";
const roots = catalog(
  [..."abcde"].map((c) => readFileSync("openings/" + c + ".tsv", "utf8")),
);
const deep = JSON.parse(
  readFileSync(
    process.argv.includes("--guided")
      ? ".checks/guided.json"
      : ".checks/replies.json",
    "utf8",
  ),
);
const branches = JSON.parse(readFileSync("openings/branches.json", "utf8"));
const seen = new Set(roots.map((r) => r.san));
for (const e of roots)
  for (const [tail] of branches[e.id]) seen.add(e.san + " " + tail);
for (const e of roots) {
  if (!deep[e.id]) continue;
  const { prefix: first, lines } = deep[e.id];
  const group = branches[e.id];

  const game = new Chess();
  for (const san of (e.san + " " + first).split(" ")) game.move(san);
  for (const { score, pv } of lines) {
    if (lines[0].score - score >= 90 && group.length) continue;
    const b = new Chess(game.fen()),
      tail = [first];
    for (const u of pv.slice(0, 9)) {
      if (u.length > 4) break;
      tail.push(b.move({ from: u.slice(0, 2), to: u.slice(2) }).san);
    }
    if (tail.length < 3) continue;
    const key = e.san + " " + tail.join(" ");
    if (seen.has(key)) continue;
    seen.add(key);
    group.push([tail.join(" "), 0]);
  }
}
console.log(
  seen.size,
  branches.flat().filter((b) => b[1]).length,
  roots.filter((e) => !branches[e.id].length).map((e) => e.id),
  branches.slice(0, 12).map((g) => g.length),
);
writeFileSync("openings/branches.json", JSON.stringify(branches));
