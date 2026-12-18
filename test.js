import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import lessons from "./lessons.js";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", console.error);
  await p.goto(pathToFileURL("dist/index.html").href);
  await p.waitForTimeout(450);

  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click({ timeout: 2500 });
  const play = async (s, black = false) => {
    const { x, y, width } = await p.locator("cg-board").boundingBox();
    const f = s.charCodeAt(0) - 97,
      r = 8 - Number(s[1]);
    await p.mouse.click(
      x + (width * ((black ? 7 - f : f) + 0.5)) / 8,
      y + (width * ((black ? 7 - r : r) + 0.5)) / 8,
    );
  };
  await play("d2");
  await play("d4");
  await p.waitForSelector(".error", { timeout: 2000 });
  await click("Hint");
  await p.waitForSelector("cg-container svg line", {
    state: "attached",
    timeout: 2500,
  });
  await click("Practice");
  await click("Flip");
  await click("Flip");
  await click("Settings");
  await click("Theme");
  await click("Coords");
  await click("Close");
  for (const [i, l] of lessons.entries()) {
    await click("Library");
    await click("open" + i);
    for (const m of l.moves.filter((m) => m.color === l.side)) {
      await p.waitForTimeout(265);
      await play(m.from, l.side === "b");
      await play(m.to, l.side === "b");
      await p.waitForTimeout(70);
      await p.waitForFunction(
        () => !document.querySelector("h1").textContent.includes("Correct"),
        null,
        { timeout: 2200 },
      );
    }
    assert.equal(await p.locator("h1").textContent(), "Line complete!", l.name);
    console.log(l.line);
  }
  await p.reload();
  await click("Progress");
  assert.equal(await p.locator(".row mark").count(), 12);
} finally {
  await browser.close();
}
