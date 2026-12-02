import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const SHOTS = [
  { id: "agent-visualizer", url: "https://agent-visualizer.vercel.app/", wait: 5000 },
  { id: "capital-governance-forum", url: "https://capital-governance-forum.vercel.app", wait: 2500 },
  { id: "ryvo", url: "https://ryvo-lux.vercel.app/", wait: 2500 },
  { id: "ai-resume-studio", url: "https://ai-resume-studio-snowy.vercel.app/", wait: 2500 },
  { id: "hacker-news-portal", url: "https://hn-news-two.vercel.app/", wait: 2500 },
  { id: "sunrise-furniture", url: "https://www.sunrisefurnitures.com/", wait: 3000 },
];

// Optional: pass ids to retake only some, e.g. `node scripts/capture-screenshots.mjs ryvo`
const only = process.argv.slice(2);
const OUT = "public/images/projects";

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});

for (const shot of SHOTS) {
  if (only.length && !only.includes(shot.id)) continue;
  const page = await context.newPage();
  try {
    await page.goto(shot.url, { waitUntil: "networkidle", timeout: 45000 });
    await page.waitForTimeout(shot.wait);
    await page.screenshot({
      path: `${OUT}/${shot.id}.jpg`,
      type: "jpeg",
      quality: 82,
    });
    console.log("ok  ", shot.id);
  } catch (err) {
    console.log("FAIL", shot.id, String(err).split("\n")[0]);
  } finally {
    await page.close();
  }
}

await browser.close();