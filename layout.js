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
  await p.waitForTimeout(350);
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

