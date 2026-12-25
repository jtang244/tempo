import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { launchBrowser, openTrainer } from "./browser-test.js";

mkdirSync(".checks", { recursive: true });
const browser = await launchBrowser();
try {
  const page = await browser.newPage({
    viewport: { width: 360, height: 740 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await openTrainer(page);
  const tap = (action) =>
    page
      .locator('[data-act="' + action + '"]')
      .first()
      .tap();
  assert.match(await page.innerText("article"), /Goal/);
  await page.screenshot({ path: ".checks/mobile.png" });
  await tap("Plan");
  assert.equal(await page.locator(".drill").count(), 2);
  await page.locator(".drill").last().tap();
  await page.reload();
  assert.match(await page.innerText("#cover"), /Off theory/);
  assert.match(await page.innerText("h1"), /d4/);
  for (let i = 0; i < 3; i++) await tap("Show");
  await page.waitForSelector(".finished");
  assert.match(await page.innerText(".plan"), /h6/);
  await tap("Plan");
  await page.locator(".drill").first().tap();
  assert.match(await page.innerText("h1"), /Bd2/);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
