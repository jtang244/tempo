import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
import { Chess } from "chess.js";
import guided from "./lessons.js";
import { annotate } from "./coach.js";
mkdirSync(".checks", { recursive: true });
for (const g of guided) {
  const lesson = annotate(g, { guided: g });
  assert.equal(lesson.notes.length, g.moves.length);
  assert.ok(lesson.notes.every((n) => n.length > 25));
}
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.setDefaultTimeout(8000);
  await p.goto(pathToFileURL("dist/index.html").href);
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click();
  const step = async () => {
    await click("Show");
    await p.waitForTimeout(650);
  };
  await step();
  await step();
  assert.match(await p.innerText(".idea"), /defends e5/);
  await p.screenshot({ path: ".checks/reason.png", fullPage: true });
  await click("Notes");
  assert.equal(await p.locator(".move-note").count(), 11);
  await click("Close");
  for (let i = 0; i < 4; i++) await step();
  await p.screenshot({ path: ".checks/end.png", fullPage: true });
  await click("PlayOn");
  const wait = () => p.waitForSelector('button[data-act="Suggest"]:enabled');
  await wait();
  const first = (await p.innerText(".free-line button")).split(" ").at(-1);
  const g = new Chess(guided[0].moves.at(-1).after);
  g.move(first);
  await click("Suggest");
  await p.waitForSelector('h1:has-text("Try ")');
  const move = g.move((await p.innerText("h1")).slice(4));
  const { x, y, width } = await p.locator("cg-board").boundingBox();
  for (const sq of [move.from, move.to])
    await p.mouse.click(
      x + (width * (sq.charCodeAt(0) - 96.5)) / 8,
      y + (width * (8.5 - sq[1])) / 8,
    );
  await p.waitForSelector(".free-line button:nth-child(3)");
  await p.screenshot({ path: ".checks/game.png" });
  await click("UndoTurn");
  assert.equal(await p.locator(".free-line .on").innerText(), "6… " + first);
  await click("Resume");
  await click("Extend");
  assert.match(await p.innerText(".status"), /Move 7/);
  await click("Library");
  await click("open0");
  for (let i = 0; i < 6; i++) await step();
  await click("NextLesson");
  assert.match(await p.innerText("#cover"), /Two Knights/);
  await click("Traps");
  await click("trap0");
  await step();
  assert.equal(await p.locator('[data-act="PlayOn"]').count(), 0);
  await click("NextLesson");
  assert.match(await p.innerText("#cover"), /Fool/);
  await click("Traps");
  await click("Avoid");
  await click("trap1");
  await step();
  await click("PlayOn");
  await wait();
  assert.match(await p.innerText(".status"), /black/);
  assert.deepEqual(errors, []);
  console.log(
    "Guided notes, continuations, Stockfish, hints, undo, next lessons and traps passed",
  );
} finally {
  await browser.close();
}
