import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from 'vite';
import { diagnosticsDirectory, chromeExecutable } from './local-diagnostics.mjs';

const { default: puppeteer } = await import(process.env.INTLUI_BROWSER_DRIVER || 'puppeteer-core');
const output = await diagnosticsDirectory('browser-lifecycle');
console.log('Local diagnostics:', output);
const server = await createServer({
  configFile: false,
  server: { host: '127.0.0.1', port: 0, hmr: false },
});
let browser, page;
const errors = [];
async function until(check, label) {
  const end = Date.now() + 15000;
  while (Date.now() < end) {
    if (await check()) return;
    await delay(50);
  }
  throw Error('Timed out: ' + label);
}
try {
  await server.listen();
  browser = await puppeteer.launch({
    executablePath: chromeExecutable(),
    headless: true,
    timeout: 30000,
    protocolTimeout: 30000,
    dumpio: true,
    userDataDir: await mkdtemp(join(output, 'chrome-')),
    args: [
      '--disable-gpu',
      '--disable-software-rasterizer',
      ...(process.env.INTLUI_CHROME_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
    ],
  });
  page = await browser.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  const cdp = await browser.target().createCDPSession();
  const workers = async () =>
    (await cdp.send('Target.getTargets')).targetInfos.filter((t) => t.type === 'worker');
  await page.goto(
    `http://127.0.0.1:${server.httpServer.address().port}/packages/react/test/fixtures/lifecycle.html`,
  );
  await page.waitForSelector('#mount');
  assert.equal((await workers()).length, 0);
  const clean = async () => {
    await page.waitForFunction(() => {
      const r = window.lifecycle.resources();
      return (
        !document.querySelector('iframe') &&
        r.intervals === 0 &&
        r.frames === 0 &&
        r.listeners === 0
      );
    });
    await until(async () => (await workers()).length === 0, 'worker termination');
    const counts = await page.evaluate(() => [window.lifecycle.ticks, window.lifecycle.rendered]);
    await delay(150);
    assert.deepEqual(
      await page.evaluate(() => [window.lifecycle.ticks, window.lifecycle.rendered]),
      counts,
    );
  };
  for (let cycle = 0; cycle < 3; cycle++) {
    await page.click('#mount');
    await page.waitForSelector('input[type=checkbox]');
    await until(async () => (await workers()).length === 1, 'one live worker');
    assert.equal(
      await page.$eval('input', (el) => el.checked),
      false,
      'Remount must reset local state',
    );
    await page.click('input');
    await page.waitForFunction(() => document.querySelector('input')?.checked);
    await page.evaluate(() => {
      window.savedControl = document.querySelector('input');
      window.savedFrame = document.querySelector('iframe');
    });
    const previousRevision = await page.evaluate(() => window.lifecycle.lastRevision);
    await page.click('#update');
    await page.waitForFunction(
      (previous) => window.lifecycle.lastRevision > previous,
      {},
      previousRevision,
    );
    assert(
      await page.evaluate(
        () =>
          window.savedControl === document.querySelector('input') &&
          window.savedFrame === document.querySelector('iframe') &&
          window.savedControl.checked,
      ),
    );
    assert.equal(
      await page.evaluate(() => window.lifecycle.resources().intervals),
      1,
      'Updates must not duplicate timers',
    );
    await page.click('#pause');
    await page.waitForFunction(() => window.lifecycle.resources().intervals === 0);
    const ticks = await page.evaluate(() => window.lifecycle.ticks);
    await delay(150);
    assert.equal(await page.evaluate(() => window.lifecycle.ticks), ticks);
    await page.click('#resume');
    await page.waitForFunction(() => window.lifecycle.resources().intervals === 1);
    await page.click('#fail');
    await page.waitForSelector('[role=alert]');
    assert.equal(await page.$('input'), null, 'Render errors must remove stale controls');
    await page.click('#recover');
    await page.waitForSelector('input');
    assert.equal(
      await page.$eval('input', (el) => el.checked),
      true,
      'Recovery preserves runtime state',
    );
    await page.click('#unmount');
    await clean();
  }
  // Dispose while startup is still in progress, including StrictMode cleanup.
  await page.evaluate(() => {
    window.lifecycle.blockHandshake = true;
  });
  await page.click('#mount');
  await page.waitForSelector('iframe');
  await page.click('#unmount');
  await clean();
  assert.deepEqual(errors, []);
  await page.screenshot({ path: join(output, 'lifecycle.png') });
  await writeFile(
    join(output, 'summary.json'),
    JSON.stringify(
      {
        passed: true,
        cycles: 3,
        checks: [
          'state and DOM preserved across data updates',
          'render error recovery',
          'timer pause/resume and cleanup',
          'worker termination',
          'iframe/listener/animation-frame cleanup',
          'StrictMode and remount reset',
        ],
      },
      null,
      2,
    ),
  );
  console.log(
    'Passed: StrictMode state preservation, recovery, timers and repeated renderer cleanup.',
  );
} catch (error) {
  await writeFile(
    join(output, 'failure.json'),
    JSON.stringify({ error: error.stack, errors }, null, 2),
  );
  await page?.screenshot({ path: join(output, 'failure.png') }).catch(() => {});
  throw error;
} finally {
  try {
    await browser?.close();
  } finally {
    await server.close();
  }
}
