// Prepara en respaldo/ la copia de la web que sirve GitHub Pages durante los
// partidos de LaLiga (worker/respaldo.js). Es dist/ tal cual, menos lo que sólo
// entiende Cloudflare. El despliegue la sube a la rama gh-pages del repo
// FlorinTodor/portafolio-respaldo.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const DIST = new URL('../dist/', import.meta.url).pathname;
const SALIDA = new URL('../respaldo/', import.meta.url).pathname;

rmSync(SALIDA, { recursive: true, force: true });
// _headers y _redirects los lee Cloudflare al desplegar; en GitHub serían
// ficheros sueltos. Las fichas que cambiaron de id tienen además la página que
// redirige de Astro, que sí funciona aquí.
cpSync(DIST, SALIDA, { recursive: true, filter: (ruta) => !['_headers', '_redirects'].includes(basename(ruta)) });

// El dominio de la copia: sin este fichero en cada subida, GitHub lo quitaría.
writeFileSync(SALIDA + 'CNAME', 'florintodor.dev\n');
// Sin él, GitHub pasa la web por Jekyll, que se salta las carpetas que empiezan
// por "_" (las de Astro: _astro/).
writeFileSync(SALIDA + '.nojekyll', '');

// Las webs de bugbounty y rutina las sirve el Worker desde florintodor.github.io
// con la URL del dominio (worker/paginas-github.js). Aquí no hay Worker: la 404
// manda a github.io, que las sirve igual.
const pagina404 = SALIDA + '404.html';
const html = readFileSync(pagina404, 'utf8');
const desvio = `<script>if(/^\\/(bugbounty|rutina)(\\/|$)/.test(location.pathname))location.replace('https://florintodor.github.io'+location.pathname+location.search+location.hash)</script>`;
if (!html.includes('<head>')) throw new Error('404.html sin <head>: no hay dónde poner el desvío');
writeFileSync(pagina404, html.replace('<head>', `<head>${desvio}`));

console.log(`respaldo/: copia lista para GitHub Pages`);
