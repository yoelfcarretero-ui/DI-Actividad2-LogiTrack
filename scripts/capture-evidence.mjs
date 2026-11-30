// Genera las capturas de evidencia de la memoria con Playwright + Chrome del sistema.
// Uso: node scripts/capture-evidence.mjs   (con `ionic serve` en :8100 y docker compose arriba)
import { chromium, devices } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const OUT = resolve('docs/capturas');
const EVID = resolve('docs/evidencias');
mkdirSync(OUT, { recursive: true });

const APP = 'http://localhost:8100/home';
const IPHONE = devices['iPhone 13'];
const shot = (page, name, opts = {}) => page.screenshot({ path: `${OUT}/${name}.png`, ...opts });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: 'chrome' });

// ---------- App en emulación móvil + consola ----------
const consoleLines = [];
async function mobilePage(url = APP) {
  const ctx = await browser.newContext({ ...IPHONE, locale: 'es-ES', colorScheme: 'dark' });
  const page = await ctx.newPage();
  page.on('console', (m) => consoleLines.push(`[${m.type()}] ${m.text()}`));
  page.on('pageerror', (e) => consoleLines.push(`[pageerror] ${e.message}`));
  await page.goto(url, { waitUntil: 'networkidle' });
  await wait(800);
  return { ctx, page };
}

{
  const { ctx, page } = await mobilePage();
  await shot(page, 't2-lista-movil');

  // ion-item-sliding abierto
  await page.evaluate(() => document.querySelector('ion-item-sliding')?.open('end'));
  await wait(600);
  await shot(page, 't2-item-sliding');
  await page.evaluate(() => document.querySelector('ion-item-sliding')?.close());

  // búsqueda en tiempo real (debounce 250 ms)
  const search = page.locator('ion-searchbar input');
  await search.fill('LTK-6');
  await wait(600);
  await shot(page, 't2-busqueda');
  await search.fill('LTK-9999');
  await wait(600);
  await shot(page, 't2-estado-vacio');
  await search.fill('');
  await wait(600);

  // filtro de prioridad
  await page.locator('ion-select').click();
  await wait(600);
  await shot(page, 't2-filtro-popover');
  await page.locator('ion-popover ion-radio', { hasText: 'Crítica' }).click();
  await wait(800);
  await shot(page, 't2-filtro-critica');
  await ctx.close();
}

// ---------- Tarea 3: antes / después de pulsar una acción ----------
{
  const { ctx, page } = await mobilePage();
  await shot(page, 't3-antes');
  await page.getByRole('button', { name: 'Marcar LTK-1042-ES como inspeccionado' }).click();
  await wait(700);
  await shot(page, 't3-despues-inspeccionado');
  await page.getByRole('button', { name: 'Marcar LTK-3901-ES como rechazado' }).click();
  await wait(700);
  await shot(page, 't3-despues-rechazado');
  await ctx.close();
}

writeFileSync(`${EVID}/console.log`, consoleLines.join('\n') + '\n');

// ---------- Ejecución local en navegador de escritorio ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 760 }, colorScheme: 'dark' });
  const page = await ctx.newPage();
  await page.goto(APP, { waitUntil: 'networkidle' });
  await wait(600);
  await shot(page, 't1-ionic-serve-escritorio');
  await ctx.close();
}

// ---------- Lighthouse ----------
for (const name of ['lighthouse-inicial', 'lighthouse-final']) {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 1500 } });
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(`${EVID}/${name}.report.html`).href, { waitUntil: 'load' });
  await wait(1500);
  await shot(page, `t4-${name}`);
  // detalle de auditorías fallidas
  const failed = page.locator('.lh-clump--failed, .lh-audit-group--a11y-names-labels, .lh-audit-group').first();
  if (name === 'lighthouse-inicial') {
    await page.evaluate(() => document.querySelectorAll('.lh-audit--fail details').forEach((d) => (d.open = false)));
    const fails = page.locator('.lh-category');
    await fails.first().screenshot({ path: `${OUT}/t4-${name}-detalle.png` });
  }
  void failed;
  await ctx.close();
}

// ---------- Despliegues ----------
const deploys = [
  ['deploy-docker-nginx', 'http://localhost:8088/home'],
  ['deploy-localstack-s3', 'http://logitrack-web.s3-website.localhost.localstack.cloud:4566/'],
  ['deploy-vercel', 'https://logitrack-di-actividad2.vercel.app/home'],
];
for (const [name, url] of deploys) {
  const { ctx, page } = await mobilePage(url);
  await shot(page, name);
  await ctx.close();
}
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const page = await ctx.newPage();
  await page.goto(process.env.GH_RUN_URL, { waitUntil: 'networkidle' });
  await wait(1500);
  await shot(page, 'cicd-github-actions');
  await ctx.close();
}

// ---------- "Capturas de terminal" a partir de los logs reales ----------
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const terminals = {
  'term-ionic-start': 'ionic-start.log',
  'term-ionic-generate': 'ionic-generate.log',
  'term-ionic-serve': 'ionic-serve.log',
  'term-lint': 'lint.log',
  'term-test': 'test.log',
  'term-docker': 'docker-deploy.log',
  'term-gh-run': 'gh-run.log',
};
for (const [name, file] of Object.entries(terminals)) {
  const text = readFileSync(`${EVID}/${file}`, 'utf8').split('\n').slice(0, 45).join('\n');
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 400 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html><body style="margin:0;background:#fff">
    <div id="t" style="width:960px;margin:0;border-radius:8px;overflow:hidden;font:13px/1.45 Consolas,'Cascadia Mono',monospace;box-shadow:0 2px 10px #0003">
      <div style="background:#2d2d2d;color:#ccc;padding:6px 12px;font:12px Segoe UI,sans-serif">● ● ●&nbsp;&nbsp; PowerShell — DI-Actividad2-LogiTrack</div>
      <pre style="margin:0;padding:12px 14px;background:#0c0c0c;color:#e6e6e6;white-space:pre-wrap">${esc(text)}</pre>
    </div></body></html>`);
  await page.locator('#t').screenshot({ path: `${OUT}/${name}.png` });
  await ctx.close();
}

await browser.close();
console.log('Capturas generadas en', OUT);
