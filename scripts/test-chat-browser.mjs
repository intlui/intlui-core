import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { writeFile, mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { diagnosticsDirectory, chromeExecutable } from './local-diagnostics.mjs';

// Use the same maintained browser driver as the other release scenarios. The
// previous raw CDP pipe could time out before creating a page and hid stderr.
const { default: puppeteer } = await import(process.env.INTLUI_BROWSER_DRIVER || 'puppeteer-core');
const output = await diagnosticsDirectory('browser-chat');
console.log('Local diagnostics:', output);
const probe = createServer();
probe.listen(0, '127.0.0.1');
await once(probe, 'listening');
const port = probe.address().port;
await new Promise((resolve) => probe.close(resolve));
const origin = 'http://127.0.0.1:' + port;
const env = { ...process.env, PORT: String(port) };
delete env.OPENAI_API_KEY;
const app = spawn(process.execPath, ['examples/vite-node/server.mjs', '--demo'], {
  cwd: process.cwd(),
  windowsHide: true,
  env,
  stdio: ['ignore', 'pipe', 'pipe'],
});
let logs = '',
  browser,
  page,
  spawnError;
const pageErrors = [];
app.on('error', (error) => {
  spawnError = error;
});
app.stdout.on('data', (chunk) => {
  logs += chunk;
});
app.stderr.on('data', (chunk) => {
  logs += chunk;
});
const evaluate = (expression) => page.evaluate(expression);
async function until(fn, label, timeout = 20000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    if (spawnError) throw spawnError;
    if (app.exitCode !== null) throw Error('Demo server exited: ' + app.exitCode);
    if (await fn()) return;
    await delay(50);
  }
  throw Error('Timed out: ' + label);
}
try {
  await until(async () => {
    try {
      return (await fetch(origin + '/api/config', { signal: AbortSignal.timeout(1000) })).ok;
    } catch {
      return false;
    }
  }, 'app start');
  console.log('Chat server ready');
  browser = await puppeteer.launch({
    executablePath: chromeExecutable(),
    headless: true,
    // Opt-in only for isolated test environments that cannot start Chrome's sandbox.
    args: [
      '--disable-gpu',
      '--disable-software-rasterizer',
      ...(process.env.INTLUI_CHROME_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
    ],
    timeout: 30000,
    protocolTimeout: 30000,
    dumpio: true,
    userDataDir: await mkdtemp(join(output, 'chrome-')),
  });
  console.log('Chrome connected:', await browser.version());
  page = await browser.newPage();
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto(origin, { waitUntil: 'networkidle0' });
  console.log('Chat page loaded');
  await until(
    () => evaluate(`Boolean(document.querySelector('form button:not([disabled])'))`),
    'hydrated hook',
  );
  await evaluate(`document.querySelector('form').requestSubmit()`);
  await until(
    () => evaluate(`Boolean(document.querySelector('input[type=checkbox]'))`),
    'DIL checkbox',
  );
  await evaluate(`document.querySelector('input[type=checkbox]').click()`);
  await until(
    () =>
      evaluate(`!Array.from(document.querySelectorAll('button')).some(b=>b.textContent==='Stop')`),
    'stream complete',
  );
  assert(
    await evaluate(`document.querySelector('input[type=checkbox]').checked`),
    'State must survive streaming updates',
  );
  await evaluate(
    `(()=>{const input=document.querySelector('textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,'Second message');input.dispatchEvent(new Event('input',{bubbles:true}));})()`,
  );
  await until(() => evaluate(`!document.querySelector('form button').disabled`), 'second prompt');
  await evaluate(`document.querySelector('form').requestSubmit()`);
  await until(
    () => evaluate(`document.body.textContent.includes('Previous turns: 1.')`),
    'server conversation context',
  );
  assert(
    await evaluate(`document.querySelector('input[type=checkbox]').checked`),
    'Earlier controls must remain mounted',
  );
  await page.screenshot({ path: join(output, 'chat.png') });
  await evaluate(
    `Array.from(document.querySelectorAll('button')).find(b=>b.textContent==='New conversation').click()`,
  );
  await until(
    () => evaluate(`document.querySelectorAll('article').length===0`),
    'conversation reset',
  );
  assert.deepEqual(pageErrors, [], 'Unexpected browser errors');
  console.log(
    'Browser passed: hook hydration, send, DIL interaction, state across streaming, server history and reset.',
  );
} catch (error) {
  await writeFile(
    join(output, 'failure.json'),
    JSON.stringify({ error: error.stack, pageErrors }, null, 2),
  );
  if (page) await page.screenshot({ path: join(output, 'failure.png') }).catch(() => {});
  throw error;
} finally {
  try {
    if (browser) await browser.close();
  } finally {
    app.kill();
    await writeFile(join(output, 'server.log'), logs);
  }
}
