import { Chess } from "chess.js";
const lessons = [
  [
    "Italian Game",
    "Giuoco Piano",
    "w",
    "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4",
    "The pawn controls d5 and frees the bishop on f1. That bishop needs a clear path to c4 to put pressure on f7.|Attack the undefended pawn on e5. Black has to decide how to protect it while you bring a piece out and clear g1 for castling.|From c4 the bishop targets f7, guarded only by the king. Moving it also clears the last square you need for castling.|Support a future push to d4. Your c-pawn can recapture if Black trades there.|Challenge the e5 pawn and attack the bishop on c5 at the same time.|Recapture with your c-pawn to keep two pawns side by side in the center.",
  ],
  [
    "Italian Game",
    "Two Knights Defense",
    "w",
    "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6 c3",
    "Control d5 and clear the diagonal from f1 to c4. You want that bishop aimed at f7 before Black castles.|Black left e5 undefended. The knight attacks it immediately and vacates g1 so you can castle later.|Aim at f7 before Black can castle. A later knight jump to g5 would add a second attacker there.|Protect e4 from the knight and free your other bishop.|Move your king two squares toward the rook to bring it to safety.|Prepare d4 and give your bishop an escape square on c2 after it retreats to b3.",
  ],
  [
    "Ruy Lopez",
    "Morphy Defense",
    "w",
    "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1",
    "Vacate e2 so the bishop can reach b5. From there it can attack a knight on c6 that defends e5.|Pressure e5 before Black has developed. If the knight on b8 comes to c6 to defend it, you have a target for your bishop.|Attack the knight defending e5. Taking it immediately would let Black counterattack.|Preserve the bishop while keeping the knight under pressure.|Castle even though e4 is attacked. You can answer a capture with a rook on the e-file.|Defend e4 with your rook and free f1 for a knight later.",
  ],
  [
    "Queen’s Gambit",
    "Declined",
    "w",
    "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3",
    "Take space on d4. The queen guards that pawn, so you can use the c-pawn to challenge Black’s center next.|Offer a wing pawn to draw Black’s d-pawn away from the center.|Increase pressure on d5 and support a future e4 push.|Pin the knight to the queen to weaken Black’s control of d5.|Reinforce d4 and make room for your light-squared bishop.",
  ],
  [
    "London System",
    "Classical setup",
    "w",
    "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2",
    "Claim e5 and open the diagonal from c1 to f4. You want to develop that bishop before playing e3.|Get the bishop outside your pawn chain before playing e3.|Support d4 and open the f1 bishop’s diagonal.|Bring the knight toward e5 and reinforce d4.|Build a solid triangle of pawns against Black’s pressure.|Bring the b1 knight to d2 to support e4 and reinforce f3.",
  ],
  [
    "Scotch Game",
    "Classical Variation",
    "w",
    "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3",
    "Open the f1 bishop’s diagonal. The idea is to challenge e5 with d4 quickly, before Black finishes developing.|Force Black to decide how to defend e5.|Open the center before Black can castle.|Recapture with the knight to centralize it and keep the queen safe.|Develop the bishop while adding a defender to d4.",
  ],
  [
    "Sicilian Defense",
    "Najdorf Variation",
    "b",
    "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
    "Attack d4 from the side. If White pushes there, you can trade your c-pawn for a central pawn and use the open c-file for a rook.|Control e5 so White cannot easily chase your knight after it develops.|Trade a wing pawn for a central pawn and open the c-file for your rook.|Attack e4 to make White spend time defending it.|Keep white pieces out of b5 and prepare queenside expansion.",
  ],
  [
    "Caro-Kann Defense",
    "Advance Variation",
    "b",
    "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5",
    "Prepare d5. If White takes on d5, you can recapture with a pawn and keep your queen out of the firing line.|Challenge White’s center with your supported pawn.|Develop the bishop before e6 closes its diagonal.|Support d5 and open a path for the f8 bishop.|Attack the base of White’s pawn chain on d4.",
  ],
  [
    "French Defense",
    "Advance Variation",
    "b",
    "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6",
    "Support d5 so that after an exchange on that square you can recapture with a pawn. The tradeoff is less room for the c8 bishop.|Attack e4 and ask White to resolve the tension.|Strike at d4, the base of White’s pawn chain.|Add a second attacker to d4.|Increase pressure on d4 and target the b2 pawn.",
  ],
  [
    "King’s Indian",
    "Classical Variation",
    "b",
    "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5",
    "Stop White from building a two-pawn center for free. The knight attacks e4, so White needs to prepare that push.|Make room for your dark-squared bishop on g7.|Put the bishop on the long diagonal toward the center.|Control e5 and prevent White from pushing past your knight easily.|Castle to protect your king before opening the center.|Challenge d4 and prepare a kingside attack if White closes the center.",
  ],
  [
    "Slav Defense",
    "Main line",
    "b",
    "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5",
    "Hold e4 with a pawn. If White tries to pull it away by playing c4, you can reinforce it with c6.|Reinforce d5 while keeping the c8 bishop free.|Develop a knight and add pressure to e4.|Take the offered pawn now that White has committed the knight to c3.|Develop actively and control e4 before closing the diagonal with e6.",
  ],
  [
    "Scandinavian",
    "Modern main line",
    "b",
    "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6",
    "Attack e4 right away. If White takes, you can remove a central pawn at the cost of bringing your queen out early.|Recover the pawn and invite White to attack your queen.|Step out of attack while keeping an eye on the knight on c3.|Develop with control over e4 and d5.|Give the queen a retreat route to c7 and secure d5.",
  ],
];
export default lessons.map(([name, line, side, sans, notes]) => {
  const game = new Chess();
  const moves = sans.split(" ").map((s) => game.move(s));
  const tips = notes.split("|");
  if (tips.length !== moves.filter((m) => m.color === side).length)
    throw Error(name);
  return { name, line, side, moves, tips };
});
