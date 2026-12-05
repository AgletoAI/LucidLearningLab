// End-to-end check of the Android wake-up alarm, run by CI on the emulator.
// Connects to the app's WebView over Chrome DevTools (debug builds only),
// finishes onboarding, plants a Night-mode session whose alarm is ALARM_IN_S
// seconds ahead, and makes the app reschedule. The CI script then checks that
// Android registered the alarm clock and posted the ringing notification.
//
// Usage: node alarm-e2e.cjs <cdp-url>   (e.g. http://127.0.0.1:9222)
const { chromium } = require('playwright-core');

const ALARM_IN_S = Number(process.env.ALARM_IN_S || 90);

(async () => {
  const browser = await chromium.connectOverCDP(process.argv[2] || 'http://127.0.0.1:9222');
  const ctx = browser.contexts()[0];
  const page = ctx.pages().find((p) => p.url().startsWith('https://localhost')) || ctx.pages()[0];
  if (!page) throw new Error('No WebView page found');
  console.log('Connected to', page.url());

  // Onboarding: the same steps a user takes with the defaults.
  for (let i = 0; i < 12; i++) {
    const cont = page.locator('text=Continue');
    if (await cont.count()) { await cont.first().click(); await page.waitForTimeout(250); continue; }
    break;
  }
  const start = page.locator('text=Start');
  if (await start.count()) { await start.first().click(); await page.waitForTimeout(800); }

  // Night mode with lights out and an alarm shortly ahead (as if the user tapped "Lights out").
  const alarmAt = await page.evaluate((secs) => {
    const d = new Date();
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const at = Date.now() + secs * 1000;
    localStorage.setItem('lll-night-session', JSON.stringify({
      night: key, stage: 'sleeping', wbtb: true, technique: 'ssild', cue: false, alarmAt: at,
      startedAt: Date.now(), wakeStartedAt: null, backToBedAt: null, wakeMinutes: 20,
    }));
    return at;
  }, ALARM_IN_S);
  // Reload on the Today screen: the app reschedules on start (syncNative).
  await page.evaluate(() => { location.hash = '#/'; location.reload(); });
  await page.waitForTimeout(5000);
  const text = await page.evaluate(() => document.body.innerText);
  if (!/Today/.test(text)) throw new Error('App did not reach the Today screen:\n' + text.slice(0, 500));
  console.log('Alarm planted for', new Date(alarmAt).toISOString());
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
