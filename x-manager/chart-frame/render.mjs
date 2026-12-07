// Usage: node render.mjs posts/<name>.json  →  out/<name>.png (2400×1350, X 16:9)
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { renderSpecToSVG, validateSpec } from "ztd-charts/server";
import { chromium } from "playwright";
import { tokens, chartTheme } from "./theme.mjs";

const W = 1200, H = 675, PAD = 56, CHART_H = 440;
const dir = path.dirname(new URL(import.meta.url).pathname);

const file = process.argv[2];
if (!file) {
  console.error("Usage: node render.mjs posts/<name>.json");
  process.exit(1);
}
const post = JSON.parse(await readFile(file, "utf8"));
for (const key of ["title", "source", "chart"]) {
  if (!post[key]) throw new Error(`${file}: missing "${key}"`);
}
const check = validateSpec(post.chart);
for (const w of check.warnings) console.warn(`warn ${w.path}: ${w.message}`);
if (!check.valid) {
  throw new Error(check.errors.map((e) => `${e.path}: ${e.message}`).join("\n"));
}

const svg = renderSpecToSVG(post.chart, {
  width: W - PAD * 2,
  height: CHART_H,
  theme: chartTheme,
  frame: false,
  padding: 0,
  background: false,
  locale: "en-US",
});

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const title = post.accent
  ? esc(post.title).replace(esc(post.accent), `<em>${esc(post.accent)}</em>`)
  : esc(post.title);
const duck = (await readFile(path.join(dir, "assets/duck.png"))).toString("base64");

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  body { background: ${tokens.bg}; }
  #frame { width: ${W}px; height: ${H}px; padding: ${PAD - 8}px ${PAD}px ${PAD - 16}px; display: flex; flex-direction: column;
    background: ${tokens.bg}; color: ${tokens.ink}; font-family: ${tokens.font}; }
  h1 { font-size: 44px; line-height: 1.12; font-weight: 800; letter-spacing: -0.02em; }
  h1 em { font-style: normal; color: ${tokens.accent}; }
  .sub { margin-top: 10px; font-size: 21px; color: ${tokens.muted}; }
  .chart { flex: 1; display: flex; align-items: center; }
  footer { display: flex; justify-content: space-between; align-items: center; gap: 24px;
    padding-top: 14px; border-top: 1px solid ${tokens.line}; font-size: 16px; color: ${tokens.muted}; }
  .brand { display: flex; align-items: center; gap: 10px; color: ${tokens.ink}; font-weight: 700; white-space: nowrap; }
  .brand img { width: 34px; height: 34px; border-radius: 50%; }
</style></head><body><div id="frame">
  <h1>${title}</h1>
  ${post.subtitle ? `<p class="sub">${esc(post.subtitle)}</p>` : ""}
  <div class="chart">${svg}</div>
  <footer>
    <span>Source: ${esc(post.source)}${post.note ? ` · ${esc(post.note)}` : ""}</span>
    <span class="brand"><img src="data:image/png;base64,${duck}" alt="">@oddduckcharts</span>
  </footer>
</div></body></html>`;

const out = path.join(dir, "out", path.basename(file).replace(/\.json$/, ".png"));
await mkdir(path.dirname(out), { recursive: true });
// Uses the installed Google Chrome; without it, run `npx playwright install chromium` and drop `channel`
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.locator("#frame").screenshot({ path: out });
} finally {
  await browser.close();
}
console.log(out);
