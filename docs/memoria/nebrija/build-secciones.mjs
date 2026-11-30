// Genera el contenido de cada apartado de la plantilla Nebrija como fragmentos HTML
// (Word los importa con InsertFile). Uso: node docs/memoria/nebrija/build-secciones.mjs
import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve('.');
const OUT = resolve(ROOT, 'docs/memoria/nebrija/secciones');
mkdirSync(OUT, { recursive: true });

const read = (p) => readFileSync(resolve(ROOT, p), 'utf8').replace(/\r/g, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MAXW = 560; // ancho útil de la página en px (96 ppp)

function pngSize(file) {
  const b = readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
let fig = 0;
function imgTag(name, width) {
  const file = resolve(ROOT, 'docs/capturas', `${name}.png`);
  const { w, h } = pngSize(file);
  const dw = Math.min(width, MAXW);
  const dh = Math.round((h * dw) / w);
  return `<img src="${pathToFileURL(file).href}" width="${dw}" height="${dh}">`;
}
const caption = (text) =>
  `<p class="cap" style="text-align:center;font-size:9pt;font-style:italic;color:#555555;margin:2pt 0 10pt 0">Figura ${++fig}. ${text}</p>`;
const img = (name, text, width = MAXW) =>
  `<p style="text-align:center;margin:8pt 0 0 0">${imgTag(name, width)}</p>${caption(text)}`;
// Varias capturas de móvil en una fila (tabla sin bordes)
const imgs = (items, width = 170) =>
  `<table style="border-collapse:collapse;margin:6pt auto" align="center"><tr>${items
    .map(([n]) => `<td style="padding:0 6pt;vertical-align:top;text-align:center;border:none">${imgTag(n, width)}</td>`)
    .join('')}</tr><tr>${items
    .map(
      ([, c]) =>
        `<td style="padding:2pt 6pt 8pt;vertical-align:top;text-align:center;border:none;width:${width}px"><p style="font-size:8.5pt;font-style:italic;color:#555555;margin:0">Figura ${++fig}. ${c}</p></td>`,
    )
    .join('')}</tr></table>`;

const block = (title, bodyHtml) => `<table style="border-collapse:collapse;width:100%;margin:6pt 0 10pt 0" width="100%">
<tr><td style="background:#E8EDF3;border:1px solid #C9D1DC;padding:3pt 6pt"><p style="margin:0;font-family:Calibri;font-size:9pt;font-weight:bold;color:#1F2D3D">${esc(title)}</p></td></tr>
<tr><td style="background:#F7F9FB;border:1px solid #C9D1DC;padding:4pt 6pt"><pre style="margin:0;font-family:Consolas;font-size:8pt;line-height:1.25;white-space:pre-wrap">${bodyHtml}</pre></td></tr></table>`;
const code = (path, title = path, lines) => {
  let src = read(path);
  if (lines) src = src.split('\n').slice(lines[0] - 1, lines[1]).join('\n');
  return block(title, esc(src.trimEnd()));
};
const raw = (text, title) => block(title, esc(text.trimEnd()));
const diff = (range, file, title) => {
  const d = execSync(`git diff ${range} -- ${file}`, { encoding: 'utf8' }).replace(/\r/g, '');
  const body = d
    .split('\n')
    .filter((l) => !/^(diff --git|index |--- |\+\+\+ )/.test(l))
    .map((l) => {
      const e = esc(l);
      if (l.startsWith('+')) return `<span style="background:#DAFBE1;color:#116329">${e}</span>`;
      if (l.startsWith('-')) return `<span style="background:#FFEBE9;color:#82071E">${e}</span>`;
      if (l.startsWith('@@')) return `<span style="color:#6E40C9">${e}</span>`;
      return e;
    })
    .join('\n');
  return block(title, body.trimEnd());
};
const table = (head, rows, widths) => `<table style="border-collapse:collapse;width:100%;margin:4pt 0 10pt 0" width="100%">
<tr>${head.map((h, i) => `<td style="background:#1F2D3D;border:1px solid #1F2D3D;padding:3pt 5pt;${widths ? `width:${widths[i]}%` : ''}"><p style="margin:0;font-size:9.5pt;font-weight:bold;color:#FFFFFF">${h}</p></td>`).join('')}</tr>
${rows
  .map(
    (r, ri) =>
      `<tr>${r.map((c) => `<td style="border:1px solid #C9D1DC;padding:3pt 5pt;vertical-align:top;${ri % 2 ? 'background:#F4F6F9' : ''}"><p style="margin:0;font-size:9.5pt">${c}</p></td>`).join('')}</tr>`,
  )
  .join('\n')}</table>`;
const h3 = (t) => `<h3 style="font-family:Calibri;font-size:12pt;font-weight:bold;color:#000000;margin:12pt 0 4pt 0">${t}</h3>`;
const h4 = (t) => `<h4 style="font-family:Calibri;font-size:11pt;font-weight:bold;font-style:normal;color:#1F2D3D;margin:9pt 0 3pt 0">${t}</h4>`;
const p = (t) => `<p style="text-align:justify;margin:0 0 6pt 0">${t}</p>`;
const ul = (items) => `<ul style="margin-top:0;margin-bottom:6pt">${items.map((i) => `<li style="margin-bottom:2pt">${i}</li>`).join('')}</ul>`;
const ol = (items) => `<ol style="margin-top:0;margin-bottom:6pt">${items.map((i) => `<li style="margin-bottom:2pt">${i}</li>`).join('')}</ol>`;
const note = (t) =>
  `<table style="border-collapse:collapse;width:100%;margin:4pt 0 10pt 0" width="100%"><tr><td style="border-left:4px solid #A3123A;background:#FBF1F3;padding:5pt 8pt"><p style="margin:0;font-size:10pt">${t}</p></td></tr></table>`;
const c = (t) => `<span style="font-family:Consolas;font-size:9.5pt">${esc(t)}</span>`;

function page(body) {
  return `<html><head><meta charset="utf-8"><style>
  body { font-family: Calibri, sans-serif; font-size: 11pt; color: #000000; }
  p, li { font-family: Calibri, sans-serif; font-size: 11pt; }
  td p { font-family: Calibri, sans-serif; }
  </style></head><body>${body}</body></html>`;
}
const sections = {};
const add = (key, html) => (sections[key] = html);

const respuestaIA = read('docs/ia/respuesta-ia.md');
const prompt = read('docs/ia/prompt.md');
const tsStrict = read('tsconfig.json').match(/"strict": true[\s\S]*?"noFallthroughCasesInSwitch": true/)?.[0] ?? '';

// ============================ PORTADA (abstract) ============================
add(
  'abstract',
  p(`Interfaz híbrida móvil/tablet para que los operarios de LogiTrack Express reciban, inspeccionen y clasifiquen paquetes. Desarrollada
con Ionic 9 y Angular 22 (Standalone, Signals, TypeScript estricto) en arquitectura MVVM, con un componente propio reutilizable y
accesibilidad WCAG 2.1 AA (Lighthouse 100/100). Incluye la auditoría crítica de código generado por IA, despliegue con Docker y LocalStack,
CI/CD en GitHub Actions y publicación en Vercel.`),
);

// ============================ 1. JUSTIFICACIÓN ============================
add(
  'justificacion',
  p(`LogiTrack Express necesita una interfaz móvil/tablet para que los operarios de almacén reciban, inspeccionen y clasifiquen paquetes
en la cinta transportadora: rápida, muy legible, usable con guantes y accesible (WCAG 2.1 AA). El proyecto responde a esa necesidad y
trabaja los resultados de aprendizaje del módulo <b>Desarrollo de Interfaces (0488)</b>: patrón arquitectónico (RA1), interfaces declarativas
con data binding (RA2), componentes propios (RA3) y usabilidad y accesibilidad (RA4), además del uso crítico de la IA y el despliegue
profesional. Se eligen Ionic + Angular por permitir una sola base de código con componentes nativos accesibles.`),
);

// ============================ 2. INTRODUCCIÓN ============================
add(
  'introduccion',
  p(`El documento describe el desarrollo completo de la aplicación, organizado según las cinco tareas del enunciado y los entregables
de despliegue. En el apartado 4.3 se presentan los resultados de cada tarea con el código fuente relevante, las capturas de la terminal y
del navegador (con consola e inspector visibles) y las auditorías técnicas.`) +
    p(`Stack: <b>Ionic 9</b>, <b>Angular 22</b> (Standalone, Signals), <b>TypeScript estricto</b>, RxJS 7.8, Vitest, Lighthouse 13, Docker,
LocalStack 4.4, GitHub Actions y Vercel.`) +
    h3('Arquitectura (MVVM / Component-Driven)') +
    table(
      ['Rol MVVM', 'Fichero', 'Responsabilidad'],
      [
        ['<b>Model</b>', 'models/package.model.ts', 'Tipos de dominio (WarehousePackage, uniones literales) y reglas puras (formato LTK-XXXX-ES). Sin Angular.'],
        ['<b>Model (presentación)</b>', 'models/package-ui.ts', 'Etiquetas y colores por estado/prioridad, separados del dominio.'],
        ['<b>Estado / Store</b>', 'services/package.service.ts', 'Fuente única de verdad con un signal privado expuesto en solo lectura; mutación inmutable.'],
        ['<b>ViewModel</b>', 'home/home.page.ts', 'Smart component: estado de UI (búsqueda, filtro), computed() derivados y orquestación de eventos.'],
        ['<b>View</b>', 'home.page.html, package-card', 'Plantillas declarativas. El hijo es un componente de presentación: entra por input(), sale por @Output().'],
      ],
      [20, 30, 50],
    ),
);

// ============================ 3. OBJETIVOS ============================
add(
  'objetivo-general',
  p(`Desarrollar una interfaz híbrida, reactiva y accesible (WCAG 2.1 AA) con Ionic y Angular para la recepción, inspección y clasificación
de paquetes de LogiTrack Express, con una arquitectura desacoplada y desplegada de forma reproducible en contenedores, en un entorno
AWS emulado y en Vercel mediante CI/CD.`),
);
add(
  'objetivos-especificos',
  ol([
    '<b>Tarea 1.</b> Crear el proyecto con Ionic CLI en arquitectura Standalone, modelar <i>WarehousePackage</i> con tipado estricto e implementar <i>PackageService</i> con Signals.',
    '<b>Tarea 2.</b> Construir la vista principal con componentes declarativos de Ionic, control de flujo <i>@for/@if/@empty</i> y data binding (interpolación, property binding y enlace bidireccional).',
    '<b>Tarea 3.</b> Desarrollar un componente reutilizable con <i>input()</i> y <i>@Output()</i> que emita cambios de estado al componente padre.',
    '<b>Tarea 4.</b> Auditar la accesibilidad con Lighthouse, identificar incumplimientos WCAG 2.1 y corregirlos hasta obtener 100/100.',
    '<b>Tarea 5.</b> Analizar críticamente un filtrado reactivo generado por IA (memoria, tipado, reactividad) y refactorizarlo con Signals.',
    '<b>Despliegue.</b> Desplegar en local con Docker y LocalStack (S3), automatizar la calidad y el despliegue con GitHub Actions y publicar en Vercel.',
  ]),
);

// ============================ 4.1 FUNDAMENTACIÓN TEÓRICA ============================
add(
  'fundamentacion',
  p(`<b>Arquitectura Component-Driven con MVVM:</b> la interfaz se divide en componentes autónomos con entradas y salidas definidas; el Model
contiene datos y reglas, el ViewModel expone el estado y la View lo representa de forma declarativa. Con <b>Standalone Components</b> cada
componente importa lo que usa, sin NgModule. Los <b>Signals</b> aportan reactividad síncrona con <i>computed()</i> memoizado, y RxJS se reserva
para operadores de tiempo; <i>toSignal()</i> liga la suscripción al ciclo de vida del componente y evita fugas de memoria.`) +
    p(`<b>Accesibilidad WCAG 2.1 AA:</b> criterios clave 1.4.3 (contraste 4,5:1), 1.4.1 (no solo color), 1.4.4 (zoom), 2.4.7 (foco visible),
3.1.1 (idioma) y 4.1.2 (nombre de los controles), comprobados con Lighthouse. <b>Despliegue:</b> Docker empaqueta la app, LocalStack emula S3 de
AWS en local y GitHub Actions automatiza calidad y despliegue (CI/CD).`),
);

// ============================ 4.2 MATERIALES Y MÉTODOS ============================
add(
  'materiales',
  ul([
    '<b>Herramientas:</b> Node.js 26, Ionic CLI 7.2, Angular CLI 22, Git, Chrome DevTools, Lighthouse 13.6, Docker Desktop, LocalStack 4.4, GitHub Actions y Vercel.',
    '<b>Método:</b> desarrollo iterativo por tareas con un commit por hito; auditoría de accesibilidad antes y después de corregir; lint, typecheck y tests automáticos en cada cambio; uso crítico de la IA conservando prompt y respuesta literal.',
  ]),
);

// ============================ 4.3 RESULTADOS Y ANÁLISIS ============================
let r = '';
r += h3('Tarea 1 — Andamiaje, arquitectura Standalone y modelo de datos');
r += h4('Creación del proyecto con Ionic CLI');
r += p(`Se generó un proyecto en blanco con la plantilla <b>angular-standalone</b> (Ionic CLI 7.2.1). No contiene ningún <i>NgModule</i>: la
aplicación arranca con <i>bootstrapApplication()</i> en <i>main.ts</i> y las rutas cargan componentes con <i>loadComponent</i>.`);
r += img('term-ionic-start', 'Terminal: creación del proyecto con ionic start logitrack blank --type=angular-standalone.');
r += h4('Tipado estricto');
r += raw(tsStrict, 'tsconfig.json — compilerOptions (extracto)');
r += p(`Además, <i>angularCompilerOptions</i> activa <i>strictTemplates</i>, <i>strictInjectionParameters</i> y <i>strictInputAccessModifiers</i>,
de modo que los bindings de las plantillas también se comprueban en compilación.`);
r += h4('Modelo WarehousePackage');
r += p(`Se usan <b>uniones de literales</b> para <i>priority</i> y <i>status</i> (no <i>string</i>), propiedades <i>readonly</i> para forzar
actualizaciones inmutables y un tipo <i>StatusChangeEvent</i> que tipa el evento del componente hijo (Tarea 3).`);
r += code('src/app/models/package.model.ts', 'src/app/models/package.model.ts');
r += h4('Servicio de datos PackageService con Signals');
r += p(`El estado vive en un <i>signal</i> <b>privado</b> y se expone con <i>asReadonly()</i>: ninguna vista puede mutarlo. El array semilla se
declara <i>as const satisfies readonly WarehousePackage[]</i>, lo que valida cada objeto contra el modelo y lo hace inmutable.
<i>updateStatus()</i> crea un array nuevo con <i>map</i> y spread, y <i>stats</i> es un <i>computed()</i> memoizado.`);
r += code('src/app/services/package.service.ts', 'src/app/services/package.service.ts (store reactivo)', [85, 114]);
r += h4('Ejecución en local (ionic serve)');
r += img('term-ionic-serve', 'Terminal: ionic serve compilando y sirviendo en http://localhost:8100.');
r += img('t1-ionic-serve-escritorio', 'Aplicación ejecutándose en local en el navegador (http://localhost:8100/home).');

r += h3('Tarea 2 — Vista declarativa y enlace de datos');
r += p(`La vista principal se compone de componentes declarativos de Ionic: <i>ion-header</i> con dos <i>ion-toolbar</i> (título y
<i>ion-select</i> de prioridad; <i>ion-searchbar</i>), una línea de resumen («8 paquetes · 4 pendientes») y un <i>ion-list</i> con un
<i>ion-item-sliding</i> por paquete (deslizar para Inspeccionar o Rechazar).`);
r += ul([
  '<b>Control de flujo moderno:</b> <i>@for (…; track pkg.id)</i> con <i>@empty</i> y un <i>@if/@else</i> anidado que diferencia «sin resultados de búsqueda» de «sin paquetes de esa prioridad».',
  '<b>Interpolación:</b> resumen <i>{{ stats().total }} paquetes · {{ stats().inTransit }} pendientes</i>, término buscado, código de seguimiento y etiquetas.',
  '<b>Property binding que varía el estilo según el estado:</b> <i>[class.is-inspected]</i> (✓ junto al código), <i>[class.is-rejected]</i> (código tachado), <i>[style.background-color]="statusColor()"</i> (punto de estado), <i>[class.is-critical]</i> (prioridad crítica en rojo), <i>[disabled]</i> y <i>[attr.aria-label]</i>.',
  '<b>Enlace bidireccional:</b> <i>[(ngModel)]="searchTerm"</i> en el <i>ion-searchbar</i> y <i>[(ngModel)]="priorityFilter"</i> en el <i>ion-select</i>, enlazados directamente a <i>signals</i> escribibles.',
  '<b>Event binding:</b> <i>(click)</i> y <i>(statusChange)</i> del componente hijo.',
]);
r += code('src/app/home/home.page.html', 'src/app/home/home.page.html');
r += h4('Capturas en emulación móvil (iPhone 13, 390×844)');
r += imgs([
  ['t2-lista-movil', 'Lista con los tres estados: en tránsito, inspeccionado y rechazado.'],
  ['t2-item-sliding', 'ion-item-sliding abierto: Inspeccionar / Rechazar.'],
  ['t2-busqueda', 'Búsqueda en tiempo real («LTK-6»).'],
]);
r += imgs([
  ['t2-estado-vacio', 'Estado vacío del bloque @empty.'],
  ['t2-filtro-critica', 'Filtro «Crítica» aplicado.'],
]);
r += h4('Navegador con DevTools: consola sin advertencias e inspector');
r += p(`Captura de Google Chrome con DevTools abiertas y emulación de <b>iPhone 12 Pro</b> (390×844, agente de usuario iOS, por lo que Ionic
aplica el estilo iOS). En el panel <b>Console</b> solo aparece el mensaje informativo «Angular is running in development mode», con el
indicador <b>«No issues»</b>: ningún warning ni error de renderizado.`);
r += img('devtools-consola', 'Chrome + DevTools: emulación iPhone 12 Pro y consola sin advertencias («No issues»).');
r += img('devtools-inspector', 'Chrome + DevTools: inspector (Elements) con el árbol DOM (html lang="es", app-root) y los estilos aplicados.');

r += h3('Tarea 3 — Componente visual reutilizable');
r += p(`<i>PackageCardComponent</i> es un componente <b>standalone, OnPush y de presentación</b>: no inyecta <i>PackageService</i>, así que puede
reutilizarse en cualquier pantalla que tenga un <i>WarehousePackage</i>. Recibe el paquete con <i>input.required&lt;WarehousePackage&gt;()</i> y
comunica la intención del operario con <i>@Output() statusChange = new EventEmitter&lt;StatusChangeEvent&gt;()</i>. <i>newStatus</i> se tipa
como <i>PackageStatus</i> en lugar de <i>string</i>: es compatible con la firma del enunciado pero impide emitir estados inexistentes. Los dos
<i>ion-button</i> usan los iconos <i>checkmark-circle-outline</i> y <i>close-circle-outline</i> y se deshabilitan si el paquete ya está en ese
estado (además <i>markAs()</i> evita emisiones redundantes).`);
r += h4('Generación con Ionic CLI');
r += img('term-ionic-generate', 'Terminal: ionic generate component components/package-card.');
r += raw(read('docs/evidencias/package-card.generado.ts.txt'), 'package-card.component.ts — esqueleto standalone generado por la CLI');
r += h4('Implementación del componente');
r += code('src/app/components/package-card/package-card.component.ts', 'package-card.component.ts');
r += code('src/app/components/package-card/package-card.component.html', 'package-card.component.html');
r += h4('Integración en el componente padre');
r += p(`Dentro del <i>@for</i>, el padre pasa el paquete por property binding y escucha el evento. El manejador delega en el servicio, que
produce un array nuevo; como <i>visiblePackages</i> es un <i>computed()</i> que depende de él, la lista y el resumen se recalculan solos y el
hijo (OnPush) se repinta porque recibe una referencia nueva.`);
r += raw(
  `<ion-item>
  <app-package-card [pkg]="pkg" (statusChange)="onStatusChange($event, sliding)"></app-package-card>
</ion-item>`,
  'home.page.html — uso del componente',
);
{
  const ts = read('src/app/home/home.page.ts').split('\n');
  const i = ts.findIndex((x) => x.includes('onStatusChange(event'));
  r += raw(ts.slice(i, i + 4).join('\n'), 'home.page.ts — captura del evento y actualización del estado');
}
r += h4('Antes y después de pulsar una acción');
r += imgs([
  ['t3-antes', 'Antes: LTK-1042-ES y LTK-3901-ES en tránsito; 4 pendientes.'],
  ['t3-despues-inspeccionado', 'Tras ✓ en LTK-1042-ES: Inspeccionado, ✓ junto al código, 3 pendientes.'],
  ['t3-despues-rechazado', 'Tras ✗ en LTK-3901-ES: Rechazado, código tachado, 2 pendientes.'],
]);
r += p(`El cambio es inmediato y sin recargar: el texto y el punto de estado, el ✓ o el tachado del código, el estado de los botones y el
resumen de pendientes se actualizan a partir de una única fuente de verdad (cubierto además por tests unitarios con Vitest).`);

r += h3('Tarea 4 — Auditoría y adaptación de accesibilidad (WCAG 2.1 AA)');
r += h4('Auditoría inicial');
r += p(`Se ejecutó Lighthouse 13.6 (CLI, categoría Accessibility, emulación móvil) sobre http://localhost:8100/home con la primera versión de
la interfaz. Resultado: <b>84/100</b> con tres auditorías fallidas (button-name, meta-viewport y color-contrast).`);
r += img('t4-lighthouse-inicial', 'Lighthouse inicial: Accesibilidad 84/100.', 380);
r += h4('Tabla comparativa de incumplimientos y soluciones');
r += table(
  ['Problema detectado', 'Criterio WCAG 2.1', 'Evidencia', 'Solución implementada'],
  [
    [
      'Los ion-button solo-icono (✓/✗) se renderizan como &lt;button&gt; sin texto: el lector de pantalla anuncia «botón» sin más.',
      '<b>4.1.2</b> Nombre, función, valor (A)',
      'Lighthouse button-name (16 nodos)',
      '[attr.aria-label]="\'Marcar \' + pkg().trackingCode + \' como inspeccionado\'" (Ionic lo hereda al botón nativo); iconos con aria-hidden="true"; contenedor role="group" con etiqueta.',
    ],
    [
      'Chip de prioridad con texto #b8bcc6 sobre #f4f5f8: contraste 1,74:1.',
      '<b>1.4.3</b> Contraste mínimo (AA, ≥ 4,5:1)',
      'Lighthouse color-contrast',
      'Colores con contraste AA (6,5:1 a 11,9:1) y texto «Prioridad …» para no depender solo del color (1.4.1).',
    ],
    [
      'Texto del ion-select blanco sobre el primario por defecto #4d8dff: 3,19:1.',
      '<b>1.4.3</b> Contraste mínimo (AA)',
      'Lighthouse color-contrast',
      'Primario corporativo #1e40af con contraste blanco 8,7:1 en theme/variables.scss.',
    ],
    [
      'Viewport con maximum-scale=1.0, user-scalable=no: el operario no puede ampliar.',
      '<b>1.4.4</b> Cambio de tamaño del texto (AA)',
      'Lighthouse meta-viewport',
      'Se eliminan minimum-scale, maximum-scale y user-scalable del meta viewport.',
    ],
    [
      'html lang="en" con contenido en español (revisión manual).',
      '<b>3.1.1</b> Idioma de la página (A)',
      'Revisión manual',
      'lang="es" y título descriptivo «LogiTrack Express · Recepción de paquetes» (2.4.2).',
    ],
    [
      'Ergonomía: botones de unos 36 px, difíciles con guantes; foco poco visible.',
      '<b>2.4.7</b> Foco visible (AA) · 2.5.5 Tamaño del objetivo (AAA)',
      'Revisión manual',
      'Objetivos táctiles de 48×48 px y contorno de 3 px en :focus-visible.',
    ],
  ],
  [24, 18, 15, 43],
);
r += h4('Correcciones en el código');
r += diff('cbf7b94 9e22c4e', 'src/app/components/package-card/package-card.component.html', 'git diff — package-card.component.html (aria-label e iconos decorativos)');
r += diff('cbf7b94 9e22c4e', 'src/index.html', 'git diff — src/index.html (idioma, título y zoom)');
r += h4('Auditoría final');
r += img('t4-lighthouse-final', 'Lighthouse final: Accesibilidad 100/100.', 380);
r += h4('Rediseño minimalista manteniendo AA');
r += p(`Tras la auditoría se simplificó la interfaz para reducir ruido visual: tema claro, toolbar sin color, una sola línea de resumen y
filas sin bordes ni chips. El estado se indica con un punto de color <b>siempre acompañado de texto</b> (1.4.1). Todos los textos superan 5:1 de contraste y Lighthouse volvió a dar <b>100/100</b>.`);

r += h3('Tarea 5 — Interacción con IA: auditoría crítica y refactorización reactiva');
r += h4('Prompt exacto utilizado');
r += raw(prompt, 'Prompt enviado al asistente de IA (Claude)');
r += h4('Respuesta textual de la IA');
r += p('Se reproduce íntegra y sin modificar (también en docs/ia/respuesta-ia.md del repositorio).');
r += raw(respuestaIA, 'Respuesta literal de la IA');
r += h4('Análisis crítico de la propuesta');
r += table(
  ['Aspecto', 'Gravedad', 'Análisis'],
  [
    [
      '<b>Estado obsoleto (bug funcional)</b>',
      'Alta',
      'startWith(getAll()) y of(result) emiten una <b>foto</b> del array. El stream solo vuelve a emitir cuando el usuario teclea, así que al marcar un paquete como INSPECTED/REJECTED (Tarea 3) la lista <b>no se actualiza</b> hasta la siguiente pulsación. Tampoco se combina con el filtro de prioridad sin añadir combineLatest.',
    ],
    [
      '<b>Fugas de memoria / suscripciones</b>',
      'Media',
      'Tal cual <b>no hay una fuga directa</b>: el async pipe se desuscribe al destruir la vista. Pero el patrón es frágil: el Subject nunca se completa y la propia IA sugiere suscribirse en ngOnInit; cualquier subscribe() manual sin takeUntilDestroyed() mantendría vivo el componente tras navegar.',
    ],
    ['<b>Tipado: any implícito</b>', 'Alta', 'onSearch(event: CustomEvent) sin genérico equivale a CustomEvent&lt;any&gt;: event.detail.value es any y escapa al strict de la Tarea 1 sin aviso del compilador.'],
    [
      '<b>Tipado: modelo incoherente</b>',
      'Alta',
      "Redefine WarehousePackage dentro del servicio con priority: 'alta' | 'media' | 'baja' (incompatible con 'CRITICAL' | 'STANDARD' | 'LOW') y status: string. Duplicar el modelo rompe la separación de capas.",
    ],
    ['<b>Encapsulación del estado</b>', 'Media', 'getAll() devuelve la referencia del array interno mutable: cualquier consumidor puede corromper el estado.'],
    ['<b>Complejidad accidental</b>', 'Baja', 'switchMap sobre of() síncrono no cancela nada útil; standalone: true es redundante desde Angular 19 y no usa OnPush.'],
  ],
  [24, 11, 65],
);
r += h4('Solución integrada: Signals + computed() + RxJS solo para el tiempo');
r += p(`RxJS se mantiene solo donde aporta valor: <i>toObservable(searchTerm)</i> → <i>debounceTime(250)</i> → normalización →
<i>distinctUntilChanged()</i> → <i>toSignal()</i>. El filtrado se hace en un <i>computed()</i> que depende de tres señales (paquetes del servicio,
prioridad y término amortiguado), así que se recalcula ante cualquier cambio de estado. No hay <i>switchMap</i> porque el filtrado es
síncrono y local; con una API se añadiría dentro del pipe antes de <i>toSignal()</i>, conservando la cancelación automática.`);
r += diff('9e22c4e 9f71fad', 'src/app/home/home.page.ts', 'git diff — home.page.ts: de filtrado directo a búsqueda con debounce vía toSignal/computed');
r += h4('Por qué es superior y seguro en memoria');
r += ul([
  '<b>Sin suscripciones manuales:</b> toSignal() se suscribe en el contexto de inyección y se desuscribe con el DestroyRef del componente. No hay subscribe(), Subject sin completar ni ngOnDestroy que olvidar.',
  '<b>Una sola fuente de verdad:</b> la lista visible es una función pura del estado; los cambios de la Tarea 3 se reflejan al instante (el bug de la IA desaparece).',
  '<b>Tipado estricto de extremo a extremo:</b> sin any y reutilizando el modelo único.',
  '<b>Menos trabajo:</b> computed() está memoizado y distinctUntilChanged() se aplica tras normalizar; con OnPush solo se repinta lo que depende de señales cambiadas.',
]);

r += h3('Despliegue local con Docker y AWS emulado (LocalStack)');
r += p(`Un único <i>Dockerfile</i> con tres etapas: <b>build</b> (Node 24 y <i>ng build</i> de producción), <b>web</b> (nginx sirviendo <i>www/</i>
con fallback SPA) y <b>s3-deploy</b> (AWS CLI que publica el build en un bucket S3). La misma compilación se despliega en el contenedor y en
la nube emulada con <i>docker compose up -d --build</i> (servicios web, localstack y s3-deploy).`);
r += code('Dockerfile', 'Dockerfile');
r += note(`La imagen localstack/localstack:latest exige ya un LOCALSTACK_AUTH_TOKEN (licencia). Se fijó la versión <b>4.4</b>, última community
que arranca sin cuenta, para que el entorno sea reproducible. El puerto de nginx es el 8088 porque el 8080 estaba ocupado en el equipo.`);
r += img('term-docker', 'Terminal: docker compose con los tres servicios, log del despliegue en S3 y respuesta HTTP de nginx.');
r += imgs(
  [
    ['deploy-docker-nginx', 'Contenedor nginx — http://localhost:8088/home'],
    ['deploy-localstack-s3', 'S3 en LocalStack — logitrack-web.s3-website.localhost.localstack.cloud:4566'],
  ],
  200,
);
r += h3('Pipeline CI/CD (GitHub Actions)');
r += ol([
  '<b>Lint · Tests · Build</b>: npm ci, ESLint, typecheck, Prettier, Vitest y build de producción (artefacto www).',
  '<b>Docker + LocalStack (S3)</b>: LocalStack como service container; construye las imágenes web y s3-deploy, despliega en S3 y hace smoke tests con curl al contenedor y al website de S3.',
  '<b>Deploy Vercel</b>: en main, despliegue de producción con la CLI si existen los secrets; si no, lo hace la integración Git de Vercel (activa en este proyecto).',
]);
r += img('cicd-github-actions', 'Ejecución del pipeline en GitHub Actions: los tres jobs en verde.');
r += h3('Despliegue en Vercel');
r += p(`El proyecto se enlazó con la CLI de Vercel (<i>vercel link</i>), se desplegó a producción (<i>vercel --prod</i>) y se conectó con el
repositorio de GitHub (<i>vercel git connect</i>): cada push a main genera un despliegue automático. <i>vercel.json</i> fija el comando de
build, el directorio de salida y la reescritura de rutas de la SPA.`);
r += img('deploy-vercel', 'Producción en Vercel — https://logitrack-di-actividad2.vercel.app', 220);
add('resultados', r);

// ============================ 5. CONCLUSIONES ============================
add(
  'conclusiones',
  ul([
    'La arquitectura <b>Standalone + Signals</b> permite un MVVM limpio sin NgModules: modelo puro, store con estado encapsulado, ViewModel con computed() y componentes de presentación reutilizables.',
    'El nuevo control de flujo (@for/@if/@empty), el enlace bidireccional con signals y los bindings tipados (strictTemplates) hacen las plantillas más legibles y seguras.',
    'La accesibilidad no es solo una puntuación: pasar de 84 a <b>100/100</b> exigió nombres accesibles, contraste AA y zoom, y de forma manual idioma, foco y objetivos táctiles pensados para el operario. El rediseño minimalista mantuvo el 100/100.',
    'La IA aceleró el borrador, pero su propuesta tenía un <b>bug de estado obsoleto</b>, any implícito y un modelo incoherente. Revisarla con criterio y reescribirla con toSignal/computed produjo un código más corto, correcto y seguro en memoria.',
    'El mismo build se entrega de tres formas reproducibles —contenedor nginx, S3 en AWS emulado (LocalStack) y Vercel— validadas automáticamente en CI/CD.',
  ]),
);

// ============================ 6. LÍNEAS FUTURAS ============================
add(
  'lineas-futuras',
  ul([
    'Sustituir los datos mock por una API REST real, usando resource() o switchMap dentro del pipe para cancelar peticiones obsoletas.',
    'Generar las apps nativas Android/iOS con Capacitor y añadir lectura de códigos de barras con la cámara.',
    'Tests end-to-end con Playwright y auditoría de accesibilidad automatizada en el pipeline (Lighthouse CI).',
  ]),
);

// ============================ 7. BIBLIOGRAFÍA ============================
add(
  'bibliografia',
  ul([
    'Ionic Framework. (2026). <i>Ionic Framework Documentation</i>. https://ionicframework.com/docs',
    'Angular. (2026). <i>Signals</i>. https://angular.dev/guide/signals',
    'Angular. (2026). <i>Built-in control flow</i>. https://angular.dev/guide/templates/control-flow',
    'Angular. (2026). <i>RxJS interop (toSignal / toObservable)</i>. https://angular.dev/ecosystem/rxjs-interop',
    'W3C. (2018). <i>Web Content Accessibility Guidelines (WCAG) 2.1</i>. https://www.w3.org/TR/WCAG21/',
    'Google. (2026). <i>Lighthouse accessibility audits</i>. https://developer.chrome.com/docs/lighthouse/accessibility/',
    'LocalStack. (2026). <i>LocalStack Documentation — S3</i>. https://docs.localstack.cloud/',
    'GitHub. (2026). <i>GitHub Actions documentation</i>. https://docs.github.com/actions',
    'Vercel. (2026). <i>Vercel Documentation</i>. https://vercel.com/docs',
  ]),
);

// ============================ 8. ANEXOS ============================
add(
  'anexos',
  table(
      ['Recurso', 'Enlace'],
      [
        ['Repositorio GitHub', 'https://github.com/yoelfcarretero-ui/DI-Actividad2-LogiTrack'],
        ['Producción (Vercel)', 'https://logitrack-di-actividad2.vercel.app'],
        ['Pipeline CI/CD', 'https://github.com/yoelfcarretero-ui/DI-Actividad2-LogiTrack/actions'],
        ['Deploy local', 'docker compose up -d --build → http://localhost:8088 y http://logitrack-web.s3-website.localhost.localstack.cloud:4566/'],
        ['Informes Lighthouse', 'docs/evidencias/lighthouse-inicial.report.html · lighthouse-final.report.html'],
      ],
      [26, 74],
    ),
);

for (const [k, v] of Object.entries(sections)) writeFileSync(resolve(OUT, `${k}.html`), page(v), 'utf8');
writeFileSync(resolve(OUT, 'abstract.txt'), sections.abstract.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(), 'utf8');
console.log('Secciones:', Object.keys(sections).join(', '), '· figuras:', fig);
