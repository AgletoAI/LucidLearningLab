// End-to-end check of the Android wake-up alarm, run by CI on the emulator.
// Talks to the app's WebView over the Chrome DevTools Protocol (debug builds
// only), finishes onboarding, plants a Night-mode session whose alarm is
// ALARM_IN_S seconds ahead, and reloads so the app reschedules. The CI script
// then checks that Android posted the ringing alarm notification.
//
// Usage: node alarm-e2e.cjs [http://127.0.0.1:9222]   (Node 22+: built-in fetch and WebSocket)
const base = process.argv[2] || 'http://127.0.0.1:9222';
const ALARM_IN_S = Number(process.env.ALARM_IN_S || 90);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function connect() {
  const targets = await (await fetch(`${base}/json`)).json();
  const page = targets.find((t) => t.type === 'page' && /localhost/.test(t.url)) || targets.find((t) => t.type === 'page');
  if (!page) throw new Error('No WebView page found: ' + JSON.stringify(targets));
  console.log('Connected to', page.url);
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
  };
  const evaluate = (expression) => new Promise((ok, fail) => {
    const n = ++id;
    waiting.set(n, (msg) => {
      const r = msg.result;
      if (msg.error || r?.exceptionDetails) fail(new Error(JSON.stringify(msg.error || r.exceptionDetails)));
      else ok(r?.result?.value);
    });
    ws.send(JSON.stringify({ id: n, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } }));
  });
  return { evaluate, close: () => ws.close() };
}

const clickText = (label) => `(() => {
  const b = [...document.querySelectorAll('button, a')].find((e) => e.textContent.trim().startsWith(${JSON.stringify(label)}));
  if (b) b.click();
  return !!b;
})()`;

(async () => {
  let page = await connect();
  // Onboarding with the defaults, as a user would.
  for (let i = 0; i < 12 && (await page.evaluate(clickText('Continue'))); i++) await sleep(300);
  await page.evaluate(clickText('Start'));
  await sleep(1500);

  const alarmAt = await page.evaluate(`(() => {
    const d = new Date();
    const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const at = Date.now() + ${ALARM_IN_S} * 1000;
    localStorage.setItem('lll-night-session', JSON.stringify({
      night: key, stage: 'sleeping', wbtb: true, technique: 'ssild', cue: false, alarmAt: at,
      startedAt: Date.now(), wakeStartedAt: null, backToBedAt: null, wakeMinutes: 20,
    }));
    return at;
  })()`);
  // Reload on the Today screen: the app reschedules on start (syncNative).
  await page.evaluate(`setTimeout(() => { location.hash = '#/'; location.reload(); }, 50), true`);
  page.close();
  await sleep(6000);
  page = await connect();
  const text = await page.evaluate('document.body.innerText');
  page.close();
  if (!/Today/.test(text)) throw new Error('App did not reach the Today screen:\n' + String(text).slice(0, 500));
  console.log('Alarm planted for', new Date(alarmAt).toISOString());
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
