import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { Chess } from "chess.js";
import { catalog } from "./catalog.js";
import vm from "node:vm";
if (!isMainThread) {
  const loader = readFileSync(
    "node_modules/stockfish.js/stockfish.wasm.js",
    "utf8",
  ).replace(
    "stockfish.wasm",
    "data:application/wasm;base64," +
      readFileSync("node_modules/stockfish.js/stockfish.wasm").toString(
        "base64",
      ),
  );
  let results = new Map();
  const ctx = {
    console,
    fetch,
    WebAssembly,
    atob,
    setTimeout,
    clearTimeout,
    performance,
    importScripts() {},
    self: { location: { href: "file:///engine" } },
    postMessage(data) {
      const match = data.match(
        /depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+) .*?pv ([a-h][1-8].*)/,
      );
      if (match)
        results.set(+match[2], {
          d: +match[1],
          score: match[3] === "cp" ? +match[4] : Math.sign(+match[4]) * 10000,
          pv: match[5].split(" "),
        });
      if (data.startsWith("bestmove"))
        parentPort.postMessage([...results.values()]);
    },
  };
  vm.runInNewContext(loader, ctx);
  const send = (data) => ctx.onmessage({ data });
  send("uci");
  send("setoption name MultiPV value 7");
  parentPort.on("message", (fen) => {
    results.clear();
    send("ucinewgame");
    send("position fen " + fen);
    send("go depth 8");
  });
} else {
  const base = catalog(
    [..."abcde"].map((c) => readFileSync("openings/" + c + ".tsv", "utf8")),
  );
  mkdirSync(".checks", { recursive: true });
  const guided = process.argv.includes("--guided");
  const deep = process.argv.includes("--deep") || guided;
  const cache = guided
    ? ".checks/guided.json"
    : deep
      ? ".checks/replies.json"
      : ".checks/full.json";
  if (deep) {
    const branches = JSON.parse(readFileSync("openings/branches.json", "utf8"));
    for (const e of base) {
      const list = branches[e.id];
      let first = list[0]?.[0]
        .split(" ")
        .slice(0, guided ? 2 : 1)
        .join(" ");
      if (!first && !e.san.endsWith("#")) {
        const game = new Chess();
        e.san.split(" ").forEach((m) => game.move(m));
        first = game.move(
          JSON.parse(readFileSync(".checks/full.json", "utf8"))[e.id][0].pv[0],
        ).san;
      }
      if (
        ((!guided && list.length < 5) || e.id < 12) &&
        first &&
        !first.endsWith("#")
      ) {
        e.prefix = first;
        e.san += " " + first;
      } else e.skip = true;
    }
  }
  const all = existsSync(cache) ? JSON.parse(readFileSync(cache, "utf8")) : [];
  const queue = base.filter(
    (e) => !e.skip && !all[e.id] && !e.san.endsWith("#"),
  );
  const workers = Math.min(8, queue.length);
  for (let i = 0; i < workers; i++) {
    let w = new Worker(new URL(import.meta.url));
    function next() {
      const entry = queue.shift();
      if (!entry) return w.terminate();
      const game = new Chess();
      entry.san.split(" ").forEach((s) => game.move(s));
      const timeout = setTimeout(() => {
        throw Error("Engine timed out for " + entry.id);
      }, 15000);
      w.once("message", (results) => {
        clearTimeout(timeout);

        all[entry.id] = deep
          ? { prefix: entry.prefix, lines: results }
          : results;
        if (entry.id % 250 === 0) {
          writeFileSync(cache, JSON.stringify(all));
        }
        next();
      });
      w.postMessage(game.fen());
    }
    next();
  }
  process.once("beforeExit", () => writeFileSync(cache, JSON.stringify(all)));
}
