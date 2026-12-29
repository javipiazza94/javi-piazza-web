// Hermes Cockpit: mapa animado y demostraciones de /hermes-cockpit
const $ = id => document.getElementById(id);
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';

function el(tag, props = {}, ...hijos) {
  const e = document.createElement(tag);
  Object.assign(e, props);
  e.append(...hijos);
  return e;
}
// Grupo de botones con uno solo pulsado
function opciones(cont, items, alElegir, inicial = 0) {
  const bs = items.map((t, i) => {
    const b = el('button', { className: 'chip', type: 'button', textContent: t });
    b.addEventListener('click', () => { marcar(i); alElegir(i, true); });
    cont.append(b);
    return b;
  });
  function marcar(i) { bs.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); }
  marcar(inicial);
  return i => marcar(i);
}

/* ---------- Mapa ---------- */
const nodos = {
  movil: [0, 0, 'Móvil'], web: [1, 0, 'Panel|web'], reloj: [2, 0, 'Reloj'], salida: [3, 0, 'Vídeo|listo'],
  hermes: [0, 1, 'Hermes'], api: [1, 1, 'API'], mem: [2, 1, 'Memoria'], equipo: [3, 1, 'Otros|agentes'],
  verif: [0, 2, 'Pruebas'], front: [1, 2, 'Control|de datos'], omni: [2, 2, 'Pasarela'], nube: [3, 2, 'Modelos|de nube'],
  rag: [0, 3, 'Archivos'], gpu: [1, 3, 'Modelos|locales']
};
const vias = {
  'movil-hermes': [], 'web-api': [], 'api-hermes': [], 'hermes-verif': [], 'api-front': [], 'front-rag': [], 'rag-gpu': [],
  'front-gpu': [], 'front-omni': [], 'omni-nube': [], 'hermes-gpu': [[.55, 1.5], [.55, 2.2]],
  'reloj-nube': [[2.5, .5], [2.5, 1.5]], 'nube-mem': [], 'mem-web': [], 'reloj-equipo': [], 'equipo-salida': [],
  'equipo-gpu': [['borde', 1.5], ['borde', 2.6], [3, 3]]
};
const rutas = [
  { t: 'Preguntar en el chat', p: [
    ['web', 'Escribo una pregunta', 'Elijo un modelo local y en qué documentos debe buscar.'],
    ['api', 'La recibe el sistema', 'Recupera la conversación anterior.'],
    ['front', 'Se clasifican los datos', 'Mira el mensaje, el historial y los documentos elegidos.'],
    ['rag', 'Busca en los documentos', 'Saca los trozos útiles y los añade como contexto.'],
    ['gpu', 'Responde el modelo local', 'Si no estaba cargado, sale el anterior y entra este.'],
    ['front', 'La respuesta vuelve', 'Llega por trozos, según se va escribiendo.'],
    ['api', 'Se guarda', 'Junto con su clase de datos.'],
    ['web', 'La leo en pantalla', 'Con los documentos que ha usado.']] },
  { t: 'Usar un modelo de nube', p: [
    ['web', 'Cambio el chat a nube', 'Lo decido yo. El sistema no lo hace solo.'],
    ['api', 'Llega la pregunta', 'Con el modelo que he elegido.'],
    ['front', 'Revisa si el dato puede salir', 'Lo personal pasa con aviso a modelos contratados y no pasa a los gratuitos.'],
    ['omni', 'La pasarela elige modelo', 'Prueba varios hasta dar con uno disponible.'],
    ['nube', 'Contesta la nube', 'La respuesta vuelve por el mismo camino.']] },
  { t: 'Preguntar por un cliente', bloqueo: 'omni', p: [
    ['web', 'Pregunto por un dato de cliente', 'El chat tiene que estar en modo local.'],
    ['api', 'Llega la pregunta', 'Con el historial de la conversación.'],
    ['front', 'Se marca como dato de cliente', 'La salida a la nube queda cerrada.'],
    ['rag', 'Busca en sus documentos', 'La búsqueda también corre en el equipo.'],
    ['gpu', 'Responde un modelo local', 'Nada de esto ha salido del portátil.']] },
  { t: 'Escribir desde el móvil', p: [
    ['movil', 'Mando un mensaje', 'Por la aplicación de mensajería.'],
    ['hermes', 'Lo recoge Hermes', 'Si es una orden, busca la acción en la lista cerrada.'],
    ['gpu', 'Contesta un modelo local', 'Uno pequeño, para que tarde poco.'],
    ['hermes', 'Prepara la respuesta', 'Si la acción es delicada, pide confirmación.'],
    ['movil', 'Me llega al móvil', 'El portátil tiene que estar encendido.']] },
  { t: 'Encargar código', p: [
    ['web', 'Describo el encargo', 'Y la prueba que dirá si está bien hecho.'],
    ['api', 'Se lanza el agente', 'En un proceso aparte y con permisos limitados.'],
    ['hermes', 'Hermes trabaja', 'Veo en directo lo que va haciendo.'],
    ['verif', 'Se pasan las pruebas', 'Las ejecuta el Cockpit. El agente no se evalúa a sí mismo.'],
    ['hermes', 'Si fallan, recibe el error', 'Tiene tres rondas como máximo.'],
    ['verif', 'Se comprueba de nuevo', 'Si repite el mismo fallo dos veces, se para.'],
    ['hermes', 'Termina', 'Queda guardado el historial de cada ronda.']] },
  { t: 'Montar un vídeo', p: [
    ['reloj', 'Hay un encargo en la cola', 'Se revisa cada hora.'],
    ['equipo', 'Se abre un agente', 'Trabaja en su propia copia del proyecto.'],
    ['gpu', 'La voz se genera en la gráfica', 'Mientras tanto, nadie más puede usarla.'],
    ['equipo', 'Se monta el vídeo', 'Con comprobaciones de calidad.'],
    ['salida', 'Queda listo para subir', 'Este recorrido está en pruebas.']] },
  { t: 'El repaso de la mañana', p: [
    ['reloj', 'Empieza el día', 'Se resume lo que hicieron los agentes en 24 horas.'],
    ['nube', 'Un modelo propone mejoras', 'Hasta cuatro. No tiene herramientas, así que no puede tocar nada.'],
    ['mem', 'Se ordena la memoria', 'Este paso lo hace un programa, sin modelo.'],
    ['web', 'Lo leo en el panel', 'Cada propuesta trae un texto listo para aplicar.']] }
];
let ruta = 0, paso = 0, jugando = !quieto, tocado = false, visible = true;
let XY = {}, W = 0, anim = null, reloj = null;
const svg = $('mapa');

function s(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  padre.append(e);
  return e;
}
function punto(c, f) {
  const izq = 14, der = 82, alto = W > 520 ? 108 : 86;
  return [c === 'borde' ? W - 5 : izq + c * (W - izq - der) / 3, 16 + f * alto];
}
function camino(a, b) {
  const id = a + '-' + b;
  const directo = id in vias;
  let medio = directo ? vias[id] : [...(vias[b + '-' + a] || [])].reverse();
  return [XY[a], ...medio.map(m => punto(...m)), XY[b]];
}
const d = ps => 'M' + ps.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L');

function dibujar() {
  W = svg.clientWidth;
  if (!W) return;
  const H = punto(0, 3)[1] + 46;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.height = H + 'px';
  svg.replaceChildren();
  for (const k in nodos) XY[k] = punto(nodos[k][0], nodos[k][1]);
  for (const v in vias) s('path', { class: 't', d: d(camino(...v.split('-'))) }, svg);
  const r = rutas[ruta];
  for (let i = 1; i < r.p.length; i++) s('path', { class: 'r', d: d(camino(r.p[i - 1][0], r.p[i][0])) }, svg);
  const enRuta = new Set(r.p.map(x => x[0]));
  for (const k in nodos) {
    const [x, y] = XY[k];
    const g = s('g', { class: enRuta.has(k) ? 'on' : 'off', id: 'n-' + k }, svg);
    s('circle', { class: 'n', cx: x, cy: y, r: 9 }, g);
    const t = s('text', { x: x + 12, y: y + 20 }, g);
    nodos[k][2].split('|').forEach((l, i) => {
      const ts = s('tspan', { x: x + 12, dy: i ? 14 : 0 }, t);
      ts.textContent = l;
    });
  }
  if (r.bloqueo) {
    const [a, b] = [XY.front, XY[r.bloqueo]], x = (a[0] + b[0]) / 2, y = a[1];
    s('path', { class: 'x', d: `M${x - 8} ${y - 8}L${x + 8} ${y + 8}M${x + 8} ${y - 8}L${x - 8} ${y + 8}` }, svg);
  }
  const p = XY[r.p[paso][0]];
  s('circle', { id: 'tren', cx: p[0], cy: p[1], r: 8 }, svg);
  marcarParada();
}
function marcarParada() {
  const r = rutas[ruta], p = r.p[paso];
  svg.querySelectorAll('.now').forEach(e => e.classList.remove('now'));
  $('n-' + p[0])?.classList.add('now');
  $('parada').replaceChildren(el('b', { textContent: p[1] }), el('span', { textContent: p[2] }));
  $('m-n').textContent = `Parada ${paso + 1} de ${r.p.length}`;
  $('m-prev').disabled = paso === 0;
}
function mover(ps, fin) {
  cancelAnimationFrame(anim);
  const tren = $('tren');
  const seg = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]));
  const total = seg.reduce((a, b) => a + b, 0), dur = quieto ? 1 : 350 + total * 2;
  const t0 = performance.now();
  const paso1 = t => {
    let k = Math.min(1, (t - t0) / dur);
    k = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    let q = Math.max(0, k) * total, i = 0;
    while (i < seg.length - 1 && q > seg[i]) q -= seg[i++];
    const f = seg[i] ? Math.min(1, q / seg[i]) : 1;
    tren.setAttribute('cx', ps[i][0] + (ps[i + 1][0] - ps[i][0]) * f);
    tren.setAttribute('cy', ps[i][1] + (ps[i + 1][1] - ps[i][1]) * f);
    if (t - t0 < dur) anim = requestAnimationFrame(paso1); else fin();
  };
  anim = requestAnimationFrame(paso1);
}
function ir(n) {
  clearTimeout(reloj);
  const r = rutas[ruta], de = r.p[paso][0];
  paso = n;
  mover(camino(de, r.p[n][0]), () => { marcarParada(); programar(); });
}
function programar() {
  clearTimeout(reloj);
  if (!jugando || !visible) return;
  reloj = setTimeout(() => {
    if (paso < rutas[ruta].p.length - 1) ir(paso + 1);
    else elegir(tocado ? ruta : (ruta + 1) % rutas.length);
  }, paso === rutas[ruta].p.length - 1 ? 4200 : 3000);
}
function elegir(i) {
  cancelAnimationFrame(anim);
  ruta = i; paso = 0; marcarRuta(i);
  const caja = $('rutas');
  caja.scrollTo({ left: caja.children[i].offsetLeft - caja.offsetLeft - 20, behavior: quieto ? 'auto' : 'smooth' }); dibujar(); programar();
}
const marcarRuta = opciones($('rutas'), rutas.map(r => r.t), i => { tocado = true; elegir(i); });
function ponerJuego(v) {
  jugando = v;
  $('m-play').textContent = v ? 'Pausar' : 'Reproducir';
  if (v) programar(); else clearTimeout(reloj);
}
$('m-play').addEventListener('click', () => { tocado = true; ponerJuego(!jugando); });
$('m-next').addEventListener('click', () => {
  tocado = true; ponerJuego(false);
  if (paso < rutas[ruta].p.length - 1) ir(paso + 1); else elegir(ruta);
});
$('m-prev').addEventListener('click', () => { tocado = true; ponerJuego(false); if (paso) ir(paso - 1); });
ponerJuego(jugando);
const alCambiarAncho = new ResizeObserver(() => {
  if (svg.clientWidth !== W) { cancelAnimationFrame(anim); dibujar(); programar(); }
});
alCambiarAncho.observe(svg);
const alVerMapa = new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; programar(); });
alVerMapa.observe(svg);
dibujar();

/* ---------- Clases de datos ---------- */
const clases = [
  ['Público', 'Documentación, noticias o código abierto. Puede ir a cualquier parte.', [1, 1, 1]],
  ['Personal', 'Notas y proyectos propios.', [1, 2, 0]],
  ['De cliente', 'Datos de clientes y material sensible. No sale del portátil.', [1, 0, 0]]
];
const destinos = [['Modelo local', 'En la gráfica del portátil'], ['Nube contratada', 'Modelos de pago'], ['Nube gratuita', 'Modelos sin coste, menos reservados']];
function pintarClase(i) {
  $('clase-txt').textContent = clases[i][1];
  $('dest').replaceChildren(...destinos.map(([n, t], j) => {
    const v = clases[i][2][j];
    return el('div', { className: v ? '' : 'no' }, el('strong', { textContent: n }), el('strong', { textContent: ['Bloqueado', 'Pasa', 'Pasa con aviso'][v] }), el('span', { textContent: t }));
  }));
}
opciones($('clases'), clases.map(c => c[0]), pintarClase, 1);
pintarClase(1);

/* ---------- Carriles ---------- */
const carriles = [
  ['Ligero', 'Un modelo pequeño y barato, como Claude Haiku o Gemini Flash.'],
  ['Estándar', 'Claude Sonnet, Gemini Flash o Hermes con un modelo local.'],
  ['Razonamiento', 'Claude Opus, Gemini Pro o el modelo local de más capacidad.']
];
const tareas = [
  ['Busca este dato', 0, 'Se encuentra y se cita. No hay nada que pensar.'],
  ['Añade un filtro a esta tabla', 1, 'Toca pocos ficheros y se puede probar enseguida.'],
  ['Falla a ratos y no sé por qué', 2, 'La causa no se ve y hay que investigar.'],
  ['«Hazlo», tras proponer una migración', 2, 'El mensaje es corto, pero el trabajo es grande. Cuenta lo que queda por hacer.'],
  ['Resume este manual de cliente', 3, 'Es un dato de cliente, y esa norma pesa más que el coste.']
];
function pintarTarea(i) {
  const [, c, por] = tareas[i];
  const [n, q] = carriles[c] || ['Solo local', 'Lo hace un modelo del propio equipo, aunque la tarea sea fácil.'];
  $('carril').replaceChildren(el('div', { className: 'gran', textContent: n }), el('p', { textContent: q, style: 'margin-top:8px' }), el('p', { className: 'small soft', textContent: por, style: 'margin-top:8px' }));
}
opciones($('tareas'), tareas.map(t => t[0]), pintarTarea);
pintarTarea(0);

/* ---------- Velocidad de modelos ---------- */
const modelos = [['qwen3.5-4b', 57.5], ['qwen3.8-4b', 54.55], ['lfm2.5-24b-a2b', 34.24], ['qwen3.6-35b-a3b', 33], ['gemma-4-e4b', 32.72], ['qwen3.8-35b-a3b', 31.52], ['gemma-4-26b-a4b', 25.4], ['qwen3.8-9b', 17.03], ['bonsai-2.5-27b', 2.55]];
const nf = (n, dec = 1) => n.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
const barras = modelos.map(([n, v]) => {
  const i = el('i'), b = el('b');
  $('bars').append(el('div', { className: 'bar' }, el('div', { className: 'lab' }, el('code', { textContent: n }), b), el('div', { className: 'tr' }, i)));
  return { v, i, b };
});
let corriendo = 0;
function velocidades() {
  barras.forEach(x => { x.i.style.setProperty('--v', x.v / 57.5); x.b.textContent = nf(x.v) + ' t/s'; });
  $('carrera').textContent = 'Escribir 100 tokens a velocidad real';
}
velocidades();
$('carrera').addEventListener('click', () => {
  if (corriendo) { cancelAnimationFrame(corriendo); corriendo = 0; velocidades(); return; }
  $('carrera').textContent = 'Parar y ver velocidades';
  const t0 = performance.now();
  const f = t => {
    const sg = Math.max(0, (t - t0) / 1000);
    let queda = false;
    barras.forEach(x => {
      const n = Math.min(100, x.v * sg);
      if (n < 100) queda = true;
      x.i.style.setProperty('--v', n / 100);
      x.b.textContent = n < 100 ? `${Math.floor(n)} tokens` : `${nf(100 / x.v)} s`;
    });
    corriendo = queda ? requestAnimationFrame(f) : -1;
  };
  corriendo = requestAnimationFrame(f);
});

/* ---------- Strata contra llama.cpp ---------- */
const duelo = [['Strata', 6.12], ['llama.cpp', 12.82]].map(([n, s]) => {
  const i = el('i'), b = el('b');
  $('duelo-b').append(el('div', { className: 'bar' }, el('div', { className: 'lab' }, el('span', { textContent: n }), b), el('div', { className: 'tr' }, i)));
  return { s, i, b };
});
let dRaf = 0;
function dueloFin() {
  cancelAnimationFrame(dRaf); dRaf = 0;
  duelo.forEach(x => { x.i.style.setProperty('--v', x.s / 12.82); x.b.textContent = nf(x.s, 2) + ' s'; });
  $('duelo').textContent = 'Lanzar la misma petición a los dos';
}
dueloFin();
$('duelo').addEventListener('click', () => {
  if (dRaf) return dueloFin();
  $('duelo').textContent = 'Parar';
  const t0 = performance.now();
  const f = t => {
    const sg = Math.max(0, (t - t0) / 1000);
    if (sg >= 12.82) return dueloFin();
    duelo.forEach(x => { const h = Math.min(sg, x.s); x.i.style.setProperty('--v', h / 12.82); x.b.textContent = nf(h, sg < x.s ? 1 : 2) + (sg < x.s ? ' s' : ' s, terminado'); });
    dRaf = requestAnimationFrame(f);
  };
  dRaf = requestAnimationFrame(f);
});

/* ---------- Bucle ---------- */
const casos = [
  ['Lo arregla', [['ko', 'Falla: 2 pruebas en rojo'], ['ok', 'Pasa']], 'Sale por la primera puerta: las pruebas pasan y el encargo queda como terminado en la ronda 2.'],
  ['Se atasca', [['ko', 'Falla: falta un módulo'], ['ko', 'Falla: el mismo error']], 'Dos rondas seguidas con el mismo error. Se para y sugiere pasar a un modelo mejor.'],
  ['Agota las rondas', [['ko', 'Falla: error de tipos'], ['ko', 'Falla: otra prueba'], ['ko', 'Falla: otro error distinto']], 'Avanza sin llegar a terminar. A la tercera ronda se detiene y decido yo.']
];
let caso = 0, tb = [];
function pintarBucle(animar) {
  tb.forEach(clearTimeout); tb = [];
  const [, rs, fin] = casos[caso];
  const cajas = [0, 1, 2].map(i => el('div', { className: 'ronda' }, el('b', { textContent: 'Ronda ' + (i + 1) }), el('span', { textContent: 'Sin usar', className: 'soft' })));
  $('rondas').replaceChildren(...cajas);
  $('fin').textContent = '';
  const pon = (i, c, t) => { cajas[i].className = 'ronda ' + c; cajas[i].lastChild.className = ''; cajas[i].lastChild.textContent = t; };
  if (!animar || quieto) { rs.forEach((r, i) => pon(i, ...r)); $('fin').textContent = fin; return; }
  let t = 0;
  rs.forEach((r, i) => {
    tb.push(setTimeout(pon, t, i, 'run', 'El agente trabaja…'));
    tb.push(setTimeout(pon, t + 1100, i, 'run', 'Pasando las pruebas…'));
    tb.push(setTimeout(pon, t + 2100, i, ...r));
    t += 2900;
  });
  tb.push(setTimeout(() => { $('fin').textContent = fin; }, t - 500));
}
opciones($('casos'), casos.map(c => c[0]), i => { caso = i; pintarBucle(true); });
$('b-play').addEventListener('click', () => pintarBucle(true));
pintarBucle(false);

/* ---------- Horario ---------- */
const cada = n => Array.from({ length: 1440 / n }, (_, i) => i * n);
const tren = [
  [[180], 'Rehacer el índice de búsqueda', 'Cada noche, con los documentos nuevos'],
  [[420], 'Repaso del día anterior', 'Propuestas de mejora y memoria'],
  [[480], 'Resumen de canales de YouTube', 'Los vídeos nuevos que sigo, en un mensaje'],
  [[540], 'Prioridades de la mañana', 'De lunes a viernes'],
  [cada(60), 'Cola de encargos', 'Cada hora, si hay alguno'],
  [cada(30), 'Salud del sistema', 'Cada 30 minutos: disco, gráfica y servicios'],
  [cada(15), 'Consumo de los agentes', 'Cada 15 minutos'],
  [cada(240), 'Buscar vídeos nuevos', 'Cada 4 horas']
];
const hm = m => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function pintarHora() {
  const h = +$('h-r').value;
  $('hora').textContent = hm(h);
  $('h-r').setAttribute('aria-valuetext', hm(h));
  const f = tren.map(([hs, n, t]) => { const x = hs.find(v => v >= h); return [x ?? hs[0] + 1440, n, t]; }).sort((a, b) => a[0] - b[0]);
  $('salidas').replaceChildren(...f.slice(0, 8).map(([m, n, t]) => el('li', { className: m === h ? 'ya' : '' }, el('b', { textContent: hm(m) }), el('b', { textContent: n }), el('span', { textContent: t + (m >= 1440 ? ' · mañana' : '') }))));
}
let dia = null;
function pararDia() { clearInterval(dia); dia = null; $('h-play').textContent = 'Pasar el día'; }
$('h-r').addEventListener('input', () => { pararDia(); pintarHora(); });
$('h-play').addEventListener('click', () => {
  if (dia) return pararDia();
  $('h-play').textContent = 'Parar';
  dia = setInterval(() => { $('h-r').value = (+$('h-r').value + 15) % 1440; pintarHora(); }, 450);
});
pintarHora();

/* ---------- Líneas con paradas ---------- */
const lineas = {
  strata: [['En reposo', 'Un programa muy ligero espera. La gráfica está libre.'], ['Llega una petición', 'Dice qué modelo quiere.'], ['Hacer sitio', 'Descarga lo que hubiera en la gráfica.'], ['Arrancar y contestar', 'Enciende el motor y va pasando la respuesta.'], ['Apagarse', 'Tras 5 minutos sin peticiones, se detiene y libera la memoria.']],
  dream: [['Resumir 24 horas', 'Lee el trabajo de los agentes. Lo que tenga datos de cliente queda fuera.'], ['Proponer mejoras', 'Hasta cuatro, con su texto para aplicarlas.'], ['Ordenar la memoria', 'Actualiza lo aprendido y no toca lo que he escrito a mano.'], ['Revisar las notas', 'Busca enlaces rotos y copias desincronizadas.']]
};
document.querySelectorAll('[data-linea]').forEach(c => {
  const ps = lineas[c.dataset.linea];
  const lis = ps.map(([a, b]) => el('li', {}, el('b', { textContent: a }), el('span', { textContent: b })));
  const btn = el('button', { className: 'btn quiet', type: 'button', textContent: 'Recorrer' });
  let t = null;
  const pinta = n => lis.forEach((l, i) => { l.className = i < n ? 'done' : i === n ? 'now' : ''; });
  btn.addEventListener('click', () => {
    clearInterval(t);
    let n = 0;
    pinta(0);
    t = setInterval(() => { if (++n >= ps.length) { clearInterval(t); return; } pinta(n); }, 1500);
  });
  c.append(el('ol', { className: 'linea' }, ...lis), btn);
  btn.style.margin = '0 0 16px';
});

/* ---------- MEMORY.md ---------- */
let lineasMem = 140, arch = 0;
function pintarMem() {
  $('mem-n').textContent = `${lineasMem} / 200 líneas`;
  $('mem-b').style.setProperty('--v', lineasMem / 200);
  $('mem-t').textContent = arch ? `El fichero está lleno. Lo que ya no cabe, ${arch} líneas, se ha guardado en un archivo aparte.` : 'Todavía hay sitio.';
}
$('mem-add').addEventListener('click', () => { const n = lineasMem + 15; arch += Math.max(0, n - 200); lineasMem = Math.min(200, n); pintarMem(); });
$('mem-0').addEventListener('click', () => { lineasMem = 140; arch = 0; pintarMem(); });
pintarMem();

/* ---------- RAG ---------- */
const docs = [['Qué hacer si falta VRAM', 3, 1, .94], ['Turnos para usar la gráfica', 1, 4, .71], ['Elegir modelo para 6 GB', 4, 2, .83], ['Llenado del disco', 2, 5, .08], ['Memoria en modelos MoE', 5, 3, .52]];
const rrf = x => 1 / (60 + x[1]) + 1 / (60 + x[2]);
const fases = [
  ['Por palabras', x => x[1], x => 'puesto ' + x[1], 'Premia las palabras exactas. «Llenado del disco» se cuela porque comparte «llena».'],
  ['Por significado', x => x[2], x => 'puesto ' + x[2], 'Los vectores entienden que quedarse sin VRAM es llenar la gráfica.'],
  ['Las dos juntas', x => -rrf(x), x => nf(rrf(x) * 1000), 'Se suma 1 / (60 + puesto) de cada lista. Aquí sale multiplicado por mil. Gana quien queda bien en ambas.'],
  ['Reordenado', x => -x[3], x => nf(x[3], 2), 'Un modelo pequeño lee la pregunta con cada trozo y le pone nota. El disco cae al final.']
];
const rl = docs.map(x => { const e = el('li', {}, el('span', { textContent: x[0] }), el('em')); $('rag-l').append(e); return e; });
function pintarRag(i) {
  const [, clave, nota, txt] = fases[i];
  [...docs.keys()].sort((a, b) => clave(docs[a]) - clave(docs[b])).forEach((k, pos) => {
    rl[k].style.transform = `translateY(${pos * 60}px)`;
    rl[k].className = pos ? '' : 'gana';
    rl[k].lastChild.textContent = nota(docs[k]);
  });
  $('rag-t').textContent = txt;
}
opciones($('rag-m'), fases.map(f => f[0]), pintarRag);
pintarRag(0);

/* ---------- Confirmación ---------- */
let tk = null;
const decir = t => { $('chat-t').textContent = t; };
function cerrarCodigo(t) { clearInterval(tk); $('ok-c').disabled = true; $('ok-a').disabled = false; decir(t); }
decir('Pide un reinicio y verás el código. Si no se manda a tiempo, no se reinicia nada.');
$('ok-a').addEventListener('click', () => {
  let q = 60;
  $('ok-a').disabled = true; $('ok-c').disabled = false;
  decir('Hermes: «Vas a reiniciar un servicio. Responde con el código 482913 antes de un minuto».');
  const pinta = () => { $('ok-n').textContent = q + ' s'; $('ok-b').style.setProperty('--v', q / 60); };
  pinta();
  clearInterval(tk);
  tk = setInterval(() => { q--; pinta(); if (!q) cerrarCodigo('El código ha caducado. No se ha reiniciado nada.'); }, 1000);
});
$('ok-c').addEventListener('click', () => cerrarCodigo('Hermes: «Hecho». El código ya no se puede volver a usar.'));
