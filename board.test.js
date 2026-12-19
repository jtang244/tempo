import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".checks", { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 760 } });
  const errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.setDefaultTimeout(3500);
  await p.goto(pathToFileURL("dist/index.html").href);
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click();
  const pos = async (sq) => {
    const { x, y, width } = await p.locator("cg-board").boundingBox();
    return [
      x + ((sq.charCodeAt(0) - 96.5) * width) / 8,
      y + ((8.5 - sq[1]) * width) / 8,
    ];
  };
  const tap = async (sq) => p.mouse.click(...(await pos(sq)));
  async function play(a, b) {
    await tap(a);
    await tap(b);
    await p.waitForTimeout(280);
  }
  const drag = async (a, b, button = "left") => {
    await p.mouse.move(...(await pos(a)));
    await p.mouse.down({ button });
    await p.mouse.move(...(await pos(b)), { steps: 10 });
    await p.mouse.up({ button });
    await p.waitForTimeout(250);
  };
  async function at(selector, sq, flipped = false) {
    const rect = await p.locator(selector).first().boundingBox();
    const bounds = await p.locator("cg-board").boundingBox();
    let [x, y] = await pos(sq);
    if (flipped) {
      x = bounds.x * 2 + bounds.width - x;
      y = bounds.y * 2 + bounds.height - y;
    }
    assert.ok(
      Math.abs(rect.x + rect.width / 2 - x) < 2 &&
        Math.abs(rect.y + rect.height / 2 - y) < 2,
      selector + " at " + sq,
    );
  }
  await p.waitForSelector(".source");
  await at(".source", "e2");
  await click("Flip");
  await at(".source", "e2", true);
  await click("Flip");
  await tap("e2");
  await p.mouse.move(...(await pos("e4")));
  await p.waitForSelector(".landing");
  await at(".landing", "e4");
  await p.screenshot({ path: ".checks/select.png" });
  await tap("e4");
  await p.waitForSelector(".feedback.good");
  await p.waitForTimeout(850);
  await click("jump1");
  assert.match(await p.innerText("h1"), /Review/);
  await click("Explore");
  await drag("c7", "c5");
  await p.waitForSelector(".free-line button");
  await click("Back");
  await click("Forward");
  await play("g1", "f3");
  await click("Back");
  await play("d2", "d4");
  assert.equal(await p.innerText(".free-line .on"), "2. d4");
  await p.waitForSelector(".danger");
  await at(".danger", "c5");
  await click("Flip");
  await at(".danger", "c5", true);
  await click("Flip");
  await drag("c5", "d4", "right");
  await p.waitForSelector("svg line", { state: "attached" });
  await p.screenshot({ path: ".checks/explore.png" });
  await p.keyboard.press("Escape");
  await click("Resume");
  assert.match(await p.innerText("h1"), /Review/);
  await click("Latest");
  await play("b1", "c3");
  await p.waitForSelector(".miss", { state: "attached" });
  await at(".miss", "c3");
  await click("Practice");
  assert.equal(await p.locator(".source").count(), 0);
  await click("Explore");
  await play("f2", "f3");
  await play("e7", "e5");
  await play("g2", "g4");
  await play("d8", "h4");
  assert.equal(await p.innerText("h1"), "Checkmate");
  await p.waitForSelector("square.check");
  await click("Resume");
  assert.equal(await p.innerText("h1"), "Your move");
  await click("Threats");
  assert.match(await p.innerText(".attack-note"), /No pieces/);
  await p.setViewportSize({ width: 390, height: 844 });
  await click("Explore");
  await click("Draw");
  const touch = await p.context().newCDPSession(p);
  await touch.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  async function finger(type, sq) {
    const [x, y] = await pos(sq);
    await touch.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  }
  await finger("touchStart", "g1");
  await finger("touchMove", "f3");
  await finger("touchEnd", "f3");
  await p.waitForSelector("cg-container svg line", { state: "attached" });
  await finger("touchStart", "c3");
  await finger("touchEnd", "c3");
  await p.waitForSelector("cg-container svg circle", { state: "attached" });
  await click("Draw");
  await click("Erase");
  await p.waitForSelector("cg-container svg line", { state: "detached" });
  await click("Resume");
  assert.equal(await p.locator(".draw-layer").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Board interactions passed");
} finally {
  await browser.close();
}
