import loader from "stockfish.js/stockfish.wasm.js?raw";
import wasm from "stockfish.js/stockfish.wasm?url&inline";
const engine = loader.replace(
  "stockfish.wasm",
  new URL(wasm, location.href).href,
);
import { Chess } from "chess.js";
import { explain } from "./catalog.js";

let worker,
  url,
  serial = 0;
const cache = new Map();
const uci = (m) => m.from + m.to + (m.promotion || "");
const score = (s) =>
  s.mate
    ? "Mate " +
      (s.value > 0 ? "for " : "against ") +
      "the mover in " +
      Math.abs(s.value)
    : (s.value > 0 ? "+" : "") + (s.value / 100).toFixed(2);
const rank = (s) =>
  s.mate ? Math.sign(s.value) * (100000 - Math.abs(s.value)) : s.value;
export function compare(base, alternative, output) {
  const request = ++serial;
  worker?.terminate();
  const key = base.before + base.san + alternative.san;
  if (cache.has(key)) {
    output.innerHTML = cache.get(key);
    return;
  }
  output.textContent = "Checking both moves with Stockfish…";
  const fail = () => {
    if (request === serial)
      output.textContent = "Analysis unavailable. " + explain(alternative);
  };
  try {
    url ??= URL.createObjectURL(
      new Blob([engine], { type: "text/javascript" }),
    );
    worker = new Worker(url);
    const result = {};
    const timeout = setTimeout(() => {
      if (request === serial) {
        worker.terminate();
        fail();
      }
    }, 12000);
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      if (request !== serial) return;
      const info = data.match(
        /depth (\d+) .*score (cp|mate) (-?\d+) .*?pv ([a-h][1-8].*)/,
      );
      if (info) {
        const pv = info[4].trim().split(" ");
        result[pv[0]] = {
          depth: +info[1],
          mate: info[2] === "mate",
          value: +info[3],
          pv,
        };
      }
      if (!data.startsWith("bestmove")) return;
      clearTimeout(timeout);
      worker.terminate();
      const a = result[uci(base)],
        b = result[uci(alternative)];
      if (!a || !b) return fail();
      const diff = rank(a) - rank(b);
      const verdict =
        diff >= 100
          ? "The lesson move looks stronger."
          : diff >= 45
            ? "The lesson move has a small edge."
            : diff <= -45
              ? "Stockfish prefers the alternative here."
              : "Both moves score similarly here.";
      function variation(move, s) {
        const game = new Chess(move.after);
        const line = [];
        for (const token of s.pv.slice(1, 5)) {
          try {
            line.push(game.move(token));
          } catch {
            break;
          }
        }
        const reply = line[0];
        return (
          '<div class="variation"><b>' +
          move.san +
          " · " +
          score(s) +
          "</b><br>" +
          (reply
            ? "Possible reply " + reply.san + ". " + explain(reply, move)
            : explain(move)) +
          "<small>" +
          [move, ...line].map((m) => m.san).join("  →  ") +
          "</small></div>"
        );
      }
      const html =
        "<b>" +
        verdict +
        "</b>" +
        variation(alternative, b) +
        variation(base, a) +
        "<small>Stockfish · depth " +
        Math.min(a.depth, b.depth) +
        " · estimates in pawns for " +
        (base.color === "w" ? "White" : "Black") +
        ". Higher is better. Short searches can miss tactics.</small>";
      output.innerHTML = html;
      cache.set(key, html);
    };
    for (const cmd of [
      "uci",
      "setoption name MultiPV value 2",
      "position fen " + base.before,
      "go depth 13 searchmoves " + uci(base) + " " + uci(alternative),
    ])
      worker.postMessage(cmd);
  } catch {
    fail();
  }
}

// A separate search keeps move comparisons independent of a live game.
export function findMove(fen, signal) {
  return new Promise((resolve, reject) => {
    url ??= URL.createObjectURL(
      new Blob([engine], { type: "text/javascript" }),
    );
    const bot = new Worker(url);
    const stop = () => finish(null);
    const timeout = setTimeout(() => finish(null), 8000);
    function finish(move) {
      clearTimeout(timeout);
      signal.removeEventListener("abort", stop);
      bot.terminate();
      if (move) resolve(move);
      else reject(new Error("Search stopped"));
    }
    signal.addEventListener("abort", stop, { once: true });
    bot.onerror = stop;
    bot.onmessage = ({ data }) => {
      if (!data.startsWith("bestmove ")) return;
      try {
        finish(new Chess(fen).move(data.split(" ")[1]));
      } catch {
        stop();
      }
    };
    for (const cmd of [
      "uci",
      "position fen " + fen,
      "go depth 12 movetime 700",
    ])
      bot.postMessage(cmd);
  });
}
