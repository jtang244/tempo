import { Chess } from "chess.js";

const squareStyle = (sq, flipped) => {
  const file = sq.charCodeAt(0) - 97,
    rank = 8 - Number(sq[1]);
  return (
    "left:" +
    (flipped ? 7 - file : file) * 12.5 +
    "%;top:" +
    (flipped ? 7 - rank : rank) * 12.5 +
    "%"
  );
};

export function boardEffects(el, board) {
  let turn, targets, flipped, overlay, pointed;
  function hover() {
    const cell = overlay?.querySelector(".pointer");
    if (!cell) return;
    const origin = board.state.selected;
    const legal = targets.get(origin)?.includes(pointed);
    const movable = targets.has(pointed);
    cell.hidden = !pointed || (!legal && !movable);
    if (cell.hidden) return;
    cell.style.cssText = squareStyle(pointed, flipped);
    cell.classList.toggle("landing", !!legal);
    cell.dataset.square = pointed;
  }
  el.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") {
      pointed = null;
      hover();
      return;
    }
    pointed = board.getKeyAtDomPos([e.clientX, e.clientY]);
    hover();
  });
  el.addEventListener("pointerleave", () => {
    pointed = null;
    hover();
  });
  el.addEventListener("mouseup", () => requestAnimationFrame(hover));
  el.addEventListener("pointerdown", () =>
    overlay?.querySelector(".feedback")?.remove(),
  );
  const mark = (sq, cls, content = "") =>
    '<div class="' +
    cls +
    '" style="' +
    squareStyle(sq, flipped) +
    '">' +
    content +
    "</div>";
  return {
    update(game, dests, orientation, threats, guide) {
      targets = dests;
      turn = game.turn();
      flipped = orientation === "black";
      overlay?.remove();
      overlay = document.createElement("div");
      overlay.className = "board-effects";
      overlay.setAttribute("aria-hidden", "true");
      let html = '<div class="pointer" hidden></div>';
      if (guide) html += mark(guide, "source");
      const attacked = [];
      if (threats) {
        for (const p of game.board().flat()) {
          if (!p || p.color !== turn) continue;
          const enemy = turn === "w" ? "b" : "w";
          const attackers = game.attackers(p.square, enemy);
          if (!attackers.length) continue;
          const safe = game.isAttacked(p.square, turn);
          attacked.push(p.square);
          html += mark(
            p.square,
            "danger" + (safe ? " guarded" : ""),
            "<b>!</b>",
          );
        }
      }
      overlay.innerHTML = html;
      el.querySelector("cg-container").append(overlay);
      hover();
      return attacked;
    },
    flash(square, ok) {
      overlay.insertAdjacentHTML(
        "beforeend",
        mark(
          square,
          "feedback " + (ok ? "good" : "miss"),
          "<b>" + (ok ? "✓" : "×") + "</b>",
        ),
      );
    },
  };
}

export class Exploration {
  constructor(fen) {
    this.game = new Chess(fen);
    this.line = [];
    this.index = 0;
  }
  play(move) {
    const next = this.game.move(move);
    this.line.splice(this.index, Infinity, next);
    this.index++;
  }
  go(index) {
    const to = Math.max(0, Math.min(this.line.length, index));
    while (this.index > to) {
      this.game.undo();
      this.index--;
    }
    while (this.index < to) {
      this.game.move(this.line[this.index++].san);
    }
  }
  get last() {
    return this.line[this.index - 1];
  }
  get status() {
    if (this.game.isCheckmate()) return "Checkmate";
    if (this.game.isStalemate()) return "Stalemate";
    if (this.game.isDraw()) return "Draw";
    if (this.game.inCheck()) return "Check";
    return this.last?.san || "Try a move";
  }
}

export function drawingLayer(board, container) {
  const layer = document.createElement("div");
  layer.className = "draw-layer";
  container.append(layer);
  const square = (e) => board.getKeyAtDomPos([e.clientX, e.clientY]);
  let start, original;
  layer.onpointerdown = (e) => {
    e.preventDefault();
    layer.setPointerCapture(e.pointerId);
    start = square(e);
    original = board.state.drawable.shapes;
  };
  function preview(e) {
    const end = square(e);
    if (!start || !end) return;
    const dest = end === start ? undefined : end;
    const keep = original.filter((s) => s.orig !== start || s.dest !== dest);
    if (keep.length === original.length)
      keep.push({ orig: start, dest, brush: "blue" });
    board.setShapes(keep);
  }
  layer.onpointermove = preview;
  layer.onpointerup = (e) => {
    preview(e);
    start = null;
  };
  layer.onpointercancel = () => {
    if (start) board.setShapes(original);
    start = null;
  };
  layer.oncontextmenu = (e) => e.preventDefault();
}
