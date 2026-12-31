/**
 * Comprueba que la versión inglesa no se haya quedado atrás.
 *
 *   node scripts/comprobar-traducciones.mjs
 *
 * Devuelve 1 si falta algo, para poder meterlo en el workflow. No mira si la
 * traducción es buena, sólo si existe: el sitio se cae al español cuando falta,
 * así que un olvido no rompe nada y por eso es fácil que pase inadvertido.
 */
import fs from 'node:fs';
import path from 'node:path';
import { TEXTOS } from '../src/idiomas/textos.js';

const leer = (f) => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const fallos = [];

// --- 1. Interfaz: las mismas claves en los dos idiomas -----------------------
const claves = (obj, prefijo = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? claves(v, `${prefijo}${k}.`)
      : [`${prefijo}${k}`],
  );

const enEs = claves(TEXTOS.es);
const enEn = claves(TEXTOS.en);
for (const k of enEs) if (!enEn.includes(k)) fallos.push(`textos.js: falta en inglés  ${k}`);
for (const k of enEn) if (!enEs.includes(k)) fallos.push(`textos.js: sobra en inglés  ${k}`);

// --- 1b. Listas de textos.js -------------------------------------------------
// La comparación de arriba trata un array como una hoja: `experiencia.entradas`
// existe en los dos idiomas aunque el inglés tenga una entrada menos, y esa
// entrada se serviría en español sin avisar. Aquí se cuentan y se mira campo a
// campo. Son las dos listas que crecen con el tiempo; las demás (competencias)
// se tocan de una pieza.
const LISTAS = [
  { ruta: 'experiencia.entradas', campos: ['fecha', 'empresa', 'puesto', 'lugar', 'detalle', 'puntos', 'herramientas', 'logo'] },
  { ruta: 'formacion.entradas', campos: ['fecha', 'centro', 'titulo', 'detalle', 'enlaceTexto', 'logo'] },
];

for (const { ruta, campos } of LISTAS) {
  const buscar = (raiz) => ruta.split('.').reduce((o, k) => o?.[k], raiz);
  const es = buscar(TEXTOS.es) || [];
  const en = buscar(TEXTOS.en) || [];
  if (es.length !== en.length) {
    fallos.push(`textos.js: ${ruta} tiene ${es.length} en español y ${en.length} en inglés`);
    continue;
  }
  es.forEach((entrada, i) => {
    for (const campo of campos) {
      if (Array.isArray(entrada[campo]) && Array.isArray(en[i][campo]) && entrada[campo].length !== en[i][campo].length) {
        fallos.push(`textos.js: ${ruta}[${i}].${campo} no tiene los mismos elementos en los dos idiomas`);
      }
      if (entrada[campo] === undefined || en[i][campo] !== undefined) continue;
      fallos.push(`textos.js: ${ruta}[${i}] sin "${campo}" en inglés`);
    }
  });
}

// --- 2. Proyectos ------------------------------------------------------------
const { proyectos } = leer('proyectos.json');
const proyectosEn = leer('proyectos.en.json').proyectos;
const CAMPOS_PROYECTO = [
  'titulo', 'tituloSeo', 'resumen', 'descripcionSeo', 'destacados', 'contexto', 'autoria', 'memoriaContenido',
  'cifras', 'pantallaTexto', 'apartados', 'lema', 'gancho', 'problema', 'solucion', 'pasos',
];

for (const p of proyectos) {
  const oculto = p.oculto || (p.pendiente || []).some((x) => x.startsWith('NO PUBLICAR'));
  const tr = proyectosEn[p.id];
  if (!tr) {
    // Un proyecto que no se publica puede esperar; uno que sí, no.
    (oculto ? console.warn : (m) => fallos.push(m))(
      `proyectos.en.json: sin traducir  ${p.id}${oculto ? ' (oculto, puede esperar)' : ''}`,
    );
    continue;
  }
  for (const campo of CAMPOS_PROYECTO) {
    if (p[campo] === undefined || tr[campo] !== undefined) continue;
    (oculto ? console.warn : (m) => fallos.push(m))(`proyectos.en.json: ${p.id} sin "${campo}"`);
  }
  if (tr.destacados && tr.destacados.length !== p.destacados.length) {
    fallos.push(`proyectos.en.json: ${p.id} tiene ${tr.destacados.length} destacados y el español ${p.destacados.length}`);
  }
  if (tr.pasos && p.pasos && tr.pasos.length !== p.pasos.length) {
    fallos.push(`proyectos.en.json: ${p.id} tiene ${tr.pasos.length} pasos y el español ${p.pasos.length}`);
  }
  // Las cifras y los apartados son listas: una de menos se serviría en
  // español entera, porque la traducción sustituye el campo completo.
  if (tr.cifras && p.cifras && tr.cifras.length !== p.cifras.length) {
    fallos.push(`proyectos.en.json: ${p.id} tiene ${tr.cifras.length} cifras y el español ${p.cifras.length}`);
  }
  (p.apartados || []).forEach((a, i) => {
    const b = tr.apartados?.[i];
    if (tr.apartados && (!b || b.puntos.length !== a.puntos.length)) {
      fallos.push(`proyectos.en.json: ${p.id} apartado ${i + 1} ("${a.titulo}") no cuadra con el español`);
    }
  });
}

// --- 3. Certificaciones ------------------------------------------------------
const certsEs = leer('certificaciones.json').certificaciones;
const certsEn = leer('certificaciones.en.json').certificaciones;
const CAMPOS_CERT = ['titulo', 'detalle', 'categoria', 'nota', 'entidad'];

for (const c of certsEs) {
  const tr = certsEn[c.id];
  if (!tr) { fallos.push(`certificaciones.en.json: sin traducir  ${c.id}`); continue; }
  // El título y la entidad muchas veces son nombres propios que no se traducen;
  // sólo se avisa de la categoría, que además es la clave del filtro.
  if (c.categoria && !tr.categoria) fallos.push(`certificaciones.en.json: ${c.id} sin "categoria"`);
  if (c.detalle && !tr.detalle) fallos.push(`certificaciones.en.json: ${c.id} sin "detalle"`);
  if (c.nota && !tr.nota) fallos.push(`certificaciones.en.json: ${c.id} sin "nota"`);
  void CAMPOS_CERT;
}

// --- 4. Blog -----------------------------------------------------------------
const dirBlog = new URL('../src/content/blog/', import.meta.url);
const dirBlogEn = new URL('../src/content/blog/en/', import.meta.url);
const md = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.md')) : []);
const traducidos = md(dirBlogEn);

for (const f of md(dirBlog)) {
  const borrador = /^borrador:\s*true/m.test(fs.readFileSync(path.join(dirBlog.pathname, f), 'utf8'));
  if (borrador) continue;
  if (!traducidos.includes(f)) fallos.push(`src/content/blog/en/: falta  ${f}`);
  // La tarjeta de compartir lleva el título dibujado: sin ella la página
  // apuntaría a una imagen que no existe. Sale de scripts/generar-og.py.
  const slug = f.replace(/\.md$/, '');
  for (const dir of ['og/blog', 'og/en/blog']) {
    if (!fs.existsSync(new URL(`../public/img/${dir}/${slug}.jpg`, import.meta.url))) {
      fallos.push(`public/img/${dir}/: falta ${slug}.jpg (python3 scripts/generar-og.py)`);
    }
  }
}
for (const f of traducidos) {
  if (!md(dirBlog).includes(f)) fallos.push(`src/content/blog/: el inglés ${f} no tiene original`);
}

// --- 5. Demos ----------------------------------------------------------------
// El dashboard de rutina-export se embebe entero, interfaz incluida, y su
// miniatura de la portada es una foto de él: las dos cosas llevan texto y las
// dos tienen que existir en inglés.
if (!fs.existsSync(new URL('../public/demo/rutina-export/en/index.html', import.meta.url))) {
  fallos.push('public/demo/rutina-export/en/: falta index.html');
}
if (fs.existsSync(new URL('../public/media/poster/rutina-export.jpg', import.meta.url)) &&
    !fs.existsSync(new URL('../public/media/poster/rutina-export-en.jpg', import.meta.url))) {
  fallos.push('public/media/poster/: falta rutina-export-en.jpg');
}

// Cada vídeo de public/media/ (la demo, su versión inglesa <id>-en o la
// presentación <id>-presentacion) necesita su cartel: sin él, la ficha y el
// VideoObject apuntan a una imagen que no existe.
for (const f of fs.readdirSync(new URL('../public/media/', import.meta.url))) {
  if (!f.endsWith('.mp4')) continue;
  const cartel = f.replace(/\.mp4$/, '.jpg');
  if (!fs.existsSync(new URL(`../public/media/poster/${cartel}`, import.meta.url))) {
    fallos.push(`public/media/poster/: falta ${cartel}`);
  }
}

// -----------------------------------------------------------------------------
if (fallos.length) {
  console.error(`\n✗ ${fallos.length} cosas sin traducir:\n`);
  for (const f of fallos) console.error(`  ${f}`);
  console.error('\nRecuerda: lo que falte se sirve en español, así que el sitio compila igual.\n');
  process.exit(1);
}
console.log('✓ Las dos versiones están al día.');
