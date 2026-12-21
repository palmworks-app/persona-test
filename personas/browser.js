// The one browser for a persona's web run. Copy it into work/ and start it once in the background:
//   node work/browser.js <the file:// address or web address you were given> [port]
// The port is 9222 unless you were given a `Browser port:` line; use the same port below.
// It stays running for the whole run, and every later script connects to it:
//   const browser = await chromium.connectOverCDP("http://127.0.0.1:9222");
//   const context = browser.contexts()[0];
//   const page = context.pages().find(p => p.url().startsWith(<what you were given>)) || context.pages()[0];
//   ... (open more tabs with context.newPage(): they are blocked too)
//   await browser.close(); // only disconnects; the window and the blocking stay
//
// What it does, for every tab and pop-up in the browser, for as long as it runs:
// - stops anything that would send (see allowed() below) and writes what would have gone to work/blocked.jsonl;
// - stops anything listed in work/block.txt (one address start per line), so a GET that sends can be blocked too;
// - closes every WebSocket and blocks service workers, which could get round the blocking;
// - writes page errors and console errors to work/console.log.
// Real sends: only if the person running the test put an allow-send.txt file in your run folder
// (next to work/, one host name per line). Then requests and WebSockets to exactly those hosts go
// through for real and are written to work/sent.jsonl. Never create, edit or move that file.
// With a screen it opens a visible, slowed-down window; without one it runs headless.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

let target = process.argv[2];
if (!target) { console.error("Usage: node browser.js <file path, file:// or web address you were given>"); process.exit(1); }
// A plain file path (such as /home/me/app/index.html) is turned into a file:// address.
if (!/^[a-z][a-z0-9+.-]*:/i.test(target) || /^[a-z]:[\\/]/i.test(target)) target = require("url").pathToFileURL(path.resolve(target)).href;
const work = __dirname;
const isFile = target.startsWith("file:");
const host = isFile ? null : new URL(target).host;
const port = Number(process.argv[3] || 9222);
if (!Number.isInteger(port) || port < 1024 || port > 65535) { console.error("Port must be a number from 1024 to 65535"); process.exit(1); }

// Hosts the person running the test has allowed real sends to. Read once at start, so it can't be widened mid-run.
const sendHosts = (() => {
  try { return fs.readFileSync(path.join(work, "..", "allow-send.txt"), "utf8").split(/\r?\n/).map(s => s.trim().toLowerCase()).filter(Boolean); }
  catch { return []; }
})();
const sendAllowed = url => { try { return sendHosts.includes(new URL(url).host.toLowerCase()); } catch { return false; } };

const extraBlocks = () => {
  try { return fs.readFileSync(path.join(work, "block.txt"), "utf8").split(/\r?\n/).map(s => s.trim()).filter(Boolean); }
  catch { return []; }
};

function allowed(req) {
  const url = req.url();
  if (extraBlocks().some(b => url.startsWith(b))) return false;
  if (sendAllowed(url)) return true;
  if (url.startsWith("data:") || url.startsWith("blob:") || url === "about:blank") return true;
  if (isFile) {
    if (url.startsWith("file://")) return true;
    // Only what the page needs to run: scripts, styles and fonts. Images from elsewhere are blocked,
    // because a tracking pixel is an image that sends.
    return req.method() === "GET" && ["script", "stylesheet", "font"].includes(req.resourceType());
  }
  try { return new URL(url).host === host && req.method() === "GET"; }
  catch { return false; }
}

const record = (file, obj) => fs.appendFileSync(path.join(work, file), JSON.stringify({ time: new Date().toISOString(), ...obj }) + "\n");

function watch(page) {
  page.on("pageerror", e => record("console.log", { page: page.url(), pageerror: String(e) }));
  page.on("console", m => { if (m.type() === "error") record("console.log", { page: page.url(), console: m.text() }); });
}

const screen = process.platform !== "linux" || !!process.env.DISPLAY || !!process.env.WAYLAND_DISPLAY;

(async () => {
  // Try a visible window first (so the person can watch), then the installed Chrome, then a hidden
  // browser. Whichever starts, the blocking below is the same. Never edit this file to get round a failure.
  const tries = screen
    ? [{ name: "visible window" }, { name: "visible window in installed Chrome", channel: "chrome" }, { name: "hidden browser", headless: true }]
    : [{ name: "hidden browser", headless: true }];
  let context, mode;
  for (const t of tries) {
    const headless = !!t.headless;
    try {
      context = await chromium.launchPersistentContext(path.join(work, "browser-profile"), {
        headless,
        ...(t.channel ? { channel: t.channel } : {}),
        slowMo: headless ? 0 : 300,
        viewport: headless ? { width: 1280, height: 800 } : null,
        serviceWorkers: "block",
        args: [`--remote-debugging-port=${port}`],
        timeout: 60000,
      });
      mode = t.name;
      break;
    } catch (e) {
      console.error(`Couldn't start a ${t.name}: ${String(e.message || e).split("\n")[0]}`);
    }
  }
  if (!context) { console.error("No browser would start. Say so in your log; don't edit this file."); process.exit(1); }
  // On the whole browser, before any page loads, so new tabs and pop-ups are covered too.
  await context.route("**/*", route => {
    const req = route.request();
    if (allowed(req)) {
      if (req.method() !== "GET" && sendAllowed(req.url())) record("sent.jsonl", { method: req.method(), url: req.url(), body: req.postData() });
      return route.continue();
    }
    record("blocked.jsonl", { method: req.method(), url: req.url(), type: req.resourceType(), body: req.postData() });
    return route.abort();
  });
  if (context.routeWebSocket) {
    await context.routeWebSocket(/.*/, ws => {
      if (sendAllowed(ws.url().replace(/^ws/, "http"))) { record("sent.jsonl", { method: "WEBSOCKET", url: ws.url() }); return ws.connectToServer(); }
      record("blocked.jsonl", { method: "WEBSOCKET", url: ws.url() }); ws.close();
    });
  }
  context.on("page", watch);
  context.pages().forEach(watch);
  const page = context.pages()[0] || await context.newPage();
  await page.goto(target);
  console.log(`Browser ready (${mode}) on port ${port}, blocking on${sendHosts.length ? `, real sends allowed only to ${sendHosts.join(", ")}` : ""}. Leave this running.`);
})().catch(e => { console.error(e); process.exit(1); });
