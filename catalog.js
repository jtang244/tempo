import { Chess, SQUARES } from "chess.js";
import guided from "./lessons.js";

export const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’+#.]/g, "")
    .toLowerCase();
const pieces = {
  p: "pawn",
  r: "rook",
  n: "knight",
  b: "bishop",
  q: "queen",
  k: "king",
};
const middle = ["e4", "d4", "e5", "d5"];
const values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
function positionFacts(m) {
  const before = new Chess(m.before),
    after = new Chess(m.after);
  const own = m.color,
    enemy = after.turn();
  const targets = [],
    supports = [],
    center = [],
    lost = [],
    loose = [],
    opened = [];
  const occupied = after.board().flat().filter(Boolean);
  for (const { square: s, type, color } of occupied) {
    const defended = after.attackers(s, own);
    if (
      color === own &&
      type !== "k" &&
      !defended.length &&
      after.isAttacked(s, enemy) &&
      (s === m.to || !before.isAttacked(s, enemy) || before.isAttacked(s, own))
    )
      loose.push("the " + pieces[type] + " on " + s);
    if (!defended.includes(m.to)) continue;
    if (color === own)
      supports.push({ s, type, urgent: after.isAttacked(s, enemy) });
    else if (type !== "k") targets.push({ s, type });
  }
  for (const s of middle) {
    if (!after.get(s) && after.attackers(s, own).includes(m.to)) center.push(s);
    if (before.isAttacked(s, own) && !after.isAttacked(s, own) && s !== m.to)
      lost.push(s);
  }
  for (const { square: s, type, color } of occupied) {
    if (color !== own || !["b", "r", "q"].includes(type) || s === m.to)
      continue;
    const prev = before.get(s);
    if (prev?.type !== type) continue;
    if (
      before.attackers(m.from, own).includes(s) &&
      after.attackers(m.from, own).includes(s)
    ) {
      const dx = Math.sign(m.from.charCodeAt(0) - s.charCodeAt(0)),
        dy = Math.sign(m.from[1] - s[1]);
      const beyond =
        String.fromCharCode(m.from.charCodeAt(0) + dx) +
        (Number(m.from[1]) + dy);
      if (
        SQUARES.includes(beyond) &&
        after.attackers(beyond, own).includes(s) &&
        after.get(beyond)?.color !== own
      )
        opened.push("the " + pieces[type] + " on " + s);
    }
  }
  targets.sort((a, b) => values[b.type] - values[a.type]);
  supports.sort((a, b) => Number(b.urgent) - Number(a.urgent));
  return { before, after, targets, supports, center, lost, loose, opened };
}
export function explain(m, prev) {
  if (m.san.endsWith("#"))
    return "Checkmate. The king has no legal escape, capture or block.";
  if (m.isKingsideCastle() || m.isQueensideCastle())
    return (
      "Castle " +
      (m.isKingsideCastle() ? "kingside" : "queenside") +
      " to move the king out of the center and bring the rook into play."
    );
  const { before, after, targets, supports, center, opened } = positionFacts(m);
  const effects = [];
  const subject = "The " + pieces[m.piece] + " on " + m.to;
  const home = m.color === "w" ? "1" : "8";
  if (m.captured)
    effects.push(
      (prev?.to === m.to ? "Recapture" : "Capture") +
        " the " +
        pieces[m.captured] +
        " " +
        (m.isEnPassant() ? "en passant" : "on " + m.to) +
        ".",
    );
  if (m.san.endsWith("+"))
    effects.push("The check forces an immediate response.");
  if (middle.includes(m.to) && m.piece === "p" && !effects.length)
    effects.push("Occupy " + m.to + " to claim space in the center.");
  if (
    before.isAttacked(m.from, after.turn()) &&
    !after.isAttacked(m.to, after.turn()) &&
    !effects.length
  )
    effects.push(
      "The " + pieces[m.piece] + " escapes the attack on " + m.from + ".",
    );
  const urgent = supports.find((p) => p.urgent && p.type !== "k");
  if (targets.length)
    effects.push(
      subject +
        " attacks " +
        targets
          .slice(0, 2)
          .map((p) => "the " + pieces[p.type] + " on " + p.s)
          .join(" and ") +
        ".",
    );
  if (urgent)
    effects.push(
      "This reinforces the attacked " +
        pieces[urgent.type] +
        " on " +
        urgent.s +
        ".",
    );
  if (center.length)
    effects.push(subject + " controls " + center.join(" and ") + ".");
  if (opened.length)
    effects.push(
      "Moving off " +
        m.from +
        " opens a line for " +
        opened.join(" and ") +
        ".",
    );
  if (
    m.piece === "p" &&
    ["b3", "b6", "g3", "g6"].includes(m.to) &&
    before.get((m.to[0] === "b" ? "c" : "f") + home)?.type === "b"
  )
    effects.push(
      "The bishop can use " + m.from + " to reach the long diagonal.",
    );
  if (["b", "n"].includes(m.piece) && m.from[1] === home)
    effects.push(
      "Bring the " + pieces[m.piece] + " off the back rank to develop it.",
    );
  if (!effects.length && supports.length)
    effects.push(
      subject +
        " helps defend " +
        supports
          .slice(0, 2)
          .map((p) => p.s)
          .join(" and ") +
        ".",
    );
  if (!effects.length) {
    const squares = SQUARES.filter((s) =>
      after.attackers(s, m.color).includes(m.to),
    );
    if (squares.length)
      effects.push(
        subject + " now covers " + squares.slice(0, 3).join(", ") + ".",
      );
  }
  return (
    effects.slice(0, 2).join(" ") ||
    "Move the " + pieces[m.piece] + " to " + m.to + " to vacate " + m.from + "."
  );
}
export function tradeoff(m, base) {
  const { after, targets, loose, lost } = positionFacts(m);
  const home = m.color === "w" ? "1" : "8",
    rank = m.color === "w" ? "2" : "7";
  const notes = [];
  if (loose.length)
    notes.push(
      "This leaves " +
        loose[0] +
        " attacked and undefended. Check whether a capture works tactically.",
    );
  if (
    m.piece === "p" &&
    m.from === "f" + rank &&
    after.get("e" + home)?.type === "k"
  )
    notes.push(
      "Moving the f-pawn opens the diagonal through " +
        m.from +
        " toward the king.",
    );
  if (
    m.piece === "p" &&
    ["f", "c"].includes(m.to[0]) &&
    m.to[1] === (m.color === "w" ? "3" : "6") &&
    after.get((m.to[0] === "f" ? "g" : "b") + home)?.type === "n"
  )
    notes.push(
      "The pawn occupies " +
        m.to +
        ", a natural development square for the knight.",
    );
  if (m.piece === "n" && ["a", "h"].includes(m.to[0]))
    notes.push(
      "On the edge the knight can cover at most four squares. A central knight can cover eight.",
    );
  if (
    m.piece === "q" &&
    after
      .board()
      .flat()
      .filter(
        (p) =>
          p?.color === m.color &&
          p.square[1] === home &&
          ["b", "n"].includes(p.type),
      ).length >= 3
  )
    notes.push(
      "With most minor pieces still at home, an attack on the queen could cost development time.",
    );
  if (lost.length)
    notes.push("You give up control of " + lost.join(" and ") + ".");
  const other = positionFacts(base);
  const missing = other.center.filter(
    (s) => !after.isAttacked(s, m.color) && !after.get(s),
  );
  const target = other.targets.find(
    (t) =>
      !targets.some((p) => p.s === t.s) &&
      after.get(t.s)?.color === after.turn(),
  );
  if (target && m.to !== base.to)
    notes.push(
      "Unlike " +
        base.san +
        ", the moved piece does not attack the " +
        pieces[target.type] +
        " on " +
        target.s +
        ".",
    );
  if (missing.length)
    notes.push(
      "Unlike " +
        base.san +
        ", this leaves " +
        missing.join(" and ") +
        " outside your control.",
    );
  if (!notes.length && other.opened.length)
    notes.push(
      base.san +
        " opens a line for " +
        other.opened[0] +
        ". Compare how quickly that piece can join the game.",
    );
  return notes.slice(0, 2).join(" ");
}
export function catalog(tables) {
  const entries = new Map();
  guided.forEach((l, id) => {
    const san = l.moves.map((m) => m.san).join(" ");
    entries.set(san, {
      name: l.name,
      line: l.line,
      san,
      id,
      side: l.side,
      guided: l,
    });
  });
  for (const table of tables)
    for (const row of table.trim().split(/\r?\n/).slice(1)) {
      const [eco, title, pgn] = row.split("\t");
      if (!pgn || /[<>&]/.test(title + pgn)) throw Error(row);
      const san = pgn.replace(/\d+\.\s*/g, "").trim();
      const [name, line = "Opening moves"] = title.split(": ");
      const entry = entries.get(san) ?? {
        name,
        line,
        san,
        id: entries.size,
        side: san.split(" ").length % 2 ? "w" : "b",
      };
      Object.assign(entry, { eco, title });
      entries.set(san, entry);
    }
  return [...entries.values()].map((e) => ({
    ...e,
    count: e.san.split(" ").length,
    search: normalize([e.name, e.line, e.eco, e.title, e.san].join(" ")),
  }));
}
export function loadLesson(entry, side) {
  if (entry.guided && side === entry.side) return entry.guided;
  const game = new Chess();
  const moves = entry.san.split(" ").map((s) => game.move(s));
  const tips = moves.flatMap((m, i) =>
    m.color === side
      ? [
          (entry.baseNotes?.side === side &&
            entry.baseNotes.tips[Math.floor(i / 2)]) ||
            explain(m, moves[i - 1]),
        ]
      : [],
  );
  return { name: entry.name, line: entry.line, side, moves, tips };
}

export function expand(roots, branches) {
  const entries = [...roots];
  for (const root of roots) {
    root.variations = [];
    for (const [tail, weak] of branches[root.id] || []) {
      const id = entries.length;
      const count = root.count + tail.split(" ").length;
      const challenge = Boolean(weak);
      const first = tail.split(" ").slice(0, 3).join(" ");
      const move =
        Math.floor(root.count / 2) + 1 + (root.count % 2 ? "..." : ".") + first;
      const line = root.line + " · " + move;
      const side = challenge ? (root.count % 2 ? "w" : "b") : root.side;
      const entry = {
        id,
        baseNotes: root.guided,
        name: root.name,
        eco: root.eco,
        side,
        count,
        line,
        tail,
        root: root.id,
        challenge,
        san: root.san + " " + tail,
        search: root.search + " " + normalize(tail),
      };
      entries.push(entry);
      root.variations.push(entry);
    }
  }
  return entries;
}
