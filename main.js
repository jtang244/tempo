import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "@lichess-org/chessground/assets/chessground.base.css";
import "@lichess-org/chessground/assets/chessground.cburnett.css";
import "./style.css";
import { Chessground } from "@lichess-org/chessground";
import { drawingLayer, boardEffects, Exploration } from "./board.js";
import { Chess } from "chess.js";
import {
  catalog,
  expand,
  loadLesson,
  normalize,
  explain,
  tradeoff,
} from "./catalog.js";
import { annotate, purpose, takeaway } from "./coach.js";
import { compare, findMove } from "./engine.js";
import branches from "./openings/branches.json";
const roots = catalog(
  Object.values(
    import.meta.glob("./openings/*.tsv", {
      query: "?raw",
      import: "default",
      eager: true,
    }),
  ),
);
const entries = expand(roots, branches);
import { buildStudies } from "./studies.js";
const studies = buildStudies(roots, entries.length);
const guidedCount = roots.filter((e) => e.guided).length;
import { traps, trapEntries } from "./traps.js";
let defense = false,
  trapQuery = "";
function showTraps() {
  const text = normalize(trapQuery.trim());
  $("#traplist").innerHTML =
    traps
      .filter((t) => normalize(t.name + " " + t.family).includes(text))
      .map((t) => {
        const e = t.entries[Number(defense)];
        const won = data.runs.some(
          (r) => r.id === e.id && !r.help && r.mode === "Practice",
        );
        return (
          '<button class="row" data-act="' +
          e.id +
          '"><i class="dot ' +
          color(e.side) +
          '"></i><div>' +
          t.name +
          "<small>" +
          t.family +
          " · Play " +
          color(e.side) +
          "</small></div>" +
          icon(won ? "Trophy" : "ChevronRight") +
          "</button>"
        );
      })
      .join("") || "<p>No matching traps.</p>";
  $("#traplist").scrollTop = 0;
  paint();
}
function trapPicker() {
  $("#modal").innerHTML =
    '<div class="title"><h2>Traps</h2>' +
    btn("Close", "X") +
    '</div><div class="tabs"><button data-act="Punish" class="' +
    (!defense ? "on" : "") +
    '">Punish</button><button data-act="Avoid" class="' +
    (defense ? "on" : "") +
    '">Avoid</button></div><p class="note">' +
    (defense
      ? "Find a safe move before the trap springs."
      : "Find the tactic after your opponent’s mistake.") +
    '</p><input type="search" aria-label="Search traps" id="trapsearch" placeholder="Search ' +
    traps.length +
    ' traps or openings"><div id="traplist"></div>';
  $("#trapsearch").value = trapQuery;
  $("#trapsearch").oninput = (e) => {
    trapQuery = e.target.value;
    showTraps();
  };
  showTraps();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
let scope = "All lines";
function variationPicker() {
  const current = resolve(data.id);
  const root = entries[current.root ?? current.id];
  const rows = root.variations
    .map((v) => {
      const first = v.tail.split(" ").slice(0, 3).join(" ");
      const start =
        Math.floor(root.count / 2) + 1 + (root.count % 2 ? "..." : ".") + first;
      const side = v.challenge ? v.side : lesson.side;
      const label = v.challenge ? "Challenge" : "Engine line";
      const id = identifier(v, side);
      return (
        '<button class="row" data-act="branch' +
        id +
        '"><div><b>' +
        start +
        "</b> · " +
        label +
        "<small>" +
        v.tail +
        "</small><small>Play " +
        color(side) +
        "</small></div>" +
        icon(v.id === current.id ? "Check" : "ChevronRight") +
        "</button>"
      );
    })
    .join("");
  $("#modal").innerHTML =
    '<div class="title"><h2>Variations</h2>' +
    btn("Close", "X") +
    "</div><h3>" +
    root.name +
    " · " +
    root.line +
    "</h3><p>" +
    root.san +
    '</p><label class="jump"><input type="checkbox" id="jump" checked> Start at the branch point</label><p class="note">Stockfish practice lines. In a challenge, respond to a weaker move by the opponent.</p>' +
    rows +
    '<button class="row" data-act="open' +
    identifier(root, root.count === 1 ? "w" : lesson.side) +
    '"><div>Original line<small>' +
    root.line +
    "</small></div>" +
    icon("RotateCcw") +
    "</button>";
  paint();
  dialog.showModal();
  dialog.scrollTop = 0;
}

let query = "",
  pageIndex = 0,
  attempted,
  coachIndex;
const pageSize = 30;
const identifier = (entry, side) =>
  entry.side === side ? entry.id : entry.id + "-" + side;
const resolve = (id) =>
  String(id).startsWith("trap")
    ? trapEntries[Number(id.slice(4))]
    : entries[parseInt(id)] ||
      studies[Number(id) - entries.length] ||
      entries[0];
const sideFor = (id) => String(id).split("-")[1] || resolve(id).side;
function showResults() {
  const words = normalize(query).trim().split(/\s+/);
  const results = entries.filter(
    (e) =>
      (filter !== "Black" || e.count > 1) &&
      (!e.challenge ||
        filter === "All" ||
        filter.toLowerCase() === color(e.side)) &&
      (scope === "All lines" ||
        (scope === "Originals"
          ? !e.tail
          : scope === "Challenges"
            ? e.challenge
            : e.tail && !e.challenge)) &&
      words.every((w) => e.search.includes(w)),
  );
  const start = pageIndex * pageSize;
  $("#matches").innerHTML =
    results
      .slice(start, start + pageSize)
      .map((e) => {
        const side = filter === "All" ? e.side : filter === "White" ? "w" : "b";
        const id = identifier(e, side);
        return (
          '<button class="row" data-act="open' +
          id +
          '"><i class="dot ' +
          color(side) +
          '"></i><div>' +
          e.name +
          "<small>" +
          e.line +
          (e.tail
            ? e.challenge
              ? " · Challenge"
              : " · Engine line"
            : " · " + e.variations.length + " variations") +
          "</small><small>" +
          (e.eco || "Guided") +
          " · " +
          color(side) +
          " · " +
          e.san +
          "</small></div>" +
          icon(id === data.id ? "Check" : "ChevronRight") +
          "</button>"
        );
      })
      .join("") ||
    "<p>No matching lines. Try an opening name, move or ECO code.</p>";
  $("#pages").innerHTML =
    "<span>" +
    results.length.toLocaleString() +
    " lines · " +
    (results.length ? pageIndex + 1 : 0) +
    " / " +
    Math.ceil(results.length / pageSize) +
    "</span>" +
    btn("Earlier", "ChevronLeft", "", "Previous page", !pageIndex) +
    btn(
      "Later",
      "ChevronRight",
      "",
      "Next page",
      start + pageSize >= results.length,
    );
  $("#matches").scrollTop = 0;
  paint();
}
function coaching(index, alternative) {
  coachIndex = index;
  const m = lesson.moves[index];
  const moves = new Chess(m.before)
    .moves({ verbose: true })
    .filter((x) => x.san !== m.san);
  const text = lesson.notes[index];
  const title = (m.color === "w" ? "White" : "Black") + " · " + m.san;
  $("#modal").innerHTML =
    '<div class="title"><h2>' +
    title +
    "</h2>" +
    btn("Close", "X") +
    "</div><p>" +
    text +
    "</p>" +
    (moves.length
      ? '<label>Compare with <select id="other">' +
        moves.map((x) => "<option>" + x.san + "</option>").join("") +
        '</select></label><p id="effect"></p><div id="analysis" aria-live="polite"></div>'
      : "<p>This is the only legal move.</p>") +
    '<div id="stepper">' +
    btn("PreviousNote", "ChevronLeft", "Previous", "Previous move", !index) +
    btn(
      "NextNote",
      "ChevronRight",
      "Next",
      "Next move",
      index === lesson.moves.length - 1 ||
        (mode === "Practice" && index >= ply - 1),
    ) +
    "</div>";
  if (moves.length) {
    const select = $("#other");
    select.value =
      alternative?.san ||
      moves.find((x) => x.captured || x.san.includes("+"))?.san ||
      moves.find((x) =>
        ["e4", "d4", "Nf3", "c4", "e5", "c5", "d5", "Nf6"].includes(x.san),
      )?.san ||
      moves[0].san;
    select.onchange = () => {
      const alt = moves.find((x) => x.san === select.value);
      $("#effect").textContent =
        alt.san +
        " · " +
        explain(alt, lesson.moves[index - 1]) +
        " " +
        tradeoff(alt, m);
      compare(m, alt, $("#analysis"));
    };
    select.onchange();
  }
  paint();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

import {
  createIcons,
  Pencil,
  Eraser,
  Compass,
  ShieldAlert,
  Zap,
  GraduationCap,
  LibraryBig,
  ChartNoAxesColumn,
  Flame,
  Settings,
  ArrowDownUp,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  ChevronDown,
  BookOpen,
  Target,
  Lightbulb,
  ArrowRight,
  X,
  Check,
  CheckCheck,
  Eye,
  ListOrdered,
  Play,
  Trophy,
} from "lucide";
const icons = {
  Pencil,
  Eraser,
  Compass,
  ShieldAlert,
  Zap,
  GraduationCap,
  LibraryBig,
  ChartNoAxesColumn,
  Flame,
  Settings,
  ArrowDownUp,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  ChevronDown,
  BookOpen,
  Target,
  Lightbulb,
  ArrowRight,
  X,
  Check,
  CheckCheck,
  Eye,
  ListOrdered,
  Play,
  Trophy,
};
const $ = (s) => document.querySelector(s);
const icon = (name) => '<i data-lucide="' + name + '"></i>';
const btn = (
  action,
  symbol,
  label = "",
  title = action,
  disabled = false,
  cls = "",
) =>
  '<button class="' +
  cls +
  '" data-act="' +
  action +
  '" aria-label="' +
  title +
  '" title="' +
  title +
  '" ' +
  (disabled ? "disabled" : "") +
  ">" +
  icon(symbol) +
  (label ? '<span class="caption">' + label + "</span>" : "") +
  "</button>";
const paint = () =>
  createIcons({ icons, attrs: { width: 20, height: 20, "stroke-width": 1.9 } });
const dialog = $("dialog");
const data = { id: 0, sound: true, coords: true, days: [], runs: [], theme: 0 };
try {
  Object.assign(data, JSON.parse(localStorage.tempo));
} catch {}
function save() {
  try {
    localStorage.tempo = JSON.stringify(data);
  } catch {
    $(".logo").title = "Storage unavailable. Progress is temporary.";
  }
}
const dateKey = (d) => [d.getFullYear(), d.getMonth(), d.getDate()].join("-");
function streak() {
  let d = new Date(),
    n = 0;
  if (!data.days.includes(dateKey(d))) d.setDate(d.getDate() - 1);
  while (data.days.includes(dateKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
let audio;
function tick(freq = 300) {
  if (!data.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(freq / 2, t + 0.07);
  g.gain.value = 0.18;
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(t + 0.13);
}
let lesson,
  ply,
  view,
  mode = "Learn",
  hint,
  error,
  busy,
  timer,
  assisted,
  skipped,
  orientation,
  filter = "All";
const color = (s) => (s === "w" ? "white" : "black");
let exploring = null,
  threats = false;
const board = Chessground($("#board"), {
  coordinates: false,
  premovable: { enabled: false },
  drawable: {
    enabled: true,
    brushes: {
      guide: { key: "guide", color: "#efae22", opacity: 0.94, lineWidth: 15 },
    },
  },
  animation: {
    duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 210,
  },
  movable: { free: false, rookCastle: false, events: { after: attempt } },
});
const effects = boardEffects($("#board"), board);
function nextLesson() {
  const current = resolve(data.id);
  if (current.trap)
    return trapEntries[(Number(data.id.slice(4)) + 2) % trapEntries.length];
  if (current.guided) return roots[(current.id + 1) % guidedCount];
  if (current.tail) {
    const group = roots[current.root].variations;
    const candidate = group[group.indexOf(current) + 1];
    if (candidate) return candidate;
  }
  const index = current.root ?? current.id;
  return roots[index + 1] ?? roots[0];
}
function continueWith(entry, jump = false) {
  data.id = entry.id;
  if (jump) data.id = identifier(entry, lesson.side);
  data.jump = jump;
  if (entry.trap) defense = entry.defend;
  save();
  reset();
}
function cancelSearch() {
  exploring?.request?.abort();
  if (exploring) exploring.request = null;
}
function leaveBoard() {
  cancelSearch();
  exploring = null;
}
function startMatch() {
  const last = lesson.moves.at(-1);
  if (new Chess(last.after).isGameOver()) return;
  exploring = new Exploration(last.after);
  // Retain the opening history for repetition draws.
  exploring.game = new Chess();
  for (const move of lesson.moves) exploring.game.move(move.san);
  exploring.opponent = true;
  exploring.first = last;
  exploring.human = lesson.side;
  playTurn();
}
function playTurn() {
  const session = exploring;
  session.suggestion = null;
  session.failed = false;
  cancelSearch();
  if (!session.game.isGameOver() && session.game.turn() !== session.human) {
    searchMove(session, false);
  } else render();
}
async function searchMove(session, advice) {
  cancelSearch();
  session.failed = false;
  const token = new AbortController();
  session.request = token;
  render();
  try {
    const move = await findMove(session.game.fen(), token.signal);
    if (token.signal.aborted || exploring !== session) return;
    if (advice) session.suggestion = move;
    else {
      session.play(move.san);
      tick(360);
    }
  } catch {
    if (token.signal.aborted || exploring !== session) return;
    session.failed = true;
  }
  session.request = null;
  render();
}
function comment(move, text) {
  return (
    '<div class="idea"><b>' +
    (move.color === "w" ? "White" : "Black") +
    " · " +
    move.san +
    "</b> " +
    text +
    "</div>"
  );
}
function matchPanel() {
  const s = exploring;
  const { game, index, line, human, request, suggestion, failed } = s;
  const over = game.isGameOver(),
    mine = game.turn() === human;
  const last = s.last || s.first;
  const hintText = suggestion ? purpose(suggestion, last) : "";
  const title = over
    ? game.isCheckmate()
      ? mine
        ? "Checkmate · Stockfish wins"
        : "Checkmate · You win"
      : s.status
    : failed
      ? "Search interrupted"
      : request
        ? mine
          ? "Finding a move…"
          : "Stockfish is thinking…"
        : suggestion
          ? "Try " + suggestion.san
          : game.inCheck()
            ? "You’re in check"
            : mine
              ? "Your move"
              : "Stockfish to move";
  const history = line
    .map(
      (m, i) =>
        '<button data-act="jump' +
        (i + 1) +
        '" class="' +
        (i === index - 1 ? "on" : "") +
        '">' +
        m.before.split(" ")[5] +
        (m.color === "w" ? ". " : "… ") +
        m.san +
        "</button>",
    )
    .join("");
  const start = Math.max(0, index - 2);
  const notes = index
    ? line
        .slice(start, index)
        .map((m, i) => comment(m, purpose(m, line[start + i - 1] || s.first)))
        .join("")
    : comment(last, lesson.notes.at(-1));
  const actions = over
    ? btn("NextLesson", "ArrowRight", "Next lesson")
    : failed || (!mine && !request && index === line.length)
      ? btn("RetryBot", "RotateCcw", "Retry search")
      : !mine && index < line.length
        ? btn("Forward", "ArrowRight", "Replay reply")
        : btn(
            "Suggest",
            "Lightbulb",
            suggestion ? "Hide hint" : "Suggest a move",
            "Coach hint",
            !!request || !mine,
          );
  $("#lesson").innerHTML =
    '<div class="match-top"><b>Play on</b>' +
    btn("Resume", "X", "End game") +
    '</div><div class="status"><b>You play ' +
    color(human) +
    "</b><span>vs Stockfish</span></div><article><h1>" +
    title +
    "</h1>" +
    (suggestion ? "<p>" + hintText + "</p>" : "") +
    notes +
    '</article><div class="sequence"><h3>' +
    icon("ListOrdered") +
    'Game moves</h3><div class="free-line">' +
    (history || "<small>Continuing from the final position</small>") +
    "</div></div><footer>" +
    actions +
    btn(
      "UndoTurn",
      "RotateCcw",
      "",
      "Undo your last move",
      !line.slice(0, index).some((m) => m.color === human),
    ) +
    "</footer>";
  const selected = $(".free-line .on");
  if (selected) selected.parentElement.scrollTop = selected.offsetTop - 25;
  paint();
}
function lessonNotes() {
  const items = lesson.moves
    .map((m, i) => {
      if (mode === "Practice" && i >= ply) return "";
      return (
        '<div class="move-note"><b>' +
        m.before.split(" ")[5] +
        (m.color === "w" ? ". White" : "… Black") +
        " · " +
        m.san +
        "</b><p>" +
        lesson.notes[i] +
        "</p></div>"
      );
    })
    .join("");
  $("#modal").innerHTML =
    '<div class="title"><h2>Move guide</h2>' +
    btn("Close", "X") +
    "</div>" +
    items;
  dialog.showModal();
  dialog.scrollTop = 0;
  paint();
}

function explorePanel(attacked) {
  if (exploring.opponent) return matchPanel();
  const { game, index, line, last, status } = exploring;
  const turn = game.turn() === "w" ? "White" : "Black";
  const desc = last
    ? purpose(last, line[index - 2])
    : "Play either side, then use the arrows below the board to undo or replay moves. Your lesson stays where you left it.";
  const moves = line
    .map(
      (m, i) =>
        '<button class="' +
        (i === index - 1 ? "on" : "") +
        '" data-act="jump' +
        (i + 1) +
        '">' +
        m.before.split(" ")[5] +
        (m.color === "w" ? ". " : "… ") +
        m.san +
        "</button>",
    )
    .join("");
  $("#lesson").innerHTML =
    modeTabs() +
    '<div class="status"><b>Free play</b><div><i class="dot ' +
    color(game.turn()) +
    '"></i>' +
    (game.isGameOver() ? "Game over" : turn + " to move") +
    "</div></div><article><h1>" +
    status +
    "</h1><p>" +
    desc +
    '</p></article><div class="explore-notes"><h3>' +
    icon("ShieldAlert") +
    "Under attack</h3><p>" +
    (attacked.length
      ? turn + " · " + attacked.join(", ")
      : "No pieces under attack for " + turn + ".") +
    "</p><small>" +
    (exploring.drawing
      ? "Drag to draw arrows. Tap to circle. Select Done to move."
      : "Red marks undefended pieces. Amber marks defended pieces.") +
    '</small></div><div class="sequence"><h3>' +
    icon("ListOrdered") +
    'Your moves</h3><div class="free-line">' +
    (moves || "<small>Moves will appear here.</small>") +
    "</div></div><footer>" +
    btn("Resume", "ArrowRight", "Back to " + mode) +
    btn("Reset", "RotateCcw", "", "Reset exploration") +
    "</footer>";

  if (exploring.drawing) drawingLayer(board, $("cg-container"));
  $(".explore-notes h3").insertAdjacentHTML(
    "beforeend",
    btn(
      "Draw",
      "Pencil",
      exploring.drawing ? "Done" : "Draw",
      "Draw arrows and circles",
      false,
      exploring.drawing ? "on" : "",
    ) + btn("Erase", "Eraser", "", "Clear drawings"),
  );
  const selected = $(".free-line .on");
  if (selected) selected.parentElement.scrollTop = selected.offsetTop - 25;
  paint();
}
function modeTabs() {
  return (
    '<div class="tabs modes">' +
    ["Learn", "Practice", "Explore"]
      .map((item, i) =>
        btn(
          item,
          ["BookOpen", "Target", "Compass"][i],
          item,
          item,
          item === "Explore" && busy,
          (exploring ? "Explore" : mode) === item ? "on" : "",
        ),
      )
      .join("") +
    "</div>"
  );
}
function freeMove(from, to, promotion) {
  const game = exploring.game;
  if (
    !promotion &&
    game.get(from)?.type === "p" &&
    ["1", "8"].includes(to[1])
  ) {
    $("#modal").innerHTML =
      '<div class="title"><h2>Promote pawn</h2>' +
      btn("Close", "X") +
      "</div>" +
      Object.entries({ q: "Queen", r: "Rook", b: "Bishop", n: "Knight" })
        .map(
          ([key, name]) =>
            '<button class="row" data-act="promote' +
            from +
            to +
            key +
            '">' +
            name +
            "</button>",
        )
        .join("");
    paint();
    dialog.showModal();
    render();
    return;
  }
  exploring.play({ from, to, promotion });
  tick();
  if (exploring.opponent) return playTurn();
  render();
}

function reset() {
  leaveBoard();
  clearTimeout(timer);
  lesson = annotate(
    loadLesson(resolve(data.id), sideFor(data.id)),
    resolve(data.id),
  );
  orientation = color(lesson.side);
  const entry = resolve(data.id);
  const start =
    entry.trap || entry.study
      ? entry.start
      : data.jump && entry.tail
        ? roots[entry.root].count
        : 0;
  if (entry.trap)
    lesson.tips[Math.floor(start / 2)] = entry.defend ? entry.avoid : entry.why;
  ply = view = start + (lesson.moves[start].color === lesson.side ? 0 : 1);
  skipped = Math.floor(ply / 2);
  hint = error = busy = false;
  assisted = new Set();
  render();
  if (window.matchMedia("(max-width: 960px)").matches) window.scrollTo(0, 0);
}
function advance() {
  ply++;
  view = ply;
  hint = error = false;
  if (ply === lesson.moves.length) {
    const today = dateKey(new Date());
    if (!data.days.includes(today)) data.days.push(today);
    data.runs.push({
      id: data.id,
      drill: Boolean(
        resolve(data.id).study || (data.jump && resolve(data.id).tail),
      ),
      mode,
      help: assisted.size,
      date: today,
    });
    save();
    tick(880);
  } else tick();
  busy = lesson.moves[ply]?.color !== lesson.side && ply < lesson.moves.length;
  render();
  if (busy) timer = setTimeout(advance, 560);
}
function attempt(from, to) {
  if (exploring) return freeMove(from, to);
  const m = lesson.moves[ply];
  if (busy || view !== ply || !m) return;
  if (m.from === from && m.to === to) {
    advance();
    effects.flash(to, true);
  } else {
    assisted.add(ply);
    attempted = new Chess(m.before).move({ from, to });
    error = true;
    tick(134);
    render();
    effects.flash(to, false);
  }
}
function render() {
  const { moves, tips, name, line, side } = lesson;
  const review = view !== ply,
    done = ply === moves.length;
  const active = !exploring && !review && !done && !busy;
  const prev = moves[view - 1],
    m = moves[view],
    game = exploring?.game ?? new Chess(prev?.after || moves[0].before);
  const lastMove = exploring?.last ?? prev;
  const interactive = exploring
    ? !game.isGameOver() &&
      (!exploring.opponent ||
        (!exploring.request && game.turn() === lesson.side))
    : active;
  const dests = new Map();
  if (interactive)
    for (const { from, to } of game.moves({ verbose: true })) {
      if (!dests.has(from)) dests.set(from, []);
      dests.get(from).push(to);
    }
  $(".draw-layer")?.remove();
  board.cancelMove();
  board.set({
    check: game.inCheck(),
    orientation,
    fen: game.fen(),
    lastMove: lastMove ? [lastMove.from, lastMove.to] : undefined,
    turnColor: color(game.turn()),
    movable: { color: interactive ? color(game.turn()) : undefined, dests },
  });

  board.setAutoShapes(
    exploring?.suggestion
      ? [
          {
            orig: exploring.suggestion.from,
            dest: exploring.suggestion.to,
            brush: "guide",
          },
        ]
      : active && hint
        ? [{ orig: m.from, dest: m.to, brush: "guide" }]
        : [],
  );
  const attacked = effects.update(
    game,
    dests,
    orientation,
    threats || !!exploring,
    active && (mode === "Learn" || hint) ? m.from : null,
  );
  $("#board").dataset.theme = data.theme;
  $("#board").querySelector(".labels")?.remove();
  if (data.coords) {
    const files = orientation === "white" ? "abcdefgh" : "hgfedcba";
    $("cg-container").insertAdjacentHTML(
      "beforeend",
      '<div class="labels">' +
        [...files]
          .map(
            (f, i) =>
              '<b style="top:' +
              i * 12.5 +
              '%">' +
              (orientation === "white" ? 8 - i : i + 1) +
              '</b><em style="right:' +
              (7 - i) * 12.5 +
              '%">' +
              f +
              "</em>",
          )
          .join("") +
        "</div>",
    );
  }
  $("nav").innerHTML =
    btn("Train", "GraduationCap", "Train") +
    btn("Library", "LibraryBig", "Library") +
    btn("Traps", "Zap", "Traps") +
    btn("Progress", "ChartNoAxesColumn", "Progress");
  $("#tools").innerHTML =
    btn(
      "Progress",
      "Flame",
      streak() + " <span>day streak</span>",
      "Training streak",
    ) + btn("Settings", "Settings");
  const earlier = exploring ? exploring.index > 0 : view > 0,
    later = exploring ? exploring.index < exploring.line.length : review;
  $("#controls").innerHTML =
    "<div>" +
    btn("Flip", "ArrowDownUp", "", "Flip board") +
    btn(
      "Sound",
      data.sound ? "Volume2" : "VolumeX",
      "",
      data.sound ? "Mute" : "Enable sound",
    ) +
    "</div><div>" +
    btn("Start", "ChevronsLeft", "", "First position", !earlier || busy) +
    btn("Back", "ChevronLeft", "", "Previous move", !earlier || busy) +
    btn("Forward", "ChevronRight", "", "Next played move", !later || busy) +
    btn("Latest", "ChevronsRight", "", "Latest position", !later || busy) +
    "</div><div>" +
    btn(
      "Threats",
      "ShieldAlert",
      "",
      exploring
        ? "Attacks shown in Explore"
        : threats
          ? "Hide attacks"
          : "Show attacked pieces",
      !!exploring,
      threats || exploring ? "enabled" : "",
    ) +
    btn(
      "Reset",
      "RotateCcw",
      "",
      exploring ? "Reset exploration" : "Restart line",
    ) +
    "</div>";
  $("#cover").innerHTML =
    "<strong>" +
    name +
    "</strong><span>" +
    line +
    "</span>" +
    icon("ChevronDown");
  $("#cover").title = name + " · " + line;
  $("#cover").classList.toggle("long", name.length > 20 || line.length > 36);
  if (exploring) return explorePanel(attacked);
  const step = Math.min(tips.length, Math.floor(view / 2) + 1);
  const learn = mode === "Learn";
  let heading = review
    ? "Reviewing moves"
    : done
      ? "Line complete!"
      : busy
        ? "Correct!"
        : error
          ? attempted.san + " · Try again"
          : learn || hint
            ? "Play <mark>" + m.san + "</mark>"
            : "Your move";
  const currentEntry = resolve(data.id);
  $("#cover").dataset.act = currentEntry.trap ? "Traps" : "Library";
  const desc =
    !review && currentEntry.trap && done
      ? currentEntry.defend
        ? "You avoided " + currentEntry.bad + ". " + currentEntry.avoid
        : "The mistake was " +
          currentEntry.bad +
          ". Try " +
          currentEntry.safe +
          " instead. " +
          currentEntry.avoid
      : review
        ? prev
          ? prev.san +
            " · " +
            (prev.color === side
              ? tips[Math.floor((view - 1) / 2)]
              : lesson.notes[view - 1])
          : "The starting position. Step forward to review each move."
        : done
          ? tips.length -
            skipped -
            assisted.size +
            " of " +
            (tips.length - skipped) +
            " moves played without a hint or mistake. " +
            (learn
              ? "Try it from memory in Practice."
              : "Repeat the line to build recall.")
          : busy
            ? lesson.notes[view - 1]
            : error
              ? ((learn || hint ? tradeoff(attempted, m) : "") ||
                  explain(attempted, prev)) +
                " " +
                (hint ? "Follow the arrow." : "Try another move.")
              : learn || hint
                ? tips[step - 1]
                : currentEntry.trap
                  ? currentEntry.defend
                    ? "Avoid the trap. Find a safer move."
                    : "Find the tactical continuation."
                  : "Find the next move from memory. Use a hint if you get stuck.";
  if (active && !error && (learn || hint))
    heading +=
      '<span class="squares">' +
      { p: "Pawn", n: "Knight", b: "Bishop", k: "King", r: "Rook", q: "Queen" }[
        m.piece
      ] +
      " · " +
      m.from +
      " → " +
      m.to +
      "</span>";

  const canPlay = !game.isGameOver();
  const next = done ? nextLesson() : null;
  const branch = currentEntry.variations?.find((v) => !v.challenge);
  let actions = review
    ? btn("Latest", "Play", "Return to training")
    : done
      ? (canPlay
          ? btn("PlayOn", "Play", "Play on", "Continue against Stockfish")
          : "") +
        btn(
          "NextLesson",
          "ArrowRight",
          currentEntry.trap ? "Next trap" : "Next lesson",
          "Next · " + next.name + " · " + next.line,
        )
      : btn(
          "Hint",
          hint ? "Eye" : "Lightbulb",
          hint ? "Hide hint" : "Show hint",
          "Toggle hint",
          busy,
        ) + btn("Show", "ArrowRight", "", "Play this move for me", busy);
  let sequence = moves
    .map(
      (mv, i) =>
        (i % 2 ? "" : "<small>" + (i / 2 + 1) + ".</small>") +
        '<button data-act="jump' +
        (i + 1) +
        '" ' +
        (i >= ply || busy ? "disabled " : "") +
        'class="' +
        (review && i === view - 1 ? "inspecting " : "") +
        (i < view ? "past" : i === view ? "now" : "") +
        '">' +
        (learn || i < ply || (i === ply && hint) ? mv.san : "••") +
        "</button>",
    )
    .join("");
  const options = currentEntry.trap
    ? []
    : entries[currentEntry.root ?? currentEntry.id].variations;
  const rootId = currentEntry.root ?? currentEntry.id;
  const study = studies[rootId * 2];
  const variationLink = currentEntry.trap
    ? '<button data-act="SwapTrap">' +
      (currentEntry.defend ? "Punish instead" : "How to avoid") +
      "</button>"
    : options.length
      ? '<button data-act="Variations">Variations · ' +
        options.length +
        "</button>"
      : "";
  $("#lesson").innerHTML =
    modeTabs() +
    '<div class="status"><b>' +
    (done && !review
      ? "Completed"
      : currentEntry.trap && !review
        ? "Step " + (step - skipped) + " of " + (tips.length - skipped)
        : "Move " + step + " <span>of " + tips.length + "</span>") +
    "</b>" +
    (study
      ? '<button class="study-link" data-act="Plan">Plan & pitfalls</button>'
      : "") +
    '<div><i class="dot ' +
    color(game.turn()) +
    '"></i>' +
    (game.turn() === "w" ? "White" : "Black") +
    ' to move</div></div><div class="track">' +
    tips
      .slice(currentEntry.trap && !review ? skipped : 0)
      .map(
        (_, i) =>
          '<i class="' +
          (i < step - (currentEntry.trap && !review ? skipped : 0)
            ? "filled"
            : "") +
          '"></i>',
      )
      .join("") +
    '</div><article><h1 class="' +
    (error ? "error" : "") +
    '">' +
    heading +
    "</h1><p>" +
    (learn &&
    active &&
    !error &&
    !review &&
    currentEntry.guided &&
    step === 1 &&
    side === study?.side
      ? '<b class="goal">Goal</b> ' + study.goal + "<br>"
      : "") +
    desc +
    '</p></article><div class="sequence"><h3>' +
    icon("ListOrdered") +
    (currentEntry.trap
      ? "Trap sequence"
      : currentEntry.tail
        ? currentEntry.challenge
          ? "Challenge"
          : "Engine line"
        : "Move sequence") +
    variationLink +
    "</h3><div>" +
    sequence +
    "</div></div><footer>" +
    actions +
    "</footer>";

  if (!review && done) {
    $("footer").classList.add("finished");
    $("article").insertAdjacentHTML(
      "beforeend",
      comment(prev, lesson.notes[view - 1]),
    );
    $("article p").textContent = currentEntry.trap
      ? desc
      : tips.length -
        skipped -
        assisted.size +
        " of " +
        (tips.length - skipped) +
        " moves unassisted.";
    if (!canPlay)
      $(".status>div").textContent = game.isCheckmate() ? "Checkmate" : "Draw";
    $("footer").insertAdjacentHTML(
      "afterend",
      '<div class="more">' +
        (branch
          ? '<button data-act="Extend">Continue this line</button>'
          : "") +
        '<button data-act="' +
        (learn ? "Practice" : "Reset") +
        '">' +
        (learn ? "Start practice" : "Repeat line") +
        "</button></div>",
    );
  } else if (active && prev && !error && (learn || hint)) {
    $("article").insertAdjacentHTML(
      "afterbegin",
      comment(prev, lesson.notes[view - 1]),
    );
  }
  if (!review && done) {
    const plan = currentEntry.plan ?? takeaway(currentEntry, side);
    if (plan)
      $("article").insertAdjacentHTML(
        "beforeend",
        '<p class="plan"><b>What next?</b> ' + plan + "</p>",
      );
  }
  if (active && learn && prev && !error) {
    const note = $("article .idea");
    note.outerHTML =
      '<button class="idea reply-note" data-act="Reply" title="Compare replies">' +
      note.innerHTML +
      "</button>";
  }
  const seq = $(".sequence>div");
  const current =
    seq.querySelector(".inspecting") ||
    seq.querySelector(".now") ||
    seq.lastElementChild;
  seq.scrollTop = Math.max(
    0,
    current.offsetTop + current.offsetHeight - seq.clientHeight,
  );
  const explainAt = review || done || busy ? view - 1 : ply;
  const canAsk =
    explainAt >= 0 && (learn || review || done || busy || error || hint);
  $("article").insertAdjacentHTML(
    "beforeend",
    '<div id="coach">' +
      (canAsk
        ? '<button data-act="Why">' +
          (error && !review
            ? "Compare " + attempted.san
            : review || done || busy
              ? "Explain " + prev.san
              : "Compare moves") +
          "</button>"
        : "") +
      (active && prev && (!learn || error)
        ? '<button data-act="Reply">Why ' + prev.san + "?</button>"
        : "") +
      (learn || done ? '<button data-act="Notes">Move guide</button>' : "") +
      "</div>",
  );
  paint();
}
function modal(page) {
  let html = "";
  if (page === "Library") {
    html =
      '<div class="tabs">' +
      ["All", "White", "Black"]
        .map(
          (f) =>
            '<button data-act="' +
            f +
            '" class="' +
            (filter === f ? "on" : "") +
            '">' +
            f +
            "</button>",
        )
        .join("") +
      '</div><div class="searchrow"><select aria-label="Line type" id="scope"><option>All lines</option><option>Originals</option><option>Engine lines</option><option>Challenges</option></select><input id="search" type="search" placeholder="Search openings, moves or ECO codes" aria-label="Search openings"></div><div id="pages"></div><div id="matches"></div>';
  } else if (page === "Progress") {
    const counts = new Map();
    for (const r of data.runs) {
      const stat = counts.get(r.id) || { count: 0, perfect: false };
      stat.count++;
      stat.perfect ||= r.mode === "Practice" && !r.help && !r.drill;
      counts.set(r.id, stat);
    }
    html =
      "<p>" +
      streak() +
      " day streak · " +
      data.runs.length +
      " completed runs</p><h3>" +
      counts.size +
      " lines trained</h3><p>Finish a full line from move one in Practice without hints or mistakes to earn a trophy.</p>" +
      [...counts]
        .reverse()
        .map(([id, stat]) => {
          const e = resolve(id);
          return (
            '<button class="row" data-act="open' +
            id +
            '"><div>' +
            e.name +
            "<small>" +
            e.line +
            " · " +
            color(sideFor(id)) +
            " · " +
            stat.count +
            " completed</small></div>" +
            (stat.perfect
              ? "<mark>" + icon("Trophy") + "</mark>"
              : icon("ChevronRight")) +
            "</button>"
          );
        })
        .join("");
  } else {
    html =
      [
        ["Sound", "Move sounds", data.sound ? "On" : "Off"],
        ["Coords", "Board coordinates", data.coords ? "On" : "Off"],
        ["Theme", "Board color", ["Sage", "Ocean", "Walnut"][data.theme]],
      ]
        .map(
          ([act, label, v]) =>
            '<button class="row" data-act="' +
            act +
            '"><div>' +
            label +
            "</div><mark>" +
            v +
            "</mark></button>",
        )
        .join("") +
      "<p>Click or drag to move a piece. Use ← and → to review played moves. Progress stays in this browser.</p>";
  }
  $("#modal").innerHTML =
    '<div class="title"><h2>' +
    page +
    "</h2>" +
    btn("Close", "X") +
    "</div>" +
    html;
  if (page === "Library") {
    $("#scope").value = scope;
    $("#scope").onchange = (e) => {
      scope = e.target.value;
      pageIndex = 0;
      showResults();
    };
    $("#search").value = query;
    $("#search").oninput = (e) => {
      query = e.target.value;
      pageIndex = 0;
      showResults();
    };
    showResults();
  }
  paint();
  if (!dialog.open) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }
}
function studyGuide() {
  const entry = resolve(data.id);
  const root = entry.root ?? entry.id;
  const pair = studies.slice(root * 2, root * 2 + 2);
  $("#modal").innerHTML =
    '<div class="title"><h2>Plan & pitfalls</h2>' +
    btn("Close", "X") +
    "</div>" +
    "<h3>" +
    entry.name +
    " · " +
    color(pair[0].side) +
    "</h3><p>" +
    pair[0].goal +
    "</p>" +
    pair
      .map((e, i) => {
        const moves = loadLesson(e, e.side).moves;
        const example = moves
          .map(
            (m, j) =>
              (m.color === "w" ? j / 2 + 1 + ". " : "") +
              (j >= e.start ? "<b>" + m.san + "</b>" : m.san),
          )
          .join(" ");
        return (
          '<div class="move-note"><h3>' +
          (i ? "Off theory" : "Deeper line") +
          "</h3><p>" +
          e.plan +
          '</p><p class="example">' +
          example +
          '</p><button class="drill" data-act="open' +
          e.id +
          '">' +
          (i ? "Practice the response" : "Play the continuation") +
          icon("ChevronRight") +
          "</button></div>"
        );
      })
      .join("");
  dialog.showModal();
  dialog.scrollTop = 0;
  paint();
}

function action(a) {
  if (a === "Plan") return studyGuide();
  if (a === "Notes") return lessonNotes();
  if (a === "PlayOn") return startMatch();
  if (a === "NextLesson") return continueWith(nextLesson());
  if (a === "Extend")
    return continueWith(
      resolve(data.id).variations.find((e) => !e.challenge),
      true,
    );
  if (exploring?.opponent) {
    const s = exploring;
    if (a === "Suggest") {
      if (s.suggestion) {
        s.suggestion = null;
        render();
        return;
      }
      return searchMove(s, true);
    }
    if (a === "RetryBot") return searchMove(s, s.game.turn() === s.human);
    if (a === "UndoTurn") {
      const last = s.line
        .slice(0, s.index)
        .findLastIndex((m) => m.color === s.human);
      if (last >= 0) {
        s.go(last);
        playTurn();
      }
      return;
    }
    if (a === "Reset") {
      leaveBoard();
      return startMatch();
    }
    if (
      ["Back", "Forward", "Start", "Latest"].includes(a) ||
      a.startsWith("jump")
    ) {
      cancelSearch();
      s.failed = false;
      s.suggestion = null;
    }
  }
  if (a === "Explore") {
    if (!busy && !exploring) {
      exploring = new Exploration(
        lesson.moves[view - 1]?.after || lesson.moves[0].before,
      );
      render();
    }
    return;
  }

  if (a === "Draw" && exploring) {
    const shapes = board.state.drawable.shapes;
    exploring.drawing = !exploring.drawing;
    render();
    board.setShapes(shapes);
    if (exploring.drawing && matchMedia("(max-width:960px)").matches)
      window.scrollTo(0, 0);
    return;
  }
  if (a === "Erase") {
    board.setShapes([]);
    return;
  }
  if (a === "Threats") {
    threats = !threats;
    render();
    const toast = document.createElement("div");
    toast.className = "attack-note";
    toast.setAttribute("role", "status");
    toast.textContent = !threats
      ? "Attack markers off"
      : $(".danger")
        ? "Red · undefended   /   Amber · defended"
        : "No pieces under attack";
    $(".board-effects").append(toast);
    setTimeout(() => toast.remove(), 1700);
    return;
  }
  if (a.startsWith("promote")) {
    dialog.close();
    return freeMove(a.slice(7, 9), a.slice(9, 11), a[11]);
  }
  if (exploring) {
    if (a === "Resume" || a === "Train" || a === mode) {
      leaveBoard();
      render();
      return;
    }
    if (a === "Learn" || a === "Practice") leaveBoard();
    else if (a === "Reset") {
      exploring.go(0);
      exploring.line = [];
      render();
      return;
    } else if (
      ["Back", "Forward", "Start", "Latest"].includes(a) ||
      a.startsWith("jump")
    ) {
      exploring.go(
        a.startsWith("jump")
          ? Number(a.slice(4))
          : {
              Back: exploring.index - 1,
              Forward: exploring.index + 1,
              Start: 0,
              Latest: exploring.line.length,
            }[a],
      );
      render();
      return;
    }
  }
  if (a.startsWith("jump") && !busy) {
    view = Math.min(ply, Number(a.slice(4)));
    render();
    return;
  }

  if (a === "Traps" || a === "Punish" || a === "Avoid") {
    if (a !== "Traps") defense = a === "Avoid";
    return trapPicker();
  }
  if (a === "SwapTrap") a = "trap" + (Number(data.id.slice(4)) ^ 1);
  if (a.startsWith("trap")) {
    data.id = a;
    data.jump = false;
    defense = resolve(a).defend;
    save();
    dialog.close();
    reset();
    return;
  }
  if (a === "Why")
    return coaching(
      view !== ply || busy || ply === lesson.moves.length ? view - 1 : ply,
      error && view === ply ? attempted : null,
    );
  if (a === "Reply") return coaching(ply - 1);
  if (a === "PreviousNote" || a === "NextNote")
    return coaching(coachIndex + (a === "NextNote" ? 1 : -1));
  if (a === "Earlier" || a === "Later") {
    pageIndex += a === "Later" ? 1 : -1;
    showResults();
    return;
  }
  if (a === "Variations") return variationPicker();
  if (a.startsWith("branch") || a.startsWith("open")) {
    data.jump = a.startsWith("branch") && $("#jump").checked;
    a = a.replace(/^branch/, "open");
    data.id =
      a.includes("-") || a.startsWith("opentrap")
        ? a.slice(4)
        : Number(a.slice(4));
    save();
    dialog.close();
    reset();
    return;
  }
  if (["Library", "Progress", "Settings"].includes(a)) {
    modal(a);
    return;
  }
  if (["All", "White", "Black"].includes(a)) {
    pageIndex = 0;
    filter = a;
    modal("Library");
    return;
  }
  if (a === "Close") {
    dialog.close();
    return;
  }
  if (a === "Learn" || a === "Practice") {
    if (a !== mode) {
      mode = a;
      reset();
    }
    return;
  }
  if (a === "Reset") {
    reset();
    return;
  }
  if (a === "Train") {
    view = ply;
  }
  if (a === "Sound") {
    data.sound = !data.sound;
    tick();
  }
  if (a === "Coords") data.coords = !data.coords;
  if (a === "Theme") data.theme = (data.theme + 1) % 3;
  if (a === "Flip") orientation = orientation === "white" ? "black" : "white";
  if (dialog.open) {
    save();
    modal("Settings");
  }
  if (!busy) {
    if (a === "Hint") {
      hint = !hint;
      error = false;
      assisted.add(ply);
    }
    if (a === "Show") {
      assisted.add(ply);
      advance();
      return;
    }
    if (a === "Back") view = Math.max(0, view - 1);
    if (a === "Start") view = 0;
    if (a === "Forward") view = Math.min(ply, view + 1);
    if (a === "Latest") view = ply;
  }
  save();
  render();
}
document.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
  const b = e.target.closest("[data-act]");
  if (b && !b.disabled) action(b.dataset.act);
});
document.addEventListener("keydown", (e) => {
  if (!dialog.open && e.key === "Escape") {
    if (exploring?.drawing) action("Draw");
    board.cancelMove();
    board.setShapes([]);
    return;
  }
  if (!dialog.open && ["ArrowLeft", "ArrowRight"].includes(e.key))
    action(e.key === "ArrowLeft" ? "Back" : "Forward");
});
reset();
