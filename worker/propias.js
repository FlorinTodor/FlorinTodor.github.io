// Las visitas del dueño no se cuentan: la IP desde la que se abre el panel, que
// sólo puede abrir él (Cloudflare Access), se apunta como suya, y registro.js no
// guarda nada de lo que llega desde ella.
//
// Así no hay ninguna IP escrita en este repo, que es público, y si la operadora
// se la cambia basta con volver a abrir el panel.

// Una IP sin usar en este tiempo se olvida: puede que ya la tenga otra persona.
const DIAS = 90;

const limite = (ahora) => new Date(ahora.getTime() - DIAS * 86400_000).toISOString();

// En IPv6 cada aparato cambia a menudo la segunda mitad de su dirección: lo que
// identifica la conexión de casa son los primeros 64 bits.
export function redDeIp(ip) {
  if (!ip || !ip.includes(':')) return ip || '';
  const [inicio, fin] = ip.toLowerCase().split('::');
  const grupos = inicio ? inicio.split(':') : [];
  if (fin !== undefined) {
    const cola = fin ? fin.split(':') : [];
    while (grupos.length + cola.length < 8) grupos.push('0');
    grupos.push(...cola);
  }
  return `${grupos.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':')}::/64`;
}

const ipDe = (request) => redDeIp(request.headers.get('CF-Connecting-IP'));

export async function apuntarPropia(db, request, ahora = new Date()) {
  const ip = ipDe(request);
  if (!ip) return;
  await db.prepare('INSERT INTO ips_propias (ip, ultima) VALUES (?1, ?2) ON CONFLICT (ip) DO UPDATE SET ultima = excluded.ultima')
    .bind(ip, ahora.toISOString()).run();
  await db.prepare('DELETE FROM ips_propias WHERE ultima < ?1').bind(limite(ahora)).run();
}

export async function esPropia(db, request, ahora = new Date()) {
  const ip = ipDe(request);
  if (!ip) return false;
  return Boolean(await db.prepare('SELECT 1 FROM ips_propias WHERE ip = ?1 AND ultima >= ?2').bind(ip, limite(ahora)).first());
}
