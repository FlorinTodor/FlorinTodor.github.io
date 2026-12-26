// Relevo de visitas en Netlify, para los bloqueos de LaLiga: quien los sufre no
// llega a ninguna IP de Cloudflare, así que la copia de GitHub Pages le hace
// mandar el aviso aquí, y de aquí va al Worker con la IP y el lugar del
// visitante (worker/registro.js, `desdeRelevo`). No guarda nada.
//
// Necesita la variable RELEVO_CLAVE, la misma que el secreto del Worker.
const WORKER = 'https://v.florintodor.dev/_v';
const WEB = 'https://florintodor.dev';
const MAX_CUERPO = 4096;

export default async function relevo(request, context) {
  if (request.headers.get('Origin') !== WEB) return new Response(null, { status: 403 });
  const cuerpo = await request.text();
  if (cuerpo.length > MAX_CUERPO) return new Response(null, { status: 413 });
  const { country, subdivision } = context.geo ?? {};
  const r = await fetch(WORKER, {
    method: 'POST',
    body: cuerpo,
    signal: AbortSignal.timeout(8000),
    headers: {
      'Content-Type': 'text/plain',
      Origin: WEB,
      'User-Agent': request.headers.get('User-Agent') ?? '',
      'X-Relevo-Clave': process.env.RELEVO_CLAVE ?? '',
      'X-Relevo-IP': context.ip ?? '',
      'X-Relevo-Pais': country?.code ?? '',
      'X-Relevo-Region': subdivision?.code ?? '',
      // Las cabeceras sólo admiten ASCII: "Cataluña" va codificada.
      'X-Relevo-Region-Nombre': encodeURIComponent(subdivision?.name ?? ''),
    },
  });
  return new Response(null, { status: r.status, headers: { 'Cache-Control': 'no-store' } });
}

export const config = {
  path: '/_v',
  method: 'POST',
  rateLimit: { action: 'rate_limit', aggregateBy: ['ip', 'domain'], windowLimit: 60, windowSize: 60 },
};
