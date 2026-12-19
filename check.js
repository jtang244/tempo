import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
mkdirSync(".checks", { recursive: true });
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  p.on("pageerror", console.error);
  p.on("console", (m) => console.log(m.text().slice(0, 180)));
  p.setDefaultTimeout(5000);
  await p.goto(pathToFileURL("dist/index.html").href);
  const click = (a) =>
    p
      .locator('[data-act="' + a + '"]')
      .first()
      .click();
  const { x, y, width } = await p.locator("cg-board").boundingBox();
  for (const rank of [6.5, 5.5])
    await p.mouse.click(x + (width * 5.5) / 8, y + (width * rank) / 8);
  await p.waitForSelector(".error");
  await click("Why");
  assert.equal(await p.inputValue("#other"), "f3");
  assert.match(await p.innerText("#effect"), /diagonal/);
  await p.selectOption("#other", { label: "d4" });
  await p.waitForSelector(".variation", { timeout: 14000 });
  console.log(await p.locator("#analysis").innerText());
  await click("Close");
  await click("Library");
  console.log(await p.locator("#pages").innerText());
  await click("Later");
  await click("Earlier");
  await click("Black");
  await p.fill("#search", "Marshall Spassky");
  await p.locator("#matches button").first().click();
  assert.equal(await p.locator(".status .dot.black").count(), 1);
  await click("Reply");
  await p.waitForSelector(".variation", { timeout: 14000 });
  await click("NextNote");
  await p.waitForSelector(".variation", { timeout: 14000 });
  console.log(await p.locator("#analysis").innerText());
  await click("Close");
  await click("Show");
  await p.waitForTimeout(800);
  await p.screenshot({ path: ".checks/long.png" });
  await p.reload();
  assert.match(await p.locator("#cover").innerText(), /Spassky/);
} finally {
  await browser.close();
}
