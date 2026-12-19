import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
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
  await click("Variations");
  const rows = p.locator('[data-act^="branch"]');
  assert.equal(await rows.count(), 8);
  await p.screenshot({ path: ".checks/picker.png" });
  await rows.nth(1).click();
  assert.match(await p.innerText(".status"), /Move 7/);
  assert.match(await p.innerText(".sequence h3"), /Challenge/);
  await click("Practice");
  await p.reload();
  assert.match(await p.innerText(".status"), /Move 7/);
  await click("Variations");
  await p.uncheck("#jump");
  await rows.first().click();
  assert.match(await p.innerText(".status"), /Move 1 /);
  await click("Library");
  await p.selectOption("#scope", "Challenges");
  assert.match(await p.innerText("#pages"), /6,173/);
  await p.fill("#search", "Sicilian");
  await p.locator("#matches button").first().click();
  assert.match(await p.innerText("#cover"), /Sicilian/);
  assert.deepEqual(errors, []);
  console.log("Variation picker, drill, full line, search and reload passed");
} finally {
  await browser.close();
}
