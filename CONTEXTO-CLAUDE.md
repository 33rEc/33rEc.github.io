# 33r — Contexto del proyecto (para Daniel, Juan y para Claude)

Web oficial de **33r**, estudio de soluciones digitales de marketing y tecnología (Ambato, Ecuador · clientes en LatAm). Es nuestra carta de presentación: cada cliente la compara con lo que le podemos hacer a él.

## 1. Concepto: «Los fantasmas detrás de la máquina»
Los fundadores no somos protagonistas: somos presencias detrás de cada sistema. Los protagonistas son los negocios de los clientes.

- **Linterna espectral** (`src/scripts/spot.js`): en el hero la pantalla está en penumbra y un halo de luz revela fragmentos de mecánicas que construimos. Ratón → sigue el cursor. Táctil → sigue el dedo y además deriva sola. Giroscopio **opcional** (botón, pide permiso).
- **Presencias**: niebla ligera + estela del halo en canvas (`mist.js`), fragmentos con afterimage (CSS), texto que se **materializa** (blur → nítido), no entra deslizando.
- **Quiénes**: «Somos dos. Casi no nos verás.» Dos siluetas difusas que solo toman forma bajo el cursor/dedo.
- **Huevo de pascua**: escribir `33r` (o tocar el logo 3 veces) → el sitio se revela con la linterna 3 s y aparece un mensaje con CTA (`egg.js`; el lead queda con `source = easter-egg`).
- **REGLA: la magia nunca estorba.** Todo el contenido se lee con contraste AA **sin** linterna; ella solo intensifica (el titular y los textos van por encima de la capa oscura). Con `prefers-reduced-motion`: sin rAF, sin canvas, sin GSAP, halo fijo, siluetas tenues, todo visible. Verificado.

## 2. Titular (se evaluaron 3 versiones)
| # | Titular | Veredicto |
|---|---|---|
| 1 | **Una pantalla que vende. Otra que controla.** | **Elegido**: es la idea central, se entiende en 2 s y es memorable. |
| 2 | Primero lo ves funcionando. Después decides. | Fuerte, pero habla del proceso, no de lo que entregamos. Vive en «Por qué 33r» y en el CTA. |
| 3 | Detrás de cada negocio que crece hay un sistema que no se ve. | El más misterioso, pero abstracto en el primer pantallazo. |

Subtítulo elegido: *«Tu cliente ve una experiencia que lo hace comprar. Tú ves exactamente qué pasa en tu negocio. Antes de pagar, ves tu demo funcionando en tu celular.»*
Tono: seguro, preciso, con un toque de misterio. Sin clichés («soluciones integrales», «siguiente nivel», «apasionados»). Textos en `src/i18n/index.js` (ES y EN).

## 3. Paleta y por qué
| Token | Hex | Uso |
|---|---|---|
| Tinta | `#0A0A0C` | Fondo |
| Grafito | `#141418` | Superficies / tarjetas |
| Niebla | `#2A2A31` | Bordes / líneas |
| Hueso | `#EDEAE3` | Texto principal (más cálido que el blanco puro) |
| Ceniza | `#8E8C88` | Texto secundario |
| Ectoplasma | `#9CF6D4` | Acento: CTAs, halo, etiquetas |
| Aura | `#A99BFF` | Solo en degradado con el ectoplasma (momentos mágicos) |

Razonamiento: (1) un estudio que vende trabajo visual necesita un fondo **neutro** que haga brillar los proyectos de los clientes, no competir con ellos; (2) oscuro = misterio, foco, nivel premium; (3) **un solo acento** «espectral» para magia y CTAs, sin el neón morado cliché de tecnología. Proporción objetivo 90 % neutros · ~8 % hueso · ≤2 % acento. El degradado ectoplasma→aura solo aparece en el logo animado, el halo y el huevo de pascua.

**Contraste WCAG (medido):** Hueso/Tinta 16.5:1 · Hueso/Grafito 15.3:1 · Ceniza/Tinta 5.9:1 · Ceniza/Grafito 5.5:1 · Tinta sobre Ectoplasma (botones) 15.6:1 · Ectoplasma/Tinta 15.6:1 · Aura/Tinta 8.3:1. Todo ≥ AA (4.5:1). Niebla (1.4:1) solo para bordes decorativos. Se mantiene tu paleta: no encontré una alternativa más fuerte. Ajuste propio: la última línea del manifiesto usa `#B5B2AB` (9.4:1) en lugar de Ceniza para que la animación por scroll nunca baje del AA.

## 4. Tipografías
Display **Space Grotesk** (carácter geométrico, enorme) · Texto **Inter** · Detalles técnicos **JetBrains Mono** en mayúsculas pequeñas (etiquetas, métricas). Las tres libres (OFL), autoalojadas con `@fontsource-variable` (sin pedir fuentes a Google).

## 5. Logo (elegido: mezcla sobria de A + B)
Se exploraron 3 conceptos (`/logo-lab`): A Reflejo, B Trazo de luz, C Eco. Daniel pidió una mezcla **limpia y sobria**:
- **Reposo**: «33r» monolínea, quieto, con una chispa menta mínima en la r. Sin brillos ni ecos permanentes.
- **Entrada (de B)**: las letras se dibujan una vez con luz (`stroke-dasharray`) y el resplandor se apaga.
- **Momento mágico (de A)**: el primer 3 gira en Y, revela la simetría Ɛ3 (dos presencias que se miran) y vuelve. Una sola vez; se repite con hover/tap.
- **Marca compacta** (favicon, ícono de app, perfil de Instagram): los dos 3 espejados «Ɛ3» — a 16 px un «33r» completo no se lee.
- **C (Eco)** quedó descartado del logo (lo menos sobrio); sigue en `/logo-lab` como exploración.
Archivos: `src/lib/logo.js` (trazos, fuente única), `src/components/Logo.astro` (animado), `scripts/build-brand.mjs` (SVG estáticos) y `scripts/build-png.mjs` (PNG). Salidas en `public/brand/`: `33r-dark.svg`, `33r-light.svg`, `app-icon.svg/.png`, `apple-touch-icon.png`, `instagram-profile.svg/.png`, `public/favicon.svg`, `public/og.png`.

## 6. Stack (una línea de justificación)
**Astro** (HTML estático = Lighthouse y SEO, rutas por proyecto, i18n) + CSS propio con variables + **GSAP** (solo el manifiesto, cargado en idle) + canvas 2D ligero + SVG; Supabase por `fetch` (sin SDK); despliegue en **GitHub Pages** vía Actions.

## 7. Estructura del sitio
`/`, `/en/` y `/ja/` (trilingüe ES · EN · 日本語, selector en el menú que conserva la página, también en los casos): Hero → Manifiesto → «Vende/Controla» interactivo → Por qué 33r → Trabajo → Servicios → Cómo trabajamos → Industrias → Quiénes → Pide tu demo → Footer.
Más: `/trabajo/[slug]`, `/en/work/[slug]` y `/ja/work/[slug]` (caso de estudio, plantilla única `src/lib/case.js`), `/admin` (privado, noindex), `/logo-lab` (noindex), `404.html`, `sitemap-index.xml`, `robots.txt`, `manifest.webmanifest`.

### Idiomas (ES · EN · 日本語)
- Textos: `src/i18n/index.js` (es, en) y `src/i18n/ja.js`. `node scripts/check-i18n.mjs` verifica que los tres tengan **exactamente** las mismas claves (hoy: 531 por idioma). Correrlo tras tocar cualquier texto.
- Proyectos: el texto base está en español; las traducciones viven en los objetos `en` y `ja` de cada proyecto (`star_mechanic, target_client, challenge, solution, signature, signature_text, mechanics[]`, `results`). Cadena de respaldo: ja → en → es. `/admin` edita EN y JA (las `mechanics` traducidas se editan hoy en el JSON/Supabase).
- Japonés: **sin webfont** a propósito (Noto Sans JP completa pesa ~5 MB y llevaba el LCP a 8 s). Se usan las fuentes japonesas del dispositivo (Hiragino / Yu Gothic / Meiryo / Noto) y el latín conserva Space Grotesk/Inter. Estilos en `src/styles/ja.css` (sin tracking negativo, `line-break: strict`, titulares sin tope en ch). Si algún día se quiere una fuente japonesa de marca: subconjunto de los glifos usados + `font-display: optional`.
- SEO: `hreflang` es/en/ja + x-default, `og:locale` ja_JP, sitemap con los 3 idiomas. Traducción al japonés redactada por Claude: **pedir revisión a un hablante nativo antes de una campaña en Japón** (tono y términos de negocio).

## 8. Datos del portafolio
Todo el portafolio vive en datos, no en el HTML. Capa única: `src/js/data.js` (async). Sin claves de Supabase usa `src/data/projects.seed.json`; con claves usa Supabase **sin tocar nada más**.

Campos de un proyecto: `slug, client, industry, solution_types[], country, city, year, status (en_vivo | caso_de_estudio | oculto), published (false = borrador), live_url, cover_url, video_url, star_mechanic, target_client, challenge, solution, mechanics[], results, metrics[{label,value}], screens{sell,control}, en{…traducciones}, sort_order, featured`.

- **Borradores**: `published: false`. NO aparecen en la web, ni se generan como página, ni entran al sitemap. Para revisarlos: `/?preview=1`.
- Industrias: `gastronomia, eventos, retail, salud, gobierno_tech, marca_propia`. Tipos: `landing, panel, fidelizacion, ecommerce, minijuego, a_medida`.
- **Proyectos publicados (leídos de sus sitios reales):** MockaBox (Mocka), Core Studio, Ficoa Beer Garden, Gorila Burgers, Luna Dental, Dogo, DIP y **Geriam / SAT Embalses Tungurahua** (alerta temprana de embalses del Gobierno Provincial de Tungurahua: sensores, LoRaWAN, Starlink, panel y app de campo con GPS; confirmar con el cliente que autoriza nombrarlo). Capturas en `public/work/`. Los textos describen solo lo que cada sitio hace; no hay métricas inventadas. Todos son `kind: cliente`, `status: en_vivo`.
- **«Hecho a medida» (personalización visible):** cada proyecto tiene `signature` (título), `signature_text` y `accent` (color de marca del cliente). Se muestra en la tarjeta (chip con el color del cliente), en la sección **«Cada negocio, su propia pieza»** de la portada (lista editorial, se llena sola desde los datos) y en el caso de estudio. Rasgos: Mockabox → tarjeta Mocka (saldo propio y QR); Core Studio → Core Card con estrellas; Ficoa → Beer Club; Gorila → jeep del Gorila; Luna Dental → odontograma de primer nivel; Dogo → panel del dueño; DIP → juego 3D completo.
- **Dogo — panel:** está detrás de login; su contenido se leyó del código de `panel.html` (resumen, pedidos, compras con pronóstico de demanda, precios y márgenes, marketing con ROAS, clientes, equipo con roles dueño/equipo). Falta captura.
- **Luna Dental — odontograma:** NO es visible en el sitio público (no hay ruta ni código). Se publica según lo indicado por Daniel, sin detalles inventados. Falta captura o link.
- Nueva industria: `entretenimiento` (para DIP). El campo `gallery` admite imágenes extra («En acción»).
- **Nutribites** (agregado el 24-nov-2026, `kind: cliente`, `en_vivo`): panel de ruta para equipo de ventas. El sitio público es el B2B (productos, granel, empresas, cotización por WhatsApp); el **panel del dueño** está tras login y se describe SOLO desde la captura que compartió Daniel (mapa de Ambato en tiempo real, estados de visita, asignar rutas, ventas del día, efectividad de visitas, alertas, vendedores activos, clientes/productos/propuestas). El **panel del vendedor** no se vio: se describe con lo mínimo deducible (su ruta, visitas y pedidos). La captura muestra el panel sin datos cargados: no se citan cifras. **Pendiente:** captura del panel del vendedor y confirmar si Nutribites es cliente o marca propia (el primer brief decía marca propia). Tiene sección destacada propia en la portada (`Sales.astro`, id `#ventas`, ES/EN/JA) para equipos de venta y distribuidoras, y una cadena en el selector «Mover un equipo de ventas».
- (La «plantilla dental» se reemplazó por Luna Dental.)
- Falta la captura de «la pantalla que controla» de cada uno: hoy se muestra un recuadro «captura pendiente».
- Los datos de contacto de esos negocios (WhatsApp, correo) **no** se copiaron a esta web.

### Agregar un proyecto en menos de 2 minutos
**Con Supabase (recomendado):** `/admin` → «+ Nuevo proyecto» → llena nombre, industria, tipo, mecánica estrella → sube la captura → marca «Publicado» → Guardar. Aparece en la web al instante (la página del caso se renderiza desde la base).
**Sin Supabase:** agrega un objeto a `src/data/projects.seed.json` (copia uno), pon `"published": true`, sube la imagen a `public/work/` y haz push.

### «Conectamos tecnologías con soluciones a medida» (selector interactivo en `/#tecnologia`)
Componente `src/components/Connect.astro`: el visitante elige una necesidad (operar en campo, vigilar en tiempo real, vender y cobrar, hacer volver, decidir con datos, captar con una experiencia) y ve la **cadena** necesidad → tecnologías → resultado, con su proyecto de respaldo. Textos en `src/i18n/index.js → connect` (ES/EN). Accesible (tabs con flechas/Home/End), sin JS muestra la primera cadena.
- **App para empresa eléctrica (en desarrollo):** stack indicado por Daniel (Preact + Vite + Dexie + Leaflet con markercluster, pdf.js, Chart.js y service worker con vite-plugin-pwa; Preact ~4 KB por rendir en Android de gama baja; dos roles). **No es verificable en un sitio público**; se muestra como «En desarrollo», sin nombre del cliente. No se afirma funcionamiento sin conexión hasta que Daniel lo confirme.

### Stack y capacidades destacados (sección «Tecnología» + cinta bajo el hero)
Solo se listan tecnologías **verificadas** en el código de los proyectos publicados: Supabase (Dogo, Core Studio, MockaBox, Ficoa), GSAP (MockaBox, Luna Dental, Ficoa), Three.js (DIP), PWA/manifest y service worker (Geriam, MockaBox), Next.js + Vercel + Mapbox (Geriam), LoRaWAN/Starlink/sensores/cámaras IP/GPS en reportes de campo (Geriam). Texto en `src/i18n/index.js` → `tech` y `ticker` (ES y EN). Cada capacidad indica «Visto en» qué proyecto la respalda. Si agregas una tecnología, que esté en un proyecto real.

## 9. Conectar Supabase (pendiente de las claves)
1. Crear proyecto en supabase.com. En **SQL Editor** pegar y ejecutar `supabase/schema.sql` (tablas `projects`, `project_media`, `leads`, `admins`, RLS y bucket `project-media`).
2. **Authentication → Users**: crear los usuarios de Daniel y Juan. Luego, en SQL: `insert into admins (email) values ('…'), ('…');` (solo esos correos entran al panel; la seguridad la impone RLS, no el código).
3. En GitHub → Settings → Secrets and variables → Actions → **Variables**: `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY` (la clave *anon/publishable* es pública por diseño; **nunca** pongas la `service_role`).
4. Re-ejecutar el despliegue. RLS: el público solo lee proyectos publicados e inserta leads; todo lo demás requiere usuario admin.
Leads: estado `nuevo → contactado → demo_enviada → ganado / perdido` (editable en `/admin`).

## 10. Analítica y medición (GA4 + Microsoft Clarity)
- **Qué se comunica en la web:** sección «Medición» (`src/components/Measure.astro`, ES/EN/JA): cómo medimos con GA4 (quién llega, de dónde, embudos, tiempo real, recurrencia) y Clarity (mapas de calor, atención y scroll, grabaciones), el ciclo medir → leer → decidir → probar → repetir y un **ejemplo real de MockaBox** (datos de Clarity: ~81 % del tiempo de sesión entre el 20 % y el 30 % del scroll, 540 vistas de página). Esos datos son de un cliente y salieron de capturas que Daniel compartió: confirmar con MockaBox que acepta mostrarlos; si no, retirar el bloque `example` o anonimizar.
- **Conexión en el propio sitio de 33r:** el código ya está listo. Para activarlo, en GitHub → Settings → Secrets and variables → Actions → **Variables**: `PUBLIC_GA4_ID` (ej. `G-XXXXXXXXXX`) y `PUBLIC_CLARITY_ID` (el ID del proyecto de Clarity). Con las variables vacías no se carga ni se muestra nada.
- **Consentimiento (obligatorio por el público en España, RGPD/ePrivacy):** `ConsentBanner.astro` + `src/scripts/consent.js`. GA4 y Clarity **no se cargan hasta que la persona acepta**; rechazar se recuerda; el pie de página permite reabrir las preferencias; no aparece en `/admin` ni `/logo-lab`. Verificado en ES/EN/JA. **Pendiente legal:** publicar una política de privacidad/cookies y enlazarla (hoy el banner explica qué se usa, pero no enlaza a una política).
- **Eventos** (`src/scripts/analytics.js`) hacia GA4 y como eventos personalizados de Clarity: `demo_cta_click, lead_submit, whatsapp_click, case_open, filter_change, live_site_click, easter_egg`.
- **Medir los sitios de los clientes** (MockaBox ya está con GA4 y Clarity): cada cliente necesita su propia propiedad de GA4 y su proyecto de Clarity; documentar a quién pertenece cada cuenta.

## 11. SEO
Título y descripción por página, canonical + hreflang ES/EN, Open Graph/Twitter con `og.png`, JSON-LD `Organization`, sitemap. Keywords trabajadas en el copy: «desarrollo de landing pages en Ecuador», «sistema de fidelización para restaurantes», «CRM para negocios pequeños», «agencia de marketing digital Ambato» y equivalentes en EN.

## 12. Rendimiento (Lighthouse móvil)
ES, EN y JA: Performance 97–98 · Accesibilidad 100 · Buenas prácticas 100 · SEO 100 (LCP ≈2.0 s, CLS < 0.06, TBT ≈0 ms). Verificado sin scroll horizontal en 375, 390, 768, 1280 y 1920 px, y con `prefers-reduced-motion`.

## 13. Pendientes (lo que necesito de Daniel)
Ver la lista al final de la entrega: links y capturas de los proyectos, métricas reales, significado de «33r» (hoy el nombre habla solo, no se inventó nada), roles de Daniel y Juan, WhatsApp / email / Instagram / LinkedIn, dominio, herramienta de analítica, claves de Supabase.

## Panel de control interno (`/admin/control/`)
- Página oculta (noindex, sin enlaces) para Daniel y Juan: Resumen, Clientes, Proyectos, Países, Herramientas (matriz proyecto × herramienta), Finanzas (ingresos/costos/margen, MRR, alertas) y Ajustes (exportar/importar CSV/JSON).
- **Oculta ≠ segura**: el repo y el sitio son públicos. La protección real es Supabase Auth + RLS (`is_admin()`).
- Activarla: en Supabase ejecutar `supabase/control.sql` (autónomo: no requiere `schema.sql`; todas sus tablas llevan prefijo `ctl_` y no toca nada existente); agregar los correos de Daniel y Juan a `ctl_admins` (`insert into ctl_admins values ('correo')`) y crearlos como usuarios en Authentication; definir `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY` en GitHub Actions. Nunca usar `service_role` en el front.
- Sin Supabase funciona en **modo local** (datos solo en ese navegador; exportar respaldo seguido). Hay migración local → Supabase en Ajustes.
- Datos reales (clientes, precios, costos) se cargan desde la página ya autenticado; **nunca** en el repo.
- Lógica en `src/scripts/control/calc.js` (test: `node scripts/test-control-calc.mjs`). Montos en centavos; costos de herramientas se prorratean en partes iguales entre proyectos no cerrados; neto = cobrado − costos directos.
- **Prospectos** (pestaña del panel, tabla `prospects` en `supabase/control.sql`): lista semanal de 25 que prepara Cazapin cada domingo; se pega su tabla Markdown/CSV/JSON, se avanza cada uno (Nuevo → Contactado → Respondió → Propuesta → Reunión → Ganado/Descartado) y «Pasar a cliente» lo convierte. Distinto de `clients` (ya nos contrataron).

### Agentes y flujo (panel de control)
- **Cazapin** (domingo, 25 prospectos) → **Buscapin** (demo de 3 partes: «Cómo probarla / Lo que ve tu cliente / Lo que ves tú», 5 por día, de mayor a menor puntaje) → **Redactín** (primer mensaje, seguimientos días 2/5/9, objeciones) → cliente ganado → **Lucho** (calendario mensual de redes por cliente).
- El panel es la fuente de verdad: pestaña **Prospectos** (cola «Para enviar hoy», botones «→ Buscapin» / «→ Redactín», «Pegar resultado de Buscapin / Redactín») y pestaña **Contenido** (tabla `ctl_content`; «Copiar pedido para Lucho» / «Pegar calendario de Lucho»). Cada agente devuelve UN bloque CSV con todos los campos entre comillas.
- Ningún agente envía ni publica: una persona lo hace. Las demos se publican en `danigoyes95-web.github.io/demos/<slug>/`.
- Migración de la v2: ejecutar de nuevo `supabase/control.sql` (la sección «AJUSTES v2» agrega columnas y `ctl_content`; es repetible).
- **Contacto público (28-nov-2026):** WhatsApp 593998000495, correo 33rsas@gmail.com, Instagram instagram.com/33rsas (en `src/config/site.js`).
- **Solicitudes de demo:** el formulario de la web guarda en `ctl_leads` (bloque «SOLICITUDES DE DEMO» de `supabase/control.sql`; anon solo inserta). Se ven en el panel → pestaña **Solicitudes** (WhatsApp directo, estado, «→ Prospectos»).
- **Landing pública:** el portafolio sale solo de `src/data/projects.seed.json` (proyectos con enlace y captura), no de Supabase. El panel interno ve todo (botón «Cargar los proyectos de la web» en Ajustes).

## 33r Inc (pestaña del panel · equipo de agentes de contenido y redes)
- Pestaña **33r Inc** en `/admin/control/` (`src/scripts/control/inc.js`): Flujo del equipo, Brief estratégico (aprobación de Daniel **y** Juan), Calendario y contrato (cuenta piezas de Contenido vs 8 reels / 10 posts / 20+ historias), Laboratorio (hipótesis de una variable, confianza), Archivos (Supabase Storage privado `inc-files`, 50 MB por archivo o enlace), Pedidos (incluye «producción especial» con tope de créditos; «Copiar pedido» arma el bloque para Claude) y Créditos (tope de 80 de Higgsfield por cliente al mes; plan vs gasto).
- Tablas `ctl_inc_*` + bucket: ejecutar `supabase/inc.sql` DESPUÉS de `control.sql` (repetible). Sin las tablas la pestaña avisa. Sin Supabase funciona en local (sin subir archivos).
- Regla: sin brief aprobado por los dos no se reparte ni se gasta un crédito (gasto urgente solo marcado «sin objetivo»). Los agentes corren en Claude con el plugin; el panel no ejecuta IA.
