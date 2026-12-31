/**
 * Toda la copia del sitio, en los dos idiomas.
 *
 * Está en un solo fichero a propósito: así se ve de un vistazo qué falta por
 * traducir y no hay que perseguir cadenas sueltas por las plantillas. Lo que
 * viene de los ficheros de datos (proyectos, certificaciones, artículos) no
 * está aquí, sino en sus propias traducciones; ver src/idiomas/contenido.js.
 *
 * `formacion` y `competencias` viven aquí y no en la portada porque son casi
 * todo texto: al añadir una entrada hay que tocar los dos idiomas.
 */

const NOMBRE = 'Florin Emanuel Todor Gliga';

export const IDIOMAS = ['es', 'en'];

export const LOCALE = { es: 'es-ES', en: 'en-GB' };
export const OG_LOCALE = { es: 'es_ES', en: 'en_GB' };
export const HREFLANG = { es: 'es', en: 'en' };

export const TEXTOS = {
  es: {
    selector: { titulo: 'Idioma', es: 'Español', en: 'English' },
    saltar: 'Saltar al contenido',
    profesion: 'Desarrollador backend',
    descripcionPersona:
      'Desarrollador backend en Python e ingeniero informático: API, bases de datos e inteligencia artificial aplicada (agentes, RAG y LLM en producción). Creador de Radar España.',
    universidad: 'Universidad de Granada',
    conocimientos: [
      'Desarrollo backend', 'API REST', 'PostgreSQL', 'Linux', 'Docker', 'Ciberseguridad', 'ModSecurity', 'OWASP', 'Nginx', 'HAProxy',
      'Inteligencia artificial generativa', 'Neo4j', 'Grafos de conocimiento',
      'ENS', 'NIS2', 'DORA', 'Python', 'C++', 'Node.js', 'Cloudflare', 'Datos abiertos',
    ],
    altOg: `${NOMBRE} - desarrollador backend, Python e IA aplicada`,
    tituloRss: 'Blog de Florin Todor',

    nav: {
      sobreMi: 'Sobre mí',
      experiencia: 'Experiencia',
      proyectos: 'Proyectos',
      blog: 'Blog',
      competencias: 'Competencias',
      formacion: 'Formación',
      certificaciones: 'Certificaciones',
      cv: 'CV',
      contacto: 'Contacto',
      abrirMenu: 'Abrir menú',
    },

    lateral: {
      retrato: (nombre) => `Retrato de ${nombre}`,
      pais: 'España',
      ciudad: 'Ciudad',
      idiomas: 'Idiomas',
      idiomasValor: 'Español · Inglés',
    },

    cabecera: { descargarCv: 'Descargar CV' },

    pie: {
      hecho: 'Hecho con Astro y publicado en Cloudflare.',
    },

    portada: {
      titulo: `${NOMBRE} - Desarrollador backend, Python e IA`,
      descripcion:
        'Florin Emanuel Todor Gliga (Florín Todor), desarrollador backend en Python: API, bases de datos e IA en producción. Creador de Radar España. Busca trabajo.',
      titular: ['Construyo sistemas con IA.', 'Y me aseguro de que ', 'aguanten', '.'],
      entradilla:
        'Soy Florin, <strong>desarrollador backend</strong> de Motril, y busco trabajo. En Gestiona Sistemas he desarrollado API en Python, trabajado con bases de datos y llevado modelos de lenguaje a producción.',
      disponible: 'Busco trabajo como desarrollador backend, en Python e IA',
      verProyectos: 'Ver proyectos',
      escribeme: 'Escríbeme',
    },

    escenario: {
      titulo: 'Demos destacadas',
      verFicha: (nombre) => `Ver ${nombre}`,
      problema: 'El problema',
      solucion: 'Cómo se resuelve',
      pausar: 'Pausar',
      reproducir: 'Reproducir',
    },

    sobreMi: {
      titulo: 'Sobre mí',
      parrafos: [
        'Estudié el <strong>Doble Grado en Ingeniería Informática y ADE</strong> en la Universidad de Granada y ahora curso el <strong>Máster en Investigación en Ingeniería de Software y Sistemas Informáticos</strong> de la UNED.',
        'Fuera de la IA, donde mejor me manejo es en <strong>Linux, Docker y ciberseguridad</strong>. Si te encaja algo de lo que hay aquí, escríbeme.',
      ],
    },

    /**
     * Un objeto por puesto, del más reciente al más antiguo. Campos:
     *
     *   fecha         rango, con guion medio: '2026 – actualidad'
     *   empresa       nombre de la empresa
     *   puesto        el cargo
     *   lugar         'Granada, en remoto', opcional
     *   enlace        web de la empresa, opcional
     *   logo          ruta dentro de public/, opcional
     *   actual        true pinta la pastilla de "Actualmente"
     *   detalle       dos o tres líneas de qué haces ahí, opcional
     *   puntos        lista de lo que hiciste, opcional; admite <strong>
     *   herramientas  ['Docker', 'Ansible'], lo que usas de verdad, opcional
     *
     * Mientras esté vacío, ni la sección ni el enlace del menú se pintan, y el
     * resto de secciones se renumeran solas.
     *
     * Lo que salga aquí tiene que salir también en `en.experiencia.entradas`:
     * comprobar-traducciones.mjs cuenta las entradas de los dos y falla si no
     * coinciden, porque una entrada sin traducir se sirve en español sin avisar.
     */
    experiencia: {
      titulo: 'Experiencia',
      actual: 'Actualmente',
      herramientas: 'Herramientas',
      logoAlt: (empresa) => `Logo de ${empresa}`,
      entradas: [
        {
          fecha: 'sept. 2026 – dic. 2026',
          empresa: 'Gestiona Sistemas',
          puesto: 'Back-end Developer',
          lugar: 'Granada, en remoto',
          logo: 'img/empresas/gestiona-sistemas.png',
          detalle: 'Desarrollo del back-end de una aplicación con usuarios reales, de la base de datos a la entrega.',
          puntos: [
            '<strong>API en Python</strong>: desarrollé los servicios REST que usa la aplicación, con Flask y Pydantic.',
            '<strong>Base de datos</strong>: trabajé sobre PostgreSQL con SQLAlchemy, con cada cambio de esquema versionado en Alembic.',
            '<strong>Modelos de lenguaje en producción</strong>: integré la API de Claude validando cada respuesta y reintentando las que no cumplían el formato.',
            '<strong>Calidad y entregas</strong>: arquitectura hexagonal, pruebas con pytest y entrega continua con Bitbucket Pipelines.',
            '<strong>Trabajo en equipo</strong>: tareas por tickets en Jira y revisión de código.',
          ],
          herramientas: [
            'Python', 'Flask', 'Pydantic', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'Supabase',
            'Claude API', 'Docker', 'APScheduler', 'pytest', 'Ruff', 'Arquitectura hexagonal',
            'Bitbucket Pipelines', 'Jira', 'Confluence',
          ],
        },
      ],
    },

    proyectos: {
      titulo: 'Proyectos',
      nota: 'Entra en cualquiera para ver la demo y saber cómo está hecho. Son grabaciones de ejecuciones reales.',
      destacados: 'Destacados',
      otros: 'Otros trabajos',
    },

    competencias: {
      titulo: 'Competencias',
      areas: [
        { area: 'Back-end', items: ['Python', 'API REST', 'Flask', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'Alembic', 'Node.js', 'Express'] },
        { area: 'Bases de datos', items: ['PostgreSQL', 'SQL', 'MongoDB', 'Supabase', 'Neo4j', 'Cypher'] },
        { area: 'IA aplicada', items: ['Claude API', 'RAG', 'LangChain', 'Ollama', 'Grafos de conocimiento', 'Sentence-BERT', 'Whisper', 'Pandas'] },
        { area: 'Sistemas y despliegue', items: ['Linux', 'Bash', 'Docker', 'Nginx', 'HAProxy', 'Balanceo de carga', 'GitHub Actions', 'Bitbucket Pipelines', 'Cloudflare'] },
        { area: 'Ciberseguridad', items: ['ModSecurity', 'OWASP CRS', 'iptables', 'HTTPS/SSL', 'Contenedores endurecidos', 'ENS', 'NIS2', 'DORA'] },
        { area: 'Arquitectura y pruebas', items: ['Arquitectura hexagonal', 'Diseño orientado al dominio', 'Inyección de dependencias', 'pytest', 'Jest', 'Locust', 'Git flow', 'Jira'] },
        { area: 'Web, móvil y diseño', items: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Kotlin', 'Android', 'Flutter', 'Figma'] },
        { area: 'Otros lenguajes', items: ['Java', 'C++', 'Ruby', 'Dart'] },
      ],
    },

    formacion: {
      titulo: 'Formación',
      verCertificaciones: 'Ver las certificaciones con su documento →',
      enCurso: 'En curso',
      logoAlt: (centro) => `Logo de ${centro}`,
      entradas: [
        {
          fecha: '2026 – 2027',
          centro: 'UNED',
          titulo: 'Máster Universitario en Investigación en Ingeniería de Software y Sistemas Informáticos',
          detalle: 'Máster oficial de 60 ECTS, a distancia y orientado a la investigación.',
          actual: true,
          logo: 'img/centros/uned.png',
          enlace: 'https://www.uned.es/universidad/inicio/estudios/masteres/master-universitario-en-investigacion-en-ingenieria-de-software-y-sistemas-informaticos.html?idContenido=1',
          enlaceTexto: 'Ver el máster',
        },
        {
          fecha: '2021 – 2026',
          centro: 'Universidad de Granada',
          logo: 'img/centros/ugr.png',
          titulo: 'Doble Grado en Ingeniería Informática y Administración y Dirección de Empresas',
          enlace: 'https://grados.ugr.es/informatica-ade/docencia/plan-estudios',
          enlaceTexto: 'Ver el plan de estudios',
        },
      ],
    },

    cv: {
      titulo: 'Currículum',
      abrirAria: 'Abrir el currículum en PDF',
      portadaAlt: `Primera página del currículum de ${NOMBRE}`,
      descargar: 'Descargar PDF',
      abrir: 'Abrir en el navegador',
    },

    contacto: {
      titulo: 'Contacto',
      correo: 'Correo',
      telefono: 'Teléfono',
      github: 'GitHub',
      linkedin: 'LinkedIn',
    },

    tarjeta: {
      insignia: '▶ demo',
      insigniaInteractiva: 'demo interactiva',
      insigniaPrototipo: 'prototipo',
      cartelAlt: (titulo) => `Captura de la demo de ${titulo}`,
      cartelPrototipoAlt: (titulo) => `Captura del prototipo de ${titulo}`,
      privado: 'Código privado',
      codigo: 'Código ↗',
      memoria: 'Memoria ↗',
      prototipo: 'Prototipo ↗',
      web: 'Web ↗',
      demo: 'Demo →',
    },

    ficha: {
      volver: '← Todos los proyectos',
      verCodigo: 'Ver el código en GitHub ↗',
      verMemoria: 'Memoria en PDF ↗',
      verPrototipo: 'Abrir el prototipo ↗',
      verWeb: (dominio) => `Abrir ${dominio} ↗`,
      cifras: 'En cifras',
      tituloPantalla: 'La web en marcha',
      comoEsta: 'Cómo está hecho',
      tituloPrototipo: 'El prototipo',
      introPrototipo: 'Capturas del prototipo de alta fidelidad. El navegable está detrás del botón de arriba.',
      capturasAlt: (titulo) => `Capturas del prototipo de ${titulo}`,
      verDemo: '▶ Ver la demo',
      privadoEscribeme: 'Código privado: escríbeme',
      privado: 'Código privado',
      demostracion: 'Demostración',
      demostracionAlt: (titulo) => `Demostración de ${titulo}`,
      presentacionAlt: (titulo) => `Vídeo de presentación de ${titulo}`,
      presentacionPie: (segundos) => `Presentación, con voz (${segundos} s)`,
      queHace: 'Qué hace',
      autoria: 'Autoría',
      stack: 'Stack',
      contexto: 'Contexto',
      memoria: 'Memoria',
      memoriaTexto: (paginas, contenido) =>
        `El documento completo${paginas ? `, ${paginas} páginas` : ''}${contenido ? `: ${contenido}` : ''}.`,
      descargarMemoria: 'Descargar el PDF',
      mas: 'Más',
      otrosProyectos: '← Otros proyectos',
      tituloGrafo: 'Explora el grafo normativo',
      introGrafo:
        'El núcleo del módulo es un grafo que enlaza los artículos de NIS2 y DORA con los controles del ENS que los satisfacen. Elige un artículo y verás qué controles exige. Son los datos reales del grafo del TFG.',
      tituloRutina: 'Míralo funcionando',
      introRutina:
        'Lo que produce la canalización, con datos inventados: ninguna cifra sale de un dispositivo ni de una persona real.',
      rutina: {
        aviso: 'Es el dashboard real del proyecto, generado con datos inventados: ninguna cifra procede de un dispositivo ni de una persona real.',
        titulo: 'Dashboard de rutina-export con datos de ejemplo',
        abrir: 'Abrirlo en una pestaña aparte',
      },
      altOg: (titulo) => `${titulo} - proyecto de ${NOMBRE}`,
      tfg: 'Trabajo de Fin de Grado',
    },

    certificaciones: {
      titulo: 'Certificaciones - ' + NOMBRE,
      descripcion:
        'Certificaciones y cursos de Florin Emanuel Todor Gliga: PCAP de Cisco, ciberseguridad y cursos de la Universidad de Granada, con el documento original de cada uno.',
      antetitulo: 'Certificaciones',
      encabezado: 'Lo que he ido certificando',
      resumen: 'Cursos y certificaciones oficiales, con el documento original de cada uno para que se pueda comprobar.',
      conPdf: 'Pincha en cualquiera para abrir el documento.',
      conCredly: 'Pincha en cualquiera para verificarla en la web de quien la expide.',
      sinNada: 'Los documentos se irán subiendo aquí.',
      filtrar: 'Filtrar por área',
      todas: 'Todas',
      verDocumento: 'Ver documento',
      pendiente: 'Documento pendiente de subir',
      verificar: 'Verificar ↗',
      vacio: 'No hay nada en esa área.',
      cierre: ['La titulación completa está en ', 'Formación', ' y el recorrido entero en el ', 'CV en PDF', '.'],
      listaNombre: `Certificaciones de ${NOMBRE}`,
      certificadoAlt: (titulo) => `Certificado: ${titulo}`,
      meses: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
      fecha: (mes, anio) => `${mes} de ${anio}`,
    },

    blog: {
      titulo: `Blog - ${NOMBRE}`,
      descripcion:
        'Notas sobre fallos de infraestructura, seguridad e IA aplicada: qué pasó, cómo lo diagnostiqué y cómo se evita.',
      antetitulo: 'Blog',
      encabezado: 'Cosas que se rompen y por qué',
      resumen:
        'Apunto aquí los fallos con los que me voy encontrando en infraestructura, seguridad e IA, sobre todo cuando me cuesta dar con la causa. Escribirlos me sirve para no repetirlos.',
      rss: 'Suscribirse por RSS →',
      enPortada: 'Del blog',
      verTodos: 'Ver todos los artículos →',
      vacio: 'Todavía no hay artículos publicados.',
      lectura: (min) => `${min} min de lectura`,
      minutos: (min) => `${min} min`,
      volver: '← Todos los artículos',
      altOg: (titulo) => `${titulo} - artículo de ${NOMBRE}`,
      firma: ['Escrito por ', '. Si te ha servido o quieres comentar algo, ', 'escríbeme', '.'],
      rssTitulo: `${NOMBRE} - Blog`,
      rssDescripcion: 'Infraestructura, ciberseguridad e IA aplicada: fallos reales y cómo se diagnostican.',
    },

    error404: {
      titulo: `Página no encontrada - ${NOMBRE}`,
      descripcion: 'Esta dirección no existe en florintodor.dev.',
      encabezado: 'Esta dirección no existe',
      resumen:
        'O el enlace que has seguido está roto, o la página se movió. Nada grave: aquí abajo tienes todo lo que hay en el sitio.',
      volver: '← Volver a la portada',
      destinos: [
        { camino: '#proyectos', titulo: 'Proyectos', texto: 'Once trabajos, casi todos con su demo en vídeo y la explicación de qué resuelven.' },
        { camino: 'certificaciones/', titulo: 'Certificaciones', texto: 'Los títulos, con el documento original de cada uno.' },
        { camino: 'blog/', titulo: 'Blog', texto: 'Fallos de infraestructura y seguridad: qué pasó y cómo se evita.' },
        { camino: '#cv', titulo: 'Currículum', texto: 'El CV en PDF, para leerlo o descargarlo.' },
        { camino: '#contacto', titulo: 'Contacto', texto: 'Correo, teléfono, GitHub y LinkedIn.' },
      ],
    },

    grafo: {
      marco: 'Marco de origen',
      nis2: 'NIS2 - Directiva de seguridad de redes',
      dora: 'DORA - Resiliencia operativa digital',
      articulo: 'Artículo',
      exige: 'exige',
      controles: 'Controles ENS',
      // Con marcas {n}: las usa el script del navegador, que no puede llamar
      // a una función de este módulo.
      conteoUno: '{n} control ENS',
      conteoVarios: '{n} controles ENS',
      stats: '{nis2} artículos NIS2 y {dora} de DORA enlazados con {ens} controles ENS ({rel} relaciones)',
      pie: ['Datos reales del grafo del TFG: ', '. El motor resuelve además el ', 'Principio de Máximos', ', que aquí no se representa: para cada control elige la exigencia más restrictiva entre los tres marcos.'],
      error: 'No se pudo cargar el grafo.',
    },

  },

  en: {
    selector: { titulo: 'Language', es: 'Español', en: 'English' },
    saltar: 'Skip to content',
    profesion: 'Back-end developer',
    descripcionPersona:
      'Python back-end developer and computer engineer: APIs, databases and applied artificial intelligence (agents, RAG and LLMs in production). Creator of Radar España.',
    universidad: 'University of Granada',
    conocimientos: [
      'Back-end development', 'REST APIs', 'PostgreSQL', 'Linux', 'Docker', 'Cybersecurity', 'ModSecurity', 'OWASP', 'Nginx', 'HAProxy',
      'Generative artificial intelligence', 'Neo4j', 'Knowledge graphs',
      'ENS', 'NIS2', 'DORA', 'Python', 'C++', 'Node.js', 'Cloudflare', 'Open data',
    ],
    altOg: `${NOMBRE} - back-end developer, Python and applied AI`,
    tituloRss: "Florin Todor's blog",

    nav: {
      sobreMi: 'About',
      experiencia: 'Experience',
      proyectos: 'Projects',
      blog: 'Blog',
      competencias: 'Skills',
      formacion: 'Education',
      certificaciones: 'Certifications',
      cv: 'CV',
      contacto: 'Contact',
      abrirMenu: 'Open menu',
    },

    lateral: {
      retrato: (nombre) => `Portrait of ${nombre}`,
      pais: 'Spain',
      ciudad: 'City',
      idiomas: 'Languages',
      idiomasValor: 'Spanish · English',
    },

    cabecera: { descargarCv: 'Download CV' },

    pie: {
      hecho: 'Built with Astro and published on Cloudflare.',
    },

    portada: {
      titulo: `${NOMBRE} - Back-end developer, Python and AI`,
      descripcion:
        'Florin Emanuel Todor Gliga, Python back-end developer: APIs, databases and AI in production. Creator of Radar España. Looking for a job.',
      titular: ['I build systems with AI.', 'And I make sure they ', 'hold up', '.'],
      entradilla:
        "I'm Florin, a <strong>back-end developer</strong> from Motril, in the south of Spain, and I'm looking for a job. At Gestiona Sistemas I developed Python APIs, worked with databases and took language models to production.",
      disponible: 'Looking for a back-end developer job, in Python and AI',
      verProyectos: 'See the projects',
      escribeme: 'Email me',
    },

    escenario: {
      titulo: 'Featured demos',
      verFicha: (nombre) => `See ${nombre}`,
      problema: 'The problem',
      solucion: 'How it is solved',
      pausar: 'Pause',
      reproducir: 'Play',
    },

    sobreMi: {
      titulo: 'About me',
      parrafos: [
        "I studied a <strong>Double Degree in Computer Engineering and Business Administration</strong> at the University of Granada, and I'm now studying for a <strong>Master's in Research in Software Engineering and Computer Systems</strong> at UNED.",
        'Outside AI, where I work best is <strong>Linux, Docker and cybersecurity</strong>. If something here fits what you need, drop me a line.',
      ],
    },

    // Misma lista que en `es.experiencia.entradas`, entrada por entrada.
    experiencia: {
      titulo: 'Experience',
      actual: 'Current',
      herramientas: 'Tools',
      logoAlt: (empresa) => `${empresa} logo`,
      entradas: [
        {
          fecha: 'Sept 2026 – Dec 2026',
          empresa: 'Gestiona Sistemas',
          puesto: 'Back-end Developer',
          lugar: 'Granada, remote',
          logo: 'img/empresas/gestiona-sistemas.png',
          detalle: 'Back-end development for an application with real users, from the database to delivery.',
          puntos: [
            '<strong>Python API</strong>: I developed the REST services the application runs on, with Flask and Pydantic.',
            '<strong>Database</strong>: I worked on PostgreSQL with SQLAlchemy, with every schema change versioned in Alembic.',
            '<strong>Language models in production</strong>: I integrated the Claude API, validating every response and retrying the ones that broke the format.',
            '<strong>Quality and delivery</strong>: hexagonal architecture, testing with pytest and continuous delivery with Bitbucket Pipelines.',
            '<strong>Teamwork</strong>: ticket-based work in Jira and code review.',
          ],
          herramientas: [
            'Python', 'Flask', 'Pydantic', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'Supabase',
            'Claude API', 'Docker', 'APScheduler', 'pytest', 'Ruff', 'Hexagonal architecture',
            'Bitbucket Pipelines', 'Jira', 'Confluence',
          ],
        },
      ],
    },

    proyectos: {
      titulo: 'Projects',
      nota: 'Open any of them to see the demo and find out how it is built. They are recordings of real runs, almost all in Spanish.',
      destacados: 'Featured',
      otros: 'Other work',
    },

    competencias: {
      titulo: 'Skills',
      areas: [
        { area: 'Back-end', items: ['Python', 'REST APIs', 'Flask', 'FastAPI', 'Pydantic', 'SQLAlchemy', 'Alembic', 'Node.js', 'Express'] },
        { area: 'Databases', items: ['PostgreSQL', 'SQL', 'MongoDB', 'Supabase', 'Neo4j', 'Cypher'] },
        { area: 'Applied AI', items: ['Claude API', 'RAG', 'LangChain', 'Ollama', 'Knowledge graphs', 'Sentence-BERT', 'Whisper', 'Pandas'] },
        { area: 'Systems and deployment', items: ['Linux', 'Bash', 'Docker', 'Nginx', 'HAProxy', 'Load balancing', 'GitHub Actions', 'Bitbucket Pipelines', 'Cloudflare'] },
        { area: 'Cybersecurity', items: ['ModSecurity', 'OWASP CRS', 'iptables', 'HTTPS/SSL', 'Container hardening', 'ENS', 'NIS2', 'DORA'] },
        { area: 'Architecture and testing', items: ['Hexagonal architecture', 'Domain-driven design', 'Dependency injection', 'pytest', 'Jest', 'Locust', 'Git flow', 'Jira'] },
        { area: 'Web, mobile and design', items: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Kotlin', 'Android', 'Flutter', 'Figma'] },
        { area: 'Other languages', items: ['Java', 'C++', 'Ruby', 'Dart'] },
      ],
    },

    formacion: {
      titulo: 'Education',
      verCertificaciones: 'See the certifications with their documents →',
      enCurso: 'In progress',
      logoAlt: (centro) => `${centro} logo`,
      entradas: [
        {
          fecha: '2026 – 2027',
          centro: 'UNED (Spanish National Distance Education University)',
          titulo: "Master's Degree in Research in Software Engineering and Computer Systems",
          detalle: 'Official 60 ECTS master\'s degree, taught remotely and focused on research.',
          actual: true,
          logo: 'img/centros/uned.png',
          enlace: 'https://www.uned.es/universidad/inicio/estudios/masteres/master-universitario-en-investigacion-en-ingenieria-de-software-y-sistemas-informaticos.html?idContenido=1',
          enlaceTexto: 'See the programme (in Spanish)',
        },
        {
          fecha: '2021 – 2026',
          centro: 'University of Granada',
          logo: 'img/centros/ugr.png',
          titulo: 'Double Degree in Computer Engineering and Business Administration',
          enlace: 'https://grados.ugr.es/informatica-ade/docencia/plan-estudios',
          enlaceTexto: 'See the syllabus (in Spanish)',
        },
      ],
    },

    cv: {
      titulo: 'CV',
      abrirAria: 'Open the CV as a PDF',
      portadaAlt: `First page of the CV of ${NOMBRE}`,
      descargar: 'Download PDF',
      abrir: 'Open in the browser',
    },

    contacto: {
      titulo: 'Contact',
      correo: 'Email',
      telefono: 'Phone',
      github: 'GitHub',
      linkedin: 'LinkedIn',
    },

    tarjeta: {
      insignia: '▶ demo',
      insigniaInteractiva: 'interactive demo',
      insigniaPrototipo: 'prototype',
      cartelAlt: (titulo) => `Screenshot of the ${titulo} demo`,
      cartelPrototipoAlt: (titulo) => `Screenshot of the ${titulo} prototype`,
      privado: 'Private code',
      codigo: 'Code ↗',
      memoria: 'Report ↗',
      prototipo: 'Prototype ↗',
      web: 'Live site ↗',
      demo: 'Demo →',
    },

    ficha: {
      volver: '← All projects',
      verCodigo: 'View the code on GitHub ↗',
      verMemoria: 'Full report (PDF) ↗',
      verPrototipo: 'Open the prototype ↗',
      verWeb: (dominio) => `Open ${dominio} ↗`,
      cifras: 'In numbers',
      tituloPantalla: 'The live site',
      comoEsta: 'Under the hood',
      tituloPrototipo: 'The prototype',
      introPrototipo: 'Screenshots of the high-fidelity prototype. The navigable one is behind the button above.',
      capturasAlt: (titulo) => `Screenshots of the ${titulo} prototype`,
      verDemo: '▶ Watch the demo',
      privadoEscribeme: 'Private code: email me',
      privado: 'Private code',
      demostracion: 'Demo',
      demostracionAlt: (titulo) => `Demo of ${titulo}`,
      presentacionAlt: (titulo) => `Launch video of ${titulo}`,
      presentacionPie: (segundos) => `Launch video, narrated and subtitled in Spanish (${segundos} s)`,
      queHace: 'What it does',
      autoria: 'Authorship',
      stack: 'Stack',
      contexto: 'Context',
      memoria: 'Report',
      memoriaTexto: (paginas, contenido) =>
        `The full document${paginas ? `, ${paginas} pages` : ''}${contenido ? `: ${contenido}` : ''}. Written in Spanish.`,
      descargarMemoria: 'Download the PDF',
      mas: 'More',
      otrosProyectos: '← Other projects',
      tituloGrafo: 'Explore the compliance graph',
      introGrafo:
        'At the core of the module is a graph linking the articles of NIS2 and DORA to the Spanish ENS controls that satisfy them. Pick an article and you will see which controls it demands. This is the real data from the thesis graph, kept in the original Spanish and EU wording.',
      tituloRutina: 'See it running',
      introRutina:
        'What the pipeline produces, with made-up data: no figure comes from a real device or a real person.',
      rutina: {
        aviso: 'This is the project\'s real dashboard, generated from made-up data: no figure comes from a real device or a real person.',
        titulo: 'rutina-export dashboard with sample data',
        abrir: 'Open it in its own tab',
      },
      altOg: (titulo) => `${titulo} - a project by ${NOMBRE}`,
      tfg: "Bachelor's thesis",
    },

    certificaciones: {
      titulo: `Certifications - ${NOMBRE}`,
      descripcion:
        'Certifications and courses of Florin Emanuel Todor Gliga: Cisco PCAP, cybersecurity and University of Granada courses, each with its original document.',
      antetitulo: 'Certifications',
      encabezado: 'What I have certified so far',
      resumen: 'Official courses and certifications, each with its original document so it can be checked.',
      conPdf: 'Click any of them to open the document.',
      conCredly: 'Click any of them to verify it on the issuer’s site.',
      sinNada: 'The documents will be uploaded here.',
      filtrar: 'Filter by area',
      todas: 'All',
      verDocumento: 'View document',
      pendiente: 'Document not uploaded yet',
      verificar: 'Verify ↗',
      vacio: 'Nothing in that area.',
      cierre: ['The full degree is under ', 'Education', ', and the whole path in the ', 'CV as a PDF', '.'],
      listaNombre: `Certifications of ${NOMBRE}`,
      certificadoAlt: (titulo) => `Certificate: ${titulo}`,
      meses: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      fecha: (mes, anio) => `${mes} ${anio}`,
    },

    blog: {
      titulo: `Blog - ${NOMBRE}`,
      descripcion:
        'Notes on infrastructure, security and applied AI failures: what happened, how I diagnosed it and how to avoid it.',
      antetitulo: 'Blog',
      encabezado: 'Things that break, and why',
      resumen:
        'I write down the failures I run into in infrastructure, security and AI, especially the ones where the cause took me a while to find. Writing them up keeps me from repeating them.',
      rss: 'Subscribe by RSS →',
      enPortada: 'From the blog',
      verTodos: 'See all posts →',
      vacio: 'No posts published yet.',
      lectura: (min) => `${min} min read`,
      minutos: (min) => `${min} min`,
      volver: '← All posts',
      altOg: (titulo) => `${titulo} - a post by ${NOMBRE}`,
      firma: ['Written by ', '. If it helped, or you want to add something, ', 'email me', '.'],
      rssTitulo: `${NOMBRE} - Blog`,
      rssDescripcion: 'Infrastructure, cybersecurity and applied AI: real failures and how they are diagnosed.',
    },

    error404: {
      titulo: `Page not found - ${NOMBRE}`,
      descripcion: 'This address does not exist on florintodor.dev.',
      encabezado: 'This address does not exist',
      resumen:
        'Either the link you followed is broken or the page moved. Nothing serious: below is everything the site has.',
      volver: '← Back to the home page',
      destinos: [
        { camino: '#proyectos', titulo: 'Projects', texto: 'Eleven pieces of work, nearly all with a video demo and an explanation of what they solve.' },
        { camino: 'certificaciones/', titulo: 'Certifications', texto: 'The qualifications, each with its original document.' },
        { camino: 'blog/', titulo: 'Blog', texto: 'Infrastructure and security failures: what happened and how to avoid them.' },
        { camino: '#cv', titulo: 'CV', texto: 'The CV as a PDF, to read or download.' },
        { camino: '#contacto', titulo: 'Contact', texto: 'Email, phone, GitHub and LinkedIn.' },
      ],
    },

    grafo: {
      marco: 'Source framework',
      nis2: 'NIS2 - Network and information security directive',
      dora: 'DORA - Digital operational resilience',
      articulo: 'Article',
      exige: 'requires',
      controles: 'ENS controls',
      conteoUno: '{n} ENS control',
      conteoVarios: '{n} ENS controls',
      stats: '{nis2} NIS2 articles and {dora} DORA ones linked to {ens} ENS controls ({rel} relations)',
      pie: ['Real data from the thesis graph: ', '. The engine also resolves the ', 'Principle of Maxima', ', not shown here: for each control it picks the strictest requirement across the three frameworks. Article and control texts are kept in their original Spanish and EU wording.'],
      error: 'The graph could not be loaded.',
    },

  },
};

export const t = (idioma) => TEXTOS[idioma] || TEXTOS.es;
