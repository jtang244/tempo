import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "@lichess-org/chessground/assets/chessground.base.css";
import "@lichess-org/chessground/assets/chessground.cburnett.css";
import "./style.css";
import { Chessground } from "@lichess-org/chessground";
import { Chess } from "chess.js";
import {
  catalog,
  loadLesson,
  normalize,
  explain,
  tradeoff,
} from "./catalog.js";
import { compare } from "./engine.js";
const entries = catalog(
  Object.values(
    import.meta.glob("./openings/*.tsv", {
      query: "?raw",
      import: "default",
      eager: true,
    }),
  ),
);
let query = "",
  pageIndex = 0,
  attempted,
  coachIndex;
const pageSize = 30;
const identifier = (entry, side) =>
  entry.side === side ? entry.id : entry.id + "-" + side;
const resolve = (id) => entries[parseInt(id)] || entries[0];
const sideFor = (id) => String(id).split("-")[1] || resolve(id).side;
function showResults() {
  const words = normalize(query).trim().split(/\s+/);
  const results = entries.filter(
    (e) =>
      (filter !== "Black" || e.count > 1) &&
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
  const text =
    m.color === lesson.side
      ? lesson.tips[Math.floor(index / 2)]
      : explain(m, lesson.moves[index - 1]);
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
  orientation,
  filter = "All";
const color = (s) => (s === "w" ? "white" : "black");
const board = Chessground($("#board"), {
  coordinates: false,
  premovable: { enabled: false },
  drawable: {
    enabled: false,
    brushes: {
      guide: { key: "guide", color: "#efae22", opacity: 0.94, lineWidth: 15 },
    },
  },
  animation: { duration: 210 },
  movable: { free: false, rookCastle: false, events: { after: attempt } },
});
function reset() {
  clearTimeout(timer);
  lesson = loadLesson(resolve(data.id), sideFor(data.id));
  orientation = color(lesson.side);
  ply = view = lesson.side === "w" ? 0 : 1;
  hint = error = busy = false;
  assisted = new Set();
  render();
}
function advance() {
  ply++;
  view = ply;
  hint = error = false;
  if (ply === lesson.moves.length) {
    const today = dateKey(new Date());
    if (!data.days.includes(today)) data.days.push(today);
    data.runs.push({ id: data.id, mode, help: assisted.size, date: today });
    save();
    tick(880);
  } else tick();
  busy = lesson.moves[ply]?.color !== lesson.side && ply < lesson.moves.length;
  render();
  if (busy) timer = setTimeout(advance, 560);
}
function attempt(from, to) {
  const m = lesson.moves[ply];
  if (busy || view !== ply || !m) return;
  if (m.from === from && m.to === to) advance();
  else {
    assisted.add(ply);
    attempted = new Chess(m.before).move({ from, to });
    error = true;
    tick(134);
    render();
  }
}
function render() {
  const { moves, tips, name, line, side } = lesson;
  const review = view !== ply,
    done = ply === moves.length;
  const active = !review && !done && !busy;
  const prev = moves[view - 1],
    m = moves[view],
    game = new Chess(prev?.after || moves[0].before);
  const dests = new Map();
  if (active)
    for (const { from, to } of game.moves({ verbose: true })) {
      if (!dests.has(from)) dests.set(from, []);
      dests.get(from).push(to);
    }
  board.set({
    orientation,
    fen: game.fen(),
    lastMove: prev ? [prev.from, prev.to] : undefined,
    turnColor: color(game.turn()),
    movable: { color: active ? color(side) : undefined, dests },
  });

  board.setAutoShapes(
    active && hint ? [{ orig: m.from, dest: m.to, brush: "guide" }] : [],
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
    btn("Progress", "ChartNoAxesColumn", "Progress");
  $("#tools").innerHTML =
    btn(
      "Progress",
      "Flame",
      streak() + " <span>day streak</span>",
      "Training streak",
    ) + btn("Settings", "Settings");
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
    btn("Start", "ChevronsLeft", "", "First position", !view || busy) +
    btn("Back", "ChevronLeft", "", "Previous move", !view || busy) +
    btn("Forward", "ChevronRight", "", "Next played move", !review || busy) +
    btn("Latest", "ChevronsRight", "", "Latest position", !review || busy) +
    "</div><div>" +
    btn("Reset", "RotateCcw", "", "Restart line") +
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
  const desc = review
    ? prev
      ? prev.san +
        " · " +
        (prev.color === side
          ? tips[Math.floor((view - 1) / 2)]
          : explain(prev, moves[view - 2]))
      : "The starting position. Step forward to review each move."
    : done
      ? tips.length -
        assisted.size +
        " of " +
        tips.length +
        " moves played without a hint or mistake. " +
        (learn
          ? "Try it from memory in Practice."
          : "Repeat the line to build recall.")
      : busy
        ? "Waiting for your opponent’s reply…"
        : error
          ? ((learn || hint ? tradeoff(attempted, m) : "") ||
              explain(attempted, prev)) +
            " " +
            (hint ? "Follow the arrow." : "Try another move.")
          : learn || hint
            ? tips[step - 1]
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
  let actions = review
    ? btn("Latest", "Play", "Return to training")
    : done
      ? btn(
          learn ? "Practice" : "Reset",
          learn ? "Target" : "RotateCcw",
          learn ? "Start practice" : "Practice again",
        ) + btn("Library", "LibraryBig", "", "Choose opening")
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
        '<span class="' +
        (i < view ? "past" : i === view ? "now" : "") +
        '">' +
        (learn || i < ply || (i === ply && hint) ? mv.san : "••") +
        "</span>",
    )
    .join("");
  $("#lesson").innerHTML =
    '<div class="tabs">' +
    btn("Learn", "BookOpen", "Learn", "Learn", false, learn ? "on" : "") +
    btn(
      "Practice",
      "Target",
      "Practice",
      "Practice",
      false,
      !learn ? "on" : "",
    ) +
    '</div><div class="status"><b>' +
    (done && !review
      ? "Completed"
      : "Move " + step + " <span>of " + tips.length + "</span>") +
    '</b><div><i class="dot ' +
    color(game.turn()) +
    '"></i>' +
    (game.turn() === "w" ? "White" : "Black") +
    ' to move</div></div><div class="track">' +
    tips
      .map((_, i) => '<i class="' + (i < step ? "filled" : "") + '"></i>')
      .join("") +
    '</div><article><h1 class="' +
    (error ? "error" : "") +
    '">' +
    heading +
    "</h1><p>" +
    desc +
    '</p></article><div class="sequence"><h3>' +
    icon("ListOrdered") +
    "Move sequence</h3><div>" +
    sequence +
    "</div></div><footer>" +
    actions +
    "</footer>";

  const seq = $(".sequence>div");
  const current = seq.querySelector(".now") || seq.lastElementChild;
  seq.scrollTop = current.offsetTop - 36;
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
      (active && prev
        ? '<button data-act="Reply">Why ' + prev.san + "?</button>"
        : "") +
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
      '</div><input id="search" type="search" placeholder="Search openings, moves or ECO codes" aria-label="Search openings"><div id="pages"></div><div id="matches"></div>';
  } else if (page === "Progress") {
    const counts = new Map();
    for (const r of data.runs) {
      const stat = counts.get(r.id) || { count: 0, perfect: false };
      stat.count++;
      stat.perfect ||= r.mode === "Practice" && !r.help;
      counts.set(r.id, stat);
    }
    html =
      "<p>" +
      streak() +
      " day streak · " +
      data.runs.length +
      " completed runs</p><h3>" +
      counts.size +
      " lines trained</h3><p>Finish a line in Practice without hints or mistakes to earn a trophy.</p>" +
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
function action(a) {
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
  if (a.startsWith("open")) {
    data.id = a.includes("-") ? a.slice(4) : Number(a.slice(4));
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
  if (!dialog.open && ["ArrowLeft", "ArrowRight"].includes(e.key))
    action(e.key === "ArrowLeft" ? "Back" : "Forward");
});
reset();
