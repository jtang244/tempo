import { Chess } from "chess.js";
const lessons = [
  [
    "Italian Game",
    "Giuoco Piano",
    "w",
    "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4",
    "Take control of the center and open lines for your queen and light-squared bishop.|Develop your knight with tempo by attacking the pawn on e5.|Aim your bishop at f7, the one pawn defended only by the black king.|Support a future push to d4. Your c-pawn can recapture if Black trades there.|Challenge the e5 pawn and attack the bishop on c5 at the same time.|Recapture with your c-pawn to keep two pawns side by side in the center.",
  ],
  [
    "Italian Game",
    "Two Knights Defense",
    "w",
    "e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6 c3",
    "Claim space and free your bishop on f1.|Attack e5 and clear a square for castling.|Develop toward the vulnerable f7 pawn.|Protect e4 from the knight and free your other bishop.|Move your king two squares toward the rook to bring it to safety.|Prepare d4 and give your bishop an escape square on c2 after it retreats to b3.",
  ],
  [
    "Ruy Lopez",
    "Morphy Defense",
    "w",
    "e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1",
    "Occupy the center and open the diagonal to b5.|Pressure e5 and develop toward the center.|Attack the knight defending e5. Taking it immediately would let Black counterattack.|Preserve the bishop while keeping the knight under pressure.|Castle even though e4 is attacked. You can answer a capture with a rook on the e-file.|Defend e4 with your rook and free f1 for a knight later.",
  ],
  [
    "Queen’s Gambit",
    "Declined",
    "w",
    "d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3",
    "Control e5 with a pawn protected by your queen.|Offer a wing pawn to draw Black’s d-pawn away from the center.|Increase pressure on d5 and support a future e4 push.|Pin the knight to the queen to weaken Black’s control of d5.|Reinforce d4 and make room for your light-squared bishop.",
  ],
  [
    "London System",
    "Classical setup",
    "w",
    "d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2",
    "Establish a foothold in the center.|Get the bishop outside your pawn chain before playing e3.|Support d4 and open the f1 bishop’s diagonal.|Bring the knight toward e5 and reinforce d4.|Build a solid triangle of pawns against Black’s pressure.|Bring the b1 knight to d2 to support e4 and reinforce f3.",
  ],
  [
    "Scotch Game",
    "Classical Variation",
    "w",
    "e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Bc5 Be3",
    "Make room for both the queen and bishop.|Force Black to decide how to defend e5.|Open the center before Black can castle.|Recapture with the knight to centralize it and keep the queen safe.|Develop the bishop while adding a defender to d4.",
  ],
  [
    "Sicilian Defense",
    "Najdorf Variation",
    "b",
    "e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6",
    "Control d4 from the flank and create an unbalanced game.|Control e5 so White cannot easily chase your knight after it develops.|Trade a wing pawn for a central pawn and open the c-file for your rook.|Attack e4 to make White spend time defending it.|Keep white pieces out of b5 and prepare queenside expansion.",
  ],
  [
    "Caro-Kann Defense",
    "Advance Variation",
    "b",
    "e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5",
    "Prepare d5 with support from the c-pawn.|Challenge White’s center with your supported pawn.|Develop the bishop before e6 closes its diagonal.|Support d5 and open a path for the f8 bishop.|Attack the base of White’s pawn chain on d4.",
  ],
  [
    "French Defense",
    "Advance Variation",
    "b",
    "e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6",
    "Prepare to contest the center with d5.|Attack e4 and ask White to resolve the tension.|Strike at d4, the base of White’s pawn chain.|Add a second attacker to d4.|Increase pressure on d4 and target the b2 pawn.",
  ],
  [
    "King’s Indian",
    "Classical Variation",
    "b",
    "d4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5",
    "Control e4 before committing your center pawns.|Make room for your dark-squared bishop on g7.|Put the bishop on the long diagonal toward the center.|Control e5 and prevent White from pushing past your knight easily.|Castle to protect your king before opening the center.|Challenge d4 and prepare a kingside attack if White closes the center.",
  ],
  [
    "Slav Defense",
    "Main line",
    "b",
    "d4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5",
    "Meet White in the center and control e4.|Reinforce d5 while keeping the c8 bishop free.|Develop a knight and add pressure to e4.|Take the offered pawn now that White has committed the knight to c3.|Develop actively and control e4 before closing the diagonal with e6.",
  ],
  [
    "Scandinavian",
    "Modern main line",
    "b",
    "e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6",
    "Challenge e4 immediately to open the center.|Recover the pawn and invite White to attack your queen.|Step out of attack while keeping an eye on the knight on c3.|Develop with control over e4 and d5.|Give the queen a retreat route to c7 and secure d5.",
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
