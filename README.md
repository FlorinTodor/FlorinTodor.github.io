# Portafolio - Florin Emanuel Todor Gliga

Sitio estático hecho con [Astro](https://astro.build), publicado en Cloudflare
Workers, con un Worker pequeño para las visitas y los vídeos.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/ (y worker/media.json, los tamaños de los vídeos)
npm run preview  # sirve dist/ para comprobarlo antes de publicar
npm test         # pruebas del Worker
```

## Publicar

Cada `push` a `main` despliega solo (`.github/workflows/deploy.yml`): comprueba
las traducciones, pasa las pruebas, compila, aplica las migraciones de la base de
datos y publica con `wrangler deploy`. Después sube la copia de GitHub Pages
para los bloqueos de LaLiga (ver abajo). Necesita tres secretos en GitHub:
`CLOUDFLARE_API_TOKEN` (plantilla «Edit Cloudflare Workers» con D1 → Editar,
limitada a la cuenta), `CLOUDFLARE_ACCOUNT_ID` y `RESPALDO_CLAVE` (la clave
privada de la *deploy key*, con escritura, de `FlorinTodor/portafolio-respaldo`).

El repo del portafolio es público, pero **no contiene el código de los proyectos
privados** - sólo sus resúmenes, capturas y vídeos.

## Dominio

El sitio se sirve en **https://florintodor.dev**:

- El dominio está registrado en name.com con los nameservers de Cloudflare (plan
  Free): los DNS se llevan en Cloudflare.
- `florintodor.dev` llega al Worker por una ruta (`florintodor.dev/*` en
  `wrangler.jsonc`), con un registro A con proxy a `192.0.2.1` que nunca recibe
  nada. No es un *Custom Domain* porque ese registro tiene que poder cambiarse:
  en los partidos de LaLiga apunta a GitHub Pages (ver *Bloqueos de LaLiga*).
- `www` redirige a la raíz: CNAME con proxy a `florintodor.github.io` y una
  *Redirect Rule* de Cloudflare (plantilla «Redirect from WWW to root»), que
  responde antes de que la petición llegue a GitHub.
- `florintodor.github.io` (el repo se llama así) ya no publica la web: GitHub
  Pages sirve la rama `gh-pages`, que sólo manda cada ruta a la misma en
  florintodor.dev. Va **sin dominio propio** en Pages a propósito: con él, GitHub
  redirigiría también las webs de otros repos (ver *Webs de otros repos* abajo) y
  el Worker daría vueltas.
- `site:` en `astro.config.mjs` debe coincidir con el dominio: de ahí salen las
  URL absolutas del sitemap y de las etiquetas Open Graph.

Si alguna vez se cambia el dominio, hay que tocar a la vez `routes` en
`wrangler.jsonc`, `site:` y el `DOMINIO` de `worker/index.js` y del panel.

## Bloqueos de LaLiga

Durante los partidos de LaLiga los operadores españoles bloquean IPs de
Cloudflare, y las de esta zona (188.114.96.5 y .97.5) caen casi todos los fines
de semana. GitHub Pages no se bloquea, así que hay una copia de la web allí:

- **La copia** está en la rama `gh-pages` de
  [`portafolio-respaldo`](https://github.com/FlorinTodor/portafolio-respaldo),
  con `florintodor.dev` como dominio. El despliegue la sustituye cada vez por
  un único commit (`scripts/respaldo-pages.mjs` la prepara a partir de `dist/`).
  Su 404 manda `/bugbounty/` y `/rutina/` a `florintodor.github.io`.
- **El cambio** lo hace un cron del Worker cada minuto (`worker/respaldo.js`),
  sólo cuando [hayahora.futbol](https://hayahora.futbol/) ve bloqueada una IP de
  la zona, y lo deshace cuando lleva 10 minutos sin verla. La raíz pasa a los
  cuatro A de GitHub sin proxy y `www` se queda sin proxy (GitHub hace la
  redirección). No hay horario fijo: al empezar un bloqueo la web puede no cargar
  unos 5 minutos, que es lo que los DNS guardan la dirección vieja.
- Necesita el secreto `CF_DNS_TOKEN` del Worker (Zona → DNS → Editar, sólo
  `florintodor.dev`). La variable `RESPALDO` de `wrangler.jsonc` fuerza un lado
  (`github` o `cloudflare`); con `auto` decide el cron. Cada cambio queda en la
  tabla `respaldo_cambios` de la D1.
- **Las visitas de la copia** van a `v.florintodor.dev/_v`, el mismo Worker con un
  nombre que no se mueve de Cloudflare. Quien sufre el bloqueo no llega (caen
  todas las IPs de Cloudflare): si no responde en 3 segundos, la página las manda
  al relevo de Netlify (`relevo/`), que se las pasa al Worker con la IP, el país y
  la región del visitante. De esas no se sabe la operadora. Las descargas de PDF
  se apuntan por el clic.
- **El relevo** no va en el despliegue: sólo se publica si cambia, con
  `cd relevo && npx netlify-cli deploy --prod`. El Worker y Netlify comparten el
  secreto `RELEVO_CLAVE`; sin él, el Worker no se cree la IP que le llega.
- **Mientras sirve GitHub** no hay panel y no van las cabeceras de `_headers` ni
  las 301 de `_redirects` (quedan las páginas que redirigen de Astro).
- **El certificado** de GitHub sólo se renueva mientras el dominio apunta allí.
  `certificado.yml`, en el repo de la copia, lo revisa cada día y falla si no
  está aprobado o le quedan menos de 20 días.

## Cloudflare y visitas

- Los ficheros de `dist/` los sirve Cloudflare directamente. El Worker
  (`worker/`) sólo va por delante en `/_v`, `/visitas/`, `/CV_*`, `/docs/*`,
  `/media/*`, `/bugbounty/` y `/rutina/`.
- **Webs de otros repos** (`worker/paginas-github.js`): los repos `bugbounty` y
  `rutina` publican su propia web en GitHub Pages, y sus enlaces son
  `florintodor.dev/bugbounty/` y `florintodor.dev/rutina/...`. El Worker las pide
  a `florintodor.github.io` y las devuelve con la misma URL. Un repo nuevo con
  Pages va en `REPOS` de ese fichero y en `run_worker_first` (las pruebas fallan
  si falta en el segundo).
- **Vídeos por trozos** (`worker/rango.js`): los estáticos de Workers devuelven
  siempre el fichero entero, y Safari no reproduce un MP4 sin respuestas 206. El
  Worker sirve el trozo pedido; los tamaños salen de `worker/media.json`, que
  genera `npm run build`.
- **Caché y seguridad** (`public/_headers`): un año para `/_astro/` (nombres con
  resumen), un día más una semana de *stale-while-revalidate* para imágenes e
  iconos, y las páginas se revalidan siempre. HSTS, nosniff, X-Frame-Options,
  COOP, Referrer-Policy, Permissions-Policy y una CSP sin `'unsafe-inline'`
  para scripts: `scripts/cabeceras.mjs` añade en cada build el SHA-256 de cada
  script en línea, así que un script nuevo con `is:inline` funciona sin tocar
  nada. La demo de `/demo/` va sin CSP (carga fuentes de Google e imágenes de
  jsDelivr). Lo que responde el Worker (PDF, vídeos, panel) pone sus cabeceras
  en `worker/`.
- **301 de verdad** para las fichas que cambiaron de id (`public/_redirects`).
- **Límite** de 60 avisos de visitas por IP y minuto (`ratelimits` en
  `wrangler.jsonc`).
- **Visitas propias** (antes GoatCounter): la web manda cada página vista,
  los clics de contacto y, al salir, el tiempo que la página estuvo a la vista
  (`src/layouts/Base.astro` → `POST /_v`). Las descargas de PDF se apuntan en el
  servidor, también si llegan con el enlace directo. Todo va a la base de datos
  D1 `visitas-portafolio` (esquema en `migrations/`).
- Sin cookies, sin nada guardado en el navegador y sin guardar la IP del visitante: la sesión
  es un SHA-256 de IP + User-Agent con una sal al azar por día que se borra al
  día siguiente. Se guarda la red (la operadora, o "OVH SAS") para apartar bots.
- **Las visitas del dueño no se cuentan** (`worker/propias.js`): la IP desde la
  que se abre el panel se apunta en la tabla `ips_propias`, y desde ella no se
  guarda nada. Con una conexión nueva (otra red, o la operadora cambia la IP) hay
  que abrir el panel una vez. A los 90 días sin abrirlo desde una IP, se olvida.
- **Bots fuera:** por User-Agent, navegador automatizado, descargas de PDF desde
  redes de servidores alquilados (`worker/agente.js`; Microsoft, Amazon y Google
  no, por sus oficinas) y, en el panel, las ráfagas de varios PDF en menos de
  2 s. Las visitas con JavaScript desde esas redes cuentan (suelen ser VPN) y el
  panel las marca con «VPN o servidor».
- **El panel** está en `/visitas/`, en directo, detrás de Cloudflare Access. El
  Worker comprueba además la firma de Access (`worker/acceso.js`) con los
  secretos `ACCESS_EQUIPO` y `ACCESS_AUD`, así que sin ellos, o si Access
  dejara pasar algo sin firma, responde 403. La dirección workers.dev está apagada.
- El historial de GoatCounter (del 29-sep-2026 al cambio, el 12-nov) está
  importado en la base de datos con `origen = 'goatcounter'`. GoatCounter ya no se
  usa.

```bash
npm test                                   # pruebas del Worker (node:test, D1 en memoria)
npx wrangler d1 migrations apply visitas-portafolio --local
npx wrangler dev --local-upstream localhost:8787   # http://localhost:8787 con dist/ y una D1 local
```

Para ver el panel en local, `.dev.vars` (fuera de git) con `PANEL_SIN_ACCESS=1`
y `DOMINIO=localhost:8787`; sólo vale en localhost (sin `--local-upstream`,
wrangler dev se hace pasar por florintodor.dev y el panel da 403).

## Estructura

```
proyectos.json              ← única fuente de datos: perfil y proyectos
certificaciones.json        ← datos de las certificaciones
proyectos.en.json           ← traducción al inglés de los proyectos
certificaciones.en.json     ← traducción al inglés de las certificaciones
src/
  idiomas/
    textos.js               ← toda la copia del sitio, en los dos idiomas
    contenido.js            ← mezcla los JSON con su traducción
    rutas.js                ← / para el español, /en/ para el inglés
    blog.js, rss.js         ← artículos y feed por idioma
  layouts/Base.astro        ← cabecera flotante + barra lateral fija + pie
  paginas/                  ← el cuerpo de cada página, con `idioma` como prop
    Portada.astro           ← portada de una sola página con secciones numeradas
    FichaProyecto.astro     ← una página por proyecto
    Certificaciones.astro   ← rejilla de certificaciones con filtro por área
    BlogIndice.astro, BlogArticulo.astro
  pages/                    ← sólo rutas: dos ficheros de tres líneas por página
    index.astro, proyectos/[id].astro, blog/, certificaciones/, rss.xml.js
    en/                     ← las mismas, con idioma="en"
    404.astro               ← bilingüe: Cloudflare lo sirve para cualquier ruta rota
  content/blog/             ← artículos en español
  content/blog/en/          ← los mismos, traducidos
  components/
    DemoGrafo.astro         ← explorador del grafo normativo (TFG)
    DemoRutina.astro        ← dashboard de rutina-export con datos inventados
  styles/global.css         ← paleta y estilos
public/
  media/<id>.mp4            ← vídeo de cada proyecto (se detecta solo)
  media/<id>-en.mp4         ← opcional: la demo con la interfaz en inglés
  media/<id>-presentacion.mp4  ← opcional: presentación vertical con voz
  img/florin-emanuel-todor-gliga.jpg  ← retrato
  img/cv-preview-1.jpg      ← primera página del CV (y cv-preview-1-en.jpg)
  CV_Florin_Emanuel_Todor_Gliga.pdf      ← CV descargable
  CV_Florin_Emanuel_Todor_Gliga_en.pdf   ← el mismo, en inglés
  img/og.jpg, og-en.jpg     ← tarjeta que se ve al compartir (la genera el script)
  img/og/<id>.jpg           ← una por proyecto (y og/en/<id>.jpg en inglés)
  img/og/blog/<slug>.jpg    ← una por artículo (y og/en/blog/<slug>.jpg en inglés)
  favicon.ico               ← se queda en la raíz: Google y los navegadores
                              piden /favicon.ico sin preguntar
  icon/                     ← el resto de iconos y el manifiesto, que sí van
                              declarados con <link> y pueden vivir aquí
  robots.txt                ← atado a la raíz por el protocolo
  _headers, _redirects      ← caché, cabeceras de seguridad y 301 de Cloudflare
                              (no se publican: Workers los lee al desplegar)
  demo/*.json               ← datos de las demos interactivas
  docs/*.pdf                ← documentos largos (las memorias del TFG y de Unia)
  certificaciones/<id>.pdf  ← el certificado (y <id>.jpg o .png, su portada)
originales/                 ← material en bruto, fuera de git: vídeos y PDF sin
                              procesar, la memoria del TFG y los certificados
                              que muestran DNI o NIE
src/utilidades/videos.js    ← lee duración, tamaño y si hay audio del propio MP4 al compilar
scripts/comprobar-traducciones.mjs  ← avisa de lo que falta por traducir
scripts/generar-og.py       ← redibuja las tarjetas de og, en los dos idiomas
scripts/generar-video-irrgarten.py  ← rehace la demo de Irrgarten
scripts/generar-miniaturas-certificaciones.py  ← miniatura de cada PDF
scripts/generar-poster-demo-rutina.py  ← fotografía la demo embebida
scripts/tapar-datos-personales.py   ← tapa el DNI/NIE de los certificados
scripts/tamanos-media.mjs   ← (build) bytes de cada vídeo para servirlos por trozos
scripts/cabeceras.mjs       ← (build) CSP de las páginas con el SHA-256 de cada script en línea
relevo/                     ← función de Netlify que pasa las visitas al Worker durante los bloqueos
worker/                     ← Worker de Cloudflare: recoge las visitas y sirve el panel de /visitas/
migrations/                 ← esquema de la base de datos D1 de las visitas
wrangler.jsonc              ← configuración de Cloudflare Workers
```

Los vídeos no piden mantenimiento: basta con dejar `public/media/<id>.mp4` y su
`poster/<id>.jpg`. La duración y el tamaño del `VideoObject` se leen del fichero
al compilar, y la fecha de publicación sale del commit que lo tocó - por eso el
workflow hace `checkout` con `fetch-depth: 0`, para tener historial.

Los proyectos con `prototipo` tampoco tienen vídeo, y su miniatura sale del
mismo `poster/<id>.jpg`, con la insignia «prototipo» en vez de «demo
interactiva».

Las demos que no son un vídeo sino una página (el dashboard de rutina-export)
dejaban la tarjeta de la portada en blanco, porque no hay fotograma que enseñar.
Su miniatura es una foto de la propia demo, hecha con Chrome sin ventana por
`scripts/generar-poster-demo-rutina.py`, y va en `poster/<id>.jpg` con su gemela
inglesa `poster/<id>-en.jpg`, que la interfaz del dashboard también está
traducida. Hay que rehacerla cuando cambie la demo: es una foto, no se entera
sola.

## El nombre

El nombre oficial es **Florin Emanuel Todor Gliga**, sin tilde: así aparece en el
`<title>`, en el `<h1>` de la portada, en el pie, en el CV y en los datos
estructurados. La grafía castellanizada «Florín» y las formas cortas («Florin
Todor») van declaradas como `alternateName` en el `Person` de `Base.astro` y en
la descripción de la portada, para que los buscadores las traten como la misma
persona en vez de repartir señales entre dos nombres. Si cambias el nombre en
algún sitio, cámbialo en todos.

## Dos idiomas

El español es el original y vive en la raíz; el inglés cuelga de `/en/`. Se montó
así para no mover ninguna URL ya indexada: `/proyectos/granja-web/` sigue donde
estaba y su gemela es `/en/proyectos/granja-web/`. Las dos jerarquías son
idénticas salvo el prefijo, y de ahí sale solo todo lo demás: el selector de
banderas de la cabecera, los `hreflang` del `<head>` y los del sitemap.

Dónde está cada cosa:

| Qué | Dónde |
|---|---|
| Textos de la interfaz | `src/idiomas/textos.js`, un objeto por idioma. |
| Proyectos y certificaciones | `proyectos.en.json` y `certificaciones.en.json`, indexados por `id`. |
| Artículos del blog | `src/content/blog/en/<mismo-nombre>.md`. El slug tiene que ser el mismo que el del original. |

**Lo que falte se sirve en español**, no desaparece: un proyecto nuevo aparece en
`/en/` con su texto original hasta que se traduzca. Eso es cómodo, pero también
hace que un olvido no dé la cara, así que hay un comprobador:

```bash
npm run comprobar
```

Devuelve 1 y lista lo que falta (claves de `textos.js`, proyectos, certificaciones,
artículos sin gemelo). No juzga la calidad de la traducción, sólo si existe.

Corre también en el despliegue, antes de compilar: **si falla, el sitio no se
publica**. Para saltárselo (un arreglo urgente en español que no da tiempo a
traducir), lanza el workflow a mano desde **Actions → Desplegar en Cloudflare →
Run workflow**: en ese caso la comprobación no se ejecuta. Al añadir una entrada a
`formacion` o `competencias` hay que tocar los dos idiomas, porque esas dos listas
son casi todo texto y viven enteras en `textos.js`.

Dos cosas que **no** se traducen, a propósito:

- **El grafo normativo** (`public/demo/grafo-normativo.json`). Son artículos del
  ENS, NIS2 y DORA en su redacción oficial; traducirlos a mano sería inventarse
  terminología legal. La demo lo dice en su pie.
- **Las memorias del TFG y de Unia.** Están en español y sólo hay el PDF; el
  panel «Report» de la ficha inglesa lo avisa.

Los vídeos de las demos también están grabados en español; la nota de la portada
lo advierte en la versión inglesa.

## Añadir o editar un proyecto

Todo sale de `proyectos.json`:

| Campo | Para qué sirve |
|---|---|
| `id` | URL (`/proyectos/<id>/`) y nombre del vídeo (`public/media/<id>.mp4`). |
| `destacado` | `true` lo sube al bloque de destacados. |
| `privado` | Muestra «Código privado» y oculta el enlace al repo. |
| `titulo`, `resumen` | Cabecera y texto de la tarjeta. |
| `lema` | Opcional. La línea que sale bajo el nombre en la portada. Si falta, se usa lo que va detrás de ` - ` en el título y, si no lo hay, el resumen. |
| `gancho`, `problema`, `solucion`, `pasos[]` | Opcional. Lo que cuenta el escenario de la portada al elegir el proyecto, sin tecnicismos: el problema en una pregunta corta, su explicación, la solución en una frase y tres cosas concretas que hace. Sólo hace falta en los cinco primeros destacados. |
| `destacados[]` | Lista de «Qué hace». |
| `stack[]`, `categorias[]` | Etiquetas. |
| `autoria` | Opcional. En trabajos compartidos, deja clara tu parte. |
| `prototipo` | Opcional. URL de algo navegable que vive fuera (un prototipo de Figma). Pasa a ser el botón verde de la ficha, y la sección de medios se titula «El prototipo» en vez de «Demostración»: la nota de la portada promete grabaciones reales, y un montaje de capturas no lo es. |
| `web` | Opcional. URL de un proyecto en producción. Pasa a ser el botón verde ("Abrir radarespaña.es") y el vídeo sale a mitad de la ficha dentro de un marco de navegador con esa dirección, que se reproduce solo mientras está a la vista. |
| `pantallaTexto` | Opcional, con `web`. Texto encima de esa pantalla. Se traduce. |
| `cifras[]` | Opcional. `{ valor, texto }` debajo del resumen (visualizaciones, fuentes...). Se traduce entero: en inglés cambian los separadores de miles. |
| `apartados[]` | Opcional. `{ titulo, puntos[] }`: tarjetas de "Cómo está hecho" (seguridad, caché, despliegue...). Puntos cortos: el detalle va en el README del proyecto. Se traduce. |
| `pendiente[]` | Notas privadas. **No se publican.** Si una empieza por `NO PUBLICAR`, el proyecto se excluye del sitio automáticamente. |
| `memoria` | Opcional. Ruta dentro de `public/` a un documento largo; añade el panel «Memoria» y lo declara como `Thesis`. |
| `memoriaPaginas`, `memoriaContenido` | Opcionales. Páginas y de qué trata, para el texto del panel: «El documento completo, 19 páginas: …». `memoriaContenido` se traduce. |
| `memoriaTipo` | Opcional. Si la memoria no es de un TFG, su tipo de schema.org (`Report`): así no se declara como tesis ni con la universidad como editora. |

## Añadir una certificación

1. Copia el diploma en **`public/certificaciones/`** con el `id` como nombre:
   `public/certificaciones/pcap-cisco.pdf`. Vale PDF, JPG, PNG o WEBP.
2. Genera la miniatura (sólo si has subido un PDF):

   ```bash
   python3 scripts/generar-miniaturas-certificaciones.py
   ```

   Renderiza la primera página en `<id>.jpg`. No pisa las que ya existan, así que
   se puede lanzar tantas veces como haga falta. Necesita `poppler-utils`.
   Si prefieres hacerlo a mano, deja tú el `<id>.jpg` y listo.
3. Añade la entrada en `certificaciones.json`:

   | Campo | Para qué sirve |
   |---|---|
   | `id` | Enlaza con los ficheros (`public/certificaciones/<id>.pdf` y `.jpg`). |
   | `titulo`, `entidad` | Nombre del curso y quién lo expide. |
   | `fecha` | `2021` o `2021-06`. Ordena la rejilla, de lo más reciente a lo más antiguo. |
   | `categoria` | Agrupa los filtros de arriba. Reutiliza las que ya haya. |
   | `detalle` | Opcional. Una línea de qué cubre. |
   | `credencial` | Opcional. URL de verificación del emisor. |
   | `destacada` | `true` la coloca la primera. |
   | `archivo`, `imagen` | Sólo si los ficheros no se llaman como el `id`. |

La tarjeta funciona sin fichero: mientras no lo subas se muestra como «Documento
pendiente de subir». Si sólo tienes el enlace de verificación y no el PDF, la
tarjeta apunta a ese enlace.

### Cuidado con el DNI

Este repo es público: **todo lo que entre en `public/` acaba en internet**. Varios
diplomas llevan el documento de identidad impreso, y algunos enlaces de
verificación lo enseñan también. Comprueba cada PDF antes de moverlo ahí:

```bash
pdftotext certificado.pdf - | grep -inE '[0-9]{8}[A-Z]|[XYZ][0-9]{7}[A-Z]'
```

El original se queda en `originales/certificaciones-con-datos-personales/`, fuera
de git, y lo que se publica es una copia con el dato tapado:

```bash
python3 scripts/tapar-datos-personales.py
```

**Un recuadro negro encima de un PDF no tapa nada**: el texto sigue debajo y sale
con `pdftotext` o seleccionándolo. El script lo hace bien - localiza el dato por
sus coordenadas, rasteriza la página, pinta sobre los píxeles y vuelve a montar
el PDF, que ya no tiene capa de texto. Tapa también los códigos de verificación
y los **QR**, porque llevan al original en la sede electrónica, donde el dato
vuelve a estar a la vista.

Hoy pasan por ahí tres documentos:

| Documento | Qué se tapa |
|---|---|
| `Certificado_ingles_b1.pdf` | DNI, QR y el enlace de verificación con clave (ese enlace enseña el DNI a quien lo abra). |
| `Certificado_machine_learning_MOOC.pdf` | NIE, QR y el código seguro de verificación (CSV) de la sede de la UGR. |
| `Certificado_Software_libre_MOOC.pdf` | Ídem. |

Cuando un documento va tapado, dilo en el campo `nota` de su ficha: sale en
letra pequeña bajo la descripción, para que quien vea la mancha sepa qué es.

La memoria del TFG lleva el DNI en la hoja de autorización de depósito. La copia
publicada (`public/docs/memoria-tfg-ciber-asesoria.pdf`) es la misma sin esa hoja:
145 páginas en vez de 146. El original completo está en `originales/`.

## Vídeos

Guarda cada uno como `public/media/<id>.mp4`. La tarjeta y la página del proyecto
lo detectan solos y sustituyen el hueco de «Pendiente de grabar».

```bash
# comprimir antes de subir: Cloudflare no sirve ficheros de más de 25 MiB
ffmpeg -i original.mp4 -vf "scale=1280:-2,fps=24" -c:v libx264 -crf 30 -an salida.mp4
```

Un `.mp4` sin audio pesa mucho menos que un `.gif` equivalente.

Si el vídeo tiene sonido (el de Unia lleva la voz del asistente), deja el audio
(`-c:a aac -b:a 96k` en vez de `-an`). La ficha lo detecta y entonces no lo
silencia ni lo pone en bucle; en la tarjeta de la portada sigue mudo.

Hay dos vídeos opcionales más por proyecto, cada uno con su cartel en `poster/`
(`npm run comprobar` falla si falta alguno):

- `<id>-en.mp4`: la demo grabada con la interfaz en inglés, para una web que la
  tiene (Radar España). La versión inglesa del sitio la enseña en su lugar, en la
  ficha y en la tarjeta de la portada.
- `<id>-presentacion.mp4`: un vídeo vertical con voz que cuenta el proyecto en
  medio minuto. Va en la cabecera de la ficha, junto al resumen, y no arranca
  solo. El del radar está narrado en español, y en la ficha inglesa lo dice su pie.

## Las dos demos interactivas

**Grafo normativo** (`ciber-asesoria`). Datos reales exportados del grafo del TFG:
11 artículos de NIS2 y 68 de DORA enlazados con 70 controles del ENS. Los textos
normativos provienen del BOE y el DOUE, de dominio público.

**Dashboard de rutina-export** (`rutina-export`). El dashboard real del proyecto,
generado con datos inventados, en `public/demo/rutina-export/` (y `en/` dentro).

Unia, el asistente bancario, no tiene demo interactiva: su código es público y la
ficha enseña el vídeo de la entrega. Un sitio estático no puede ejecutar su backend, y una
conversación guionizada enseñaría menos que la grabación real.

## Nunca metas claves aquí

Todo lo que hay en este repo se publica. No pongas `GROQ_API_KEY` ni ninguna otra
credencial en el código del sitio ni en los JSON de demo.
