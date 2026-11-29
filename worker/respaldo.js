// Respaldo en GitHub Pages para los bloqueos de LaLiga.
//
// Durante los partidos de LaLiga los operadores españoles bloquean IPs de
// Cloudflare (orden judicial de diciembre de 2024), y las de esta zona
// (188.114.96.5 y .97.5) caen casi todos los fines de semana. Las de GitHub
// Pages no. El repo FlorinTodor/portafolio-respaldo tiene la misma web (la sube
// el despliegue) y este cron, cada minuto, decide a quién apuntan los DNS de
// florintodor.dev y www.
//
// Esperar a ver el bloqueo no basta: las IPs de la zona caen entre 0 y 11
// minutos después de las primeras, y los DNS guardan la dirección vieja hasta
// 5 minutos. Por eso el cambio se hace ANTES, en la ventana de partidos:
// sábados y domingos de 11:00 a 02:00 (hora de Madrid). En la temporada
// 2026/27 los bloqueos empezaron entre las 13:36 y las 18:20 y acabaron hacia
// las 00:30. Fuera de la ventana manda hayahora.futbol: si ve bloqueada una IP
// de la zona, a GitHub hasta 30 minutos después de dejar de verla.
//
// Mientras sirve GitHub no se apuntan visitas, no hay panel y no van las
// cabeceras de _headers.
//
// RESPALDO (variable de wrangler.jsonc) fuerza un lado: "github" o "cloudflare".
// Cualquier otro valor deja que decida el cron.

export const DOMINIO = 'florintodor.dev';
export const IPS_GITHUB = ['185.199.108.153', '185.199.109.153', '185.199.110.153', '185.199.111.153'];
// Las IPs que Cloudflare da a la zona en el plan Free (`dig florintodor.dev`
// mientras sirve Cloudflare). No se eligen; si cambian, hay que ponerlas aquí.
export const IPS_ZONA = ['188.114.96.5', '188.114.97.5'];
// Con proxy, la petición no llega nunca a esta dirección: la responde el Worker
// (ruta florintodor.dev/* en wrangler.jsonc). Es un rango reservado (RFC 5737).
const SIN_ORIGEN = '192.0.2.1';
const LISTA = 'https://hayahora.futbol/estado/blocked-any.txt';
const MARGEN_MS = 30 * 60 * 1000;
// TTL corto en GitHub para volver rápido; con proxy, Cloudflare lo fija en 300 s.
const TTL_GITHUB = 60;

const horaDeMadrid = (fecha) => {
  const partes = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid', weekday: 'short', hour: 'numeric', hourCycle: 'h23',
  }).formatToParts(fecha);
  const valor = (tipo) => partes.find((p) => p.type === tipo).value;
  return { dia: valor('weekday'), hora: Number(valor('hour')) };
};

export function enVentana(fecha) {
  const { dia, hora } = horaDeMadrid(fecha);
  return (dia === 'Sat' && hora >= 11) || (dia === 'Sun' && (hora < 2 || hora >= 11)) || (dia === 'Mon' && hora < 2);
}

export function modoDeseado({ ahora, bloqueada, ultimoBloqueo, forzado }) {
  if (forzado === 'github' || forzado === 'cloudflare') return { modo: forzado, motivo: 'forzado con RESPALDO' };
  if (enVentana(ahora)) return { modo: 'github', motivo: 'ventana de partidos' };
  if (bloqueada) return { modo: 'github', motivo: 'bloqueo fuera de la ventana' };
  if (ultimoBloqueo && ahora - ultimoBloqueo < MARGEN_MS) return { modo: 'github', motivo: 'bloqueo hace menos de 30 min' };
  return { modo: 'cloudflare', motivo: 'sin bloqueo' };
}

// A quién apuntan ahora los A de la raíz.
export function modoActual(raiz) {
  if (raiz.length === 1 && raiz[0].proxied && raiz[0].content === SIN_ORIGEN) return 'cloudflare';
  if (raiz.length > 0 && raiz.every((r) => !r.proxied && IPS_GITHUB.includes(r.content))) return 'github';
  return 'otro';
}

// El cambio entero en una sola llamada (/dns_records/batch es atómica): no hay
// un momento con registros de los dos lados.
export function cambios(modo, raiz, www) {
  if (!raiz.length || !www) throw new Error('respaldo: faltan los registros de la raíz o de www');
  const [primero, ...resto] = raiz;
  const deletes = resto.map((r) => ({ id: r.id }));
  if (modo === 'github') {
    return {
      deletes,
      patches: [
        { id: primero.id, content: IPS_GITHUB[0], proxied: false, ttl: TTL_GITHUB },
        { id: www.id, content: 'florintodor.github.io', proxied: false, ttl: TTL_GITHUB },
      ],
      posts: IPS_GITHUB.slice(1).map((ip) => ({ type: 'A', name: DOMINIO, content: ip, proxied: false, ttl: TTL_GITHUB })),
    };
  }
  return {
    deletes,
    patches: [
      { id: primero.id, content: SIN_ORIGEN, proxied: true, ttl: 1 },
      // El mismo destino, con proxy: la Redirect Rule de www a la raíz responde
      // antes de llegar a GitHub.
      { id: www.id, content: 'florintodor.github.io', proxied: true, ttl: 1 },
    ],
    posts: [],
  };
}

async function api(env, ruta, opciones, pedir) {
  const r = await pedir(`https://api.cloudflare.com/client/v4/zones/${env.ZONA_ID}${ruta}`, {
    ...opciones,
    headers: { Authorization: `Bearer ${env.CF_DNS_TOKEN}`, 'Content-Type': 'application/json' },
  });
  const datos = await r.json();
  if (!datos.success) throw new Error(`respaldo: Cloudflare ${ruta} -> ${JSON.stringify(datos.errors)}`);
  return datos.result;
}

// IPs bloqueadas ahora por al menos un operador; `lista` es null si no se ha
// podido saber, y `error` dice por qué.
async function bloqueadas(pedir) {
  try {
    const r = await pedir(LISTA, { signal: AbortSignal.timeout(10_000), headers: { 'User-Agent': 'respaldo-dns/1.0' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return { lista: new Set((await r.text()).split('\n').map((l) => l.trim()).filter(Boolean)), error: null };
  } catch (e) {
    console.error('respaldo: sin lista de bloqueos', e);
    return { lista: null, error: String(e?.message || e) };
  }
}

const leer = async (db, clave) => (await db.prepare('SELECT valor FROM respaldo WHERE clave = ?1').bind(clave).first())?.valor ?? null;
const guardar = (db, clave, valor) =>
  db.prepare('INSERT INTO respaldo (clave, valor) VALUES (?1, ?2) ON CONFLICT (clave) DO UPDATE SET valor = ?2').bind(clave, valor).run();

export async function vigilar(env, ahora = new Date(), pedir = fetch) {
  if (!env.CF_DNS_TOKEN || !env.ZONA_ID) {
    console.error('respaldo: faltan CF_DNS_TOKEN o ZONA_ID; no se toca el DNS');
    return { cambiado: false };
  }
  const { lista, error } = await bloqueadas(pedir);
  const bloqueada = Boolean(lista && IPS_ZONA.some((ip) => lista.has(ip)));
  if (bloqueada) await guardar(env.DB, 'ultimo_bloqueo', ahora.toISOString());
  const ultimo = await leer(env.DB, 'ultimo_bloqueo');
  const { modo, motivo } = modoDeseado({ ahora, bloqueada, ultimoBloqueo: ultimo ? new Date(ultimo) : null, forzado: env.RESPALDO });

  const [raiz, cnames] = await Promise.all([
    api(env, `/dns_records?type=A&name=${DOMINIO}`, {}, pedir),
    api(env, `/dns_records?type=CNAME&name=www.${DOMINIO}`, {}, pedir),
  ]);
  const antes = modoActual(raiz);
  // El latido: sin acceso a los registros del Worker (wrangler tail va por una
  // IP de Cloudflare, bloqueada en los partidos), aquí se ve que el cron corre.
  await guardar(env.DB, 'ultima_vigilancia', JSON.stringify({ fecha: ahora.toISOString(), antes, modo, motivo, bloqueada, lista: error || 'ok' }));
  if (antes === modo) return { modo, cambiado: false };

  await api(env, '/dns_records/batch', { method: 'POST', body: JSON.stringify(cambios(modo, raiz, cnames[0])) }, pedir);
  await env.DB.prepare('INSERT INTO respaldo_cambios (fecha, modo, motivo) VALUES (?1, ?2, ?3)').bind(ahora.toISOString(), modo, motivo).run();
  console.log(`respaldo: ${antes} -> ${modo} (${motivo})`);
  return { modo, cambiado: true, motivo };
}
