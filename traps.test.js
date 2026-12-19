import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { trapEntries } from "./traps.js";
import { loadLesson } from "./catalog.js";
import { mkdirSync } from "node:fs";
mkdirSync(".checks", { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(5000);
  await p.goto(pathToFileURL("dist/index.html").href);
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click();
  await click("Traps");
  assert.equal(await p.locator("#traplist button").count(), 22);
  await p.screenshot({ path: ".checks/traps.png" });
  await click("Avoid");
  await p.fill("#trapsearch", "Scholar");
  await click("trap1");
  assert.match(await p.innerText("h1"), /g6/);
  await click("SwapTrap");
  assert.match(await p.innerText("h1"), /Qxf7#/);
  await click("Practice");
  await p.waitForTimeout(350);
  const { x, y, width } = await p.locator("cg-board").boundingBox();
  for (const [f, r] of [
    [7, 3],
    [5, 1],
  ])
    await p.mouse.click(
      x + ((f + 0.5) * width) / 8,
      y + ((r + 0.5) * width) / 8,
    );
  await p.waitForSelector('h1:has-text("complete")');
  await click("Progress");
  assert.equal(await p.locator(".row mark").count(), 1);
  await click("opentrap0");
  await p.reload();
  assert.match(await p.innerText("#cover"), /Scholar/);
  for (const e of trapEntries) {
    const l = loadLesson(e, e.side);
    assert.equal(l.moves[e.start].color, e.side);
    assert.equal(l.moves.map((m) => m.san).join(" "), e.san);
    await click("Traps");
    await click(e.defend ? "Avoid" : "Punish");
    await click(e.id);
    assert.equal(await p.innerText("h1 mark"), l.moves[e.start].san);
  }
  assert.deepEqual(errors, []);
  console.log("All 44 trap positions verified");
} finally {
  await browser.close();
}
