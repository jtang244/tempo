import { chromium } from "playwright";

export function launchBrowser() {
  return chromium.launch({
    executablePath:
      process.env.CHROME_PATH ??
      (process.platform === "win32"
        ? "C:/Program Files/Google/Chrome/Application/chrome.exe"
        : undefined),
  });
}

export async function openTrainer(page) {
  const url = "https://tempo.test/";
  await page.route(url, (route) =>
    route.fulfill({ path: "dist/index.html", contentType: "text/html" }),
  );
  page.setDefaultNavigationTimeout(60000);
  await page.goto(url);
}
