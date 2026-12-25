// In guided lesson order. Each example begins with the opponent's move.
// The prefix length counts half-moves retained before the deviation.
export const studies = [
  [
    "Build a pawn pair on e4 and d4. When the center opens, use development to keep those pawns mobile.",
    "Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 O-O O-O Re1",
    "Block with the bishop so the knight can recapture on d2. After the central exchange, use the open e-file and look for d5 before Black blockades your isolated pawn.",
    7,
    "h6 d4 exd4 cxd4 Bb4+ Bd2",
    "The slow h6 leaves the knight at home. Strike with d4 while it attacks the bishop. After the check, Bd2 offers a trade without breaking up your center.",
  ],
  [
    "Keep e4 defended while you castle. Prepare d4 gradually so the c-pawn can replace the d-pawn after a trade.",
    "O-O Re1 a6 Bb3 Ba7 Nbd2 h6 Nf1 Re8 Ng3",
    "Re1 protects e4 and clears f1 for the knight. Route it through d2 and f1 to g3, where it eyes f5 and helps protect e4.",
    7,
    "Nxe4 dxe4 d6 Nc3 Be7 O-O",
    "The knight grabs a defended pawn. Recapture with the d-pawn, then develop and castle while a piece ahead.",
  ],
  [
    "Pressure the defender of e5 to make Black spend time on the queenside. Keep the bishop alive and build a center with c3 and d4.",
    "b5 Bb3 d6 c3 O-O h3 Na5 Bc2 c5 d4",
    "Create a retreat on c2 before the knight gives chase. Prevent the pin on g4 with h3 so the f3 knight can support the central break.",
    7,
    "b5 Bb3 Na5 Nxe5 Nxb3 axb3 d6 Nf3",
    "Chasing the bishop with Na5 removes the defender of e5. Take the pawn. If Black trades on b3, recapture with the a-pawn to open the rook’s file. Retreat the knight when d6 attacks it.",
  ],
  [
    "Use the c-pawn to challenge d5. Develop the dark bishop before e3 and time the other bishop’s development to recover c4.",
    "O-O Nf3 Nbd7 Rc1 c6 Bd3 dxc4 Bxc4 Nd5 Bxe7 Qxe7 O-O",
    "Put the rook opposite c6 before the c-file opens. When the knight breaks the pin, exchange bishops and castle before deciding whether to trade on d5.",
    3,
    "dxc4 e3 b5 a4 c6 axb5 cxb5 Qf3",
    "Taking c4 is sound. The mistake is trying to hold it with b5 and c6. Undermine the chain with a4. After the recapture, the diagonal from f3 to a8 is open and the rook is trapped.",
  ],
  [
    "Get the bishop outside the pawn chain. Hold d4, plant a knight on e5 and point the other bishop toward h7.",
    "Bd6 Bg3 O-O Bd3 Re8 Ne5 Qc7 f4",
    "Retreat to g3 so a bishop trade can open the h-file. Once the knight reaches e5, f4 reinforces it but makes kingside castling less secure.",
    9,
    "Qb6 Qb3 Qxb3 axb3 Nc6 Nbd2",
    "Qb6 attacks b2. Match queens on b3. If Black trades too readily, recapture toward the center and use the open a-file. The pawn on b3 covers a4 and c4. If Black grabs b2 instead of trading, Qxb2 simply wins the queen.",
  ],
  [
    "Open the center before Black castles. Keep d4 defended and use the extra space to develop with threats.",
    "Qf6 c3 Nge7 Bc4 Ne5 Be2 Qg6 O-O",
    "Meet the queen’s pressure with c3. When the knight attacks c4, retreat to e2 and prepare to castle so the queen cannot take g2 for free.",
    7,
    "Nxd4 Qxd4 d6 Nc3 Nf6 Bg5",
    "Trading knights too soon removes the piece that could chase your queen. Recapture with the queen, defend e4 and pin the f6 knight to the queen.",
  ],
  [
    "Trade a wing pawn for White’s d-pawn. Deny b5 to the knights and use the half-open c-file for counterplay.",
    "Be3 e5 Nb3 Be6 f3 Be7 Qd2 O-O O-O-O Nbd7",
    "Gain time against the knight with e5. Cover d5 with the bishop, finish development and look for b5 against the long-castled king. Avoid trading away control of d5 lightly.",
    6,
    "Qxd4 Nc6 Bb5 Bd7 Bxc6 Bxc6",
    "The queen recapture gives your knight a target. Break the pin with Bd7. If White exchanges, the bishop on c6 attacks e4 and you have both bishops.",
  ],
  [
    "Develop the light bishop before e6. Attack d4 so White has to spend time holding the advanced e5 pawn.",
    "O-O Nc6 Be3 cxd4 Nxd4 Nxd4 Bxd4 Ne7",
    "Increase pressure before exchanging on d4. Develop the remaining knight via e7 toward c6 to challenge the blockading bishop.",
    8,
    "g4 Bg6 h4 h5 g5 c5",
    "White has spent three moves chasing your bishop. Give it a retreat on h7, block the h-pawn and attack d4 before White can secure the king. The pawn storm is dangerous if you wait.",
  ],
  [
    "Attack the base of the d4–e5 chain. Make White defend d4 with pieces and keep the option of f6 against the head of the chain.",
    "a3 Nh6 b4 cxd4 cxd4 Nf5 Bb2 Bd7",
    "Route the knight via h6 to add another attack on d4. Develop the bishop to d7 and consider pressure down the c-file against White’s stretched queenside.",
    8,
    "dxc5 Bxc5 Qc2 a5 Bd3 f6",
    "White releases the central tension and develops your bishop for you. Restrain b4 with a5, then attack the unsupported tip of the pawn chain with f6. Watch the exposed kingside.",
  ],
  [
    "Invite White to take space, then challenge e4 with e5. A closed center gives you time for a kingside pawn break.",
    "O-O Nc6 d5 Ne7 Ne1 Nd7 Be3 f5",
    "Provoke d5 before retreating. Clear f6 with the knight so the f-pawn can challenge e4. White will race you on the queenside.",
    12,
    "dxe5 dxe5 Qxd8 Rxd8 Nxe5 Nxe4 Nxe4 Bxe5",
    "Exchanging queens is fine. Grabbing e5 afterward lets you take e4 and uncover the bishop on g7 against e5. The exchanges recover the pawn and leave your rook active.",
  ],
  [
    "Keep the c8 bishop free while supporting d5. Take on c4 to draw a4 from White and gain access to b4.",
    "e3 e6 Bxc4 Bb4 O-O O-O Qe2 Nbd7",
    "Let White recover the pawn. Pin the c3 knight to slow e4, then bring the other knight to d7 to help prepare c5.",
    8,
    "e3 b5 a4 b4 Na2 e6 Bxc4 Be7",
    "Delaying a4 lets you support c4 with b5. When a4 comes, advance with tempo on the knight. Return the pawn to finish development while the knight sits on the rim.",
  ],
  [
    "Use the queen on a5 to pin c3 while the king stays on e1. Build a compact center and develop the light bishop before e6.",
    "Bc4 Bf5 Bd2 e6 Qe2 Bb4 O-O-O Nbd7",
    "Develop the bishop to f5 before e6 shuts it in. It looks down the diagonal toward c2. After White breaks the queen pin, add pressure on c3 and prepare to castle.",
    6,
    "b4 Qxb4 Rb1 Qd6 Nf3 Nf6",
    "The b-pawn lures your queen onto the rook’s file. After taking it, retreat to d6 where the queen covers d5. Develop immediately because White has compensation in time.",
  ],
];

export function buildStudies(roots, offset) {
  return studies.flatMap(
    ([goal, extension, plan, prefix, deviation, response], root) => {
      const { name, side, san, count, guided } = roots[root];
      return [extension, deviation].map((moves, i) => {
        const start = i ? prefix : count;
        const full = san.split(" ").slice(0, start).concat(moves.split(" "));
        return {
          id: offset + 2 * root + i,
          root,
          name,
          side,
          start,
          study: true,
          goal,
          plan: i ? response : plan,
          line: i
            ? "Off theory · " + moves.split(" ")[0]
            : "Deeper line · " + guided.line,
          san: full.join(" "),
          count: full.length,
        };
      });
    },
  );
}
