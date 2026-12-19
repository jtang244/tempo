import { readFileSync, writeFileSync } from "node:fs";
import { Chess } from "chess.js";
import { catalog } from "./catalog.js";

const roots = catalog(
  [..."abcde"].map((c) => readFileSync("openings/" + c + ".tsv", "utf8")),
);
const results = JSON.parse(readFileSync(".checks/full.json", "utf8"));
const seen = new Set(roots.map((r) => r.san));
const missing = [];
const branches = roots.map((root) => {
  const game = new Chess();
  root.san.split(" ").forEach((s) => game.move(s));
  const found = results[root.id];
  if (!found?.length) {
    if (!game.isGameOver()) missing.push(root.id);
    return [];
  }
  const lines = [];
  for (const { score, pv } of found) {
    const gap = found[0].score - score;
    const branch = new Chess(game.fen());
    const moves = [];
    for (const token of pv.slice(0, 10)) {
      if (token.length > 4) break;
      const move = branch.move({
        from: token.slice(0, 2),
        to: token.slice(2, 4),
      });
      moves.push(move.san);
      if (move.san.endsWith("#")) break;
    }
    if (moves.length < 4 && !branch.isCheckmate()) continue;
    if (gap > 220 && lines.length >= 2) continue;
    if (gap > 350 && lines.length) continue;
    const tail = moves.join(" ");
    const san = root.san + " " + tail;
    if (!tail || seen.has(san)) continue;
    seen.add(san);
    lines.push([tail, gap >= 90 ? 1 : 0]);
  }
  return lines;
});
console.log({
  total: seen.size,
  missing: missing.length,
  without: branches.filter((g) => !g.length).length,
  challenges: branches.flat().filter((b) => b[1]).length,
});
if (missing.length) throw Error("Missing positions " + missing.slice(0, 5));
writeFileSync("openings/branches.json", JSON.stringify(branches));
