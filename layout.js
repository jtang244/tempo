import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
});
const p = await browser.newPage();
await p.goto(pathToFileURL("dist/index.html").href);
for (const [width, height] of [
  [390, 844],
  [1280, 720],
  [1024, 850],
  [1366, 768],
  [960, 760],
]) {
  await p.setViewportSize({ width, height });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(
    () => {
      const gap =
        document.querySelector("#board").clientWidth -
        document.querySelector("cg-board").clientWidth;
      return gap >= 0 && gap < 8;
    },
    null,
    { timeout: 5000 },
  );
  await p.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
      ),
  );
  console.log(
    width,
    await p.evaluate(() =>
      ["main", "aside", "#board"].map((s) => {
        const { x, y, width, height } = document
          .querySelector(s)
          .getBoundingClientRect();
        return [x, y, width, height];
      }),
    ),
  );
  if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth))
    throw Error("Horizontal overflow at " + width);
}
await browser.close();
