import { launchBrowser, openTrainer } from "./browser-test.js";
const browser = await launchBrowser();
const p = await browser.newPage();
await openTrainer(p);
for (const [width, height] of [
  [320, 568],
  [360, 740],
  [844, 390],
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
