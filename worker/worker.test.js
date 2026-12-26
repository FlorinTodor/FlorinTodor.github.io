import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accesoValido, pruebaLocal } from './acceso.js';
import { esBot, esRedDeServidores, navegador, sistema } from './agente.js';
import { d1Falso } from './d1-falso.js';
import { readFileSync } from 'node:fs';
import { desdeGithub, REPOS, repoDePagina } from './paginas-github.js';
import { apuntarPropia, esPropia, redDeIp } from './propias.js';
import { conRango, leerRango } from './rango.js';
import { filaDelNavegador, normalizarRuta, procedencia, RECOGIDA, registrar, registrarDescarga, tipoDescarga } from './registro.js';
import { cambios, IPS_GITHUB, IPS_ZONA, modoActual, modoDeseado, vigilar } from './respaldo.js';

const CHROME_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36';
const CHROME_ANDROID = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36';
const SAFARI_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.6 Mobile/15E148 Safari/604.1';
const LINKEDIN_APP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [LinkedInApp]/9.31.1';

// --- Navegador, sistema y bots ---

test('navegador: nombre y versión como los daba GoatCounter', () => {
  assert.equal(navegador(CHROME_WIN), 'Chrome 157');
  assert.equal(navegador(SAFARI_IOS), 'Safari 26.6');
  assert.equal(navegador(LINKEDIN_APP), 'LinkedIn (app)');
  assert.equal(navegador('Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0'), 'Firefox 140');
  assert.equal(navegador(`${CHROME_WIN} Edg/157.0.0.0`), 'Edge 157');
  assert.equal(navegador(CHROME_WIN, { brave: true }), 'Brave 157');
});

test('sistema: las pistas del navegador dan Windows 11 y la versión real de Android', () => {
  assert.equal(sistema(CHROME_WIN, null), 'Windows 10');
  assert.equal(sistema(CHROME_WIN, { plataforma: 'Windows', version: '19.0.0' }), 'Windows 11');
  assert.equal(sistema(CHROME_WIN, { plataforma: 'Windows', version: '10.0.0' }), 'Windows 10');
  assert.equal(sistema(CHROME_ANDROID, null), 'Android (Chrome no dice la versión real)');
  assert.equal(sistema(CHROME_ANDROID, { plataforma: 'Android', version: '16.0.0' }), 'Android 16');
  assert.equal(sistema(SAFARI_IOS, null), 'iOS 18.7');
  assert.equal(sistema('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', null), 'macOS 10.15');
});

test('bots: los rastreadores fuera; las vistas previas de enlaces sólo cuentan en el servidor', () => {
  assert.ok(esBot('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'));
  assert.ok(esBot('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/157.0.0.0 Safari/537.36'));
  assert.ok(esBot(''));
  assert.ok(!esBot(CHROME_WIN));
  assert.ok(!esBot('Mozilla/5.0 (Linux; Android 13; Cubot X30) Chrome/156.0.0.0 Mobile Safari/537.36'));
  assert.ok(!esBot('WhatsApp/2.24.1 A'));
  assert.ok(esBot('WhatsApp/2.24.1 A', { servidor: true }));
});

test('redes de servidores alquilados: OVH o Hetzner sí; las operadoras y las oficinas de Microsoft no', () => {
  assert.ok(esRedDeServidores('OVH SAS'));
  assert.ok(esRedDeServidores('Hetzner Online GmbH'));
  assert.ok(esRedDeServidores('DIGITALOCEAN-ASN'));
  assert.ok(!esRedDeServidores('Telefonica de Espana SAU'));
  assert.ok(!esRedDeServidores('Vodafone Spain'));
  assert.ok(!esRedDeServidores('Microsoft Corporation'));
  assert.ok(!esRedDeServidores(undefined));
});

// --- Lo que llega del navegador ---

test('procedencia: campaña antes que la cabecera, y el enlace sin https://', () => {
  assert.deepEqual(procedencia('https://www.linkedin.com/', ''), { referer: 'www.linkedin.com', esquema: 'h' });
  assert.deepEqual(procedencia('https://t.co/abc', 'ig'), { referer: 'ig', esquema: 'c' });
  assert.deepEqual(procedencia('android-app://com.linkedin.android/', ''), { referer: 'LinkedIn', esquema: 'g' });
  assert.deepEqual(procedencia('', ''), { referer: '', esquema: '' });
  assert.deepEqual(procedencia('https://florintodor.dev/proyectos/unia/', ''), { referer: 'florintodor.dev/proyectos/unia/', esquema: 'h' });
});

test('rutas: sin barra final ni consulta; las que no empiezan por / no valen', () => {
  assert.equal(normalizarRuta('/proyectos/unia/'), '/proyectos/unia');
  assert.equal(normalizarRuta('/?utm_source=ig'), '/');
  assert.equal(normalizarRuta('/en/#contacto'), '/en');
  assert.equal(normalizarRuta('https://otro.com/'), null);
  assert.equal(tipoDescarga('/CV_Florin_Emanuel_Todor_Gliga_en.pdf'), 'cv');
  assert.equal(tipoDescarga('/docs/memoria-tfg-ciber-asesoria.pdf'), 'memoria');
  assert.equal(tipoDescarga('/img/foto.jpg'), null);
});

test('filaDelNavegador: página vista con país, región y pantalla; eventos sólo de los tipos conocidos', () => {
  const ctx = { ua: CHROME_WIN, cf: { country: 'ES', regionCode: 'MD', region: 'Madrid' }, host: 'florintodor.dev', momento: '2026-11-12T10:00:00.000Z', sesion: 'abc' };
  const p = filaDelNavegador({ t: 'p', v: 'a1b2c3d4-e5f6', r: '/proyectos/unia/', ti: 'Unia', ref: 'https://t.co/x', w: 1920, h: 1080, d: 1.25, so: { p: 'Windows', v: '15.0.0' } }, ctx);
  assert.equal(p.ruta, '/proyectos/unia');
  assert.equal(p.ubicacion, 'ES-MD');
  assert.equal(p.region, 'Madrid');
  assert.equal(p.pantalla, '1920,1080,1.25');
  assert.equal(p.sistema, 'Windows 11');
  assert.equal(p.referer, 't.co/x');
  assert.equal(p.bot, 0);
  const ev = filaDelNavegador({ t: 'e', e: 'linkedin', r: '/', href: 'https://www.linkedin.com/in/x' }, ctx);
  assert.equal(ev.ruta, 'linkedin: /');
  assert.equal(ev.evento, 1);
  assert.equal(filaDelNavegador({ t: 'e', e: 'inventado', r: '/' }, ctx), null);
  assert.equal(filaDelNavegador({ t: 'p', r: 'javascript:alert(1)' }, ctx), null);
  assert.equal(filaDelNavegador({ t: 'p', r: '/', wd: true }, ctx).bot, 1);
  const desdeOvh = filaDelNavegador({ t: 'p', r: '/' }, { ...ctx, cf: { country: 'CA', asOrganization: 'OVH SAS' } });
  // Con JavaScript, desde una red de servidores suele ser una VPN: cuenta.
  assert.equal(desdeOvh.bot, 0);
  assert.equal(desdeOvh.red, 'OVH SAS');
});

// --- Con la base de datos ---

const peticion = (cuerpo, { origen = 'https://florintodor.dev', ip = '203.0.113.7', ua = CHROME_WIN, host = 'florintodor.dev' } = {}) =>
  Object.assign(new Request(`https://${host}/_v`, {
    method: 'POST', body: JSON.stringify(cuerpo),
    headers: { Origin: origen, 'CF-Connecting-IP': ip, 'User-Agent': ua },
  }), { cf: { country: 'ES' } });

async function enviar(env, cuerpo, opciones, ahora) {
  const pendientes = [];
  const r = await registrar(peticion(cuerpo, opciones), env, { waitUntil: (p) => pendientes.push(p) }, ahora);
  await Promise.all(pendientes);
  return r;
}

test('registrar: guarda la página, le apunta el tiempo al salir y no guarda la IP', async () => {
  const env = { DB: d1Falso() };
  const ahora = new Date('2026-11-12T10:00:00Z');
  assert.equal((await enviar(env, { t: 'p', v: 'vista-0001', r: '/', ti: 'Inicio', w: 390, h: 844, d: 3 }, {}, ahora)).status, 204);
  await enviar(env, { t: 's', v: 'vista-0001', s: 42 }, {}, ahora);
  await enviar(env, { t: 's', v: 'vista-0001', s: 12 }, {}, ahora);
  const filas = env.DB.sqlite.prepare('SELECT * FROM visitas').all();
  assert.equal(filas.length, 1);
  assert.equal(filas[0].segundos, 42);
  assert.match(filas[0].sesion, /^[0-9a-f]{32}$/);
  assert.ok(!JSON.stringify(filas).includes('203.0.113.7'));
  // Otra IP es otra sesión, y no puede apuntar tiempo en una vista ajena.
  await enviar(env, { t: 's', v: 'vista-0001', s: 999 }, { ip: '198.51.100.1' }, ahora);
  assert.equal(env.DB.sqlite.prepare('SELECT segundos FROM visitas').get().segundos, 42);
});

test('registrar: rechaza otros orígenes, cuerpos enormes y lo que no es POST', async () => {
  const env = { DB: d1Falso() };
  assert.equal((await enviar(env, { t: 'p', r: '/' }, { origen: 'https://malo.example' })).status, 403);
  const enorme = { t: 'p', r: '/', ti: 'x'.repeat(5000) };
  assert.equal((await enviar(env, enorme)).status, 413);
  const get = await registrar(new Request('https://florintodor.dev/_v'), env, { waitUntil() {} });
  assert.equal(get.status, 405);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM visitas').get().n, 0);
});

test('registrar: la copia de GitHub manda a v.florintodor.dev y cuenta como la web', async () => {
  const env = { DB: d1Falso() };
  const host = RECOGIDA;
  assert.equal((await enviar(env, { t: 'p', v: 'vista-0002', r: '/proyectos/unia/' }, { host })).status, 204);
  assert.equal((await enviar(env, { t: 'e', e: 'cv', r: '/', href: '/CV_X.pdf' }, { host })).status, 204);
  assert.equal((await enviar(env, { t: 'p', r: '/' }, { host, origen: 'https://malo.example' })).status, 403);
  const filas = env.DB.sqlite.prepare('SELECT host, ruta FROM visitas ORDER BY id').all().map((f) => ({ ...f }));
  assert.deepEqual(filas, [{ host: 'florintodor.dev', ruta: '/proyectos/unia' }, { host: 'florintodor.dev', ruta: 'cv: /' }]);
});

test('registrar: el relevo de Netlify trae la IP y el lugar del visitante, sólo con la clave', async () => {
  const env = { DB: d1Falso(), RELEVO_CLAVE: 'secreta' };
  const ahora = new Date('2026-12-26T18:00:00Z');
  const mandar = async (cuerpo, clave, ip = '198.51.100.9') => {
    const pendientes = [];
    const r = peticion(cuerpo, { host: RECOGIDA, ip: '192.0.2.50' });
    r.headers.set('X-Relevo-Clave', clave);
    r.headers.set('X-Relevo-IP', ip);
    r.headers.set('X-Relevo-Pais', 'FR');
    r.headers.set('X-Relevo-Region', 'IDF');
    r.headers.set('X-Relevo-Region-Nombre', encodeURIComponent('Île-de-France'));
    const { status } = await registrar(r, env, { waitUntil: (p) => pendientes.push(p) }, ahora);
    await Promise.all(pendientes);
    return status;
  };
  assert.equal(await mandar({ t: 'p', v: 'vista-0003', r: '/' }, 'secreta'), 204);
  await mandar({ t: 's', v: 'vista-0003', s: 7 }, 'secreta');
  await mandar({ t: 'p', r: '/blog/' }, 'falsa');
  const filas = env.DB.sqlite.prepare('SELECT host, ubicacion, region, segundos, sesion FROM visitas ORDER BY id').all();
  assert.deepEqual(filas.map((f) => [f.host, f.ubicacion, f.region, f.segundos]),
    [['florintodor.dev', 'FR-IDF', 'Île-de-France', 7], ['florintodor.dev', 'ES', '', null]]);
  assert.notEqual(filas[0].sesion, filas[1].sesion);
  // La IP del dueño tampoco cuenta por aquí.
  await apuntarPropia(env.DB, peticion({}, { ip: '198.51.100.10' }), ahora);
  await mandar({ t: 'p', r: '/' }, 'secreta', '198.51.100.10');
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM visitas').get().n, 2);
});

test('sal: una por día, y la de ayer se borra', async () => {
  const env = { DB: d1Falso() };
  await enviar(env, { t: 'p', r: '/' }, {}, new Date('2026-11-12T10:00:00Z'));
  await enviar(env, { t: 'p', r: '/' }, {}, new Date('2026-11-13T10:00:00Z'));
  const [a, b] = env.DB.sqlite.prepare('SELECT sesion FROM visitas ORDER BY id').all();
  assert.notEqual(a.sesion, b.sesion);
  assert.deepEqual(env.DB.sqlite.prepare('SELECT dia FROM sales').all().map((x) => x.dia), ['2026-11-13']);
});

test('registrarDescarga: el CV cuenta una vez aunque el visor lo pida a trozos; los bots no', async () => {
  const env = { DB: d1Falso() };
  const ahora = new Date('2026-11-12T10:00:00Z');
  const pdf = (headers) => Object.assign(new Request('https://florintodor.dev/CV_Florin_Emanuel_Todor_Gliga_en.pdf', {
    headers: { 'CF-Connecting-IP': '203.0.113.7', 'User-Agent': CHROME_WIN, ...headers },
  }), { cf: { country: 'ES' } });
  await registrarDescarga(pdf({ Referer: 'https://florintodor.dev/en/' }), env, ahora);
  await registrarDescarga(pdf({ Range: 'bytes=65536-131071' }), env, ahora);
  await registrarDescarga(pdf({}), env, new Date('2026-11-12T10:05:00Z'));
  await registrarDescarga(pdf({ 'User-Agent': 'Mozilla/5.0 (compatible; bingbot/2.0)' }), env, ahora);
  const filas = env.DB.sqlite.prepare('SELECT * FROM visitas').all();
  assert.equal(filas.length, 1);
  assert.equal(filas[0].ruta, 'cv: /en');
  assert.equal(filas[0].titulo, '/CV_Florin_Emanuel_Todor_Gliga_en.pdf');
  assert.equal(filas[0].origen, 'servidor');
});

test('registrarDescarga: con el enlace directo desde fuera se ve de dónde vino', async () => {
  const env = { DB: d1Falso() };
  await registrarDescarga(Object.assign(new Request('https://florintodor.dev/CV_Florin_Emanuel_Todor_Gliga.pdf', {
    headers: { 'CF-Connecting-IP': '203.0.113.7', 'User-Agent': SAFARI_IOS, Referer: 'https://www.linkedin.com/' },
  }), { cf: {} }), env);
  const fila = env.DB.sqlite.prepare('SELECT ruta, referer, esquema FROM visitas').get();
  assert.deepEqual({ ...fila }, { ruta: 'cv: fuera de la web', referer: 'www.linkedin.com', esquema: 'h' });
});

test('registrarDescarga: desde un servidor alquilado se apunta como bot, con su red', async () => {
  const env = { DB: d1Falso() };
  await registrarDescarga(Object.assign(new Request('https://florintodor.dev/CV_Florin_Emanuel_Todor_Gliga.pdf', {
    headers: { 'CF-Connecting-IP': '198.51.100.9', 'User-Agent': CHROME_WIN },
  }), { cf: { country: 'CA', regionCode: 'QC', asOrganization: 'OVH SAS' } }), env);
  const fila = env.DB.sqlite.prepare('SELECT bot, red, ubicacion FROM visitas').get();
  assert.deepEqual({ ...fila }, { bot: 1, red: 'OVH SAS', ubicacion: 'CA-QC' });
});

// --- Visitas del dueño ---

const desdeIp = (ip) => new Request('https://florintodor.dev/visitas/datos', { headers: { 'CF-Connecting-IP': ip } });

test('propias: desde la IP que abre el panel no se guardan ni páginas ni descargas; desde otra, sí', async () => {
  const env = { DB: d1Falso() };
  const ahora = new Date('2026-12-16T10:00:00Z');
  const cv = (ip) => Object.assign(new Request('https://florintodor.dev/CV_Florin_Emanuel_Todor_Gliga.pdf', {
    headers: { 'CF-Connecting-IP': ip, 'User-Agent': CHROME_WIN },
  }), { cf: {} });
  await apuntarPropia(env.DB, desdeIp('203.0.113.7'), ahora);
  assert.equal((await enviar(env, { t: 'p', r: '/' }, {}, ahora)).status, 204);
  await enviar(env, { t: 'e', e: 'github', r: '/' }, { ua: SAFARI_IOS }, ahora);
  await registrarDescarga(cv('203.0.113.7'), env, ahora);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM visitas').get().n, 0);
  await enviar(env, { t: 'p', r: '/' }, { ip: '198.51.100.1' }, ahora);
  await registrarDescarga(cv('198.51.100.1'), env, ahora);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM visitas').get().n, 2);
});

test('propias: a los 90 días sin abrir el panel la IP se olvida, y al abrirlo se renueva', async () => {
  const DB = d1Falso();
  const dia = (n) => new Date(Date.UTC(2026, 0, 1 + n));
  await apuntarPropia(DB, desdeIp('203.0.113.7'), dia(0));
  await apuntarPropia(DB, desdeIp('198.51.100.1'), dia(0));
  await apuntarPropia(DB, desdeIp('203.0.113.7'), dia(60));
  assert.equal(await esPropia(DB, desdeIp('203.0.113.7'), dia(100)), true);
  assert.equal(await esPropia(DB, desdeIp('198.51.100.1'), dia(100)), false);
  await apuntarPropia(DB, desdeIp('203.0.113.7'), dia(100));
  assert.deepEqual(DB.sqlite.prepare('SELECT ip FROM ips_propias').all().map((x) => x.ip), ['203.0.113.7']);
});

test('propias: en IPv6 cuenta la conexión (/64), no el aparato; sin IP no hay nada que apuntar', async () => {
  assert.equal(redDeIp('203.0.113.7'), '203.0.113.7');
  assert.equal(redDeIp('2001:db8:1:2:aaaa:bbbb:cccc:dddd'), '2001:db8:1:2::/64');
  assert.equal(redDeIp('2001:0DB8:1:2::5'), '2001:db8:1:2::/64');
  assert.equal(redDeIp('2001:db8::1'), '2001:db8:0:0::/64');
  const DB = d1Falso();
  await apuntarPropia(DB, new Request('https://florintodor.dev/visitas/datos'));
  assert.equal(DB.sqlite.prepare('SELECT COUNT(*) AS n FROM ips_propias').get().n, 0);
});

// --- Access ---

async function firmar(datos, kid = 'k1') {
  const { privateKey, publicKey } = await crypto.subtle.generateKey(
    { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const b64 = (x) => Buffer.from(x).toString('base64url');
  const cab = b64(JSON.stringify({ alg: 'RS256', kid }));
  const cuerpo = b64(JSON.stringify(datos));
  const firma = b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(`${cab}.${cuerpo}`)));
  const jwk = { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid };
  return { jwt: `${cab}.${cuerpo}.${firma}`, pedir: async () => new Response(JSON.stringify({ keys: [jwk] })) };
}

test('Access: sólo con firma válida, de su equipo y su AUD, y sin caducar', async () => {
  const env = { ACCESS_EQUIPO: 'equipo-prueba', ACCESS_AUD: 'aud-1' };
  const ahora = Date.parse('2026-11-12T10:00:00Z');
  const buenos = { aud: ['aud-1'], iss: 'https://equipo-prueba.cloudflareaccess.com', exp: ahora / 1000 + 600 };
  const con = (jwt) => new Request('https://florintodor.dev/visitas/', { headers: jwt ? { 'Cf-Access-Jwt-Assertion': jwt } : {} });

  let f = await firmar(buenos);
  assert.equal(await accesoValido(con(f.jwt), env, { pedir: f.pedir, ahora }), true);
  assert.equal(await accesoValido(con(null), env, { pedir: f.pedir, ahora }), false);
  assert.equal(await accesoValido(con(f.jwt), { ...env, ACCESS_AUD: '' }, { pedir: f.pedir, ahora }), false);
  // Caducada
  assert.equal(await accesoValido(con(f.jwt), env, { pedir: f.pedir, ahora: ahora + 3600_000 }), false);
  // Otra aplicación u otro equipo
  f = await firmar({ ...buenos, aud: ['otra'] }, 'k2');
  assert.equal(await accesoValido(con(f.jwt), env, { pedir: f.pedir, ahora }), false);
  f = await firmar({ ...buenos, iss: 'https://otro.cloudflareaccess.com' }, 'k3');
  assert.equal(await accesoValido(con(f.jwt), env, { pedir: f.pedir, ahora }), false);
  // Firmada con una clave que no es la publicada
  const ajena = await firmar(buenos, 'k4');
  const publicada = await firmar(buenos, 'k4');
  assert.equal(await accesoValido(con(ajena.jwt), env, { pedir: publicada.pedir, ahora }), false);
});

test('prueba local: sólo en localhost y con PANEL_SIN_ACCESS=1', () => {
  const env = { PANEL_SIN_ACCESS: '1' };
  assert.equal(pruebaLocal(new Request('http://localhost:8787/visitas/'), env), true);
  assert.equal(pruebaLocal(new Request('https://florintodor.dev/visitas/'), env), false);
  assert.equal(pruebaLocal(new Request('http://localhost:8787/visitas/'), {}), false);
});

// --- Vídeos por trozos (Safari) ---


// Estáticos de mentira: devuelven el fichero entero, a trozos de 7 bytes, como
// un flujo de verdad, y sin Content-Length, como dentro de Workers.
function estaticos(bytes) {
  return {
    async fetch(req) {
      if (req.headers.has('Range')) throw new Error('a los estáticos no les llega Range');
      let i = 0;
      const body = req.method === 'HEAD' ? null : new ReadableStream({
        pull(c) { if (i >= bytes.length) { c.close(); return; } c.enqueue(bytes.subarray(i, i + 7)); i += 7; },
      });
      return new Response(body, { headers: { 'Content-Type': 'video/mp4', ETag: '"v1"' } });
    },
  };
}
const FICHERO = Uint8Array.from({ length: 100 }, (_, i) => i);
const pedir = (headers = {}, method = 'GET') => conRango(new Request('https://florintodor.dev/media/demo.mp4', { method, headers }), { ASSETS: estaticos(FICHERO) }, { '/media/demo.mp4': 100 });
const bytesDe = async (r) => [...new Uint8Array(await r.arrayBuffer())];

test('leerRango: inicio-fin, abierto, los últimos N y fuera del fichero', () => {
  assert.deepEqual(leerRango('bytes=0-1', 100), [0, 1]);
  assert.deepEqual(leerRango('bytes=90-', 100), [90, 99]);
  assert.deepEqual(leerRango('bytes=-10', 100), [90, 99]);
  assert.deepEqual(leerRango('bytes=95-500', 100), [95, 99]);
  assert.equal(leerRango('bytes=100-', 100), 'fuera');
  assert.equal(leerRango('bytes=0-1,5-6', 100), null);
  assert.equal(leerRango('items=0-1', 100), null);
});

test('conRango: Safari pide bytes=0-1 y recibe 206 con esos dos bytes', async () => {
  const r = await pedir({ Range: 'bytes=0-1' });
  assert.equal(r.status, 206);
  assert.equal(r.headers.get('Content-Range'), 'bytes 0-1/100');
  assert.equal(r.headers.get('Content-Length'), '2');
  assert.equal(r.headers.get('Accept-Ranges'), 'bytes');
  assert.deepEqual(await bytesDe(r), [0, 1]);
});

test('conRango: un trozo en medio que cruza varios trozos del flujo', async () => {
  const r = await pedir({ Range: 'bytes=5-20' });
  assert.equal(r.status, 206);
  assert.deepEqual(await bytesDe(r), Array.from({ length: 16 }, (_, i) => i + 5));
});

test('conRango: sin el tamaño apuntado se sirve entero, como antes', async () => {
  const r = await conRango(new Request('https://florintodor.dev/media/nuevo.mp4', { headers: { Range: 'bytes=0-1' } }), { ASSETS: estaticos(FICHERO) }, {});
  assert.equal(r.status, 200);
  assert.equal((await bytesDe(r)).length, 100);
});

test('conRango: sin Range, entero y avisando de que admite trozos; fuera del fichero, 416', async () => {
  const entero = await pedir();
  assert.equal(entero.status, 200);
  assert.equal(entero.headers.get('Accept-Ranges'), 'bytes');
  assert.equal((await bytesDe(entero)).length, 100);
  const fuera = await pedir({ Range: 'bytes=200-' });
  assert.equal(fuera.status, 416);
  assert.equal(fuera.headers.get('Content-Range'), 'bytes */100');
  const otraVersion = await pedir({ Range: 'bytes=0-1', 'If-Range': '"v0"' });
  assert.equal(otraVersion.status, 200);
});

test('límite por IP: pasado el límite, 429 y no se guarda nada', async () => {
  const env = { DB: d1Falso(), LIMITE_VISITAS: { limit: async () => ({ success: false }) } };
  assert.equal((await enviar(env, { t: 'p', r: '/' })).status, 429);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM visitas').get().n, 0);
  const pendientes = [];
  await registrar(peticion({ t: 'p', r: '/' }), { ...env, LIMITE_VISITAS: { limit: async () => ({ success: true }) } }, { waitUntil: (p) => pendientes.push(p) });
  await Promise.all(pendientes);
  assert.equal(env.DB.sqlite.prepare('SELECT COUNT(*) AS n FROM visitas').get().n, 1);
});

// --- Webs de GitHub Pages de otros repos ---

test('repoDePagina: /rutina y lo que cuelga de ella; no las fichas ni nombres parecidos', () => {
  assert.equal(repoDePagina('/rutina'), 'rutina');
  assert.equal(repoDePagina('/rutina/abc/'), 'rutina');
  assert.equal(repoDePagina('/bugbounty/notas/xss'), 'bugbounty');
  assert.equal(repoDePagina('/rutinas/'), undefined);
  assert.equal(repoDePagina('/proyectos/rutina-export/'), undefined);
  assert.equal(repoDePagina('/demo/rutina-export/'), undefined);
});

test('desdeGithub: pide la misma ruta a github.io, sin cookies, y deja la URL del dominio', async () => {
  let pedida;
  const pedir = async (url, init) => {
    pedida = { url, init };
    return new Response('<h1>hola</h1>', { status: 200, headers: { 'Content-Type': 'text/html' } });
  };
  const r = await desdeGithub(new Request('https://florintodor.dev/rutina/abc/?x=1', {
    headers: { Cookie: 'CF_Authorization=secreto', 'If-None-Match': '"e1"' },
  }), pedir);
  assert.equal(pedida.url, 'https://florintodor.github.io/rutina/abc/?x=1');
  assert.equal(pedida.init.redirect, 'manual');
  assert.equal(pedida.init.headers.get('cookie'), null);
  assert.equal(pedida.init.headers.get('if-none-match'), '"e1"');
  assert.equal(r.status, 200);
  assert.equal(await r.text(), '<h1>hola</h1>');
});

test('desdeGithub: la barra que añade GitHub vuelve al dominio; otras redirecciones, tal cual', async () => {
  const redirige = (destino) => async () => new Response(null, { status: 301, headers: { Location: destino } });
  const pedir = (ruta, destino) => desdeGithub(new Request(`https://florintodor.dev${ruta}`), redirige(destino));
  assert.equal((await pedir('/bugbounty', 'https://florintodor.github.io/bugbounty/')).headers.get('Location'), 'https://florintodor.dev/bugbounty/');
  assert.equal((await pedir('/bugbounty', '/bugbounty/')).headers.get('Location'), 'https://florintodor.dev/bugbounty/');
  assert.equal((await pedir('/rutina/x', 'https://example.com/y')).headers.get('Location'), 'https://example.com/y');
  assert.equal((await desdeGithub(new Request('https://florintodor.dev/rutina/', { method: 'POST' }), redirige('/'))).status, 405);
});

test('wrangler.jsonc: el Worker va por delante en cada repo de GitHub Pages', () => {
  const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  for (const repo of REPOS) {
    assert.ok(config.includes(`"/${repo}"`), `falta "/${repo}" en run_worker_first`);
    assert.ok(config.includes(`"/${repo}/*"`), `falta "/${repo}/*" en run_worker_first`);
  }
});

// --- Respaldo en GitHub Pages (bloqueos de LaLiga) ---

test('respaldo: sólo pasa a GitHub con bloqueo, y aguanta 10 minutos', () => {
  const martes = new Date('2026-12-01T20:00:00Z');
  const hace = (min) => new Date(martes - min * 60_000);
  assert.equal(modoDeseado({ ahora: martes, bloqueada: false, ultimoBloqueo: null }).modo, 'cloudflare');
  assert.equal(modoDeseado({ ahora: martes, bloqueada: true, ultimoBloqueo: null }).modo, 'github');
  assert.equal(modoDeseado({ ahora: martes, bloqueada: false, ultimoBloqueo: hace(9) }).modo, 'github');
  assert.equal(modoDeseado({ ahora: martes, bloqueada: false, ultimoBloqueo: hace(11) }).modo, 'cloudflare');
  assert.equal(modoDeseado({ ahora: martes, bloqueada: true, ultimoBloqueo: null, forzado: 'cloudflare' }).modo, 'cloudflare');
  assert.equal(modoDeseado({ ahora: martes, bloqueada: false, ultimoBloqueo: null, forzado: 'github' }).modo, 'github');
});

const RAIZ_CF = [{ id: 'a1', content: '192.0.2.1', proxied: true }];
const RAIZ_GH = IPS_GITHUB.map((ip, i) => ({ id: `g${i}`, content: ip, proxied: false }));
const WWW = { id: 'w1', content: 'florintodor.github.io', proxied: true };

test('respaldo: el lado actual sale de los A de la raíz', () => {
  assert.equal(modoActual(RAIZ_CF), 'cloudflare');
  assert.equal(modoActual(RAIZ_GH), 'github');
  assert.equal(modoActual([{ id: 'x', content: '1.2.3.4', proxied: false }]), 'otro');
  assert.equal(modoActual([]), 'otro');
});

test('respaldo: los cambios dejan cuatro A sin proxy en GitHub y uno con proxy en Cloudflare', () => {
  const aGithub = cambios('github', RAIZ_CF, WWW);
  assert.deepEqual(aGithub.deletes, []);
  assert.deepEqual(aGithub.patches[0], { id: 'a1', content: IPS_GITHUB[0], proxied: false, ttl: 60 });
  assert.deepEqual(aGithub.patches[1], { id: 'w1', content: 'florintodor.github.io', proxied: false, ttl: 60 });
  assert.deepEqual(aGithub.posts.map((r) => r.content), IPS_GITHUB.slice(1));
  assert.ok(aGithub.posts.every((r) => r.type === 'A' && r.name === 'florintodor.dev' && r.proxied === false));

  const aCloudflare = cambios('cloudflare', RAIZ_GH, WWW);
  assert.deepEqual(aCloudflare.deletes, [{ id: 'g1' }, { id: 'g2' }, { id: 'g3' }]);
  assert.deepEqual(aCloudflare.patches, [
    { id: 'g0', content: '192.0.2.1', proxied: true, ttl: 1 },
    { id: 'w1', content: 'florintodor.github.io', proxied: true, ttl: 1 },
  ]);
  assert.deepEqual(aCloudflare.posts, []);
  assert.throws(() => cambios('github', [], WWW));
});

// Cloudflare y hayahora.futbol de mentira: devuelve los registros que se le
// den y apunta lo que se le pide.
function apiFalsa({ raiz, lista = '', listaFalla = false }) {
  const llamadas = [];
  const pedir = async (url, opciones = {}) => {
    llamadas.push({ url, metodo: opciones.method || 'GET', cuerpo: opciones.body && JSON.parse(opciones.body) });
    if (url.startsWith('https://hayahora.futbol/')) {
      if (listaFalla) throw new Error('sin red');
      return new Response(lista);
    }
    if (url.includes('type=A&')) return Response.json({ success: true, result: raiz });
    if (url.includes('type=CNAME&')) return Response.json({ success: true, result: [WWW] });
    if (url.endsWith('/dns_records/batch')) return Response.json({ success: true, result: {} });
    throw new Error(`URL inesperada: ${url}`);
  };
  return { pedir, llamadas, lotes: () => llamadas.filter((l) => l.metodo === 'POST').map((l) => l.cuerpo) };
}
const ENV = (db, extra = {}) => ({ DB: db, CF_DNS_TOKEN: 'token', ZONA_ID: 'zona', ...extra });
const MARTES = new Date('2026-12-01T20:00:00Z');
const SABADO = new Date('2026-11-28T13:00:00Z');

test('respaldo: un sábado sin bloqueo no se toca; con bloqueo pasa a GitHub y lo apunta', async () => {
  const db = d1Falso();
  const sinPartido = apiFalsa({ raiz: RAIZ_CF });
  assert.deepEqual(await vigilar(ENV(db), SABADO, sinPartido.pedir), { modo: 'cloudflare', cambiado: false });
  assert.equal(sinPartido.lotes().length, 0);

  const cf = apiFalsa({ raiz: RAIZ_CF, lista: `${IPS_ZONA[0]}\n` });
  assert.deepEqual(await vigilar(ENV(db), SABADO, cf.pedir), { modo: 'github', cambiado: true, motivo: 'bloqueo' });
  assert.equal(cf.lotes().length, 1);
  assert.equal(cf.lotes()[0].posts.length, 3);
  assert.deepEqual(db.sqlite.prepare('SELECT modo, motivo FROM respaldo_cambios').all().map((f) => ({ ...f })), [{ modo: 'github', motivo: 'bloqueo' }]);

  const gh = apiFalsa({ raiz: RAIZ_GH, lista: `${IPS_ZONA[0]}\n` });
  assert.deepEqual(await vigilar(ENV(db), SABADO, gh.pedir), { modo: 'github', cambiado: false });
  assert.equal(gh.lotes().length, 0);
  const latido = JSON.parse(db.sqlite.prepare("SELECT valor FROM respaldo WHERE clave = 'ultima_vigilancia'").get().valor);
  assert.deepEqual(latido, { fecha: SABADO.toISOString(), antes: 'github', modo: 'github', motivo: 'bloqueo', bloqueada: true, lista: 'ok' });
});

test('respaldo: un bloqueo entre semana pasa a GitHub y vuelve cuando lleva 10 minutos sin verse', async () => {
  const db = d1Falso();
  const bloqueo = apiFalsa({ raiz: RAIZ_CF, lista: `104.16.93.114\n${IPS_ZONA[1]}\n` });
  assert.equal((await vigilar(ENV(db), MARTES, bloqueo.pedir)).modo, 'github');

  const luego = (min) => new Date(MARTES.getTime() + min * 60_000);
  const sigue = apiFalsa({ raiz: RAIZ_GH, lista: '104.16.93.114\n' });
  assert.deepEqual(await vigilar(ENV(db), luego(9), sigue.pedir), { modo: 'github', cambiado: false });
  const fin = apiFalsa({ raiz: RAIZ_GH, lista: '' });
  assert.equal((await vigilar(ENV(db), luego(11), fin.pedir)).modo, 'cloudflare');
  assert.deepEqual(fin.lotes()[0].deletes, [{ id: 'g1' }, { id: 'g2' }, { id: 'g3' }]);
});

test('respaldo: sin la lista de hayahora.futbol se queda en Cloudflare', async () => {
  const db = d1Falso();
  const cf = apiFalsa({ raiz: RAIZ_CF, listaFalla: true });
  assert.deepEqual(await vigilar(ENV(db), MARTES, cf.pedir), { modo: 'cloudflare', cambiado: false });
  assert.equal(JSON.parse(db.sqlite.prepare("SELECT valor FROM respaldo WHERE clave = 'ultima_vigilancia'").get().valor).lista, 'sin red');
});

test('respaldo: sin token no se llama a nadie', async () => {
  const cf = apiFalsa({ raiz: RAIZ_CF });
  assert.deepEqual(await vigilar(ENV(d1Falso(), { CF_DNS_TOKEN: undefined }), SABADO, cf.pedir), { cambiado: false });
  assert.equal(cf.llamadas.length, 0);
});
