// 33r INC · pestaña del panel: el equipo de agentes que planifica y crea el contenido de cada cliente.
// Daniel y Juan tienen el mismo acceso. Los agentes (Claude con el plugin «33r Inc») NO corren aquí: el panel guarda el brief,
// los archivos, los pedidos, el laboratorio y los créditos; «Copiar pedido» arma el bloque que se pega en Claude.
// Datos: tablas ctl_inc_* y bucket privado `inc-files` (supabase/inc.sql). Sin Supabase funciona en local (sin subir archivos).
import * as D from '../../js/data.js';

const TB = ['briefs', 'requests', 'files', 'credits', 'tests'];
const ORDER = { briefs: 'updated_at.desc', requests: 'created_at.desc', files: 'created_at.desc', credits: 'created_at.asc', tests: 'created_at.desc' };
const LK = '33r_inc_v1';
const CAP = 80;
const SUBS = [['guia', 'Guía paso a paso'], ['flujo', 'Flujo del equipo'], ['brief', 'Brief estratégico'], ['calendario', 'Calendario y contrato'], ['lab', 'Laboratorio'], ['archivos', 'Archivos'], ['pedidos', 'Pedidos'], ['creditos', 'Créditos']];
const ROLES = [
  ['Marca', 'Ficha de marca: colores, voz, lo que sí y lo que no. Es la fuente de verdad de cada cliente.'],
  ['Analista', 'Lee la exportación semanal de Meta Business Suite, los UTM, WhatsApp, reservas y cupones. Entrega el informe del mes.'],
  ['Laboratorio', 'Banco de hipótesis, pruebas de una sola variable, lectura semanal y «libro de lo que funciona» con nivel de confianza. Reparte 70/20/10: probado / variantes / experimentos.'],
  ['Estratega', 'Con el informe y el libro arma el calendario del mes: cada pieza dice qué dato la respalda.'],
  ['Creador', 'Textos, guiones de reels, hashtags y pies de foto con la voz de la marca.'],
  ['Visual', 'Lista de tomas y edición del material real; Higgsfield solo apoya, dentro del reparto de créditos aprobado.'],
  ['Revisor', 'Revisa voz, datos, permisos de uso y que cada pieza tenga objetivo antes de salir.'],
  ['Jefe de cuenta', 'Arma el envío al cliente (48 h para aprobar) y deja todo listo para programar en Meta Business Suite. Una persona publica.'],
];
const CYCLE = ['Brief estratégico (una vez por cliente; revisión trimestral)', 'Informe del Analista (días 1–5)', 'Laboratorio: lectura y nuevas pruebas (día 6)', 'Agenda del cliente: eventos y fechas del mes (día 15)', 'Calendario del Estratega (días 16–18)', 'Textos del Creador (día 19)', 'Lista de tomas del Visual (día 20)', 'Edición del material real (días 21–23)', 'Revisión (día 24)', 'Envío al cliente, 48 h para aprobar (día 25)', 'Programar en Meta Business Suite (una persona)', 'Publicar y leer cada semana'];
const KINDS = [['pieza', 'Pieza del calendario'], ['produccion_especial', 'Producción especial (con tope de créditos)'], ['edicion_material', 'Edición de material real'], ['otro', 'Otro']];
const FKINDS = [['foto', 'Foto'], ['video', 'Video'], ['logo', 'Logo'], ['manual_marca', 'Manual de marca'], ['metricas', 'Exportación de métricas'], ['otro', 'Otro']];
const RST = [['nuevo', 'Nuevo'], ['en_curso', 'En curso'], ['entregado', 'Entregado'], ['cancelado', 'Cancelado']];
const TST = [['idea', 'Idea'], ['corriendo', 'Corriendo'], ['leido', 'Leído'], ['archivado', 'Archivado']];
const lab = (l, v) => (l.find((x) => x[0] === v) || [, v || '—'])[1];
const FIELDS = [['giro', 'Giro del negocio', 'Qué vende, a quién y qué lo hace distinto.'], ['objetivo', 'Objetivo de la estrategia', 'Un solo objetivo medible. Ej.: 30 reservas por WhatsApp al mes.'], ['publico', 'Público', 'Quién compra, edad, zona, momentos de consumo.'], ['voz', 'Voz y tono', 'Cómo habla la marca; palabras que sí y que no.'], ['oferta', 'Oferta y eventos del mes', 'Platos, promos, fechas fuertes.'], ['restricciones', 'Restricciones', 'Lo que no se puede mostrar o prometer; permisos de personas en el material.'], ['kpis', 'Objetivos y KPIs', 'Una línea por indicador: indicador | línea base | meta del mes | fuente. Ej.: Reservas por WhatsApp | 0 | 30 | WhatsApp'], ['metricas', 'Cómo se mide', 'Fuentes: Meta Business Suite, UTM, WhatsApp, reservas, cupones.']];
const REQ = ['giro', 'objetivo', 'publico', 'voz', 'kpis'];
const LIN = ['a', 'b', 'c'];
const lineaTxt = (b) => (b?.linea_elegida ? b['linea_' + b.linea_elegida] || '' : '');
const lineaOk = (b) => lineaTxt(b).trim().length >= 20;

// ---------- datos ----------
const lread = () => { try { return JSON.parse(localStorage.getItem(LK)) || {}; } catch { return {}; } };
const lwrite = (d) => { try { localStorage.setItem(LK, JSON.stringify(d)); } catch {} };
const T = (t) => `ctl_inc_${t}`;
const store = {
  async load() {
    if (!D.isLive()) { const d = lread(); return Object.fromEntries(TB.map((t) => [t, d[t] || []])); }
    const out = {}; await Promise.all(TB.map(async (t) => { out[t] = await D.dbList(T(t), ORDER[t]); })); return out;
  },
  async save(t, row) {
    const r = { ...row }; const now = new Date().toISOString();
    if (!D.isLive()) { const d = lread(); d[t] ||= []; const key = t === 'briefs' ? 'client_id' : 'id'; r.created_at ||= now; const i = d[t].findIndex((x) => x[key] === r[key]); i >= 0 ? (d[t][i] = { ...d[t][i], ...r }) : d[t].push(r); lwrite(d); return r; }
    delete r.created_at; const res = await D.dbUpsert(T(t), r, t === 'briefs' ? 'client_id' : ''); return Array.isArray(res) ? res[0] : res;
  },
  async remove(t, id) {
    if (!D.isLive()) { const d = lread(); d[t] = (d[t] || []).filter((x) => x.id !== id); lwrite(d); return; }
    await D.dbDelete(T(t), `id=eq.${id}`);
  },
};

// ---------- estado ----------
const st = { sub: 'guia', client: '', month: '', data: null, missing: false, err: '', as: 'dani', busy: false };
let ctx = null, host = null;
const $ = (s) => host.querySelector(s);
const who = () => {
  if (!D.isLive()) return st.as;
  const e = (D.currentUser() || '').toLowerCase();
  return e.includes('dani') ? 'dani' : e.includes('juan') ? 'juan' : '';
};
const whoName = (w) => ({ dani: 'Daniel', juan: 'Juan' }[w] || D.currentUser() || 'Local');
const clients = () => ctx.db().clients;
const cl = () => clients().find((c) => c.id === st.client);
const rows = (t) => (st.data?.[t] || []).filter((r) => r.client_id === st.client);
const brief = () => (st.data?.briefs || []).find((b) => b.client_id === st.client) || null;
const briefOk = (b) => !!b && REQ.every((k) => String(b[k] || '').trim().length >= 8) && lineaOk(b);
const approved = (b) => !!b && !!b.approved_dani && !!b.approved_juan;
const num = (v) => Number(v) || 0;
const f2 = (n) => (Math.round(n * 100) / 100).toLocaleString('es', { maximumFractionDigits: 2 });
const monthList = () => { const cur = ctx.localDate().slice(0, 7), s = new Set([cur, addM(cur, 1), ...(st.data?.credits || []).map((c) => c.month), ...ctx.db().content.map((c) => c.publish_on.slice(0, 7))]); return [...s].sort().reverse(); };
const addM = (m, n) => { const d = new Date(`${m}-01T12:00:00`); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7); };

// ---------- vistas ----------
const pill = (t, tone = '') => `<span class="pill ${tone}">${ctx.esc(t)}</span>`;
const gateChip = (b) => (approved(b) ? pill('Brief aprobado', 'ok') : b?.approved_dani || b?.approved_juan ? pill(`Falta ${b.approved_dani ? 'Juan' : 'Daniel'}`, 'warn') : briefOk(b) ? pill('Listo para aprobar', 'info') : pill('Brief sin completar', 'bad'));


function vGuia() {
  const e = ctx.esc, b = brief(), m = st.month, r = reserve(st.client, m);
  const pcs = ctx.db().content.filter((c) => c.client_id === st.client && c.publish_on.startsWith(m));
  const full = (k) => String(b?.[k] || '').trim().length >= 8;
  const steps = [
    ['Brief desde la propuesta', !!b && REQ.slice(0, 4).some((k) => full(k)), 'brief', 'En Brief estratégico: «Copiar pedido: brief desde la propuesta», pégalo en Claude con la propuesta del cliente en PDF y pega la respuesta en «Pegar brief». Revisa los [CONFIRMAR] y guarda.'],
    ['Brief completo', REQ.slice(0, 4).every(full), 'brief', 'Giro, objetivo, público y voz con al menos una frase cada uno. Completa lo que dijo [CONFIRMAR].'],
    ['Objetivos y KPIs', full('kpis'), 'brief', 'Una línea por indicador: indicador | línea base | meta | fuente. Si falta, «Copiar pedido: objetivos y KPIs».'],
    ['3 líneas gráficas cargadas', !!(b?.linea_a && b?.linea_b && b?.linea_c), 'brief', '«Copiar pedido: 3 líneas gráficas», pégalo en Claude y pega la respuesta en «Cargar las 3 opciones».'],
    ['Línea gráfica elegida', lineaOk(b), 'brief', 'Daniel y Juan eligen una con «Elegir esta».'],
    ['Brief aprobado por Daniel y Juan', approved(b), 'brief', 'Cada uno aprueba desde su sesión. Sin esto no se reparte ni se gasta ningún crédito.'],
    ['Material real subido', rows('files').length > 0, 'archivos', 'Logo, fotos y videos reales con su contexto y permiso de uso.'],
    [`Reparto de créditos de ${m}`, r.plan > 0, 'creditos', 'Líneas de tipo «Plan». No gasta nada: solo anota cómo se usará.'],
    [`Calendario de ${m} cargado`, pcs.length > 0, 'calendario', '«Copiar pedido de calendario», pégalo en Claude y carga el CSV en la pestaña Contenido.'],
  ];
  const done = steps.filter((x) => x[1]).length, next = steps.findIndex((x) => !x[1]);
  return `<section class="panel"><div class="ph"><h2>${e(cl().name)} · ${done} de ${steps.length}</h2>${done === steps.length ? pill('Todo listo', 'ok') : pill(`Siguiente: ${steps[next][0]}`, 'warn')}</div>
  <div class="inc-meter"><i class="g" style="width:${(done / steps.length) * 100}%;height:100%;top:0"></i></div>
  <ol class="inc-steps">${steps.map(([t, ok, to, how], i) => `<li class="${ok ? 'ok' : i === next ? 'now' : ''}"><span class="n">${ok ? '✓' : i + 1}</span><div><b>${e(t)}</b><br><small class="muted">${e(how)}</small></div><button class="btn sm ${i === next ? 'primary' : ''}" data-inc="goto:${to}">Ir</button></li>`).join('')}</ol>
  <p class="note"><b>Cómo se usa con Claude:</b> abre un chat por cliente, con el plugin 33r Inc, y pega ahí cada pedido que copie el panel; adjunta los archivos en ese mismo chat. Lo que Claude devuelve se pega de vuelta en el panel. Una persona siempre aprueba y publica en Meta Business Suite.</p></section>`;
}

function vFlujo() {
  const e = ctx.esc;
  const gates = clients().map((c) => { const b = (st.data.briefs || []).find((x) => x.client_id === c.id); return `<li><b>${e(c.name)}</b> ${gateChip(b)}</li>`; }).join('');
  return `<div class="two"><section class="panel"><div class="ph"><h2>El equipo, en cadena</h2></div><ol class="inc-roles">${ROLES.map(([n, d], i) => `<li><span class="n">${i + 1}</span><div><b>${e(n)}</b><br><small class="muted">${e(d)}</small></div></li>`).join('')}</ol>
    <p class="note">Humanos primero: Daniel y Juan aprueban el brief y publican. Los agentes proponen; nada sale sin una persona.</p></section>
  <section class="panel"><div class="ph"><h2>Ciclo del mes</h2></div><ol class="inc-cycle">${CYCLE.map((c) => `<li>${e(c)}</li>`).join('')}</ol>
  <div class="ph" style="margin-top:1.2rem"><h2>Puerta del brief</h2></div>${gates ? `<ul class="plist">${gates}</ul>` : '<p class="muted">Crea los clientes en la pestaña Clientes.</p>'}
  <p class="note">Mientras el brief no esté aprobado por los dos no se reparte ni se gasta ningún crédito de Higgsfield (tope: ${CAP} por cliente al mes).</p></section></div>`;
}

function vBrief() {
  const e = ctx.esc, b = brief() || {}, w = who(), ok = briefOk(b);
  const box = (key, name) => `<div class="inc-ap ${b['approved_' + key] ? 'on' : ''}"><b>${name}</b><small class="muted">${b['approved_' + key] ? 'Aprobó el ' + e(String(b['approved_' + key]).slice(0, 10)) : 'Sin aprobar'}</small>${w === key ? (b['approved_' + key] ? `<button class="btn sm" data-inc="unapprove">Retirar mi aprobación</button>` : `<button class="btn sm primary" data-inc="approve" ${ok ? '' : 'disabled'}>Aprobar como ${name}</button>`) : ''}</div>`;
  return `${!D.isLive() ? `<div class="inc-as">Trabajas como ${[['dani', 'Daniel'], ['juan', 'Juan']].map(([k, n]) => `<button class="chip ${w === k ? 'on' : ''}" data-inc="as:${k}">${n}</button>`).join('')}</div>` : w ? '' : `<p class="banner">Tu correo no es el de Daniel ni el de Juan: puedes ver y editar, pero no aprobar.</p>`}
  <section class="panel" style="margin-bottom:1rem"><div class="ph"><h2>Brief desde la propuesta</h2></div>
  <p class="muted" style="margin:0 0 .8rem">Evita escribir el brief a mano: Claude lo arma leyendo la propuesta del cliente (PDF).</p>
  <div class="acts" style="margin-bottom:.8rem"><button class="btn sm primary" data-inc="copy-brief">Copiar pedido: brief desde la propuesta</button></div>
  <form id="inc-paste" novalidate><label class="wide"><span>Pega aquí lo que devolvió Claude (con los marcadores === GIRO ===, === OBJETIVO ===, …)</span><textarea name="t" rows="3"></textarea></label><p class="err" id="inc-err3"></p><div class="row"><button class="btn sm">Pegar brief</button></div></form>
  <p class="note">Rellena el formulario de abajo sin guardar nada: revisa cada campo, completa lo que diga [CONFIRMAR] y toca «Guardar brief».</p></section>
  <section class="panel"><div class="ph"><h2>Brief estratégico · ${e(cl().name)}</h2>${gateChip(b)}</div>
  <form id="inc-brief" novalidate><div class="grid2">${FIELDS.map(([k, l, h]) => `<label class="wide"><span>${e(l)}${REQ.includes(k) ? ' *' : ''}</span><textarea name="${k}" rows="${k === 'giro' || k === 'objetivo' ? 3 : 2}">${e(b[k] || '')}</textarea><small class="muted">${e(h)}</small></label>`).join('')}
  <label><span>Reels al mes</span><input name="target_reels" type="number" min="0" value="${b.target_reels ?? 8}"></label><label><span>Posts / carruseles al mes</span><input name="target_posts" type="number" min="0" value="${b.target_posts ?? 10}"></label>
  <label><span>Historias al mes</span><input name="target_stories" type="number" min="0" value="${b.target_stories ?? 20}"></label><label><span>Tope de créditos Higgsfield / mes</span><input name="credits_month" type="number" min="0" step="0.5" value="${b.credits_month ?? CAP}"></label></div>
  <p class="err" id="inc-err">${e(st.err)}</p><div class="row"><button class="btn primary">Guardar brief</button></div></form>
  <p class="note">Al guardar un cambio en el contenido del brief, las aprobaciones se reinician: los dos vuelven a aprobar.</p></section>
  <section class="panel" style="margin-top:1rem"><div class="ph"><h2>Línea gráfica · 3 opciones, se elige una</h2>${lineaOk(b) ? pill(`Elegida: opción ${b.linea_elegida.toUpperCase()}`, 'ok') : pill('Sin elegir', 'bad')}</div>
  <div class="acts" style="margin-bottom:1rem"><button class="btn sm primary" data-inc="copy-linea">Copiar pedido: 3 líneas gráficas</button><button class="btn sm" data-inc="copy-kpis">Copiar pedido: objetivos y KPIs</button></div>
  <form id="inc-linea" novalidate><label class="wide"><span>Pega aquí lo que devolvió Claude (con los marcadores === OPCION A ===, B y C)</span><textarea name="t" rows="4"></textarea></label><p class="err" id="inc-err2"></p><div class="row"><button class="btn sm">Cargar las 3 opciones</button></div></form>
  <div class="inc-opts">${LIN.map((k) => `<article class="inc-opt ${b.linea_elegida === k ? 'on' : ''}"><div class="ph"><h2>Opción ${k.toUpperCase()}</h2>${b['linea_' + k] ? `<button class="btn sm ${b.linea_elegida === k ? 'primary' : ''}" data-inc="pick:${k}">${b.linea_elegida === k ? 'Elegida' : 'Elegir esta'}</button>` : ''}</div><pre>${e(b['linea_' + k] || 'Sin cargar.')}</pre></article>`).join('')}</div>
  <p class="note">Antes de producir siempre salen 3 opciones; Daniel y Juan eligen una y esa queda como línea gráfica del cliente. Si se cambia la elegida, las aprobaciones se reinician.</p></section>
  <section class="panel" style="margin-top:1rem"><div class="ph"><h2>Aprobación</h2></div><div class="inc-aps">${box('dani', 'Daniel')}${box('juan', 'Juan')}</div>
  ${ok ? '' : '<p class="note">Para aprobar faltan: giro, objetivo, público, voz y KPIs (mínimo una frase cada uno) y una línea gráfica elegida.</p>'}</section>`;
}

function vCalendario() {
  const e = ctx.esc, b = brief() || {}, m = st.month, pcs = ctx.db().content.filter((c) => c.client_id === st.client && c.publish_on.startsWith(m));
  const n = (f) => pcs.filter((c) => f.includes(c.format)).length, t = (k, d) => (b[k] ?? d);
  const bar = (l, v, goal) => `<li><span class="bl">${l}</span><span class="bt"><i style="width:${Math.min(100, goal ? (v / goal) * 100 : 0)}%;background:var(--ecto)"></i></span><b>${v} / ${goal}</b></li>`;
  return `<div class="bar2"><select data-inc-month aria-label="Mes">${monthList().map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${x}</option>`).join('')}</select><a class="btn" href="#contenido">Abrir Contenido</a><button class="btn" data-inc="copy-prev">Copiar pedido: previsualización</button><button class="btn primary" data-inc="copy-cal">Copiar pedido de calendario</button></div>
  <section class="panel"><div class="ph"><h2>Contrato del mes · ${e(cl().name)}</h2>${gateChip(b)}</div><ul class="bars">${bar('Reels', n(['reel']), t('target_reels', 8))}${bar('Posts y carruseles', n(['post', 'carrusel']), t('target_posts', 10))}${bar('Historias', n(['historia']), t('target_stories', 20))}</ul>
  <p class="note">Cuenta las piezas del cliente cargadas en la pestaña <b>Contenido</b> para ${e(m)}. Cada pieza del calendario debe decir qué dato o prueba la respalda (70% probado, 20% variantes, 10% experimentos).</p></section>
  <section class="panel" style="margin-top:1rem"><div class="ph"><h2>Piezas de ${e(m)}</h2></div>${pcs.length ? `<ul class="plist">${pcs.sort((a, c) => a.publish_on.localeCompare(c.publish_on)).map((c) => `<li>${pill(c.status, c.status === 'publicado' ? 'ok' : c.status === 'aprobado' ? 'warn' : 'info')} <b>${e(c.publish_on.slice(5))}</b> · ${e(c.format || '')} · ${e(c.title)}</li>`).join('')}</ul>` : '<p class="muted">Aún no hay piezas. Copia el pedido, pégalo en Claude con el plugin y pega aquí el calendario (pestaña Contenido).</p>'}</section>`;
}

function vLab() {
  const e = ctx.esc, ts = rows('tests');
  const sel = (l, cur, name, extra = '') => `<select ${name} ${extra}>${l.map(([v, t]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  return `<section class="panel"><div class="ph"><h2>Nueva hipótesis</h2></div><form id="inc-test" novalidate><div class="grid2"><label class="wide"><span>Hipótesis</span><input name="hypothesis" placeholder="Los reels con el plato en los primeros 2 s retienen más"></label><label><span>Única variable que cambia</span><input name="variable" placeholder="Primer plano del plato"></label><label><span>Inicio</span><input name="started_on" type="date" value="${ctx.localDate()}"></label></div><p class="err" id="inc-err">${e(st.err)}</p><div class="row"><button class="btn primary">Agregar</button></div></form></section>
  <section style="margin-top:1rem">${ts.length ? ts.map((t) => `<article class="panel inc-test" data-tid="${t.id}"><div class="ph"><h2>${e(t.hypothesis)}</h2>${pill(lab(TST, t.status), t.status === 'leido' ? 'ok' : t.status === 'corriendo' ? 'warn' : 'info')}</div><p class="muted">Variable: ${e(t.variable || '—')} · desde ${e(t.started_on || '—')}</p>
    <div class="grid2"><label><span>Estado</span>${sel(TST, t.status, 'name="status"')}</label><label><span>Confianza</span><select name="confidence"><option value="">—</option>${['baja', 'media', 'alta'].map((c) => `<option ${c === t.confidence ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label class="wide"><span>Resultado (qué se vio)</span><textarea name="result" rows="2">${e(t.result || '')}</textarea></label><label class="wide"><span>Decisión (qué hacemos ahora)</span><input name="decision" value="${e(t.decision || '')}"></label></div>
    <div class="row"><button class="btn sm danger" data-inc="del-test:${t.id}">Borrar</button><button class="btn sm primary" data-inc="save-test:${t.id}">Guardar</button></div></article>`).join('') : '<div class="empty"><p>Aún no hay pruebas. Una hipótesis, una variable, una lectura semanal.</p></div>'}</section>
  <p class="note"><b>Honestidad estadística:</b> con cuentas pequeñas los resultados son orientativos. Nada pasa a «alta» confianza con menos de 3 repeticiones parecidas.</p>`;
}

function vArchivos() {
  const e = ctx.esc, fs = rows('files'), rq = rows('requests');
  return `<section class="panel"><div class="ph"><h2>Subir material · ${e(cl().name)}</h2></div>${D.isLive() ? '' : '<p class="banner">Modo local: aquí solo puedes registrar enlaces. Para subir archivos conecta Supabase.</p>'}
  <form id="inc-file" novalidate><div class="grid2"><label><span>Tipo</span><select name="kind">${FKINDS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><label><span>Pedido relacionado (opcional)</span><select name="request_id"><option value="">—</option>${rq.map((r) => `<option value="${r.id}">${e(r.title)}</option>`).join('')}</select></label>
  ${D.isLive() ? '<label class="wide"><span>Archivos (máx. 50 MB cada uno)</span><input name="files" type="file" multiple accept="image/*,video/*,application/pdf,.csv,.xlsx"></label>' : ''}<label class="wide"><span>…o enlace (videos pesados, carpeta compartida)</span><input name="url" type="url" placeholder="https://"></label>
  <label class="wide"><span>Contexto: qué es, de cuándo, quién aparece y si dio permiso de uso</span><textarea name="context" rows="2"></textarea></label></div><p class="err" id="inc-err">${e(st.err)}</p><div class="row"><button class="btn primary" ${st.busy ? 'disabled' : ''}>${st.busy ? 'Subiendo…' : 'Subir'}</button></div></form></section>
  <section style="margin-top:1rem">${fs.length ? `<div class="tbl"><table><thead><tr><th>Archivo</th><th>Tipo</th><th>Contexto</th><th>Subió</th><th></th></tr></thead><tbody>${fs.map((f) => `<tr><td><b>${e(f.name)}</b><br><small class="muted">${e(String(f.created_at || '').slice(0, 10))}${f.size_bytes ? ` · ${f2(f.size_bytes / 1048576)} MB` : ''}</small></td><td>${e(lab(FKINDS, f.kind))}</td><td>${e(f.context || '')}</td><td>${e(f.uploaded_by || '')}</td><td><div class="act"><button class="btn sm" data-inc="open:${f.id}">Abrir</button><button class="btn sm danger" data-inc="del-file:${f.id}">Borrar</button></div></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><p>Todavía no hay archivos de este cliente. Sube fotos y videos reales, logo y manual de marca.</p></div>'}</section>`;
}

const reserve = (cid, m) => { const b = (st.data.briefs || []).find((x) => x.client_id === cid), cap = num(b?.credits_month ?? CAP), cr = (st.data.credits || []).filter((c) => c.client_id === cid && c.month === m); const plan = cr.filter((c) => c.kind === 'plan').reduce((s, c) => s + num(c.credits), 0), spent = cr.filter((c) => c.kind === 'gasto').reduce((s, c) => s + num(c.credits), 0); return { cap, plan, spent, left: cap - spent, free: cap - plan }; };

function vPedidos() {
  const e = ctx.esc, rq = rows('requests'), r = reserve(st.client, ctx.localDate().slice(0, 7));
  const card = (x) => `<article class="inc-card"><b>${e(x.title)}</b><small class="muted">${e(lab(KINDS, x.kind))}${x.credit_cap ? ` · tope ${f2(num(x.credit_cap))} cr.` : ''} · ${e(x.requested_by || '')}</small>${x.detail ? `<p>${e(x.detail)}</p>` : ''}${x.delivered_note ? `<p class="muted">Entrega: ${e(x.delivered_note)}</p>` : ''}<div class="acts"><select class="stsel" data-inc-st="${x.id}">${RST.map(([v, l]) => `<option value="${v}" ${v === x.status ? 'selected' : ''}>${l}</option>`).join('')}</select><button class="btn sm" data-inc="copy-req:${x.id}">Copiar pedido</button><button class="btn sm danger" data-inc="del-req:${x.id}">Borrar</button></div></article>`;
  return `<section class="panel"><div class="ph"><h2>Nuevo pedido · ${e(cl().name)}</h2></div><form id="inc-req" novalidate><div class="grid2"><label><span>Tipo</span><select name="kind">${KINDS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label><label><span>Tope de créditos (producción especial)</span><input name="credit_cap" inputmode="decimal" placeholder="3"></label>
  <label class="wide"><span>Qué necesitas</span><input name="title" placeholder="Imagen propuesta para el menú de verano"></label><label class="wide"><span>Detalle</span><textarea name="detail" rows="3"></textarea></label></div>
  <p class="note">Reserva libre este mes: <b>${f2(r.cap - r.plan)} créditos</b> (tope ${f2(r.cap)}). Una producción especial se cotiza antes de generar y el tope es un límite duro; si pasa de la reserva, la aprueban Daniel o Juan.</p>
  <p class="err" id="inc-err">${e(st.err)}</p><div class="row"><button class="btn primary">Crear pedido</button></div></form></section>
  <div class="inc-kan">${['nuevo', 'en_curso', 'entregado'].map((s) => `<section class="panel"><div class="ph"><h2>${lab(RST, s)}</h2>${pill(String(rq.filter((x) => x.status === s).length))}</div>${rq.filter((x) => x.status === s).map(card).join('') || '<p class="muted">—</p>'}</section>`).join('')}</div>`;
}

function vCreditos() {
  const e = ctx.esc, m = st.month, b = brief(), r = reserve(st.client, m), lines = rows('credits').filter((c) => c.month === m), ok = approved(b);
  const pct = (v) => Math.min(100, r.cap ? (v / r.cap) * 100 : 0);
  return `<div class="bar2"><select data-inc-month aria-label="Mes">${monthList().map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
  ${ok ? '' : `<p class="banner">${e(cl().name)}: el brief aún no está aprobado por Daniel y Juan. No se reparte ni se gasta nada hasta entonces (un gasto urgente se puede registrar marcándolo «sin objetivo»).</p>`}
  <div class="kpis"><div class="kpi"><span class="tag">Tope del mes</span><b>${f2(r.cap)}</b><small>créditos de Higgsfield</small></div><div class="kpi"><span class="tag">Repartido (plan)</span><b>${f2(r.plan)}</b><small>Sin repartir: ${f2(r.cap - r.plan)}</small></div><div class="kpi ${r.left < 0 ? 'bad' : ''}"><span class="tag">Gastado</span><b>${f2(r.spent)}</b><small>Queda del tope: ${f2(r.left)}</small></div></div>
  <section class="panel"><div class="ph"><h2>Uso del tope</h2></div><div class="inc-meter"><i class="p" style="width:${pct(r.plan)}%"></i><i class="g" style="width:${pct(r.spent)}%"></i></div><small class="muted">Plan (tenue) y gasto real (brillante).</small></section>
  <section class="panel" style="margin-top:1rem"><div class="ph"><h2>Agregar línea</h2></div><form id="inc-cr" novalidate><div class="grid2"><label><span>Tipo</span><select name="kind"><option value="plan">Plan (reparto)</option><option value="gasto">Gasto real</option></select></label><label><span>Créditos</span><input name="credits" inputmode="decimal" placeholder="1.25"></label><label class="wide"><span>Concepto</span><input name="concept" placeholder="4 clips MAGI-2 de 5 s"></label>
  <label class="wide chk"><input type="checkbox" name="no_objective"> Gasto sin brief aprobado (queda marcado)</label></div><p class="err" id="inc-err">${e(st.err)}</p><div class="row"><button class="btn primary">Agregar</button></div></form></section>
  <section style="margin-top:1rem">${lines.length ? `<div class="tbl"><table><thead><tr><th>Tipo</th><th>Concepto</th><th class="r">Créditos</th><th>Quién</th><th></th></tr></thead><tbody>${lines.map((c) => `<tr><td>${pill(c.kind === 'plan' ? 'Plan' : 'Gasto', c.kind === 'plan' ? 'info' : 'warn')}${c.no_objective ? ' ' + pill('sin objetivo', 'bad') : ''}</td><td>${e(c.concept)}</td><td class="r n">${f2(num(c.credits))}</td><td>${e(c.by_user || '')}</td><td><button class="btn sm danger" data-inc="del-cr:${c.id}">Borrar</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><p>Sin líneas este mes.</p></div>'}</section>
  <p class="note">Referencias (cotizadas con Higgsfield): imagen 1k alta 1,25 · imagen 2k 2 · clip de 5 s: MAGI-2 1080p 12,5 · Seedance 480p 15 · Grok 720p 22,5 · Seedance 720p 35. Cotizar no gasta créditos.</p>`;
}

const VIEW = { guia: vGuia, flujo: vFlujo, brief: vBrief, calendario: vCalendario, lab: vLab, archivos: vArchivos, pedidos: vPedidos, creditos: vCreditos };

function draw() {
  const e = ctx.esc;
  if (st.missing) { host.innerHTML = `<p class="banner err" role="alert">Faltan las tablas de 33r Inc en Supabase: ejecuta <code>supabase/inc.sql</code> en el SQL editor del proyecto del panel y recarga.</p>`; return; }
  if (!st.data) { host.innerHTML = '<p class="muted">Cargando 33r Inc…</p>'; return; }
  const cs = clients();
  const head = `<nav class="inc-subs" aria-label="33r Inc">${SUBS.map(([k, l]) => `<button class="${k === st.sub ? 'on' : ''}" data-inc="sub:${k}">${l}</button>`).join('')}</nav>`;
  if (!cs.length) { host.innerHTML = `${head}<div class="empty"><p>Primero crea los clientes (Beer Garden y Belén Álvarez) en la pestaña Clientes.</p><a class="btn primary" href="#clientes">Ir a Clientes</a></div>`; return; }
  if (!cl()) st.client = (cs.find((c) => /beer|ficoa/i.test(c.name)) || cs[0]).id;
  const pick = st.sub === 'flujo' ? '' : `<div class="bar2"><select data-inc-client aria-label="Cliente">${cs.map((c) => `<option value="${c.id}" ${c.id === st.client ? 'selected' : ''}>${e(c.name)}</option>`).join('')}</select>${gateChip(brief())}</div>`;
  host.innerHTML = `${head}${pick}${VIEW[st.sub]()}`;
}

// ---------- pedidos para Claude ----------
const briefBlock = (b) => FIELDS.map(([k, l]) => `${l}: ${(b?.[k] || '—').toString().replace(/\n+/g, ' ')}`).join('\n');
const fileBlock = () => rows('files').map((f) => `- ${f.name} (${lab(FKINDS, f.kind)})${f.context ? ' — ' + f.context : ''}${/^https?:/.test(f.path) ? ' — ' + f.path : ''}`).join('\n') || '- (ninguno todavía)';
function packet(title, body) {
  const c = cl(), b = brief(), r = reserve(c.id, ctx.localDate().slice(0, 7));
  return `33r Inc · ${title}\n\nCLIENTE: ${c.name} (${[c.city, c.country].filter(Boolean).join(', ')}) · ${c.industry || ''}\nBRIEF ${approved(b) ? 'APROBADO por Daniel y Juan' : 'SIN APROBAR (no produzcas con Higgsfield)'}:\n${briefBlock(b)}\nLÍNEA GRÁFICA: ${lineaOk(b) ? 'ELEGIDA (opción ' + b.linea_elegida.toUpperCase() + '):\n' + lineaTxt(b) : 'NO ELEGIDA → solo genera las 3 opciones; no produzcas piezas'}
CONTRATO DEL MES: ${b?.target_reels ?? 8} reels, ${b?.target_posts ?? 10} posts/carruseles, ${b?.target_stories ?? 20}+ historias\nCRÉDITOS HIGGSFIELD: tope ${f2(r.cap)}, repartido ${f2(r.plan)}, gastado ${f2(r.spent)}, queda ${f2(r.left)}\n\n${body}\n\nARCHIVOS (adjúntalos en el chat):\n${fileBlock()}\n\nMÉTRICAS: (pega aquí la exportación semanal de Meta Business Suite)\n\nREGLAS: cada pieza debe decir qué dato o prueba la respalda; nada de Higgsfield sin brief aprobado y sin reparto; cotiza antes de generar; una persona aprueba y publica en Meta Business Suite.`;
}

// ---------- acciones ----------
const fail = (x) => { const m = String(x?.message || x); return /does not exist|Could not find|404/i.test(m) ? 'Faltan las tablas: ejecuta supabase/inc.sql.' : m.slice(0, 200); };
async function act(a) {
  const [k, arg] = a.split(/:(.*)/s); const me = whoName(who());
  if (k === 'sub') { st.sub = arg; st.err = ''; return draw(); }
  if (k === 'as') { st.as = arg; return draw(); }
  if (k === 'approve' || k === 'unapprove') {
    const w = who(), b = brief(); if (!w || !b) return; const on = k === 'approve';
    await store.save('briefs', { ...b, ['approved_' + w]: on ? new Date().toISOString() : null, updated_at: new Date().toISOString(), updated_by: me }); await reload(); return ctx.toast(on ? 'Aprobación registrada' : 'Aprobación retirada');
  }
  if (k === 'goto') { st.sub = arg; st.err = ''; return draw(); }
  if (k === 'copy-brief') return ctx.copyText(packet('brief desde la propuesta', 'PEDIDO: Marca + Estratega. Te adjunto la propuesta del cliente (PDF). Entrega el brief en el formato de references/brief-desde-propuesta.md, con los marcadores === GIRO ===, === OBJETIVO ===, === PUBLICO ===, === VOZ ===, === OFERTA ===, === RESTRICCIONES ===, === KPIS ===, === METRICAS === y === CONTRATO ===. Usa solo lo que dice la propuesta; lo que falte, [CONFIRMAR]. No generes nada con Higgsfield.'), 'Pedido copiado: pégalo en Claude junto con la propuesta en PDF');
  if (k === 'pick') { const b = brief(); await store.save('briefs', { ...b, linea_elegida: arg, approved_dani: null, approved_juan: null, updated_at: new Date().toISOString(), updated_by: me }); await reload(); return ctx.toast(`Opción ${arg.toUpperCase()} elegida · las aprobaciones se reinician`); }
  if (k === 'copy-linea') return ctx.copyText(packet('línea gráfica (3 opciones)', 'PEDIDO: rol Marca + Visual. Entrega 3 opciones de línea gráfica (A, B y C) para este cliente, con los marcadores === OPCION A ===, === OPCION B === y === OPCION C ===. No produzcas piezas hasta que Daniel y Juan elijan una.'), 'Pedido copiado: pégalo en Claude con el plugin 33r Inc');
  if (k === 'copy-kpis') return ctx.copyText(packet('objetivos y KPIs', 'PEDIDO: Analista + Estratega. Propón el objetivo único y 3 a 5 KPIs con el formato «indicador | línea base | meta del mes | fuente», más la forma de medir cada uno (Meta Business Suite, UTM, WhatsApp, reservas, cupones). No inventes líneas base: si no hay dato, escribe «sin dato, medir el mes 1».'), 'Pedido copiado: pégalo en Claude con el plugin 33r Inc');
  if (k === 'copy-prev') {
    const pcs = ctx.db().content.filter((c) => c.client_id === st.client && c.publish_on.startsWith(st.month)).sort((a, b) => a.publish_on.localeCompare(b.publish_on));
    if (!pcs.length) return ctx.toast('Aún no hay piezas este mes: pide primero el calendario');
    const lines = pcs.map((c) => `${c.publish_on} | ${c.format} | ${c.title} | copy: ${(c.copy || '').replace(/\n+/g, ' / ')} | visual: ${(c.visual || '').replace(/\n+/g, ' / ')} | ${c.notes || ''}`).join('\n');
    return ctx.copyText(packet(`previsualización del calendario ${st.month}`, `PEDIDO: Visual. Arma la previsualización del calendario de ${st.month} (maqueta HTML sin IA y sin créditos, según references/previsualizacion-calendario.md) con la línea gráfica elegida. Piezas del mes (fecha | formato | título | copy | visual | respaldo):\n${lines}\n\nEntrégame el archivo .html.`), 'Pedido copiado: pégalo en el chat de este cliente');
  }
  if (k === 'copy-cal') return ctx.copyText(packet(`calendario ${st.month}`, `PEDIDO: Estratega + Creador + Visual + Revisor. Arma el calendario de ${st.month} con el libro de lo que funciona (70/20/10). Devuelve un bloque CSV para la pestaña Contenido: fecha, canal, formato, título, copy, visual, hashtags y la razón/dato que respalda cada pieza.`), 'Pedido copiado: pégalo en Claude con el plugin 33r Inc');
  if (k === 'copy-req') { const x = st.data.requests.find((r) => r.id === arg); return ctx.copyText(packet(`pedido: ${x.title}`, `PEDIDO (${lab(KINDS, x.kind)}): ${x.title}\nDetalle: ${x.detail || '—'}\n${x.credit_cap ? `TOPE DE CRÉDITOS PARA ESTE PEDIDO: ${f2(num(x.credit_cap))} (cotiza primero; no pases del tope)` : ''}`), 'Pedido copiado'); }
  if (k === 'del-req' || k === 'del-test' || k === 'del-cr' || k === 'del-file') {
    if (!(await ctx.confirmBox('¿Borrar este registro?'))) return; const t = { 'del-req': 'requests', 'del-test': 'tests', 'del-cr': 'credits', 'del-file': 'files' }[k];
    if (t === 'files') { const f = st.data.files.find((x) => x.id === arg); if (f && !/^https?:/.test(f.path) && D.isLive()) await D.incRemoveFile(f.path); }
    await store.remove(t, arg); return reload();
  }
  if (k === 'open') { const f = st.data.files.find((x) => x.id === arg); const url = /^https?:/.test(f.path) ? f.path : await D.incSign(f.path); window.open(url, '_blank', 'noopener'); return; }
  if (k === 'save-test') {
    const el = host.querySelector(`[data-tid="${arg}"]`), t = st.data.tests.find((x) => x.id === arg), v = (n) => el.querySelector(`[name=${n}]`).value;
    await store.save('tests', { ...t, status: v('status'), confidence: v('confidence') || null, result: v('result'), decision: v('decision') }); await reload(); return ctx.toast('Prueba guardada');
  }
}
const showErr = (m) => { st.err = m; const el = host.querySelector('#inc-err'); if (el) el.textContent = m; };
async function reload() { st.data = await store.load(); st.err = ''; draw(); }

async function onSubmit(ev) {
  const f = ev.target, id = f.id; if (!id?.startsWith('inc-')) return; ev.preventDefault(); const fd = new FormData(f), me = whoName(who()), s = (n) => String(fd.get(n) || '').trim();
  try {
    if (id === 'inc-brief') {
      const old = brief() || {}, nb = { ...old, client_id: st.client, updated_at: new Date().toISOString(), updated_by: me };
      for (const [k] of FIELDS) nb[k] = s(k); for (const k of ['target_reels', 'target_posts', 'target_stories']) nb[k] = Math.max(0, parseInt(s(k), 10) || 0); nb.credits_month = Math.max(0, num(s('credits_month')));
      if (FIELDS.some(([k]) => (old[k] || '') !== nb[k]) && (old.giro || old.objetivo)) { nb.approved_dani = null; nb.approved_juan = null; }
      await store.save('briefs', nb); await reload(); return ctx.toast('Brief guardado');
    }
    if (id === 'inc-paste') {
      const parts = s('t').split(/^[ \t]*={2,}\s*([A-ZÁÉÍÓÚÑa-záéíóúñ_ ]+?)\s*={2,}[ \t]*$/m), got = {}, MAP = { GIRO: 'giro', OBJETIVO: 'objetivo', PUBLICO: 'publico', VOZ: 'voz', OFERTA: 'oferta', RESTRICCIONES: 'restricciones', KPIS: 'kpis', KPI: 'kpis', METRICAS: 'metricas', CONTRATO: 'contrato' };
      for (let i = 1; i < parts.length; i += 2) { const k = MAP[parts[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim()]; if (k) got[k] = parts[i + 1].trim(); }
      const el = host.querySelector('#inc-err3');
      if (!got.giro && !got.objetivo) { if (el) el.textContent = 'No encontré los marcadores === GIRO ===, === OBJETIVO ===, …'; return; }
      const form = host.querySelector('#inc-brief'); let n = 0;
      for (const k of ['giro', 'objetivo', 'publico', 'voz', 'oferta', 'restricciones', 'kpis', 'metricas']) if (got[k] && form.elements[k]) { form.elements[k].value = got[k]; n++; }
      if (got.contrato) for (const [src, dst] of [[/reels?\D{0,12}(\d+)/i, 'target_reels'], [/posts?\D{0,12}(\d+)/i, 'target_posts'], [/historias?\D{0,12}(\d+)/i, 'target_stories'], [/cr[eé]ditos?\D{0,12}(\d+(?:[.,]\d+)?)/i, 'credits_month']]) { const mm = got.contrato.match(src); if (mm && form.elements[dst]) form.elements[dst].value = mm[1].replace(',', '.'); }
      if (el) el.textContent = ''; ctx.toast(`${n} campos rellenados: revisa y toca «Guardar brief»`); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); return;
    }
    if (id === 'inc-linea') {
      const txt = s('t'), parts = txt.split(/={2,}\s*OPCI[ÓO]N\s*([ABC])\s*={2,}/i); const got = {};
      for (let i = 1; i < parts.length; i += 2) got[parts[i].toLowerCase()] = parts[i + 1].trim();
      if (!LIN.every((k) => got[k])) { const el = host.querySelector('#inc-err2'); if (el) el.textContent = 'No encontré las 3 opciones: faltan los marcadores === OPCION A ===, B y C.'; return; }
      const b = brief() || { client_id: st.client }; await store.save('briefs', { ...b, client_id: st.client, linea_a: got.a, linea_b: got.b, linea_c: got.c, linea_elegida: null, approved_dani: null, approved_juan: null, updated_at: new Date().toISOString(), updated_by: me }); await reload(); return ctx.toast('3 opciones cargadas: elige una');
    }
    if (id === 'inc-test') { if (!s('hypothesis')) return showErr('Escribe la hipótesis.'); await store.save('tests', { id: ctx.newId(), client_id: st.client, hypothesis: s('hypothesis'), variable: s('variable'), started_on: s('started_on') || null, status: 'idea', created_by: me }); return reload(); }
    if (id === 'inc-req') {
      const kind = s('kind'), cap = num(s('credit_cap').replace(',', '.')); if (!s('title')) return showErr('Falta qué necesitas.');
      if (kind === 'produccion_especial' && cap <= 0) return showErr('Una producción especial necesita un tope de créditos mayor a 0.');
      await store.save('requests', { id: ctx.newId(), client_id: st.client, kind, title: s('title'), detail: s('detail'), credit_cap: kind === 'produccion_especial' ? cap : null, status: 'nuevo', requested_by: me }); await reload(); return ctx.toast('Pedido creado');
    }
    if (id === 'inc-cr') {
      const kind = s('kind'), cr = num(s('credits').replace(',', '.')), no = fd.get('no_objective') === 'on', b = brief();
      if (!s('concept') || cr <= 0) return showErr('Pon concepto y créditos.');
      if (kind === 'plan' && !approved(b)) return showErr('El reparto solo existe cuando Daniel y Juan aprueban el brief.');
      if (kind === 'gasto' && !approved(b) && !no) return showErr('Brief sin aprobar: marca «sin brief aprobado» si el gasto es urgente.');
      const r = reserve(st.client, st.month), next = kind === 'plan' ? r.plan + cr : r.spent + cr;
      if (next > r.cap && !(await ctx.confirmBox(`Esto pasa el tope de ${f2(r.cap)} créditos (quedaría en ${f2(next)}). ¿Continuar?`))) return;
      await store.save('credits', { id: ctx.newId(), client_id: st.client, month: st.month, kind, concept: s('concept'), credits: cr, no_objective: kind === 'gasto' && !approved(b), by_user: me }); return reload();
    }
    if (id === 'inc-file') {
      const files = [...(f.querySelector('[name=files]')?.files || [])], url = s('url'); if (!files.length && !/^https?:\/\//.test(url)) return showErr('Elige archivos o pega un enlace https.');
      if (files.some((x) => x.size > 50 * 1048576)) return showErr('Un archivo pasa de 50 MB: súbelo a una carpeta compartida y pega el enlace.');
      st.busy = true; st.err = ''; draw();
      try {
        for (const file of files) { const path = await D.incUpload(file, st.client); await store.save('files', { id: ctx.newId(), client_id: st.client, request_id: s('request_id') || null, name: file.name, path, mime: file.type, size_bytes: file.size, kind: s('kind'), context: s('context'), uploaded_by: me }); }
        if (url) await store.save('files', { id: ctx.newId(), client_id: st.client, request_id: s('request_id') || null, name: url.replace(/^https?:\/\//, '').slice(0, 80), path: url, kind: s('kind'), context: s('context'), uploaded_by: me });
      } finally { st.busy = false; }
      await reload(); return ctx.toast('Material guardado');
    }
  } catch (x) { st.busy = false; showErr(fail(x)); }
}

/** Monta la pestaña en `el`. `c` = utilidades del panel (db, esc, toast, copyText, localDate, newId, confirmBox). */
export async function mountInc(el, c) {
  ctx = c; host = el;
  if (!host._inc) {
    host._inc = true;
    host.addEventListener('click', (e) => { const t = e.target.closest('[data-inc]'); if (t && !t.disabled) { e.preventDefault(); act(t.dataset.inc).catch((x) => { st.err = fail(x); draw(); }); } });
    host.addEventListener('submit', onSubmit);
    host.addEventListener('change', async (e) => {
      const t = e.target;
      if (t.matches('[data-inc-client]')) { st.client = t.value; st.err = ''; return draw(); }
      if (t.matches('[data-inc-month]')) { st.month = t.value; return draw(); }
      if (t.matches('[data-inc-st]')) { try { const r = st.data.requests.find((x) => x.id === t.dataset.incSt); await store.save('requests', { ...r, status: t.value }); await reload(); } catch (x) { st.err = fail(x); draw(); } }
    });
  }
  st.month ||= ctx.localDate().slice(0, 7);
  if (!st.data) { draw(); try { st.data = await store.load(); st.missing = false; } catch (x) { if (/does not exist|Could not find|404/i.test(String(x.message))) st.missing = true; else { host.innerHTML = `<p class="banner err" role="alert">${ctx.esc(fail(x))}</p>`; return; } } }
  draw();
}
