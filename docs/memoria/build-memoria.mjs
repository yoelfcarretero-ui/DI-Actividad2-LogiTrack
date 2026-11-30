// Genera docs/DI_P1_CarreteroYoel.pdf a partir del código real del repo, logs y capturas.
// Uso: node docs/memoria/build-memoria.mjs
import { chromium } from '@playwright/test';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve('.');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8').replace(/\r/g, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const imgUrl = (n) => pathToFileURL(resolve(ROOT, 'docs/capturas', `${n}.png`)).href;

let fig = 0;
const img = (name, caption, width = 100) =>
  `<figure style="width:${width}%"><img src="${imgUrl(name)}"/><figcaption>Figura ${++fig}. ${caption}</figcaption></figure>`;
const imgs = (items) =>
  `<div class="row">${items.map(([n, c]) => `<figure><img src="${imgUrl(n)}"/><figcaption>Figura ${++fig}. ${c}</figcaption></figure>`).join('')}</div>`;

const code = (path, title = path, lines) => {
  let src = read(path);
  if (lines) src = src.split('\n').slice(lines[0] - 1, lines[1]).join('\n');
  return `<div class="code"><div class="code-title">${esc(title)}</div><pre>${highlight(esc(src.trimEnd()))}</pre></div>`;
};
const raw = (text, title, cls = '') =>
  `<div class="code ${cls}"><div class="code-title">${esc(title)}</div><pre>${esc(text.trimEnd())}</pre></div>`;
const diff = (range, file, title) => {
  const d = execSync(`git diff ${range} -- ${file}`, { encoding: 'utf8' }).replace(/\r/g, '');
  const body = d
    .split('\n')
    .filter((l) => !/^(diff --git|index |--- |\+\+\+ )/.test(l))
    .map((l) => {
      const e = esc(l);
      if (l.startsWith('+')) return `<span class="add">${e}</span>`;
      if (l.startsWith('-')) return `<span class="del">${e}</span>`;
      if (l.startsWith('@@')) return `<span class="hunk">${e}</span>`;
      return e;
    })
    .join('\n');
  return `<div class="code diff"><div class="code-title">${esc(title)}</div><pre>${body}</pre></div>`;
};

function highlight(s) {
  return s
    .replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/|&lt;!--[\s\S]*?--&gt;)/g, '<span class="c">$1</span>')
    .replace(/('[^'\n]*')/g, (m) => (m.includes('class="') ? m : `<span class="s">${m}</span>`))
    .replace(
      /\b(import|from|export|const|readonly|private|class|interface|type|return|if|new|function|void|true|false)\b(?![^<]*>)/g,
      '<span class="k">$1</span>',
    )
    .replace(/(@(?:for|if|else|empty|Component|Injectable|Output)\b)/g, '<span class="d">$1</span>');
}

const today = new Date('2026-11-30').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
const tsStrict = read('tsconfig.json').match(/"strict": true[\s\S]*?"noFallthroughCasesInSwitch": true/)?.[0] ?? '';
const respuestaIA = read('docs/ia/respuesta-ia.md');
const prompt = read('docs/ia/prompt.md');

const html = /* html */ `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>DI_P1_CarreteroYoel</title>
<style>
  @page { size: A4; margin: 22mm 18mm 20mm 18mm; }
  :root { --navy:#002d62; --red:#c8102e; --ink:#1c2430; --muted:#5b6574; --line:#d9dee6; }
  * { box-sizing: border-box; }
  body { font: 10.5pt/1.55 'Segoe UI', Calibri, Arial, sans-serif; color: var(--ink); margin: 0; }
  h1, h2, h3 { color: var(--navy); line-height: 1.25; }
  h1 { font-size: 19pt; margin: 0 0 6mm; padding-bottom: 2mm; border-bottom: 2.5px solid var(--red); page-break-before: always; }
  h2 { font-size: 13pt; margin: 7mm 0 2mm; }
  h3 { font-size: 11pt; margin: 5mm 0 1.5mm; }
  p { margin: 0 0 2.6mm; text-align: justify; }
  ul, ol { margin: 0 0 3mm; padding-left: 6mm; } li { margin-bottom: 1mm; }
  code { font: 9pt Consolas, 'Cascadia Mono', monospace; background: #eef1f6; padding: 0 3px; border-radius: 3px; }
  a { color: var(--navy); }
  .cover { height: 250mm; display: flex; flex-direction: column; }
  .cover .band { background: var(--navy); color: #fff; padding: 9mm 10mm; border-bottom: 5px solid var(--red); }
  .cover .uni { font-size: 25pt; font-weight: 700; letter-spacing: .5px; }
  .cover .uni small { display:block; font-size: 10.5pt; font-weight: 400; opacity: .9; letter-spacing: 0; margin-top: 1mm; }
  .cover .title { margin: 32mm 10mm 0; }
  .cover .title .kicker { color: var(--red); font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; font-size: 10pt; }
  .cover .title h0 { display:block; font-size: 25pt; font-weight: 700; color: var(--navy); line-height: 1.2; margin: 3mm 0 4mm; }
  .cover .title .sub { font-size: 13pt; color: var(--muted); }
  .cover table.meta { margin: auto 10mm 6mm; border-collapse: collapse; width: calc(100% - 20mm); font-size: 10.5pt; }
  .cover table.meta td { padding: 2mm 3mm; border-bottom: 1px solid var(--line); }
  .cover table.meta td:first-child { width: 45mm; color: var(--muted); font-weight: 600; }
  .toc { list-style: none; padding: 0; } .toc li { display:flex; border-bottom: 1px dotted #b9c0cc; padding: 1.4mm 0; }
  .toc li.sub { padding-left: 7mm; color: var(--muted); }
  .code { margin: 2mm 0 4mm; border: 1px solid var(--line); border-radius: 5px; overflow: hidden; page-break-inside: auto; }
  .code-title { background: #eef1f6; font: 600 8.5pt 'Segoe UI', sans-serif; color: var(--navy); padding: 1.3mm 3mm; border-bottom: 1px solid var(--line); }
  .code pre { margin: 0; padding: 2.5mm 3mm; font: 8.3pt/1.45 Consolas, 'Cascadia Mono', monospace; white-space: pre-wrap; word-break: break-word; background: #fbfcfe; }
  .code.ia pre { background: #fffaf0; }
  .k { color: #7c1fa6; } .s { color: #a3150b; } .c { color: #3f7d3a; font-style: italic; } .d { color: #0a58a8; font-weight: 600; }
  .diff .add { color: #116329; background: #dafbe1; display: inline-block; width: 100%; }
  .diff .del { color: #82071e; background: #ffebe9; display: inline-block; width: 100%; }
  .diff .hunk { color: #6e40c9; }
  figure { margin: 3mm auto 5mm; text-align: center; page-break-inside: avoid; }
  figure img { max-width: 100%; max-height: 150mm; border: 1px solid var(--line); border-radius: 4px; }
  figcaption { font-size: 8.8pt; color: var(--muted); margin-top: 1.5mm; font-style: italic; }
  .row { display: flex; gap: 4mm; justify-content: center; align-items: flex-start; page-break-inside: avoid; }
  .row figure { flex: 1; margin: 2mm 0 4mm; } .row figure img { max-height: 120mm; }
  table.t { width: 100%; border-collapse: collapse; margin: 2mm 0 5mm; font-size: 9pt; page-break-inside: auto; }
  table.t th { background: var(--navy); color: #fff; text-align: left; padding: 2mm; font-weight: 600; }
  table.t td { border: 1px solid var(--line); padding: 1.8mm 2mm; vertical-align: top; }
  table.t tr:nth-child(even) td { background: #f6f8fb; }
  .note { border-left: 4px solid var(--red); background: #fdf3f4; padding: 2.5mm 4mm; margin: 3mm 0 4mm; font-size: 9.8pt; }
  .ok { border-left-color: #1a7f37; background: #eefaf1; }
  .kpi { display:flex; gap: 4mm; margin: 3mm 0 5mm; } .kpi div { flex:1; border:1px solid var(--line); border-radius: 5px; padding: 3mm; text-align:center; }
  .kpi b { display:block; font-size: 17pt; color: var(--navy); } .kpi span { font-size: 8.5pt; color: var(--muted); }
</style></head><body>

<!-- ============================ PORTADA ============================ -->
<section class="cover">
  <div class="band"><div class="uni">Universidad Nebrija<small>Formación Profesional · CFGS Desarrollo de Aplicaciones Multiplataforma</small></div></div>
  <div class="title">
    <div class="kicker">Actividad 2 · Memoria técnica</div>
    <h0>Construcción de Interfaces Híbridas Reactivas y Accesibles con Ionic &amp; Angular</h0>
    <div class="sub">Caso práctico «LogiTrack Express» — recepción, inspección y clasificación de paquetes</div>
  </div>
  <table class="meta">
    <tr><td>Alumno</td><td>Yoel Carretero</td></tr>
    <tr><td>Módulo</td><td>Desarrollo de Interfaces (0488)</td></tr>
    <tr><td>Ciclo / Curso</td><td>2º DAM · Curso 2026/2027 · 1ª Evaluación</td></tr>
    <tr><td>Fecha de entrega</td><td>${today}</td></tr>
    <tr><td>Repositorio</td><td><a href="https://github.com/yoelfcarretero-ui/DI-Actividad2-LogiTrack">github.com/yoelfcarretero-ui/DI-Actividad2-LogiTrack</a></td></tr>
    <tr><td>Despliegue Vercel</td><td><a href="https://logitrack-di-actividad2.vercel.app">logitrack-di-actividad2.vercel.app</a></td></tr>
  </table>
</section>

<!-- ============================ ÍNDICE ============================ -->
<h1>Índice</h1>
<ol class="toc">
  <li>1. Introducción, contexto y stack tecnológico</li>
  <li>2. Tarea 1 — Andamiaje, arquitectura Standalone y modelo de datos</li>
  <li>3. Tarea 2 — Vista declarativa y enlace de datos</li>
  <li>4. Tarea 3 — Componente visual reutilizable</li>
  <li>5. Tarea 4 — Auditoría y adaptación de accesibilidad (WCAG 2.1 AA)</li>
  <li>6. Tarea 5 — Interacción con IA: auditoría crítica y refactorización reactiva</li>
  <li>7. Despliegue: Docker + AWS emulado (LocalStack) y CI/CD</li>
  <li>8. Despliegue en Vercel</li>
  <li>9. Conclusiones</li>
  <li>10. Anexo — Enlaces y estructura del repositorio</li>
</ol>

<!-- ============================ 1 ============================ -->
<h1>1. Introducción, contexto y stack tecnológico</h1>
<p>LogiTrack Express necesita una interfaz móvil/tablet para que los operarios de almacén reciban, inspeccionen y clasifiquen
paquetes sobre la cinta transportadora. Los requisitos clave son: <b>rapidez</b> y retroalimentación inmediata, una
<b>arquitectura desacoplada</b> (Component-Driven / MVVM), <b>componentes propios reutilizables</b> y cumplimiento de
<b>WCAG 2.1 nivel AA</b> en naves de baja luminosidad.</p>
<table class="t">
  <tr><th>Capa</th><th>Tecnología (versión real del proyecto)</th><th>Motivo</th></tr>
  <tr><td>UI híbrida</td><td>Ionic Framework 9 (<code>@ionic/angular</code>), ionicons 8</td><td>Componentes nativos móviles (ion-item-sliding, ion-searchbar…) y accesibles de serie.</td></tr>
  <tr><td>Framework</td><td>Angular 22 — Standalone Components, sin NgModule</td><td>Control de flujo <code>@for/@if/@empty</code>, Signals, <code>input()</code>.</td></tr>
  <tr><td>Reactividad</td><td>Angular Signals + RxJS 7.8 (<code>rxjs-interop</code>)</td><td>Estado síncrono con Signals; RxJS solo para operadores de tiempo.</td></tr>
  <tr><td>Lenguaje</td><td>TypeScript 6 con <code>strict: true</code> y <code>strictTemplates</code></td><td>Errores de tipado en compilación, también en las plantillas.</td></tr>
  <tr><td>Calidad</td><td>ESLint, Prettier, Vitest, Lighthouse 13</td><td>Lint con 0 warnings, tests unitarios y auditoría de accesibilidad.</td></tr>
  <tr><td>Entrega</td><td>Docker (nginx), LocalStack 4.4 (S3), GitHub Actions, Vercel</td><td>Despliegue local reproducible, AWS emulado y CI/CD.</td></tr>
</table>
<h2>Arquitectura (MVVM / Component-Driven)</h2>
<table class="t">
  <tr><th>Rol MVVM</th><th>Fichero</th><th>Responsabilidad</th></tr>
  <tr><td><b>Model</b></td><td><code>models/package.model.ts</code></td><td>Tipos de dominio (<code>WarehousePackage</code>, uniones literales) y reglas puras (formato LTK-XXXX-ES). Sin Angular.</td></tr>
  <tr><td><b>Model (presentación)</b></td><td><code>models/package-ui.ts</code></td><td>Etiquetas y colores por estado/prioridad, separados del dominio.</td></tr>
  <tr><td><b>Estado / Store</b></td><td><code>services/package.service.ts</code></td><td>Fuente única de verdad con <code>signal</code> privado, expuesta en solo lectura; mutación inmutable.</td></tr>
  <tr><td><b>ViewModel</b></td><td><code>home/home.page.ts</code></td><td>Smart component: estado de UI (búsqueda, filtro), <code>computed()</code> derivados y orquestación de eventos.</td></tr>
  <tr><td><b>View</b></td><td><code>home.page.html</code>, <code>package-card</code></td><td>Plantillas declarativas. El componente hijo es "dumb": entrada por <code>input()</code>, salida por <code>@Output()</code>.</td></tr>
</table>

<!-- ============================ 2 ============================ -->
<h1>2. Tarea 1 — Andamiaje, arquitectura Standalone y modelo de datos</h1>
<h2>2.1 Creación del proyecto con Ionic CLI</h2>
<p>Se generó un proyecto en blanco con la plantilla <b>angular-standalone</b> (Ionic CLI 7.2.1). El resultado no contiene
ningún <code>NgModule</code>: la aplicación arranca con <code>bootstrapApplication()</code> en <code>main.ts</code> y las rutas cargan
componentes con <code>loadComponent</code>.</p>
${img('term-ionic-start', 'Terminal: creación del proyecto con <code>ionic start logitrack blank --type=angular-standalone</code>.', 92)}
${code('src/main.ts', 'src/main.ts — arranque standalone (sin AppModule)')}
<h2>2.2 Tipado estricto</h2>
${raw(tsStrict, 'tsconfig.json — compilerOptions (extracto)')}
<p>Además, <code>angularCompilerOptions</code> activa <code>strictTemplates</code>, <code>strictInjectionParameters</code> y
<code>strictInputAccessModifiers</code>, de modo que los bindings de las plantillas también se comprueban en compilación.</p>
<h2>2.3 Modelo <code>WarehousePackage</code></h2>
<p>Se usan <b>uniones de literales</b> para <code>priority</code> y <code>status</code> (no <code>string</code>), propiedades
<code>readonly</code> para forzar actualizaciones inmutables y un tipo <code>StatusChangeEvent</code> que tipa el evento del
componente hijo (Tarea 3).</p>
${code('src/app/models/package.model.ts', 'src/app/models/package.model.ts')}
<h2>2.4 Servicio de datos <code>PackageService</code> con Signals</h2>
<p>El estado vive en un <code>signal</code> <b>privado</b> y se expone con <code>asReadonly()</code>: ninguna vista puede mutarlo. El array semilla
se declara <code>as const satisfies readonly WarehousePackage[]</code>, lo que valida cada objeto contra el modelo y lo hace inmutable.
<code>updateStatus()</code> crea un array nuevo con <code>map</code> + spread, y <code>stats</code> es un <code>computed()</code> memoizado.</p>
${code('src/app/services/package.service.ts', 'src/app/services/package.service.ts (extracto: tipos y lógica del store)', [1, 20])}
${code('src/app/services/package.service.ts', 'src/app/services/package.service.ts (continuación)', [85, 114])}
<h2>2.5 Ejecución en local (<code>ionic serve</code>)</h2>
${img('term-ionic-serve', 'Terminal: <code>ionic serve</code> compilando y sirviendo en http://localhost:8100.', 92)}
${img('t1-ionic-serve-escritorio', 'Aplicación ejecutándose en local en el navegador (http://localhost:8100/home).', 92)}

<!-- ============================ 3 ============================ -->
<h1>3. Tarea 2 — Vista declarativa y enlace de datos</h1>
<p>La vista principal se compone únicamente de componentes Ionic declarativos: <code>ion-header</code> con dos
<code>ion-toolbar</code> (título + <code>ion-select</code> de prioridad; <code>ion-searchbar</code>), una línea de resumen («8 paquetes · 4 pendientes») y un
<code>ion-list</code> con <code>ion-item-sliding</code> por paquete (deslizar para Inspeccionar/Rechazar).</p>
<ul>
  <li><b>Control de flujo moderno:</b> <code>@for (…; track pkg.id)</code> con <code>@empty</code> y un <code>@if/@else</code> anidado que diferencia «sin resultados de búsqueda» de «sin paquetes de esa prioridad».</li>
  <li><b>Interpolación:</b> resumen <code>{{ stats().total }} paquetes · {{ stats().inTransit }} pendientes</code>, término buscado, código de seguimiento y etiquetas de estado/prioridad.</li>
  <li><b>Property binding que varía el estilo según el estado:</b> <code>[class.is-inspected]</code> (añade ✓ al código), <code>[class.is-rejected]</code> (código tachado),
      <code>[style.background-color]="statusColor()"</code> (color del punto de estado), <code>[class.is-critical]</code> (prioridad crítica en rojo),
      <code>[disabled]</code> de los botones y <code>[attr.aria-label]</code> con el código de cada paquete.</li>
  <li><b>Enlace bidireccional:</b> <code>[(ngModel)]="searchTerm"</code> en el <code>ion-searchbar</code> y <code>[(ngModel)]="priorityFilter"</code> en el <code>ion-select</code>,
      enlazados directamente a <i>signals</i> escribibles (Angular 17.2+). La vista actualiza el estado y el estado actualiza la vista, sin manejadores manuales.</li>
  <li><b>Event binding:</b> <code>(ionInput)</code>, <code>(ionChange)</code>, <code>(click)</code> y <code>(statusChange)</code> del componente hijo.</li>
</ul>
${code('src/app/home/home.page.html', 'src/app/home/home.page.html')}
<h2>3.1 Capturas en emulación móvil (iPhone 13, 390×844)</h2>
${imgs([
  ['t2-lista-movil', 'Interfaz minimalista: cada fila muestra código, destino y estado (punto de color + texto); la prioridad crítica se resalta en rojo.'],
  ['t2-item-sliding', '<code>ion-item-sliding</code> abierto con las opciones Inspeccionar / Rechazar.'],
])}
${imgs([
  ['t2-busqueda', 'Búsqueda en tiempo real por trackingCode («LTK-6»).'],
  ['t2-estado-vacio', 'Estado vacío renderizado por el bloque <code>@empty</code>.'],
  ['t2-filtro-critica', 'Filtro de prioridad «Crítica» desde el <code>ion-select</code> de la toolbar.'],
])}
<h2>3.2 Consola del navegador sin advertencias de renderizado</h2>
<p>Captura de Google Chrome con DevTools abiertas y emulación de <b>iPhone 12 Pro</b> (390×844, agente de usuario iOS: Ionic aplica el estilo iOS) desde la barra de dispositivos; panel <b>Console</b>: solo aparece el mensaje
informativo «Angular is running in development mode», con el indicador <b>«No issues»</b> y <b>ningún warning ni error</b>.</p>
${img('devtools-consola', 'Chrome + DevTools: emulación iPhone 12 Pro (390×844) y consola sin advertencias («No issues»). La app muestra los estilos por estado: ✓ en inspeccionados y código tachado en rechazados.')}
${img('devtools-inspector', 'Chrome + DevTools: inspector (Elements) con el árbol DOM de la app (<code>&lt;html lang="es"&gt;</code>, <code>app-root</code>) y los estilos aplicados.')}
<p>Además, se registraron todos los mensajes de consola durante la navegación automatizada de las capturas anteriores (carga, búsqueda, filtros y
acciones). Solo aparecen los mensajes informativos de Vite/Angular; la compilación de producción y el lint (<code>--max-warnings 0</code>) tampoco
emiten advertencias.</p>
${raw(read('docs/evidencias/console.log'), 'Consola del navegador (Chrome · iPhone 13) — registro completo de la sesión de capturas')}
${img('term-lint', 'Terminal: <code>npm run lint</code> — ESLint, typecheck y Prettier sin errores ni warnings.', 85)}

<!-- ============================ 4 ============================ -->
<h1>4. Tarea 3 — Componente visual reutilizable</h1>
<p><code>PackageCardComponent</code> es un componente <b>standalone, OnPush y de presentación</b>: no inyecta
<code>PackageService</code>, así que puede reutilizarse en cualquier pantalla (o librería) que tenga un <code>WarehousePackage</code>.
Recibe el paquete con <code>input.required&lt;WarehousePackage&gt;()</code> y comunica la intención del operario con
<code>@Output() statusChange = new EventEmitter&lt;StatusChangeEvent&gt;()</code>. Se tipa <code>newStatus</code> como
<code>PackageStatus</code> en lugar de <code>string</code> (es un subtipo, compatible con la firma del enunciado, pero impide emitir estados inexistentes).
Los dos <code>ion-button</code> usan los iconos <code>checkmark-circle-outline</code> y <code>close-circle-outline</code>, y se deshabilitan
si el paquete ya está en ese estado (además <code>markAs()</code> evita emisiones redundantes).</p>
${code('src/app/components/package-card/package-card.component.ts', 'package-card.component.ts')}
${code('src/app/components/package-card/package-card.component.html', 'package-card.component.html')}
<h2>4.1 Generación con Ionic CLI</h2>
<p>El componente se generó con la CLI de Ionic, que delega en Angular CLI y crea un componente <b>standalone</b> (sin <code>NgModule</code>, con su propio
array <code>imports</code>). Sobre ese esqueleto se implementó la versión final mostrada arriba.</p>
${img('term-ionic-generate', 'Terminal: <code>ionic generate component components/package-card</code>.', 92)}
${raw(read('docs/evidencias/package-card.generado.ts.txt'), 'package-card.component.ts — esqueleto standalone generado por la CLI')}
<h2>4.2 Integración en el componente padre</h2>
<p>Dentro del <code>@for</code>, el padre pasa el paquete por property binding y escucha el evento. El manejador delega en el servicio, que
produce un array nuevo; como <code>visiblePackages</code> es un <code>computed()</code> que depende de él, la lista y el resumen se
recalculan solos y el componente hijo (OnPush) se repinta porque recibe una referencia nueva.</p>
${raw(`<ion-item>
  <app-package-card [pkg]="pkg" (statusChange)="onStatusChange($event, sliding)"></app-package-card>
</ion-item>`, 'home.page.html — uso del componente')}
${raw(read('src/app/home/home.page.ts').split('\n').filter((l, i, a) => i >= a.findIndex((x) => x.includes('onStatusChange(event'))).slice(0, 5).join('\n'), 'home.page.ts — captura del evento y actualización del estado')}
<h2>4.3 Antes y después de pulsar una acción</h2>
${imgs([
  ['t3-antes', 'Antes: LTK-1042-ES y LTK-3901-ES «En tránsito». Resumen: 4 pendientes.'],
  ['t3-despues-inspeccionado', 'Tras ✓ en LTK-1042-ES: «Inspeccionado», punto verde, ✓ junto al código, botón ✓ deshabilitado, 3 pendientes.'],
  ['t3-despues-rechazado', 'Tras ✗ en LTK-3901-ES: «Rechazado», punto rojo, código tachado, botón ✗ deshabilitado, 2 pendientes.'],
])}
<p>El cambio es inmediato y sin recargar: el texto, el punto de estado, el ✓ o el tachado del código, el estado de los botones y el resumen de pendientes
se actualizan reactivamente a partir de una única fuente de verdad. Este comportamiento está cubierto por tests unitarios:</p>
${code('src/app/components/package-card/package-card.component.spec.ts', 'package-card.component.spec.ts (extracto)', [27, 54])}
${img('term-test', 'Terminal: tests unitarios con Vitest — 4 ficheros, 8 tests superados.', 85)}

<!-- ============================ 5 ============================ -->
<h1>5. Tarea 4 — Auditoría y adaptación de accesibilidad (WCAG 2.1 AA)</h1>
<h2>5.1 Auditoría inicial</h2>
<p>Se ejecutó Lighthouse 13.6 (CLI, categoría <i>Accessibility</i>, emulación móvil) sobre <code>http://localhost:8100/home</code> con la primera
versión de la interfaz. Resultado: <b>84/100</b> con tres auditorías fallidas.</p>
<div class="kpi"><div><b style="color:#c33">84</b><span>Accesibilidad inicial</span></div><div><b>3</b><span>auditorías fallidas</span></div><div><b style="color:#1a7f37">100</b><span>Accesibilidad final</span></div></div>
${img('t4-lighthouse-inicial', 'Lighthouse inicial: 84/100 — button-name, meta-viewport y color-contrast.', 78)}
<h2>5.2 Tabla comparativa de incumplimientos y soluciones</h2>
<table class="t">
  <tr><th style="width:24%">Problema detectado</th><th style="width:18%">Criterio WCAG 2.1</th><th style="width:15%">Evidencia</th><th>Solución implementada</th></tr>
  <tr><td>Los <code>ion-button</code> solo-icono (✓ / ✗) se renderizan como <code>&lt;button&gt;</code> sin texto: el lector de pantalla anuncia «botón» sin más.</td>
      <td><b>4.1.2</b> Nombre, función, valor (A)</td><td>Lighthouse <code>button-name</code> (16 nodos)</td>
      <td><code>[attr.aria-label]="'Marcar ' + pkg().trackingCode + ' como inspeccionado'"</code> (Ionic lo hereda al botón nativo del shadow DOM); iconos con <code>aria-hidden="true"</code>; contenedor <code>role="group"</code> con etiqueta propia.</td></tr>
  <tr><td>Chip de prioridad con texto <code>#b8bcc6</code> sobre <code>#f4f5f8</code>: contraste <b>1.74:1</b>.</td>
      <td><b>1.4.3</b> Contraste mínimo (AA, ≥ 4.5:1)</td><td>Lighthouse <code>color-contrast</code></td>
      <td>Paleta por prioridad: Crítica <code>#fff/#b91c1c</code> 6.5:1, Estándar <code>#fff/#1e40af</code> 8.7:1, Baja <code>#1e293b/#e2e8f0</code> 11.9:1. Se añade el texto «Prioridad …» para no depender solo del color (1.4.1).</td></tr>
  <tr><td>Texto del <code>ion-select</code> blanco sobre el primario por defecto <code>#4d8dff</code>: <b>3.19:1</b>.</td>
      <td><b>1.4.3</b> Contraste mínimo (AA)</td><td>Lighthouse <code>color-contrast</code></td>
      <td>Primario corporativo <code>#1e40af</code> con contraste <code>#fff</code> (8.7:1) definido en <code>theme/variables.scss</code> y usado vía <code>var(--ion-color-primary-contrast)</code>.</td></tr>
  <tr><td>Viewport con <code>maximum-scale=1.0, user-scalable=no</code>: el operario no puede ampliar.</td>
      <td><b>1.4.4</b> Cambio de tamaño del texto (AA)</td><td>Lighthouse <code>meta-viewport</code></td>
      <td>Se eliminan <code>minimum-scale</code>, <code>maximum-scale</code> y <code>user-scalable</code> del <code>&lt;meta name="viewport"&gt;</code>.</td></tr>
  <tr><td><code>&lt;html lang="en"&gt;</code> con contenido en español (no lo detecta Lighthouse, revisión manual).</td>
      <td><b>3.1.1</b> Idioma de la página (A)</td><td>Revisión manual</td>
      <td><code>lang="es"</code> y <code>&lt;title&gt;</code> descriptivo («LogiTrack Express · Recepción de paquetes», 2.4.2).</td></tr>
  <tr><td>Ergonomía: botones de ~36 px, difíciles con guantes; foco poco visible.</td>
      <td><b>2.4.7</b> Foco visible (AA) · 2.5.5 Tamaño del objetivo (AAA, recomendación)</td><td>Revisión manual</td>
      <td>Objetivos táctiles de 48×48 px y <code>outline</code> ámbar de 3 px en <code>:focus-visible</code>. Tras el rediseño minimalista (5.5), todos los textos superan 7:1.</td></tr>
</table>
<h2>5.3 Correcciones en el código</h2>
${diff('caf274f 1d73487', 'src/app/components/package-card/package-card.component.html', 'git diff — package-card.component.html (aria-label e iconos decorativos)')}
${diff('caf274f 1d73487', 'src/index.html', 'git diff — src/index.html (idioma, título y zoom)')}
${code('src/app/components/package-card/package-card.component.scss', 'package-card.component.scss (versión final) — contraste, objetivos táctiles y foco')}
${code('src/theme/variables.scss', 'src/theme/variables.scss — tema corporativo AA')}
<h2>5.4 Auditoría final</h2>
${img('t4-lighthouse-final', 'Lighthouse final: Accesibilidad 100/100.', 78)}
<h2>5.5 Rediseño minimalista manteniendo AA</h2>
<p>Tras la auditoría se simplificó la interfaz para reducir ruido visual al operario: tema claro, toolbar sin color, una sola línea de resumen y filas
sin bordes ni chips. El estado se indica con un punto de color <b>acompañado siempre de texto</b> (1.4.1) y la prioridad crítica en rojo. Se recalcularon
los contrastes y se repitió Lighthouse con el mismo resultado de <b>100/100</b>:</p>
<table class="t">
  <tr><th>Elemento</th><th>Colores</th><th>Contraste</th><th>Criterio</th></tr>
  <tr><td>Texto principal</td><td><code>#111827</code> sobre <code>#ffffff</code></td><td>17.7:1</td><td>1.4.3</td></tr>
  <tr><td>Texto secundario (destino, resumen)</td><td><code>#4b5563</code> sobre <code>#ffffff</code></td><td>7.6:1</td><td>1.4.3</td></tr>
  <tr><td>Prioridad crítica / icono ✗</td><td><code>#b91c1c</code> sobre <code>#ffffff</code></td><td>6.5:1</td><td>1.4.3 · 1.4.11</td></tr>
  <tr><td>Icono ✓</td><td><code>#15803d</code> sobre <code>#ffffff</code></td><td>5.0:1</td><td>1.4.11 (≥ 3:1)</td></tr>
  <tr><td>Foco de teclado</td><td>contorno <code>#1e40af</code> de 3 px</td><td>8.7:1</td><td>2.4.7</td></tr>
</table>
<div class="note ok">Lighthouse automatiza solo una parte de WCAG. Por eso se añadieron comprobaciones manuales (idioma, foco, tamaño de objetivo)
y un test unitario que impide volver a introducir botones sin nombre accesible.</div>

<!-- ============================ 6 ============================ -->
<h1>6. Tarea 5 — Interacción con IA: auditoría crítica y refactorización reactiva</h1>
<h2>6.1 Prompt exacto utilizado</h2>
${raw(prompt, 'Prompt enviado al asistente de IA (Claude)', 'ia')}
<h2>6.2 Respuesta textual de la IA</h2>
<p>Se reproduce íntegra y sin modificar (también en <code>docs/ia/respuesta-ia.md</code> del repositorio).</p>
${raw(respuestaIA, 'Respuesta literal de la IA', 'ia')}
<h2>6.3 Análisis crítico de la propuesta</h2>
<table class="t">
  <tr><th style="width:23%">Aspecto</th><th style="width:12%">Gravedad</th><th>Análisis</th></tr>
  <tr><td><b>Estado obsoleto (bug funcional)</b></td><td>Alta</td><td><code>startWith(getAll())</code> y <code>of(result)</code> emiten una <b>foto</b> del array en ese instante.
    El stream solo vuelve a emitir cuando el usuario teclea, así que al marcar un paquete como INSPECTED/REJECTED (Tarea 3) la lista
    <b>no se actualiza</b> hasta la siguiente pulsación. La búsqueda queda desconectada de la fuente de verdad y tampoco se puede combinar
    con el filtro de prioridad sin añadir <code>combineLatest</code>.</td></tr>
  <tr><td><b>Fugas de memoria / suscripciones</b></td><td>Media</td><td>El código tal cual <b>no tiene una fuga directa</b>: el <code>async</code> pipe se desuscribe al destruir
    la vista. Pero el patrón es frágil: el <code>Subject</code> nunca se completa, y la propia IA sugiere como alternativa «suscribirse en
    <code>ngOnInit</code>»; cualquier <code>.subscribe()</code> manual sobre <code>packages$</code> sin <code>takeUntilDestroyed()</code> mantendría vivo el
    componente (y el <code>switchMap</code> interno) tras navegar. Con <code>toSignal()</code> la desuscripción va ligada al <code>DestroyRef</code> por diseño.</td></tr>
  <tr><td><b>Tipado: <code>any</code> implícito</b></td><td>Alta</td><td><code>onSearch(event: CustomEvent)</code> sin genérico equivale a <code>CustomEvent&lt;any&gt;</code>:
    <code>event.detail.value</code> es <code>any</code> y escapa al <code>strict</code> de la Tarea 1 sin que el compilador avise.</td></tr>
  <tr><td><b>Tipado: modelo incoherente</b></td><td>Alta</td><td>Redefine <code>WarehousePackage</code> dentro del servicio con <code>priority: 'alta' | 'media' | 'baja'</code> (incompatible con
    <code>'CRITICAL' | 'STANDARD' | 'LOW'</code>) y <code>status: string</code>, perdiendo la unión literal. Duplicar el modelo rompe la separación de capas.</td></tr>
  <tr><td><b>Encapsulación del estado</b></td><td>Media</td><td><code>getAll()</code> devuelve la referencia del array interno mutable: cualquier consumidor puede hacer <code>push/splice</code>
    y corromper el estado sin que nadie se entere.</td></tr>
  <tr><td><b>Complejidad accidental</b></td><td>Baja</td><td><code>switchMap</code> sobre <code>of()</code> síncrono no cancela nada útil; solo tendría sentido con HTTP. <code>standalone: true</code> es redundante
    desde Angular 19 y no usa <code>ChangeDetectionStrategy.OnPush</code>.</td></tr>
</table>
<h2>6.4 Solución integrada: Signals + <code>computed()</code> + RxJS solo para el tiempo</h2>
<p>RxJS se mantiene únicamente donde aporta valor (operadores temporales): <code>toObservable(searchTerm)</code> → <code>debounceTime(250)</code> →
normalización → <code>distinctUntilChanged()</code> → <code>toSignal()</code>. El filtrado se hace en un <code>computed()</code> que depende de
<b>tres</b> señales (paquetes del servicio, prioridad y término amortiguado), así que se recalcula ante cualquier cambio de estado. No hay
<code>switchMap</code> porque el filtrado es síncrono y local; si en el futuro se consultara una API, se añadiría dentro del pipe antes de <code>toSignal</code>
(o se usaría <code>resource()</code>), conservando la cancelación automática.</p>
${diff('1d73487 c3a5728', 'src/app/home/home.page.ts', 'git diff — home.page.ts: de filtrado directo a búsqueda con debounce vía toSignal/computed')}
<h3>Por qué es superior y seguro en memoria</h3>
<ul>
  <li><b>Sin suscripciones manuales:</b> <code>toSignal()</code> se suscribe en el contexto de inyección y se desuscribe automáticamente con el <code>DestroyRef</code>
      del componente. No hay <code>subscribe()</code>, <code>Subject</code> sin completar ni <code>ngOnDestroy</code> que olvidar.</li>
  <li><b>Una sola fuente de verdad:</b> la lista visible es una función pura del estado; los cambios de la Tarea 3 se reflejan al instante (el bug de la IA desaparece).</li>
  <li><b>Tipado estricto de extremo a extremo:</b> <code>$event.detail.value</code> llega tipado desde Ionic (<code>string | null | undefined</code>), sin <code>any</code>, y se reutiliza el modelo único.</li>
  <li><b>Menos trabajo:</b> <code>computed()</code> está memoizado y <code>distinctUntilChanged()</code> se aplica tras normalizar (« ltk » y «LTK» no recalculan).
      Con OnPush, solo se repinta lo que depende de señales cambiadas.</li>
</ul>

<!-- ============================ 7 ============================ -->
<h1>7. Despliegue: Docker + AWS emulado (LocalStack) y CI/CD</h1>
<h2>7.1 Imagen Docker multi-stage</h2>
<p>Un único <code>Dockerfile</code> con tres etapas: <b>build</b> (Node 24 + <code>ng build</code> de producción), <b>web</b> (nginx sirviendo <code>www/</code> con
fallback SPA) y <b>s3-deploy</b> (AWS CLI que publica el build en un bucket S3). Así, la misma compilación se despliega en el contenedor y en la nube emulada.</p>
${code('Dockerfile', 'Dockerfile')}
${code('docker-compose.yml', 'docker-compose.yml')}
${code('docker/deploy-s3.sh', 'docker/deploy-s3.sh — S3 static website en LocalStack')}
<div class="note">La imagen <code>localstack/localstack:latest</code> exige ya un <code>LOCALSTACK_AUTH_TOKEN</code> (licencia). Se fijó la versión <b>4.4</b>,
última community que arranca sin cuenta, para que el entorno sea reproducible por cualquiera. El puerto de nginx es el 8088 porque el 8080 estaba ocupado en el equipo.</div>
${img('term-docker', 'Terminal: <code>docker compose</code> con los tres servicios, log del despliegue en S3 y respuesta HTTP de nginx.', 92)}
${imgs([
  ['deploy-docker-nginx', 'App servida por el contenedor nginx — http://localhost:8088/home'],
  ['deploy-localstack-s3', 'App servida desde S3 (LocalStack) — logitrack-web.s3-website.localhost.localstack.cloud:4566'],
])}
<h2>7.2 Pipeline CI/CD (GitHub Actions)</h2>
<ol>
  <li><b>Lint · Tests · Build</b>: <code>npm ci</code>, ESLint + typecheck + Prettier, Vitest y build de producción (artefacto <code>www</code>).</li>
  <li><b>Docker + LocalStack (S3)</b>: LocalStack como <i>service container</i>; construye las imágenes <code>web</code> y <code>s3-deploy</code>, despliega en S3 y hace <i>smoke tests</i> con <code>curl</code> al contenedor y al website de S3.</li>
  <li><b>Deploy Vercel</b>: en <code>main</code>, despliegue de producción con la CLI si existen los secrets; si no, lo hace la integración Git de Vercel (activa en este proyecto).</li>
</ol>
${code('.github/workflows/ci-cd.yml', '.github/workflows/ci-cd.yml')}
${img('cicd-github-actions', 'Ejecución del pipeline en GitHub Actions: los tres jobs en verde.', 95)}
${img('term-gh-run', 'Terminal: <code>gh run view</code> con el resultado del pipeline.', 85)}

<!-- ============================ 8 ============================ -->
<h1>8. Despliegue en Vercel</h1>
<p>El proyecto se enlazó con la CLI de Vercel (<code>vercel link</code>), se desplegó a producción (<code>vercel --prod</code>) y se conectó con el repositorio
de GitHub (<code>vercel git connect</code>), de forma que cada <i>push</i> a <code>main</code> genera un nuevo despliegue automáticamente.
<code>vercel.json</code> fija el comando de build, el directorio de salida y la reescritura de rutas para la SPA.</p>
${code('vercel.json', 'vercel.json')}
<div class="row">${img('deploy-vercel', 'Producción en Vercel — https://logitrack-di-actividad2.vercel.app', 45)}</div>

<!-- ============================ 9 ============================ -->
<h1>9. Conclusiones</h1>
<ul>
  <li>La arquitectura <b>Standalone + Signals</b> permite un MVVM limpio sin NgModules: modelo puro, store con estado encapsulado, ViewModel con <code>computed()</code> y componentes de presentación reutilizables.</li>
  <li>El nuevo control de flujo (<code>@for/@if/@empty</code>) y los bindings tipados (<code>strictTemplates</code>) hacen las plantillas más legibles y seguras.</li>
  <li>La accesibilidad no es solo una puntuación: pasar de 84 a <b>100/100</b> exigió nombres accesibles, contraste AA, zoom y, de forma manual, idioma, foco y objetivos táctiles pensados para el operario.</li>
  <li>La IA aceleró el borrador, pero su propuesta tenía un <b>bug de estado obsoleto</b>, <code>any</code> implícito y un modelo incoherente. Revisarla con criterio y reescribirla con <code>toSignal</code>/<code>computed</code> produjo un código más corto, correcto y seguro en memoria.</li>
  <li>El mismo build se entrega de tres formas reproducibles: contenedor nginx, S3 en AWS emulado (LocalStack) y Vercel, validadas automáticamente en CI/CD.</li>
</ul>

<!-- ============================ 10 ============================ -->
<h1>10. Anexo — Enlaces y estructura del repositorio</h1>
<table class="t">
  <tr><th>Recurso</th><th>Enlace</th></tr>
  <tr><td>Repositorio GitHub</td><td>https://github.com/yoelfcarretero-ui/DI-Actividad2-LogiTrack</td></tr>
  <tr><td>Producción (Vercel)</td><td>https://logitrack-di-actividad2.vercel.app</td></tr>
  <tr><td>Pipeline CI/CD</td><td>https://github.com/yoelfcarretero-ui/DI-Actividad2-LogiTrack/actions</td></tr>
  <tr><td>Deploy local</td><td><code>docker compose up -d --build</code> → http://localhost:8088 y http://logitrack-web.s3-website.localhost.localstack.cloud:4566/</td></tr>
  <tr><td>Informes Lighthouse</td><td><code>docs/evidencias/lighthouse-inicial.report.html</code> · <code>lighthouse-final.report.html</code></td></tr>
</table>
${raw(`src/app/
├─ models/
│  ├─ package.model.ts        Modelo de dominio (WarehousePackage, tipos, validación)
│  └─ package-ui.ts           Metadatos de presentación (etiquetas/colores)
├─ services/
│  └─ package.service.ts      Store con Signals (+ spec)
├─ components/package-card/   Componente reutilizable input()/@Output() (+ spec)
└─ home/                      Página contenedora (searchbar, filtro, ion-item-sliding)
docker/                       nginx.conf · deploy-s3.sh
.github/workflows/ci-cd.yml   Pipeline CI/CD
docs/                         evidencias/ · capturas/ · ia/ · memoria/`, 'Estructura del proyecto')}
</body></html>`;

const htmlPath = resolve(ROOT, 'docs/memoria/memoria.html');
writeFileSync(htmlPath, html);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' });
await page.pdf({
  path: resolve(ROOT, 'docs/DI_P1_CarreteroYoel.pdf'),
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: `<div style="width:100%;font:8px 'Segoe UI',sans-serif;color:#5b6574;padding:0 18mm;display:flex;justify-content:space-between">
     <span><b style="color:#002d62">Universidad Nebrija</b> · Desarrollo de Interfaces (0488)</span><span>Actividad 2 · LogiTrack Express</span></div>`,
  footerTemplate: `<div style="width:100%;font:8px 'Segoe UI',sans-serif;color:#5b6574;padding:0 18mm;display:flex;justify-content:space-between">
     <span>Yoel Carretero · 2º DAM</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`,
  margin: { top: '22mm', bottom: '20mm', left: '18mm', right: '18mm' },
});
await browser.close();
console.log('PDF generado: docs/DI_P1_CarreteroYoel.pdf');
