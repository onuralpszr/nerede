// Drives the web UI in headless Chrome. On a static host (no /api) the page must switch to Browser mode itself.
// usage: node bench/browser_test.mjs http://127.0.0.1:8790/demo/ [browser]
import { spawn } from "node:child_process";
const url = process.argv[2] || "http://127.0.0.1:8765/";
const forceBrowser = process.argv[3] === "browser";
const chrome = spawn(
  "google-chrome",
  [
    "--headless=new",
    "--remote-debugging-port=9333",
    "--no-first-run",
    "--user-data-dir=bench/.chrome",
    "--enable-unsafe-webgpu",
    "--enable-features=Vulkan",
    "about:blank",
  ],
  { stdio: "ignore" },
);
await new Promise((r) => setTimeout(r, 2000));
const target = await (
  await fetch(`http://127.0.0.1:9333/json/new?${encodeURIComponent(url)}`, { method: "PUT" })
).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0;
const pending = {};
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (pending[d.id]) {
    pending[d.id](d.result);
    delete pending[d.id];
  }
};
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) =>
  new Promise((r) => {
    pending[++id] = r;
    ws.send(JSON.stringify({ id, method, params }));
  });
const js = async (expr) =>
  (await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2500);
if (forceBrowser) await js(`document.querySelector('[data-mode=browser]').click()`);
const serverHidden = await js(`document.getElementById('modes').hidden`);
console.log("server toggle hidden:", serverHidden);
const t0 = Date.now();
// only Browser mode has a model to wait for
while ((forceBrowser || serverHidden) && Date.now() - t0 < 300000) {
  // on a small window or without WebGPU the page asks before it downloads the model: say yes
  await js(`document.querySelector('#status .actions .primary')?.click()`);
  const s = await js(`document.getElementById('status').innerText`);
  if (/ready|hazır|wrong|ters/i.test(s)) {
    console.log("status:", s);
    break;
  }
  await sleep(1000);
}
const ask = async (tab, q) => {
  // Filters combine: "all" turns every one on, a click on any other turns it off, so turn off all but `tab`.
  // The box is empty while clicking, so the clicks do not start searches of their own.
  await js(`document.getElementById('q').value = '';
    document.querySelector('[data-tab=all]').click();
    if ('${tab}' !== 'all') document.querySelectorAll('#tabs [data-tab]').forEach((b) => !['all', '${tab}'].includes(b.dataset.tab) && b.click());
    document.getElementById('status').innerText = '';
    document.getElementById('q').value = ${JSON.stringify(q)};
    document.getElementById('go').click()`);
  // headless Chrome has a software WebGPU adapter, so a query can take several seconds
  for (let i = 0; i < 120 && !/ms/.test(await js(`document.getElementById('status').innerText`)); i++)
    await sleep(1000);
  const sel = tab === "photos" ? "figure b" : "li h2";
  console.log(
    `${tab} | ${q} =>`,
    await js(
      `document.getElementById('status').innerText + " | " + [...document.querySelectorAll('${sel}')].slice(0,3).map(e => e.innerText).join(", ")`,
    ),
  );
};
await ask("all", "balık ekmek nerede yenir");
await ask("devfest", "how do I get to the venue");
await ask("gemma", "model kaç dil biliyor");
await ask("photos", "domes and minarets");
ws.close();
chrome.kill();
