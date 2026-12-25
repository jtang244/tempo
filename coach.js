import { Chess } from "chess.js";
import guided from "./lessons.js";
import { explain } from "./catalog.js";

// One note per opponent move, in the order of the guided lessons.
const replies = [
  [
    "Black matches your central foothold. The pawn on e5 controls d4, but nothing protects it yet.",
    "The knight defends e5. Taking that pawn now would let Black take your knight.",
    "The bishop aims at f2, mirroring your pressure on f7. Its position on c5 also gives you a target for d4.",
    "The knight attacks e4. Pushing d4 gives Black a more urgent problem by attacking the bishop on c5.",
    "Black trades a central pawn to remove the threat to the bishop. Your c3 pawn is ready to replace the pawn on d4.",
  ],
  [
    "Black takes space on e5 and opens a path for the f8 bishop.",
    "The knight guards e5 and makes it harder to establish a pawn on d4.",
    "Black counterattacks e4 before bringing out the bishop. White now has to decide how to protect the pawn.",
    "The bishop points at f2. Castling brings a rook to f1 to help guard that pawn.",
    "The d-pawn reinforces e5, freeing the c6 knight to move without abandoning the center.",
  ],
  [
    "Black claims e5 and controls d4. The e5 pawn is a target until another piece protects it.",
    "The knight holds e5. White can put pressure on that defender with the bishop.",
    "The pawn asks the bishop to trade or retreat. After Bxc6 dxc6, grabbing e5 would let Black play Qd4.",
    "Black attacks e4. Castling first lets White use the rook on the e-file if Black takes.",
    "The bishop clears f8 for castling. White has time to secure the e4 pawn.",
  ],
  [
    "Black stops White from freely placing a second pawn on e4. White can challenge d5 from the flank.",
    "Black uses the e-pawn to hold d5. The price is that the c8 bishop is hemmed in.",
    "The knight adds a defender to d5, but moving it would expose the queen to a bishop on g5.",
    "The bishop breaks the pin on the f6 knight and clears the way for castling.",
  ],
  [
    "Black matches d4 with a central pawn. The fight will be over e4 and e5.",
    "The knight controls e4. White can build a stable center before trying to push there.",
    "Black reinforces d5 but shuts in the c8 bishop. White’s bishop is already outside the pawn chain.",
    "The c-pawn challenges d4. White needs a way to replace that pawn if Black trades.",
    "Black adds pressure to d4 and contests e5. White can develop the other knight without blocking the c-pawn.",
  ],
  [
    "The e5 pawn controls d4. White wants to challenge it before Black finishes development.",
    "Black saves the e5 pawn from the knight. White can bring a second attacker with d4.",
    "Black trades on d4. The open center rewards quick development, so choose the recapturing piece carefully.",
    "The bishop attacks the knight on d4 alongside the c6 knight. White needs another defender.",
  ],
  [
    "White takes space and opens the f1 bishop. A later d4 would put both central pawns side by side.",
    "The knight supports d4 and can recapture there if your c-pawn trades.",
    "White offers the d-pawn to open lines and accelerate development.",
    "The knight reaches a strong central square, but the e4 pawn is still undefended.",
    "The knight protects e4. White now has two knights that could jump to b5.",
  ],
  [
    "White opens lines for the queen and bishop and takes space on the kingside.",
    "White builds a broad center. Challenge it before White has time to consolidate.",
    "White takes space and denies f6 to your knight. Your c8 bishop still has a clear diagonal.",
    "The knight supports d4, the base of White’s pawn chain. White is preparing to castle.",
    "White clears f1 for castling. This is a good moment to challenge the center.",
  ],
  [
    "White claims e4 and prepares to put another pawn on d4.",
    "White takes both center squares. Black can now challenge the e4 pawn with support from e6.",
    "White closes the center and takes f6 away from the knight. The advanced pawn depends on d4 for support.",
    "White reinforces d4 with a pawn so a trade there can be met by cxd4.",
    "The knight adds a defender to d4. Black can build pressure and create a second target on b2.",
  ],
  [
    "White claims d4 and wants e4 next. A knight can contest e4 without committing a pawn.",
    "The c-pawn controls d5 and gives White more space on the queenside.",
    "The knight supports e4. White is preparing a big center that Black can attack later.",
    "White occupies the center. Your knight on f6 needs protection against a pawn advance to e5.",
    "The knight reinforces d4 and develops toward castling. Black can secure the king before striking back.",
    "The bishop clears f1. With both kings close to safety, the timing of the central break matters.",
  ],
  [
    "White claims d4 with the queen behind it. Black can challenge e4 immediately.",
    "White tries to draw your d-pawn away so e4 becomes easier.",
    "The knight reinforces d4 and controls e5. White has kept the option of developing the b1 knight to c3.",
    "White increases pressure on d5. Taking on c4 now asks how White will recover the pawn.",
    "The pawn makes it harder for Black to protect c4 with b5. Black can use the time to develop.",
  ],
  [
    "White claims the center and frees the f1 bishop. Black can challenge that pawn immediately.",
    "White accepts the trade, opening the e-file and inviting your queen into the center.",
    "White develops with an attack on the queen. Find a retreat that keeps pressure on the knight.",
    "White grabs space on d4 and opens a path for the c1 bishop. Black should keep e5 under control.",
    "The knight guards d4 and e5. Your queen on a5 may need an escape route as White develops.",
  ],
];
const key = (m) => m.before.split(" ").slice(0, 4).join(" ") + " " + m.san;
const book = new Map();
guided.forEach((l, i) => {
  let j = 0;
  for (const [ply, m] of l.moves.entries()) {
    const own = m.color === l.side;
    const text = own ? l.tips[Math.floor(ply / 2)] : replies[i][j++];
    if (!text) throw Error(l.line);
    if (!book.has(key(m))) book.set(key(m), text);
  }
});

const names = {
  p: "pawn",
  b: "bishop",
  n: "knight",
  r: "rook",
  q: "queen",
  k: "king",
};
export function purpose(m, prev, follow) {
  const known = book.get(key(m));
  if (known) return known;
  const after = new Chess(m.after);
  if (after.isCheckmate() || m.isKingsideCastle() || m.isQueensideCastle())
    return explain(m, prev);
  const before = new Chess(m.before);
  const own = m.color,
    enemy = after.turn(),
    piece = names[m.piece];
  const facts = explain(m, prev);
  if (m.promotion)
    return (
      "Promoting the pawn gives " +
      (own === "w" ? "White" : "Black") +
      " a new " +
      names[m.promotion] +
      (after.inCheck() ? " with check." : ".")
    );
  if (before.inCheck()) {
    if (m.captured)
      return (
        "Taking the " +
        names[m.captured] +
        " on " +
        m.to +
        " gets the king out of check and removes an attacking piece."
      );
    if (m.piece === "k")
      return (
        "The king steps out of check onto " +
        m.to +
        ", where no enemy piece can capture it."
      );
    return "Block the check on " + m.to + " so the king can stay where it is.";
  }
  const targets = after
    .board()
    .flat()
    .filter(
      (p) =>
        p && p.color === enemy && after.attackers(p.square, own).includes(m.to),
    );
  if (after.inCheck()) {
    const prize = targets.find((p) => ["q", "r"].includes(p.type));
    if (prize)
      return (
        "Check forces an answer while the " +
        piece +
        " also attacks the " +
        names[prize.type] +
        " on " +
        prize.square +
        ". Look for a chance to take it next."
      );
    return facts.includes("immediate response")
      ? facts
      : facts +
          " The opponent must deal with the king before pursuing their own plan.";
  }
  if (follow?.color === own) {
    const next = follow;
    if (
      (next.isKingsideCastle() || next.isQueensideCastle()) &&
      ["b", "n", "q"].includes(m.piece) &&
      m.from[1] === (own === "w" ? "1" : "8") &&
      (next.isKingsideCastle() ? "fg" : "bcd").includes(m.from[0])
    )
      return (
        "Moving the " +
        piece +
        " clears " +
        m.from +
        " so the king can castle on the next turn. " +
        facts
      );
    if (next.from === m.to && next.captured && !next.san.endsWith("#"))
      return (
        facts +
        " In this line the " +
        piece +
        " can then capture on " +
        next.to +
        "."
      );
    if (
      next.from !== m.to &&
      after.attackers(next.to, own).includes(m.to) &&
      !before.isAttacked(next.to, own) &&
      next.piece !== "k"
    )
      return (
        facts +
        " That gives the " +
        names[next.piece] +
        " support when it moves to " +
        next.to +
        "."
      );
    if (m.piece === "p" && next.piece === "b" && next.to === m.from)
      return (
        "Clear " +
        m.from +
        " for the bishop. From there it can work along the diagonal toward the center."
      );
  }
  if (
    m.piece === "p" &&
    ["a", "h"].includes(m.to[0]) &&
    !m.captured &&
    !targets.length
  ) {
    const wing = m.to[0] === "a" ? "b" : "g";
    const watched = wing + (Number(m.to[1]) + (own === "w" ? 1 : -1));
    if (["3", "6"].includes(m.to[1]) && !after.get(watched))
      return (
        "The pawn controls " +
        watched +
        ". A bishop or knight landing there could now be chased away or taken without moving a more valuable piece."
      );
  }
  if (m.piece === "r" && !m.captured) {
    const pawns = after
      .board()
      .flat()
      .filter((p) => p?.type === "p" && p.square[0] === m.to[0]);
    if (!pawns.length)
      return (
        "Put the rook on the open " +
        m.to[0] +
        "-file. Without pawns in its way, the rook can compete for entry squares in enemy territory."
      );
    if (pawns.length === 1 && pawns[0].color === enemy)
      return (
        "The rook takes the half-open " +
        m.to[0] +
        "-file. With no friendly pawn in the way, the enemy pawn on " +
        pawns[0].square +
        " is a potential target."
      );
  }
  const target = targets.find(
    (p) =>
      ["q", "r", "n", "b"].includes(p.type) &&
      !after.isAttacked(p.square, enemy),
  );
  if (target)
    return (
      "The " +
      piece +
      " attacks an undefended " +
      names[target.type] +
      " on " +
      target.square +
      ". The opponent may have to spend a turn saving it."
    );
  if (m.captured && prev?.to === m.to && prev.captured)
    return (
      "Recover material on " +
      m.to +
      " before the " +
      names[m.captured] +
      " can escape. " +
      facts.split(". ").slice(1).join(". ")
    );
  if (
    m.piece === "p" &&
    ["c5", "c4", "d5", "d4", "e5", "e4", "f4", "f5"].includes(m.to) &&
    targets.some(
      (p) => ["d4", "e4", "d5", "e5"].includes(p.square) && p.type === "p",
    )
  )
    return (
      facts +
      " A trade here can break up the opposing pawn center and open a file for a rook."
    );
  if (
    ["b", "n"].includes(m.piece) &&
    m.from[1] === (own === "w" ? "1" : "8") &&
    !m.captured
  )
    return (
      "Bring the " +
      piece +
      " into play so it can help fight for space. " +
      facts.split(". ")[0].replace(/\.$/, "") +
      "."
    );
  return facts;
}

export function annotate(lesson, entry) {
  // Explain the decision at the branch point while the position is on screen.
  const notes = lesson.moves.map((m, i) => {
    if (entry.study && i === entry.start) return entry.plan;
    if (entry.trap && i === entry.start)
      return entry.defend ? entry.avoid : entry.why;
    if (entry.trap && !entry.defend && i === entry.start - 1)
      return "This is the mistake. " + entry.why;
    const original = entry.guided || entry.baseNotes;
    if (original && m.color === original.side && i < original.moves.length)
      return original.tips[Math.floor(i / 2)];
    if (original && m.color !== original.side && i < original.moves.length)
      return replies[guided.indexOf(original)][Math.floor(i / 2)];
    return purpose(m, lesson.moves[i - 1], lesson.moves[i + 2]);
  });
  return {
    ...lesson,
    notes,
    tips: notes.filter((_, i) => lesson.moves[i].color === lesson.side),
  };
}
const plans = [
  "Keep the pawn pair on e4 and d4 together. If Black checks on b4, look for a block that develops a piece, then get castled.",
  "Prepare d4 with a rook on e1. If Black controls d4 too strongly, develop the b1 knight through d2 first.",
  "Watch for b5 chasing your bishop to b3. Then c3 prepares d4 and gives the bishop a retreat to c2.",
  "Develop the f1 bishop and castle. If Black takes on c4, use the recapture to bring the bishop out.",
  "Develop the bishop to d3 and castle. Look for a knight on e5 once the center is secure.",
  "Keep the knight on d4 defended. Bring the f1 bishop out so your king can castle before the center opens further.",
  "Watch where White puts the bishops before committing to e5 or e6. If you play e5, watch the d5 square it leaves behind.",
  "Keep pressing d4 with Nc6. If the center opens, prioritize getting your king castled over collecting pawns.",
  "Keep asking how White will defend d4. Develop the g8 knight without blocking the queen’s pressure along b6–d4.",
  "If White closes the center with d5, look for a way to move the f6 knight and prepare f5. Watch for White expanding on the queenside.",
  "Expect White to recover c4. Reinforce the center with e6 and develop the f8 bishop rather than spending time holding the extra pawn.",
  "Bring out the c8 bishop before closing its diagonal with e6. Keep c7 in mind if the queen comes under attack.",
];
export function takeaway(entry, side) {
  const source = entry.guided;
  return source?.side === side ? plans[guided.indexOf(source)] : null;
}
