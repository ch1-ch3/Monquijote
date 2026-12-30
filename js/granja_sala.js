// F18a (D65, D70): la granja dentro de la sala. Los monos de la partida se sientan en los 100 lugares: cada mono comprado
// entra caminando por la puerta, va a un lugar libre, se sienta y teclea letras de verdad. Pasados los 100, la sala se
// reparte en proporción a la granja y un cartel cuenta «la granja de afuera» (js/incremental/asientos.js).
// Además, la respuesta a cada compra: el papelito con el antes → después de la ley (js/incremental/compra.js).
//
// Cómo se apoya en lo que ya había:
// - Lugar vacío = modificador 'caminar' ×0 sin vencimiento: la escena lo dibuja como silla vacía y los eventos lo
//   saltean (está «ocupado»). El que entra es un caminante de los eventos (eventos.walkers), igual que el mono nuevo del
//   Quijote.
// - Teclean con el motor de siempre: chimpancé y mandril a su ritmo del juego (× bananas, pluma, releer y jefe de fila)
//   y con los pesos de tecla reales del cartel del macaco (modelo.pTecla). Capuchino, macaco y aullador no teclean letras
//   (en el juego tampoco): se sientan quietos con un modificador 'apoyo' ×0 que no los saca de los eventos.
import { KEYS, KEY_INDEX } from './engine.js';
import { kindCobrada } from './screen.js';
import { camino, tiempos, enLugar, enPiso, proy, PARED, MESA, MATAFUEGOS, OBJETOS } from './sala.js';
import { walkerPos, TALLA } from './eventos.js';
import { FAMOSO, CURIOSAS } from './incremental/famosos.js';
import * as M from './incremental/modelo.js';
import * as G from './incremental/granja.js';
import { repartir, ESPECIES_SALA, LUGARES } from './incremental/asientos.js';
import { fmtEntero, fmtNum, fmtCorto } from './incremental/formato.js';
import { botonAyuda } from './incremental/ayudas.js';
import { LIBRO, renglon } from './incremental/libro.js';
import { Maravillas } from './maravillas_sala.js';
import { mostrarCartel } from './incremental/cartel.js';
import { randFloat } from './rng.js';

const ENTRADA = { x: 320, y: 372 };          // la puerta (la misma de los eventos y del jefe)
const VEL = 30, ESCALON = 450;               // px/s a escala 1 (el mono nuevo del Quijote va a 28); ms entre uno y otro
const A_LA_VEZ = 6, MUCHOS = 24;             // caminantes a la vez; con más en la cola, el resto se sienta directo
const SALIDA_MS = 6000, SALE_MAX = 400;      // los que sobran se levantan de a uno: todos en ≤ 6 s (de a 0,4 s si son pocos)
const TOPE_RITMO = 8;                        // teclas/s por mono en la sala (con 10 bananas serían 57: la pantalla no se lee)
const FUERA = 'granja:fuera', APOYO = 'granja:apoyo';
const TECLEAN = new Set(['chimpance', 'mandril']);
// El aullador (pedido del usuario, 2026-12-09): grita palabras enteras a su ritmo real del juego (R_w del sector de
// palabras ÷ aulladores) y la palabra, sorteada con la distribución real (modelo.pPalabra: con q del cartel elige entre
// las palabras de la frase, si no entre todas), sale en la pantalla grande en su color. Son letras «forzadas» para el
// motor: se ven, pero no cuentan para la estadística de la sala ni para el detector (no son tecleo al azar de 33 teclas).
const AULLA = { tinta: '#ff9f43', letrasSeg: 1e5, graznidoMs: 1300, topeSeg: 1, globos: ['¡AUUU!', '¡UUUH!', '¡AUAUU!', '¡UAAU!'] };
const sinTecla = w => [...w].every(ch => KEY_INDEX.has(ch));
const DICC_OK = M.DICC.filter(sinTecla), VOCAB_OK = M.VOCAB.filter(sinTecla), FILTRADO_OK = M.FILTRADO.filter(sinTecla);
// El orden en que se llenan los lugares: al azar pero fijo (si no, se llenan por filas y la sala queda torcida).
// Los primeros (PRIMEROS) van adelante y a la vista: de cara a la cámara, en las filas de adelante y del lado izquierdo
// o el centro (la tienda abierta tapa la derecha). Así el primer mono de una partida nueva se ve entrar y teclear.
const PRIMEROS = 6;
function orden(slots) {
  const n = slots.length;
  let a = 1605; const rnd = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  const o = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
  const xs = slots.map(s => s.ax), x0 = Math.min(...xs), x1 = Math.max(...xs), ancho = x1 - x0 || 1;
  const visible = id => { const s = slots[id], f = (s.ax - x0) / ancho; return s.cara && f > 0.15 && f < 0.55; };
  const frente = o.filter(visible).sort((p, q) => slots[q].ay - slots[p].ay).slice(0, PRIMEROS);
  return [...frente, ...o.filter(id => !frente.includes(id))];
}
// Cobro por palabra (pedido del usuario, 2026-12-11): los monos que teclean sentados en la sala cobran cada palabra del
// diccionario que de verdad sale en sus letras (cualquier tramo, también una adentro de otra, como cuenta
// modelo.plataPorLetra), valor(largo) = 10^(largo-2), × capuchinos × imprenta. Su parte del promedio la deja de pagar la
// economía (la tienda descuenta `esperado`), así que en promedio se gana lo mismo que antes: solo cambia cuándo llega.
// Rigor: cuentan solo las letras al azar de los monos con los pesos de la granja (sin modificadores de pesos ni letras
// forzadas); esas letras son independientes y con la misma distribución que el modelo, a ritmo Re (el del motor: con
// la velocidad de la sala, el tope y los eventos). El modelo dice que esos monos escriben a Rm; cada palabra se paga ×
// Rm/Re, y la esperanza da exacta: Re · P(w) · valor · Rm/Re = Rm · P(w) · valor. La granja de afuera, los que caminan
// y la pestaña dormida siguen con el promedio.
const COBRO = { verMs: 220, vivos: 10, sonidoMs: 260 };
const PAL = { sets: [], max: 0 };
for (const w of DICC_OK) { (PAL.sets[w.length] ||= new Set()).add(w); PAL.max = Math.max(PAL.max, w.length); }
const ES_LETRA = /^[A-ZÑ]$/;
const BANANA_GLOBOS = ['¡UH UH!', '¡AH AH!', '¡UUH!', '¡IH IH!'];
const PROTESTA = ['¡UUUH!', '¡GRR!', '¡AUU!', '¡UH-UH-UH!'];
// F18b (DISENO §10.1): los reclutadores pasean por la sala (eventos.js: _capataz, _mayordomo, _virrey) solo si la
// partida tiene alguno de ese rango, y más seguido cuantos más haya: cada ms ÷ (1 + log10 n) (con 1, el rango tal cual;
// con 10, la mitad; con 100, un tercio). campo: dónde los cuenta la partida (el mayordomo es «gerente» en el código).
export const PASEOS = {
  capataz: { campos: ['capataz', 'capP'], ms: [60000, 120000] },
  mayordomo: { campos: ['gerente'], ms: [150000, 300000] },
  virrey: { campos: ['virrey'], ms: [300000, 600000] },
};
const REINTENTO = 5000;
// La compra de un reclutador hace pasar al suyo (la respuesta a la compra, D70).
const RANGO = { capataz: 'capataz', capatazP: 'capataz', gerente: 'mayordomo', virrey: 'virrey' };
export const cuantos = (p, rango) => PASEOS[rango].campos.reduce((s, k) => s + (p?.[k] || 0), 0);
export const esperaPaseo = (rango, n, u = Math.random()) => { const [a, b] = PASEOS[rango].ms; return (a + (b - a) * u) / (1 + Math.log10(n)); };

// Banana dorada (2026-12-16, pedido del usuario: «usá este»): su dibujo, del que trajo el usuario. Después (mismo día:
// «rompe la estética», muy detallada) pasado a una grilla chica, 22 × 25, con 5 colores, borde oscuro y sin los
// destellos (assets/arte/banana_dorada_px.png): se agranda sin suavizar, como el resto de la sala. Las chispitas, CSS.
const DORADA_SRC = 'assets/arte/banana_dorada_px.png';
if (globalThis.Image) new Image().src = DORADA_SRC; // precarga (en las pruebas con node no hay Image)
const lienzoDorada = () => { const i = new Image(22, 25); i.src = DORADA_SRC; i.alt = ''; i.draggable = false; return i; };
// El juguete del mono de los platillos (2026-12-16): 12 × 16, fez rojo, ojos enormes, chaleco rojo y dos platillos.
const PLAT_PAL = { '#': '#1b1720', p: '#7a5236', P: '#5a3a24', c: '#e2c49a', o: '#ffffff', k: '#1b1720', r: '#d0342b', R: '#8e2a20', y: '#ffd23a', Y: '#c99a1e', t: '#3a2a14' };
const PLAT = ['....####....', '...#rrrr#...', '...#RRRR#.t.', '..#pppppp#..', '.#ppccccpp#.', '.#pcookcop#.', '.#pcoocoop#.', '..#pccccp#..', '.#yy#cc#yy#.',
  '#yYYy#rr#yYy', '#yYYyrRrrYYy', '.#yy#rRrr#y.', '....#rrrr#..', '....#pppp#..', '....#p##p#..', '....##..##..'];
function lienzoPlatillos() {
  const cv = document.createElement('canvas'); cv.width = 12; cv.height = 16; const c = cv.getContext('2d');
  PLAT.forEach((fila, y) => [...fila].forEach((k, x) => { if (k === '.') return; c.fillStyle = PLAT_PAL[k]; c.fillRect(x, y, 1, 1); }));
  return cv;
}

// Bola de disco (2026-12-12): pixel art por código, 28×28: esfera de espejitos (meridianos y paralelos) con luz de
// arriba a la izquierda; fase hace girar los espejitos y algunos se prenden de colores (reflejos de la pista).
const BOLA_PAL = ['#2a2f3e', '#4a5368', '#6f7b95', '#a2aec6', '#d5deee', '#ffffff'], BOLA_REFLEJO = ['#ff6bd6', '#5fe0ff', '#ffe46a', '#8dff7a'];
// La moneda de doble o nada: de un lado, la cara de un mono (ganás); del otro, una cáscara de banana (nada). a: el giro.
const CARA = ['..#######..', '.#ooooooo#.', '#oonnnnnoo#', '#on#nnn#no#', '#on#nnn#no#', '.#nnnnnnn#.', '.#nn###nn#.', '..#nnnnn#..', '...#####...'];
const CECA = ['.....#.....', '....#y#....', '....#y#....', '...#yyy#...', '..#yYyYy#..', '.#yY#y#Yy#.', '#yY#.#.#Yy#', '#y#.....#y#', '.#.......#.'];
export function dibujarMoneda(cv, a) {
  const c = cv.getContext('2d'), f = Math.cos(a), an = Math.max(1, Math.round(Math.abs(f) * 13)), g = document.createElement('canvas'); g.width = g.height = 28; const x = g.getContext('2d');
  const A = f >= 0 ? ['#ffe88a', '#b8781a', '#fff0a0', '#ffd23a', '#e8b02a'] : ['#c8ccd6', '#5e6478', '#aab0c0', '#8a90a2', '#747a8e'];
  for (let j = 0; j < 28; j++) for (let i = 0; i < 28; i++) { const r = Math.hypot(i - 13.5, j - 13.5); if (r > 13.6) continue; x.fillStyle = r > 12.4 ? '#2a2433' : r > 10.8 ? (i + j < 27 ? A[0] : A[1]) : i + j < 20 ? A[2] : i + j < 36 ? A[3] : A[4]; x.fillRect(i, j, 1, 1); }
  const P = { '#': '#2a2433', o: '#8a4a22', n: '#f0b888', y: '#ffe65a', Y: '#d9a21e' };
  (f >= 0 ? CARA : CECA).forEach((fila, j) => [...fila].forEach((ch, i) => { if (P[ch]) { x.fillStyle = P[ch]; x.fillRect(8 + i, 9 + j, 1, 1); } }));
  c.imageSmoothingEnabled = false; c.clearRect(0, 0, 28, 28); c.drawImage(g, 0, 0, 28, 28, 14 - an - 1, 0, an * 2 + 2, 28);
}
export function dibujarBola(cv, fase) {
  const c = cv.getContext('2d'), N = 28, r = 13, cx = 14, cy = 14; c.clearRect(0, 0, N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r, q = nx * nx + ny * ny; if (q > 1) continue;
    if (q > 0.86) { c.fillStyle = '#1b1e28'; c.fillRect(x, y, 1, 1); continue; }               // contorno
    const nz = Math.sqrt(1 - q), lon = Math.atan2(nx, nz) + fase, lat = Math.asin(ny);
    const fu = lon / (Math.PI / 7), fv = lat / (Math.PI / 9), iu = Math.floor(fu), iv = Math.floor(fv);
    if (fu - iu < 0.16 || fv - iv < 0.16) { c.fillStyle = '#353b4c'; c.fillRect(x, y, 1, 1); continue; } // juntas
    const h = ((iu * 73856093) ^ (iv * 19349663)) >>> 0, luz = -0.45 * nx - 0.55 * ny + 0.7 * nz;
    let col = BOLA_PAL[Math.max(0, Math.min(5, Math.round(1 + luz * 3.2 + ((h % 7) - 3) * 0.25)))];
    if ((h + Math.floor(fase * 3)) % 23 === 0) col = BOLA_REFLEJO[h % 4];
    c.fillStyle = col; c.fillRect(x, y, 1, 1);
  }
  c.fillStyle = '#5e5a70'; c.fillRect(12, 0, 4, 2); c.fillStyle = '#8a8496'; c.fillRect(12, 0, 4, 1);  // la tapita del gancho
}
const FIESTA_GLOBOS = ['¡UH UH AH AH!', '¡IIIH!', '¡AH AH AH!', '¡UUUH!', '♪ ¡UH! ♪', '¡AU AU!'];

// El cartel de la granja de afuera en la pared izquierda (plano X = −PARED): de z0 a z1 a lo largo de la pared y de h0 a h1
// de alto (el reloj está en z 500, h 80, radio 16). TABLA: el tamaño de diseño en px (mismo ancho:alto que la tabla en la
// pared, así las letras no se estiran). Sobresale 1,6 unidades: se le ve el canto de adelante (el que mira a la sala).
export const CARTEL_PARED = { z0: 468, z1: 612, h0: 106, h1: 166, sale: 1.6 };
const TABLA = { w: 288, h: 120 };
// Homografía del rectángulo w×h (en px) a los 4 puntos q (arriba-izq, arriba-der, abajo-der, abajo-izq), como matrix3d.
export function homografia(w, h, q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det, hh = (dx1 * sy - sx * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, hh / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map(v => +v.toFixed(7)).join(',')})`;
}
function tablaEnPared(parte) {
  const { z0, z1, h0, h1, sale } = CARTEL_PARED, P = (X, h, Z) => { const p = proy(X, h, Z); return [p.x, p.y]; };
  const X = -PARED + sale;
  if (parte === 'canto') return `scale(var(--k)) ${homografia(TABLA.h * 0.1, TABLA.h, [P(-PARED, h1, z0), P(X, h1, z0), P(X, h0, z0), P(-PARED, h0, z0)])}`;
  return `scale(var(--k)) ${homografia(TABLA.w, TABLA.h, [P(X, h1, z0), P(X, h1, z1), P(X, h0, z1), P(X, h0, z0)])}`;
}

// Cara de mono 16×16 en pixel art (mismos marrones que los títeres): 0 triste, 1 tranqui, 2 contento, 3 feliz.
function carita(cv, m) {
  const c = cv.getContext('2d'); c.clearRect(0, 0, 16, 16);
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const B = '#2a2433', PEL = '#7a4a26', PEL2 = '#9a6638', CARA = '#e8c39a', CARA2 = '#d1a57a';
  R(0, 5, 3, 4, B); R(13, 5, 3, 4, B); R(1, 6, 1, 2, CARA2); R(14, 6, 1, 2, CARA2);                 // orejas
  R(3, 1, 10, 1, B); R(2, 2, 12, 12, B); R(3, 14, 10, 1, B);
  R(3, 2, 10, 12, PEL); R(3, 2, 4, 2, PEL2);                                                         // cabeza, luz arriba a la izq.
  R(4, 5, 8, 8, CARA); R(5, 4, 2, 1, CARA); R(9, 4, 2, 1, CARA); R(10, 9, 2, 4, CARA2);              // cara
  const ojo = (x) => m === 0 ? (R(x, 7, 2, 1, B)) : m === 3 ? (R(x, 7, 1, 1, B), R(x + 1, 6, 1, 1, B), R(x + 2, 7, 1, 1, B)) : R(x, 6, 2, 2, B);
  ojo(5); ojo(9); if (m === 1 || m === 2) { R(5, 6, 1, 1, '#fff'); R(9, 6, 1, 1, '#fff'); }
  if (m === 0) { R(6, 11, 4, 1, B); R(5, 12, 1, 1, B); R(10, 12, 1, 1, B); R(11, 8, 1, 2, '#5ad8ff'); }  // boca triste y lágrima
  else if (m === 1) R(6, 11, 4, 1, B);
  else if (m === 2) { R(5, 10, 1, 1, B); R(10, 10, 1, 1, B); R(6, 11, 4, 1, B); }
  else { R(5, 10, 6, 1, B); R(5, 11, 6, 1, '#9a2414'); R(6, 12, 4, 1, B); R(4, 9, 1, 1, '#f39ad6'); R(11, 9, 1, 1, '#f39ad6'); } // carcajada
}

// Los famosos, con su sonido de mono al llegar (sin palabras: regla de los globos).
const GLOBO_FAMOSO = { kong: '¡UUH! ¡UUH!', cesar: '¡UUAH!', mono: '¡IIAH!', jorge: '¿UH? ¿UH?', adivino: '¡HM… HM!',
  dk: '¡UH-UH! ¡UH-UH!', rafiki: '¡ASANTE… UH!', mojo: '¡MUAJAJÁ!', platillos: '¡CLANG! ¡CLANG!', fundador: '¡MMM… UH!' };
// Las cosas de la sala que Jorge el Curioso quiere que toques: dónde están en el mundo (js/sala.js y js/scene.js) y un
// radio para el clic (en unidades del mundo).
let CURIOSAS_MUNDO = null;
function cosasCuriosas() {
  if (CURIOSAS_MUNDO) return CURIOSAS_MUNDO;
  const obj = n => OBJETOS.filter(o => o.nombre === n).sort((a, b) => a.X - b.X).map(o => [o.nombre, o.X, o.Z, o.h]), mf = l => MATAFUEGOS.find(m => m.lado === l);
  const [fi, fd] = obj('fotocopiadora'), [ti, td] = obj('tacho');
  return (CURIOSAS_MUNDO = [
    { id: 'reloj', X: -PARED, h: 80, Z: 500, r: 18 }, { id: 'cuadro', X: PARED, h: 75, Z: 532, r: 26 },
    { id: 'matafuegoI', X: -(PARED - 3.8), h: 19, Z: mf(-1).z1 - 7, r: 13 }, { id: 'matafuegoD', X: PARED - 3.8, h: 19, Z: mf(1).z1 - 7, r: 13 },
    { id: 'fotocopiadoraI', X: fi[1], h: fi[3] + 14, Z: fi[2], r: 18 }, { id: 'fotocopiadoraD', X: fd[1], h: fd[3] + 14, Z: fd[2], r: 18 },
    { id: 'tachoI', X: ti[1], h: ti[3] + 7, Z: ti[2], r: 11 }, { id: 'tachoD', X: td[1], h: td[3] + 7, Z: td[2], r: 11 },
  ]);
}
export const _cosasCuriosas = cosasCuriosas;

export class GranjaSala {
  constructor({ engine, scene, eventos, stage, screen = null, cue = () => {} }) {
    Object.assign(this, { engine, scene, eventos, stage, screen, cue });
    this.prox = { capataz: null, mayordomo: null, virrey: null }; // cuándo pasa cada reclutador (null: la partida no tiene)
    this.activo = false;
    this.orden = orden(scene.slots);
    this.lug = scene.slots.map(() => ({ esp: null, estado: 'vacio', w: null }));
    this.cola = [];            // lugares que esperan para entrar caminando
    this.clave = '';           // ritmo y pesos aplicados (si cambian, se recalculan)
    this.ultimo = null;        // el último reparto (para el cartel)
    // cartel de la granja de afuera
    // (2026-12-12) Clavado en la pared izquierda, arriba del reloj, con la misma perspectiva que la pared: la tabla y su
    // canto se proyectan con proy() (js/sala.js) y el navegador los deforma con una homografía (matrix3d).
    const c = this.cartel = document.createElement('div');
    c.className = 'granja-afuera'; c.hidden = true;
    c.innerHTML = `<div class="canto" style="transform:${tablaEnPared('canto')}"></div><div class="tabla" style="transform:${tablaEnPared('tabla')}">`
      + `<span class="t">La granja de afuera${botonAyuda('afuera', 'la granja de afuera')}</span><span class="n"></span> <span class="m">monos</span></div>`;
    stage.append(c);
    this.maravillas = new Maravillas({ stage, sala: this, cue }); // 2026-12-28: la prensa y los objetos del Quijote
  }

  // Entra en modo granja con la partida p. animar: los que faltan entran caminando (si no, aparecen sentados).
  // Con animar, los 100 de la sala de siempre cuentan como sentados: los que la partida no tiene se levantan y se van.
  activar(p, { animar = false } = {}) {
    if (!this.activo) {
      this.activo = true;
      for (const s of this.scene.slots) {
        if (animar) { const L = this.lug[s.id]; L.esp = ESPECIES_SALA[s.variant % ESPECIES_SALA.length]; L.estado = 'sentado'; }
        else this._vaciar(s.id);
      }
    }
    this.sincronizar(p, performance.now(), animar);
  }

  // Lleva los lugares al reparto de la partida. Lo llama la tienda en cada tic (100 ms) y después de cada compra.
  // todos (empezar de cero): se van todos los que estaban (también los que la partida nueva conservaría) y entran los suyos.
  sincronizar(p, now = performance.now(), animar = true, { todos = false } = {}) {
    if (!this.activo) return;
    this.p = p;
    this.scene.ponerDeco?.(p.deco || [], p.gabinetes || 0); this._animo(p);
    this.n = Object.fromEntries(Object.keys(PASEOS).map(k => [k, cuantos(p, k)]));
    const r = this.ultimo = repartir(p), quiere = r.adentro, hay = Object.fromEntries(ESPECIES_SALA.map(t => [t, 0]));
    for (const L of this.lug) if (L.esp) hay[L.esp]++;
    // sobran: se van (renuncias, borrador tirado). Primero los que todavía no llegaron a sentarse (esos desaparecen de
    // la cola o del pasillo); los sentados se levantan y salen caminando por la puerta, de a uno.
    const salen = [];
    for (const t of ESPECIES_SALA) {
      let n = todos ? hay[t] : hay[t] - quiere[t]; if (n <= 0) continue;
      const suyos = this.orden.filter(id => this.lug[id].esp === t).sort((a, b) => (this.lug[a].estado === 'sentado') - (this.lug[b].estado === 'sentado'));
      for (let i = 0; i < suyos.length && n > 0; i++, n--) {
        if (this.lug[suyos[i]].estado === 'sentado' && animar) salen.push(suyos[i]); else this._vaciar(suyos[i], now);
        hay[t]--;
      }
    }
    if (salen.length) {
      const paso = Math.min(SALE_MAX, SALIDA_MS / salen.length);
      let t0 = Math.max(now, this._proxSale || 0);
      for (const id of salen) {
        const L = this.lug[id]; L.sale = L.esp; L.esp = null; L.estado = 'sale'; L.tSale = t0; t0 += paso;
        // deja de teclear ya y espera quieto su turno para levantarse (si no, sigue escribiendo hasta irse)
        this.eventos._sacarDeEventos(id, now);
        this.engine.removeModifiers(id, { tag: APOYO });
        this.engine.addModifier(id, { type: 'espera', tag: FUERA, rateMul: 0, now });
      }
      this._proxSale = t0;
    }
    // faltan: entran, a los lugares libres en el orden fijo (no los que se están yendo)
    const libres = this.orden.filter(id => !this.lug[id].esp && this.lug[id].estado !== 'sale');
    for (const t of ESPECIES_SALA) for (let n = quiere[t] - hay[t]; n > 0 && libres.length; n--) {
      const id = libres.shift(), L = this.lug[id];
      L.esp = t; L.estado = 'cola'; this.scene.slots[id].variant = ESPECIES_SALA.indexOf(t);
      if (animar) this.cola.push(id); else this._sentar(id, now, false);
    }
    this._ritmos(p);
    this._hitos(p, now);
    this._casi(p, now);
    this.hp = G.hojas(p)[0]?.plata ?? 1; this.mp = G.multPlata(p);
    this._jornal(p, now);
    this._cartel(r);
    this.maravillas.sincronizar(p);
  }

  // Cada cuadro: los que terminaron de caminar se sientan y salen los de la cola.
  cuadro(now) {
    if (!this.activo) return;
    let caminan = 0;
    for (const [id, L] of this.lug.entries()) {
      if (L.estado === 'sale') { // se levanta cuando le toca y, al llegar a la puerta, la silla queda libre
        if (!L.w && now >= L.tSale) this._salir(id, now);
        else if (L.w && now >= L.w.end) this._vaciar(id, now);
        continue;
      }
      if (L.estado !== 'entra') continue;
      if (now >= L.w.end) { this._sentar(id, now, true); continue; }
      caminan++;
    }
    if (this.cola.length > MUCHOS) { for (const id of this.cola.splice(0, this.cola.length - MUCHOS)) if (this.lug[id].estado === 'cola') this._sentar(id, now, false); }
    while (this.cola.length && caminan < A_LA_VEZ && now >= (this._proximo || 0)) {
      const id = this.cola.shift(); if (this.lug[id].estado !== 'cola') continue;
      this._entrar(id, now); caminan++; this._proximo = now + ESCALON;
    }
    this._aullar(now);
    this._cobrar(now);
    this._paseos(now);
    this._dorada(now);
    this._fiesta(now);
    this._famosos(now);
    this.maravillas.cuadro(now);
    // el pelaje lo pone la especie: si un evento (el Quijote) cambió el mono del lugar, al sentarse vuelve el de la granja
    if ((this._n = (this._n || 0) + 1) % 30 === 0) for (const [id, L] of this.lug.entries()) {
      if (L.estado !== 'sentado') continue;
      const v = ESPECIES_SALA.indexOf(L.esp);
      if (this.scene.slots[id].variant !== v && !this.eventos.walkers.some(w => w.id === id)) this.scene.slots[id].variant = v;
    }
  }

  // Cuántos se ven y cuántos están afuera (para las pruebas y la consola).
  estado() {
    const n = { sentados: 0, caminando: 0, cola: 0, saliendo: 0, vacios: 0 };
    for (const L of this.lug) n[L.estado === 'sentado' ? 'sentados' : L.estado === 'entra' ? 'caminando' : L.estado === 'cola' ? 'cola' : L.estado === 'sale' ? 'saliendo' : 'vacios']++;
    return { ...n, afuera: this.ultimo?.totalAfuera ?? 0, total: this.ultimo?.total ?? 0, cartel: this.cartel.hidden ? null : this.cartel.textContent };
  }

  // ---------------- La respuesta a la compra (D70) ----------------
  // efecto: compra.js. op: la opción comprada (o { nombre } para la tinta). En menos de 1 s: el papelito y, si no es un
  // mono (ese ya entra caminando), algo que se vea: pasa el reclutador comprado (F18b) y la banana se festeja.
  respuesta(op, efecto, now = performance.now()) {
    this.papelito(op.nombre, efecto);
    if (op.tipo) return;
    if (RANGO[op.id]) this.paseo(RANGO[op.id], now);
    else if (op.id === 'banana') this._festejo(8, now);
  }
  // n monos sentados al azar festejan con un globo (sonidos de mono) y aplauden.
  _festejo(n, now = performance.now()) {
    const sentados = this.lug.map((L, id) => (L.estado === 'sentado' ? id : -1)).filter(id => id >= 0 && !this.eventos.ocupado(id, now));
    for (let i = 0; i < Math.min(n, sentados.length); i++) {
      const j = i + Math.floor(Math.random() * (sentados.length - i)); [sentados[i], sentados[j]] = [sentados[j], sentados[i]];
      const t = now + i * 110;
      this.eventos._bubble(null, sentados[i], BANANA_GLOBOS[i % BANANA_GLOBOS.length], t, t + 1200, 'normal', true);
    }
    if (sentados.length) this.cue('aplauso', sentados[0]);
  }

  // ---------------- Banana dorada (2026-12-12) ----------------
  // Cada tanto aparece una banana de oro en una mesa de la sala (la primera a los 45 s, después cada 2,5–5,5 min; solo
  // con la pestaña a la vista). Si la tocás antes de que se vaya (12 s): frenesí, ritmo ×3 a toda la granja por 30 s
  // (G.tomarDorada; La ley y la tienda lo cuentan solas porque G.mult lo incluye). Arriba, el cartel con la cuenta atrás.
  _dorada(now) {
    const p = this.p; if (!p) return;
    const D = G.CONF.dorada, b = this.dor;
    if (b) { if (now >= b.fin) this._seVaDorada(now); else b.el.classList.toggle('apurada', now > b.fin - 3000); }
    else {
      this.proxDor ??= now + D.primera * 1000;
      if (now >= this.proxDor && document.visibilityState === 'visible' && !this.stage.querySelector('.ceremonia, .vuelo')) this.ponerDorada(now);
    }
    this._frenesi();
  }
  // Pone la banana ya (también desde la consola: RM.granja.sala.ponerDorada()). Devuelve el lugar o null.
  ponerDorada(now = performance.now()) {
    const D = G.CONF.dorada;
    this.proxDor = now + (D.cadaMin + Math.random() * (D.cadaMax - D.cadaMin)) * 1000 * (G.tieneFamoso(this.p, 'dk') ? G.CONF.famosos.dk.espera : 1); // Donkey Kong: más seguido
    if (this.dor) return null;
    const libres = this.lug.map((L, id) => (L.estado === 'sentado' ? id : -1)).filter(id => id >= 0);
    if (!libres.length) return null;
    const id = libres[Math.floor(Math.random() * libres.length)], s = this.scene.slots[id];
    const q = proy(s.wx + s.mira * 15, MESA.h, s.wz), esc = Math.max(0.65, Math.min(1.3, q.k * 0.55));
    const el = document.createElement('button'); el.type = 'button'; el.className = 'banana-dorada';
    el.setAttribute('aria-label', 'Banana dorada: tocala para el frenesí');
    el.style.left = `calc(var(--k) * ${q.x.toFixed(1)}px)`; el.style.top = `calc(var(--k) * ${q.y.toFixed(1)}px)`;
    el.style.setProperty('--e', esc.toFixed(2));
    el.append(lienzoDorada());
    el.addEventListener('click', e => { e.stopPropagation(); this.tocarDorada(); });
    this.stage.append(el);
    this.dor = { el, id, t0: now, fin: now + D.vida * 1000 };
    this.cue('dorada', id);
    return id;
  }
  tocarDorada(now = this.eventos.last ?? performance.now()) { // el reloj del juego (el mismo de cuadro y la banana)
    if (!this.dor || !this.p) return false;
    G.tomarDorada(this.p);
    // Mono (el maestro de kung fu) se fija en los reflejos: en menos de 1 s, varias seguidas
    const Fm = G.CONF.famosos.mono, p = this.p; p.monoRacha = now - this.dor.t0 < Fm.rapidoMs ? (p.monoRacha || 0) + 1 : 0;
    if (p.monoRacha >= Fm.seguidas && !G.tieneFamoso(p, 'mono') && G.famosoAbierto(p, 'mono')) this._llega('mono', now + 1500);
    this._ritmos(this.p);              // los de la sala aceleran ya, sin esperar el próximo tic
    this.cue('frenesi', this.dor.id);
    this._festejo(12, now);
    this._sacarDorada(true);
    this.alDorada?.(); this.alTomarDorada?.();
    return true;
  }
  // Se está por ir sin que la toques: si está el molino de viento, la ataja (frenesí igual, pero no cuenta como tocada).
  _seVaDorada(now) {
    const p = this.p, mol = G.tieneMaravilla(p, 'molino'), id = this.dor.id; p.monoRacha = 0;
    this._sacarDorada(mol); if (!mol) return;
    G.tomarDorada(p, true); this._ritmos(p); this.maravillas.activar('molino', 2200); this.cue('molino', id); this._festejo(6, now); this.alDorada?.(); this.alAtajar?.();
  }
  _sacarDorada(tomada) {
    const el = this.dor?.el; this.dor = null; if (!el) return;
    el.classList.add(tomada ? 'tomada' : 'se-va'); el.disabled = true;
    setTimeout(() => el.remove(), tomada ? 600 : 500);
  }
  // ---------------- Los famosos (2026-12-16; js/incremental/famosos.js) ----------------
  // Cada cuadro: ¿llega alguno? Los que ya están pasean cada tanto (y King Kong, cada vez que se golpea el pecho).
  _famosos(now) {
    const pasa = this.eventos.activo('famoso');
    if (pasa !== this._pasa) { // recién entra uno: las palabras que ya estaban en su camino se van
      this._pasa = pasa;
      const cj = pasa ? this._cajasFamoso(now, 2600) : [];
      for (const c of this.cobros || []) if (cj.some(o => o.x0 < c.x1 && o.x1 > c.x0 && o.y0 < c.y1 && o.y1 > c.y0)) c.d.remove();
    }
    const p = this.p; if (!p) return;
    this._carteleria();
    const C = G.CONF.famosos, tiene = id => G.tieneFamoso(p, id), falta = id => !tiene(id) && G.famosoAbierto(p, id); // falta: todavía no llegó y esta edición ya lo permite
    if (this._espera && now >= this._espera.t) { const q = this._espera; this._espera = null; this._llega(q.id, now); }
    if (now - (this._tFam || 0) > 500) { // las condiciones, dos veces por segundo
      this._tFam = now;
      if (!tiene('adivino') && p.mejor >= C.adivino.comienzo) this._llega('adivino', now);
      if (falta('cesar') && ESPECIES_SALA.every(t => G.cuantosEsp(p, t) >= C.cesar.minimo)) this._llega('cesar', now);
      // (2026-12-16) los nuevos: Donkey Kong (bananas doradas tocadas), Rafiki (primer borrador), Mojo Jojo (una huelga)
      // (2026-12-17, pedido del usuario) Harambe, fuera
      if (falta('dk') && G.enEdicion(p, 'doradas') >= C.dk.doradas) this._llega('dk', now);
      if (falta('rafiki') && (p.borradores?.length || 0) >= 1) this._llega('rafiki', now);
      if (falta('mojo') && G.enEdicion(p, 'huelgas') >= 1) this._llega('mojo', now);
      // King Kong: con la sala llena, en plena fiesta y con frenesí, aparece (una vez por fiesta) y hay que tocarlo
      const F = this.fiestaEn;
      if (falta('kong') && F && !F.kong && !this.hayCartel() && G.frenesiFalta(p) > 0 && this.lug.every(L => L.estado === 'sentado')) {
        const inst = this.eventos.disparar('famoso', now, { quien: 'kong', ms: 9000, globo: '¡UUH! ¡UUH!' });
        if (inst) { F.kong = true; this._kong = inst; this.cue('rugido', 'jefe'); }
      }
    }
    if (this._kong?.done) this._kong = null;
    this._platillos(now);
    this._fundador(now);
    // King Kong ya conseguido: cuando se golpea el pecho (G.avanzar, cada 5 min), entra a hacerlo
    const kn = p.kongN || 0;
    if (tiene('kong') && kn !== this._kongN && !(this._kongN != null && this.hayCartel())) { if (this._kongN != null) this._pasea('kong', now, { ms: 5000, globo: '¡UUH! ¡UUH!' }) && this.cue('rugido', 'jefe'); this._kongN = kn; }
    // los que ya están pasean cada 4 a 8 minutos (uno por vez)
    const suyos = Object.keys(FAMOSO).filter(tiene);
    if (!suyos.length) return;
    this._proxFam ??= now + (240 + Math.random() * 240) * 1000;
    if (now >= this._proxFam && !this.hayCartel()) { this._proxFam = now + (240 + Math.random() * 240) * 1000; this._pasea(suyos[Math.floor(Math.random() * suyos.length)], now); }
  }
  _pasea(id, now, o = {}) { if (this.hayCartel()) return null; return this.eventos.disparar('famoso', now, { quien: id, nombre: FAMOSO[id]?.nombre, globo: GLOBO_FAMOSO[id], ...o }); }
  // El mono de los platillos (2026-12-16): en un corte de luz, a veces (la mitad), el juguete aparece en una mesa y toca
  // los platillos solo. Se ve apenas (un brillo en la oscuridad) y hay que tocarlo antes de que vuelva la luz.
  _platillos(now) {
    const p = this.p, ap = this.eventos.activo('apagon'), J = this._jug;
    if (J && (!ap || J.ap !== ap)) { J.el.remove(); this._jug = null; }
    if (!ap || this._jug || G.tieneFamoso(p, 'platillos') || ap._platillos != null) return;
    ap._platillos = Math.random() < 0.5; if (!ap._platillos) return;
    const ids = this.lug.map((L, id) => (L.estado === 'sentado' || L.estado === 'vacio' ? id : -1)).filter(id => id >= 0);
    if (!ids.length) return;
    const s = this.scene.slots[ids[Math.floor(Math.random() * ids.length)]], q = proy(s.wx - s.mira * 12, MESA.h, s.wz);
    const el = document.createElement('button'); el.type = 'button'; el.className = 'juguete-platillos';
    el.setAttribute('aria-label', 'Un juguete de mono con platillos');
    el.style.left = `calc(var(--k) * ${q.x.toFixed(1)}px)`; el.style.top = `calc(var(--k) * ${q.y.toFixed(1)}px)`;
    el.style.setProperty('--e', Math.max(0.65, Math.min(1.3, q.k * 0.55)).toFixed(2));
    el.append(lienzoPlatillos());
    el.addEventListener('click', e => { e.stopPropagation(); if (!this._jug) return; this._jug.el.classList.add('tomado'); const x = this._jug.el; setTimeout(() => x.remove(), 500); this._jug = null;
      G.sumarFamoso(p, 'platillos'); this.cue('famoso', -1); this._festejo(10, this.eventos.last); this._ritmos(p); this.alFamoso?.(FAMOSO.platillos); });
    this.stage.append(el); this._jug = { el, ap };
    this.cue('platillos', q.x);
  }
  // El fundador (2026-12-16): con su retrato colgado (deco 'cuadro'), cada 5 a 10 min (la primera al minuto) baja del
  // cuadro y da una vuelta por la sala; el marco queda vacío (scene.cuadroVacio). Si lo tocás antes de que vuelva, se
  // queda (como King Kong). Ya conseguido, el cuadro vuelve a estar vacío mientras pasea.
  _fundador(now) {
    const p = this.p, F = G.CONF.famosos.fundador, f = this._fund;
    this.scene.cuadroVacio = !!(f && !f.done) || (this.eventos.activo('famoso')?.quien === 'fundador');
    if (f?.done) this._fund = null;
    if (G.tieneFamoso(p, 'fundador') || !p.deco?.includes('cuadro') || this._fund) { if (!p.deco?.includes('cuadro')) this._proxFund = null; return; }
    this._proxFund ??= now + F.primera * 1000;
    if (now < this._proxFund || this.hayCartel() || document.visibilityState !== 'visible') return;
    const inst = this.eventos.disparar('famoso', now, { quien: 'fundador', nombre: 'El fundador', ms: 9000, vel: 32, globo: GLOBO_FAMOSO.fundador });
    this._proxFund = now + (inst ? F.cadaMin + Math.random() * (F.cadaMax - F.cadaMin) : 20) * 1000;
    if (inst) { this._fund = inst; this.cue('entra', -1); }
  }
  // Llega por primera vez: entra a la sala, queda para siempre (G.sumarFamoso) y la tienda lo anuncia (alFamoso).
  // Si ya hay otro famoso paseando, espera un poco.
  _llega(id, now = this.eventos.last) {
    const p = this.p; if (!p || G.tieneFamoso(p, id)) return false;
    if (now > this.eventos.last + 1) { this._espera ||= { id, t: now }; return false; } // que llegue un ratito después (reloj del juego)
    if (!this._pasea(id, now, { ms: 7000 })) { this._espera ||= { id, t: now + 2000 }; return false; }
    G.sumarFamoso(p, id); if (id === 'kong') this._kongN = p.kongN || 0;
    this.cue('famoso', -1); this._festejo(10, now);
    this._ritmos(p);
    this.alFamoso?.(FAMOSO[id]);
    return true;
  }
  // Un clic en la sala sin herramienta (main.js): King Kong (si está para atraparlo) o una de las cosas curiosas
  // (Jorge el Curioso). x, y: coordenadas lógicas (640 × 360). Devuelve true si tocó algo.
  tocar(x, y, now = this.eventos.last) {
    const p = this.p; if (!this.activo || !p) return false;
    // los que se atrapan tocándolos mientras pasan: King Kong (escala 1,9) y el fundador (escala del jefe, ~1,25)
    for (const [id, k, esc] of [['kong', this._kong, 1.9], ['fundador', this._fund, 1.25]]) {
      if (!k || k.done) continue;
      const q = walkerPos(k.w, now), alto = 22 * esc * q.k;
      if (Math.abs(x - q.x) < 9 * esc * q.k && y < q.y + 2 && y > q.y - alto) {
        if (id === 'kong') this._kong = null; else this._fund = null;
        this.eventos._bubble(k, { walker: k.w }, id === 'kong' ? '¡UUAAH!' : '¡UH UH!', now, now + 1400);
        G.sumarFamoso(p, id); if (id === 'kong') this._kongN = p.kongN || 0; this.cue('famoso', -1); this._festejo(14, now); this._ritmos(p); this.alFamoso?.(FAMOSO[id]);
        return true;
      }
    }
    for (const c of cosasCuriosas()) {
      const q = proy(c.X, c.h, c.Z), r = Math.max(5, c.r * q.s);
      if (Math.hypot(x - q.x, y - q.y) > r) continue;
      this._curiosa(c, q, now);
      return true;
    }
    return false;
  }
  _curiosa(c, q, now) {
    const p = this.p, ya = !!p.curioso?.[c.id];
    p.curioso ||= {}; p.curioso[c.id] = 1;
    const d = document.createElement('div'); d.className = 'granja-curioso' + (ya ? ' ya' : '');
    d.textContent = '?'; d.style.left = `calc(var(--k) * ${q.x.toFixed(1)}px)`; d.style.top = `calc(var(--k) * ${q.y.toFixed(1)}px)`;
    this.stage.append(d); setTimeout(() => d.remove(), 900);
    this.cue(ya ? 'curiosoYa' : 'curioso', -1);
    if (!G.tieneFamoso(p, 'jorge') && G.famosoAbierto(p, 'jorge') && CURIOSAS.every(id => p.curioso[id])) this._llega('jorge', now + 600);
  }

  // La pizarrita de la pared izquierda (2026-12-13, antes un cartel en el medio de la sala que tapaba): lo que está
  // activo ahora (la fiesta, el frenesí, la inspiración), escrito con tiza, cada uno con su cuenta atrás y una raya que
  // se borra. Se cuelga cuando empieza algo y se descuelga cuando no queda nada.
  _frenesi(now = performance.now()) {
    const p = this.p, F = this.fiestaEn, items = [], C = G.CONF;
    if (F) items.push({ k: 'fiesta', html: `<span class="t">¡FIESTA!</span>${botonAyuda('fiesta', 'la fiesta')}`, s: Math.max(0, (F.fin - now) / 1000), tot: C.fiesta.dura });
    if (p && G.frenesiFalta(p) > 0) items.push({ k: 'frenesi', html: `<span class="t">FRENESÍ</span> <b>×${G.efectoFrenesi(p)}</b>${botonAyuda('frenesi', 'el frenesí')}`, s: G.frenesiFalta(p), tot: G.duraFrenesi(p) });
    if (p && G.kongFalta(p) > 0) items.push({ k: 'kong', html: `<span class="t">KING KONG</span> <b>×${C.famosos.kong.efecto}</b>${botonAyuda('famosos', 'los famosos')}`, s: G.kongFalta(p), tot: C.famosos.kong.dura });
    // el mono adivino anota cuándo viene la próxima banana dorada (si no hay una en la sala)
    if (p && G.tieneFamoso(p, 'adivino') && !this.dor && this.proxDor) items.push({ k: 'adivino', html: `<span class="t">DORADA EN</span>${botonAyuda('famosos', 'los famosos')}`, s: Math.max(0, (this.proxDor - now) / 1000), tot: C.dorada.cadaMax });
    if (p && G.inspiraFalta(p) > 0) items.push({ k: 'inspira', html: `<span class="t">INSPIRADOS</span> <b>×${C.fiesta.inspira}</b>${botonAyuda('fiesta', 'la fiesta')}`, s: G.inspiraFalta(p), tot: C.fiesta.inspiraS });
    let c = this.cartelF;
    if (!items.length) { if (c && !c.classList.contains('fuera')) { c.classList.add('fuera'); this.stage.classList.remove('frenesi', 'con-pizarra'); c._k = ''; } return; }
    if (!c) { c = this.cartelF = document.createElement('div'); c.className = 'granja-pizarra fuera'; c.setAttribute('role', 'status'); c.innerHTML = '<i class="clavo"></i><div class="lineas"></div>'; this.stage.append(c); }
    // Un solo cartel en la pared (2026-12-25, pedido del usuario: nada tapa a nada): mientras está la pizarrita, la tabla de
    // «la granja de afuera» se descuelga y su número pasa a ser un renglón más, si hay lugar (entran 4).
    items.length = Math.min(items.length, 4);
    if (this._afuera > 0 && items.length < 4) items.push({ k: 'afuera', html: `<span class="t">AFUERA</span>${botonAyuda('afuera', 'la granja de afuera')}`, txt: fmtCorto(this._afuera) });
    this.stage.classList.add('con-pizarra');
    const k = items.map(x => x.k).join(), L = c.querySelector('.lineas');
    if (c._k !== k) {
      const viejas = new Set((c._k || '').split(','));
      c._k = k; L.innerHTML = items.map(x => `<div data-k="${x.k}" class="${viejas.has(x.k) ? '' : 'nueva'}"><div class="r">${x.html} <span class="s"></span></div>${x.txt ? '' : '<i class="raya"></i>'}</div>`).join('');
    }
    if (c.classList.contains('fuera')) { c.classList.remove('fuera'); c.classList.remove('cuelga'); void c.offsetWidth; c.classList.add('cuelga'); }
    this.stage.classList.toggle('frenesi', items.some(x => x.k === 'frenesi'));
    for (const x of items) {
      const d = L.querySelector(`[data-k="${x.k}"]`), t = x.txt ?? `${Math.ceil(x.s)} s`, e = d.querySelector('.s'), w = (Math.min(1, x.s / x.tot) * 100).toFixed(1) + '%';
      if (e.textContent !== t) e.textContent = t;
      if (!x.txt && d._w !== w) { d._w = w; d.querySelector('.raya').style.width = w; }
    }
  }

  // ---------------- Ánimo (2026-12-12) ----------------
  // En la barra de abajo: la cara de un mono en pixel art (triste, tranqui, contento, feliz) y una barra; la marca del
  // mínimo que dan los adornos. Al subir, la cara salta.
  _animo(p) {
    let b = this.botonAnimo;
    if (!b) {
      const tools = document.getElementById('tools'); if (!tools) return;
      b = this.botonAnimo = document.createElement('div'); b.className = 'granja-animo';
      b.innerHTML = `<canvas width="16" height="16"></canvas><span class="bar"><i class="piso"></i><i class="val"></i></span>${botonAyuda('animo', 'el ánimo')}`;
      (tools.querySelector('.boton-fiesta') || tools.querySelector('[data-tool="jefe"]'))?.after(b) ?? tools.append(b);
    }
    const a = G.animo(p), pi = G.pisoAnimo(p), cara = a < 0.15 ? 0 : a < 0.4 ? 1 : a < 0.7 ? 2 : 3;
    b.querySelector('.val').style.width = (a * 100).toFixed(1) + '%'; b.querySelector('.piso').style.left = (pi * 100).toFixed(1) + '%';
    b.title = `Ánimo ${Math.round(a * 100)} %: teclean ×${G.multAnimo(p).toFixed(2).replace('.', ',')}`;
    if (b._cara !== cara) { carita(b.querySelector('canvas'), cara); if (b._cara != null && cara > b._cara) { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); } b._cara = cara; }
  }
  subirAnimo(x) { if (!this.p) return; G.subirAnimo(this.p, x); this._animo(this.p); this._ritmos(this.p); }

  // ---------------- Los carteles del medio, de a uno (2026-12-25, pedido del usuario: nada tapa nada) ----------------
  // Hito, álbum, premio de la fiesta y casi-récord esperan a que se vaya el famoso que pasea y a que no haya otro cartel.
  // Lo que cambia la partida (maravedís, ánimo, diario) pasa en el momento: solo espera lo que se ve y se oye.
  hayCartel() { return !!this.stage.querySelector?.('.granja-hito, .granja-premio, .granja-foco, .ceremonia, .vuelo'); }
  _libre() { return !this.eventos.activo('famoso') && !this.maravillas.enFinal() && !this.hayCartel(); }
  _cuandoLibre(ver) {
    const c = this._carteles ||= [];
    if (!c.length && this._libre()) { ver(); return; }
    c.push({ ver, p: this.p }); if (c.length > 4) c.shift(); // con muchos juntos, los últimos (el diario los tiene todos)
  }
  _carteleria() {
    const c = this._carteles; if (!c?.length || !this._libre()) return;
    const q = c.shift(); if (q.p === this.p) q.ver(); // de otra partida (se empezó de cero): no va
  }

  // ---------------- Hitos (2026-12-12) ----------------
  // Al cruzar un umbral de una especie (G.hitosDe sube): cartel grande «¡HITO!», fanfarria y los de esa especie festejan.
  _hitos(p, now) {
    const antes = this.hitosV;
    this.hitosV = Object.fromEntries(G.CONF.hitos.especies.map(t => [t, G.hitosDe(p, t)]));
    if (!antes || G.CONF.hitos.efecto === 1) return;
    for (const t of G.CONF.hitos.especies) if (this.hitosV[t] > antes[t]) this.celebrarHito(t, this.hitosV[t], now);
  }
  celebrarHito(t, i, now = performance.now()) {
    const n = G.umbralHito(i - 1), d = document.createElement('div'); d.className = 'granja-hito'; d.setAttribute('role', 'status');
    d.innerHTML = `<div class="t">¡HITO!</div><div class="n">${fmtNum(n)} ${{ chimpance: 'chimpancés', mandril: 'mandriles', aullador: 'aulladores', orangutan: 'orangutanes' }[t]}</div>`
      + `<div class="i">teclean ×${String(G.efectoHito(this.p)).replace('.', ',')} · ya van ×${fmtNum(G.multHito(this.p, t))}</div>`;
    this._cuandoLibre(() => { this.stage.append(d); setTimeout(() => d.remove(), 3200); this.cue('hito', null); this._festejo(6, performance.now()); });
    const suyos = this.lug.map((L, id) => (L.estado === 'sentado' && L.esp === t ? id : -1)).filter(id => id >= 0 && !this.eventos.ocupado(id, now));
    for (const [k, id] of suyos.slice(0, 20).entries()) {
      this.engine.addModifier(id, { type: 'fiesta', tag: 'granja:hito', rateMul: 1, from: now + k * 40, duration: 1800, now });
    }
    this.subirAnimo(G.CONF.animo.hito);
    this.alHito?.(t, n);
  }

  // ---------------- Casi-récord y récord (2026-12-12) ----------------
  // G.avanzar anota en p.casi el mejor intento cuando igualó el récord o quedó a una letra (sorteo exacto). La sala lo
  // muestra en un foco con el estilo del monitor: las letras acertadas en amarillo, una por una, y la que falló en rojo
  // (sorteada entre las teclas que no son, con los pesos reales). Premio: la barra de la fiesta sube (10 % o 35 %). Un
  // récord nuevo la sube 10 % por letra (G.recordFiesta) y sale en el mismo foco, en dorado.
  _casi(p, now) {
    const n = p.casi?.n || 0, mejor = p.mejor, reng = `${p.edicion}|${G.indice(p)}`;
    if (this.rengV !== reng) { const eraOtro = this.rengV != null; this.rengV = reng; if (eraOtro) { this.mejorV = mejor; this.casiN = n; return; } } // otro renglón: el récord empieza de nuevo
    // de a palabras, los renglones pueden salir varios por minuto: el foco es solo para los que cuestan (más de 10 min)
    if (G.porPalabras(p) && G.lgTasa(p, G.largo(p)) > -2.8) { this.mejorV = mejor; this.casiN = n; return; }
    if (this.casiN == null) { this.casiN = n; this.mejorV = mejor; return; }
    // récord nuevo: la barra sube un 10 % por letra (los de 1 o 2 letras salen enseguida; desde 10 letras, la llena)
    if (mejor > this.mejorV) { this.mejorV = mejor; this.casiN = n; this.empujeRecord = this.fiestaEn ? 0 : G.porPalabras(p) ? 0.1 : G.recordFiesta(mejor); G.empujarFiesta(p, this.empujeRecord); this.foco('record', mejor, now); return; }
    if (n === this.casiN) return;
    this.casiN = n;
    if (mejor < G.CONF.fiesta.casiDesde || this.fiestaEn) return;   // durante la fiesta no carga: si no, termina una y ya está la otra               // con récords cortos, igualar o quedar a una letra pasa a cada rato
    const k = p.casi.k, iguala = k >= mejor;
    if (now - (this.tCasi || 0) < 90000) return;   // igualar o quedar a una letra pasa seguido: a lo sumo uno cada 90 s a la vista
    this.tCasi = now;
    const lleno = G.empujarFiesta(p, iguala ? G.CONF.fiesta.iguala : G.CONF.fiesta.casi);
    this.foco(iguala ? 'iguala' : 'casi', k, now);
    if (lleno) this.cue('fiestaLista', null);
  }
  foco(tipo, k, now = performance.now()) {
    if (this.fiestaEn || document.visibilityState !== 'visible') return;
    const empuje = this.empujeRecord;
    this._cuandoLibre(() => { if (!this.fiestaEn) this._verFoco(tipo, k, empuje); });
  }
  _verFoco(tipo, k, empuje) {
    this._foco?.remove();
    const frase = G.frase(this.p), ok = frase.slice(0, k), sig = G.porPalabras(this.p) ? null : frase[k];
    // la tecla que falló: al azar entre las que no son, con los pesos del sector de letras (los del cartel de los macacos)
    let mala = '';
    if (tipo !== 'record' && sig != null) {
      const ws = KEYS.map((ch, i) => (ch === sig ? 0 : this.w?.[i] ?? 1)), tot = ws.reduce((a, b) => a + b, 0);
      let r = Math.random() * tot, i = 0; while (i < ws.length - 1 && (r -= ws[i]) > 0) i++; mala = KEYS[i];
    }
    const d = this._foco = document.createElement('div'); d.className = 'granja-foco ' + tipo; d.setAttribute('role', 'status');
    const TIT = { casi: '¡CASI!', iguala: '¡IGUALÓ EL RÉCORD!', record: '¡NUEVO RÉCORD!' };
    const PREMIO = { casi: `fiesta +${Math.round(G.CONF.fiesta.casi * 100)} %`, iguala: `fiesta +${Math.round(G.CONF.fiesta.iguala * 100)} %`, record: (empuje ?? 1) >= 1 ? '¡fiesta llena!' : empuje ? `fiesta +${Math.round(empuje * 100)} %` : '¡récord!' };
    const letras = [...ok].map(ch => `<b>${ch === ' ' ? '·' : ch}</b>`).join('') + (mala ? `<b class="mala">${mala === ' ' ? '·' : mala}</b>` : '');
    d.innerHTML = `<div class="vidrio"><div class="frase">${letras}<span class="cursor">█</span></div></div>`
      + `<div class="tit">${TIT[tipo]}</div><div class="premio">${PREMIO[tipo]}</div>`;
    this.stage.append(d);
    const bs = [...d.querySelectorAll('.frase b')], paso = Math.max(35, Math.min(110, 1400 / bs.length));
    bs.forEach((b, i) => setTimeout(() => { b.classList.add('ve'); if (i % 2 === 0 || b.classList.contains('mala')) this.cue(b.classList.contains('mala') ? 'casiMal' : 'tecla', null); }, 250 + i * paso));
    const fin = 250 + bs.length * paso;
    setTimeout(() => { d.classList.add('cierra'); this.cue(tipo === 'casi' ? 'casi' : 'hito', null); if (tipo !== 'casi') this._festejo(tipo === 'record' ? 16 : 8); }, fin + 150);
    setTimeout(() => { if (this._foco === d) { d.remove(); this._foco = null; } }, fin + (tipo === 'record' ? 4200 : 2800));
  }

  // Página del álbum completa (cada 50 palabras nuevas): cartel de pergamino y +1 % de maravedís para siempre.
  paginaAlbum(now = performance.now()) {
    const p = this.p, pag = Math.floor(p.albumN / G.CONF.album.pagina);
    const d = document.createElement('div'); d.className = 'granja-hito album'; d.setAttribute('role', 'status');
    d.innerHTML = `<div class="t">ÁLBUM</div><div class="n">página ${pag} completa</div><div class="i">${fmtNum(p.albumN)} palabras · maravedís ×${String(G.CONF.album.efecto).replace('.', ',')} más</div>`;
    this._cuandoLibre(() => { this.stage.append(d); setTimeout(() => d.remove(), 3200); this.cue('logro', null); this._festejo(6, performance.now()); });
    this.alAlbum?.(pag);
  }

  // ---------------- Fiesta (2026-12-12) ----------------
  // La barra del botón «Fiesta» se llena con lo que cobran por palabra los monos de la sala (G.cargarFiesta: en promedio
  // ~7 min; las palabras largas la hacen saltar). Llena, el botón late: al tocarlo baja la bola de disco, se apagan las
  // luces, suena la música y todos bailan (sin dejar de teclear: la ley no cambia) durante 20 s. Al final, el premio:
  // 4 min de maravedís de golpe (con monedas que llueven) y «inspirados», ritmo ×2 por 90 s.
  _cargarFiesta(monto) {
    const p = this.p; if (!p || this.fiestaEn) return;
    if (G.cargarFiesta(p, monto, this.salaPorSeg)) { this.cue('fiestaLista', null); this.alDorada?.(); }
  }
  _botonFiesta() {
    if (this.bFiesta !== undefined) return this.bFiesta;
    const tools = document.getElementById('tools'); if (!tools) return (this.bFiesta = null);
    const b = this.bFiesta = document.createElement('button'); b.type = 'button'; b.className = 'boton-fiesta';
    const ico = document.createElement('canvas'); ico.width = ico.height = 28; dibujarBola(ico, 0); this.icoBola = ico;
    b.innerHTML = '<span class="carga"></span>'; b.append(ico);
    const t = document.createElement('span'); t.className = 'txt'; t.textContent = 'Fiesta'; b.append(t);
    b.addEventListener('click', () => this.armarFiesta());
    const jefe = tools.querySelector('[data-tool="jefe"]'); jefe ? jefe.after(b) : tools.append(b);
    return b;
  }
  _fiesta(now) {
    const b = this._botonFiesta(), p = this.p;
    if (b && p) {
      const f = Math.min(1, p.fiesta || 0), lista = f >= 1 && !this.fiestaEn, w = (f * 100).toFixed(1) + '%';
      if (b._w !== w) { b._w = w; b.firstChild.style.width = w; b.title = lista ? '¡Armá la fiesta!' : `Fiesta: ${Math.floor(f * 100)} % (se llena con las palabras de la sala)`; }
      // el retablo de Maese Pedro: si nadie la toca, la fiesta arranca sola
      const corte = now - (this._tMira ?? now) > 1000; this._tMira = now; // volvió de otra pestaña: los 15 s empiezan de nuevo
      if (!lista || corte) this._tLista = null; else if (G.tieneMaravilla(p, 'retablo') && document.visibilityState === 'visible' && now - (this._tLista ??= now) > G.CONF.maravillas.retablo.espera * 1000 && !this.hayCartel() && !document.querySelector('.cartel-fondo')) { this._tLista = null; this.armarFiesta(now); }
      if (b._l !== lista && lista) mostrarCartel('fiesta'); // la primera vez que se llena: cómo se arma y qué da
      if (b._l !== lista) { b._l = lista; b.classList.toggle('lista', lista); b.querySelector('.txt').textContent = lista ? '¡FIESTA!' : 'Fiesta'; }
      if (lista && now - (this._tIco || 0) > 120) { this._tIco = now; dibujarBola(this.icoBola, now / 900); }
    }
    if (p?.pozo && !this.fiestaEn && now - (this._tPozo ??= now) > 60000 && !this.stage.querySelector('.granja-premio')) { const m = G.cobrarPozo(p); this.alFiesta?.(m, 0); } // el cartel no llegó a salir
    const F = this.fiestaEn; if (!F) return;
    if (now - F.tBola > 90) { F.tBola = now; dibujarBola(F.cv, now / 700); }
    if (now >= F.tGlobo) {
      F.tGlobo = now + 250 + Math.random() * 300;
      const ids = this.lug.map((L, id) => (L.estado === 'sentado' ? id : -1)).filter(id => id >= 0 && !this.eventos.ocupado(id, now));
      if (ids.length) { const id = ids[Math.floor(Math.random() * ids.length)]; this.eventos._bubble(null, id, FIESTA_GLOBOS[Math.floor(Math.random() * FIESTA_GLOBOS.length)], now, now + 1100, 'normal', true); }
    }
    if (now >= F.fin) this.terminarFiesta(now);
  }
  // Arma la fiesta (también desde la consola: RM.granja.sala.armarFiesta(); con forzar, aunque la barra no esté llena).
  armarFiesta(now = performance.now(), { forzar = false } = {}) {
    const p = this.p; if (!p || this.fiestaEn) return false;
    if (forzar) p.fiesta = 1;
    if (!G.empezarFiesta(p)) return false;
    const D = G.CONF.fiesta.dura * 1000;
    this.jefe?.bailar(now + D, now); // el jefe también viene a bailar
    // las luces: reflejos de la bola, puestos al azar (sin grilla) en una rueda que gira alrededor de la bola
    const luces = document.createElement('div'); luces.className = 'fiesta-luces';
    const giro = document.createElement('div'); giro.className = 'giro'; luces.append(giro);
    const COL = ['#ff5ad2', '#5ad8ff', '#ffe65a', '#8cff78', '#ffffff', '#b07bff'];
    for (let i = 0; i < 240; i++) {
      const a = Math.random() * Math.PI * 2, r = 2 + Math.sqrt(Math.random()) * 34, e = document.createElement('i');
      e.style.left = (50 + Math.cos(a) * r).toFixed(2) + '%'; e.style.top = (50 + Math.sin(a) * r).toFixed(2) + '%';
      e.style.setProperty('--c', COL[i % COL.length]); e.style.setProperty('--t', (1.4 + Math.random() * 2.6).toFixed(2));
      e.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's'; giro.append(e);
    }
    const bola = document.createElement('div'); bola.className = 'fiesta-bola';
    const cv = document.createElement('canvas'); cv.width = cv.height = 28; dibujarBola(cv, 0); bola.append(cv);
    this.stage.append(luces, bola);
    requestAnimationFrame(() => requestAnimationFrame(() => { luces.classList.add('on'); bola.classList.add('baja'); }));
    this.fiestaEn = { t0: now, fin: now + D, luces, bola, cv, tBola: 0, tGlobo: now + 900 };
    this.stage.classList.add('fiesta');
    for (const [id, L] of this.lug.entries()) if (L.estado === 'sentado')
      this.engine.addModifier(id, { type: 'fiesta', tag: 'granja:fiesta', rateMul: 1, from: now + 400 + Math.random() * 900, until: now + D, now });
    this.cue('fiestaMusica', G.CONF.fiesta.dura);
    this.alDorada?.();
    return true;
  }
  terminarFiesta(now = performance.now()) {
    const F = this.fiestaEn, p = this.p; if (!F) return null;
    this.fiestaEn = null; this.stage.classList.remove('fiesta');
    for (const id of this.lug.keys()) this.engine.removeModifiers(id, { tag: 'granja:fiesta' });
    F.luces.classList.remove('on'); F.bola.classList.remove('baja'); F.bola.classList.add('sube');
    setTimeout(() => { F.luces.remove(); F.bola.remove(); }, 1600);
    const plata = G.armarPozo(p).monto;
    this._ritmos(p); this._tPozo = now; this.alDorada?.();
    this._cuandoLibre(() => { if (p.pozo) { this.cue('fiestaPremio', null); this._festejo(14, performance.now()); this._premio(p); } });
    return plata;
  }
  // El premio: cartel grande con el número que sube. (2026-12-30) Te plantás o lo jugás a doble o nada con una moneda justa
  // (hasta 3 veces). Si no tocás nada en 12 s, se planta solo: el que no está mirando nunca pierde. El resultado se guarda
  // apenas se tira (recargar la página no lo cambia).
  _premio(p) {
    const D = G.CONF.fiesta.doble, d = document.createElement('div'); d.className = 'granja-premio apuesta'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'El premio de la fiesta');
    d.innerHTML = `<div class="t">¡QUÉ FIESTA!</div><canvas class="moneda" width="28" height="28" hidden></canvas><div class="n">+0</div><div class="m">maravedís</div>`
      + `<div class="botones"><button type="button" class="planto">Me los llevo</button><button type="button" class="doble">Doble o nada</button></div><div class="cuenta"><i></i></div>`
      + `<div class="i">Una moneda: la mitad de las veces ganás el doble y la otra mitad, nada.</div>`;
    for (const ev of ['click', 'pointerdown', 'mousedown', 'touchstart']) d.addEventListener(ev, e => e.stopPropagation());
    this.stage.append(d);
    const de = s => d.querySelector(s), n = de('.n'), bs = [de('.planto'), de('.doble')], moneda = de('.moneda'); let visto = 0, vence = null;
    const sube = (hasta, dur = 1200) => { const a = visto, t0 = performance.now(); visto = hasta;
      const paso = () => { const u = Math.min(1, (performance.now() - t0) / dur), e = 1 - (1 - u) ** 3; n.textContent = '+' + (hasta < 1e6 ? fmtNum : fmtCorto)(a + (hasta - a) * e); if (u < 1 && d.isConnected && visto === hasta) requestAnimationFrame(paso); }; paso(); };
    const cerrar = ms => { clearTimeout(vence); d.classList.add('cerrando'); setTimeout(() => d.classList.add('sale'), ms); setTimeout(() => d.remove(), ms + 500); };
    const espera = () => { for (const b of bs) b.disabled = false; const c = de('.cuenta i'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = `cuentaBaja ${D.espera}s linear forwards`; clearTimeout(vence); vence = setTimeout(planto, D.espera * 1000); };
    const planto = () => {
      if (d.classList.contains('cerrando')) return; if (this.p !== p || !p.pozo) { cerrar(0); return; }
      const veces = p.pozo.n, plata = G.cobrarPozo(p); d.classList.add('cobrado'); de('.t').textContent = '¡COBRADO!'; de('.i').textContent = `Inspirados: teclean ×${G.CONF.fiesta.inspira} un rato`;
      this.cue(veces ? 'fiestaPremio' : 'compraGrande', null); this._monedas(28 + veces * 12); this.alFiesta?.(plata, veces); cerrar(1900);
    };
    const doblo = () => {
      if (d.classList.contains('cerrando') || bs[1].disabled) return; if (this.p !== p || !p.pozo) { cerrar(0); return; }
      clearTimeout(vence); for (const b of bs) b.disabled = true; de('.cuenta i').style.animation = 'none';
      const antes = p.pozo.monto, gana = G.doblarPozo(p, randFloat); this.alDorada?.();
      moneda.hidden = false; d.classList.add('tira'); de('.t').textContent = 'CARA O CECA…'; this.cue('moneda', null);
      const t0 = performance.now(), giro = () => { const t = performance.now() - t0, u = Math.min(1, t / 1500), a = (1 - (1 - u) ** 2) * Math.PI * (gana ? 10 : 11); dibujarMoneda(moneda, a); moneda.style.transform = `translateY(${(-Math.sin(u * Math.PI) * 28).toFixed(0)}%)`; if (u < 1 && d.isConnected) requestAnimationFrame(giro); }; giro();
      setTimeout(() => {
        d.classList.remove('tira'); if (this.p !== p) { cerrar(0); return; }
        if (!gana) { visto = 0; n.textContent = '0'; d.classList.add('perdio'); de('.t').textContent = '¡NADA!'; de('.i').textContent = 'Los monos siguen inspirados un rato igual.'; this.cue('casi', null); this._quejas(8); this.alFiesta?.(0, 1, antes); cerrar(2400); return; }
        d.classList.remove('gano'); void d.offsetWidth; d.classList.add('gano'); de('.t').textContent = ['¡EL DOBLE!', '¡CUATRO VECES!', '¡OCHO VECES!'][p.pozo.n - 1] ?? '¡EL DOBLE!'; sube(p.pozo.monto, 900); this.cue('hito', null); this._festejo(8 + p.pozo.n * 5); this._monedas(10);
        if (G.puedeDoblar(p)) espera(); else setTimeout(planto, 1300);
      }, 1550);
    };
    bs[0].addEventListener('click', planto); bs[1].addEventListener('click', doblo);
    sube(p.pozo.monto, 1400); this._monedas(28); espera();
  }
  _monedas(cuantas) {
    for (let i = 0; i < cuantas; i++) {
      const m = document.createElement('div'); m.className = 'moneda-cae';
      m.style.animationDelay = (0.15 + Math.random() * 0.7).toFixed(2) + 's';
      m.style.setProperty('--x', ((Math.random() - 0.5) * 320).toFixed(0)); m.style.setProperty('--y', (40 + Math.random() * 60).toFixed(0));
      this.stage.append(m); setTimeout(() => m.remove(), 3200);
    }
  }
  // Unos cuantos monos protestan (solo sonidos de mono).
  _quejas(cuantas, now = performance.now()) {
    const ids = this.lug.map((L, id) => (L.estado === 'sentado' ? id : -1)).filter(id => id >= 0 && !this.eventos.ocupado(id, now));
    for (let i = 0; i < cuantas && ids.length; i++) { const [id] = ids.splice(Math.floor(Math.random() * ids.length), 1), t = now + i * 130; this.eventos._bubble(null, id, ['¡IIIH!', '¡UUUH!', '¡AU AU!'][i % 3], t, t + 1300, 'normal', true); }
  }
  // Hace pasar ya al reclutador de ese rango (si no hay uno paseando); el próximo paseo se cuenta desde este.
  paseo(rango, now = performance.now()) {
    const inst = this.eventos.disparar(rango, now);
    const n = Math.max(1, this.n?.[rango] || 0);
    if (inst) this.prox[rango] = now + esperaPaseo(rango, n);
    return inst;
  }
  // Cada cuadro: los que tocan pasan; sin ninguno de ese rango en la partida, no pasa nunca.
  _paseos(now) {
    if (!this.n) return;
    for (const r of Object.keys(PASEOS)) {
      const n = this.n[r];
      if (!(n >= 1)) { this.prox[r] = null; continue; }
      if (this.prox[r] == null) { this.prox[r] = now + esperaPaseo(r, n); continue; }
      if (now < this.prox[r]) continue;
      if (!this.paseo(r, now)) this.prox[r] = now + REINTENTO; // otro igual paseando o un apagón: reintenta
    }
  }
  // El papelito que sube: qué se compró y cómo cambió la ley (exacto; compra.js).
  papelito(que, efecto) {
    this._pap?.remove();
    const d = this._pap = document.createElement('div');
    d.className = 'granja-efecto'; d.setAttribute('role', 'status');
    const fila = c => `<div class="${c.clave === 'linea' && c.antes === c.despues ? 'igual' : c.mejora ? 'mejora' : 'peor'}">${c.txt}</div>`;
    const cambios = efecto.cambios.slice(0, 3);
    d.innerHTML = `<div><span class="que">${que}</span>${cambios[0]?.txt ?? ''}</div>` + cambios.slice(1).map(fila).join('');
    d.firstElementChild.className = cambios[0] && !(cambios[0].antes === cambios[0].despues) ? (cambios[0].mejora ? 'mejora' : 'peor') : 'igual';
    this.stage.append(d);
    setTimeout(() => { if (this._pap === d) { d.remove(); this._pap = null; } }, 3300);
  }

  // ---------------- Internos ----------------
  _vaciar(id, now = performance.now()) {
    const L = this.lug[id];
    if (L.w) this.eventos.walkers = this.eventos.walkers.filter(w => w !== L.w);
    L.esp = null; L.estado = 'vacio'; L.w = null; L.sale = null;
    this.engine.removeModifiers(id, { tag: APOYO }); this.engine.removeModifiers(id, { tag: FUERA }); // la espera (se iba) no queda dibujada sentada
    this.engine.addModifier(id, { type: 'caminar', tag: FUERA, rateMul: 0, now });
  }
  // Se levanta y camina hasta la puerta (el mismo caminante de los eventos, al revés que el que entra).
  _salir(id, now) {
    const L = this.lug[id], s = this.scene.slots[id];
    this.eventos._sacarDeEventos(id, now); // si estaba en un evento (comiendo, durmiendo…), lo deja
    for (const x of [...this.engine.monkeys[id].mods]) if (x.type !== 'jefe') this.engine.removeModifiers(id, { tag: x.tag }); // también la espera
    this.engine.addModifier(id, { type: 'caminar', tag: FUERA, rateMul: 0, now });
    const { pts, cum } = tiempos(camino(enLugar(s), enPiso(ENTRADA)), VEL);
    L.w = { id, pts, cum, t0: now, fallAt: Infinity, fallEnd: Infinity, end: now + cum[cum.length - 1], variant: ESPECIES_SALA.indexOf(L.sale), granja: true };
    this.eventos.walkers.push(L.w);
    if (now - (this._sonoSale || -1e9) > 1500) { this._sonoSale = now; this.cue('entra', id); } // los pasos, no uno por mono
  }
  _entrar(id, now) {
    const L = this.lug[id], s = this.scene.slots[id];
    const { pts, cum } = tiempos(camino(enPiso(ENTRADA), enLugar(s)), VEL);
    L.w = { id, pts, cum, t0: now, fallAt: Infinity, fallEnd: Infinity, end: now + cum[cum.length - 1], variant: ESPECIES_SALA.indexOf(L.esp), granja: true };
    L.estado = 'entra';
    this.eventos.walkers.push(L.w);
    this.cue('entra', id);
  }
  _sentar(id, now, conGlobo) {
    const L = this.lug[id];
    if (L.w) this.eventos.walkers = this.eventos.walkers.filter(w => w !== L.w);
    L.w = null; L.estado = 'sentado';
    this.scene.slots[id].variant = ESPECIES_SALA.indexOf(L.esp);
    this.engine.removeModifiers(id, { tag: FUERA });
    if (TECLEAN.has(L.esp)) { this.engine.removeModifiers(id, { tag: APOYO }); this._ritmo(id, L.esp); }
    else this.engine.addModifier(id, { type: 'apoyo', tag: APOYO, rateMul: 0, now });
    if (conGlobo) {
      this.eventos._bubble(null, id, '¡UH AH!', now, now + 1300, 'normal', true);
      this.cue('sentarse', id);
    }
  }
  // Los aulladores sentados gritan cuando les toca (proceso de Poisson con su ritmo real, tope 1 por segundo cada uno).
  _aullar(now) {
    if (!(this.rAull > 0)) return;
    const r = Math.min(AULLA.topeSeg, this.rAull);
    for (const [id, L] of this.lug.entries()) {
      if (L.estado !== 'sentado' || L.esp !== 'aullador') { L.prox = null; continue; }
      if (L.prox == null) { L.prox = now + -Math.log(Math.random()) / r * 1000; continue; }
      if (now < L.prox) continue;
      L.prox = now + -Math.log(Math.random()) / r * 1000;
      if (this.eventos.ocupado(id, now) || this.engine.monkeys[id].forced) continue; // en otro evento: este grito no se ve
      if (now < (this._gritoLibre || 0)) { L.prox = this._gritoLibre + 30; continue; } // otro está gritando: espera su turno (si no, las palabras se mezclan)
      this._gritoLibre = now + 120;
      const [cerca, todas] = this._vocabulario(), lista = Math.random() < this.qAull ? cerca : todas, w = lista[Math.floor(Math.random() * lista.length)]; // el aullador grita su vocabulario (modelo.pPalabra)
      // la palabra sale de golpe (un grito): así queda junta en la pantalla y no mezclada con las letras de los demás
      this.engine.forzar(id, w + ' ', { from: now, rate: AULLA.letrasSeg, jitter: 0 });
      const fin = now + AULLA.graznidoMs;
      this.engine.addModifier(id, { type: 'grito', tag: 'granja:grito', rateMul: 0, now, until: fin });
      this.eventos._bubble(null, id, AULLA.globos[Math.floor(Math.random() * AULLA.globos.length)], now, fin, 'grito', true);
      (this.eventos.tintasExtra ||= new Map()).set('f' + id, AULLA.tinta); this.eventos.ver++;
      if (now - (this._sonoGrito || -1e9) > 1500) { this._sonoGrito = now; this.cue('grito', id); }
      this.gritos = (this.gritos || 0) + 1; this.ultimaPalabra = w;
    }
  }
  // Qué gritan: en la primera edición, su vocabulario de siempre; después, el del libro entero, y con el cartel, solo las
  // palabras que se escriben con las letras del renglón (las mismas cuentas que modelo.lgTasaRenglon).
  _vocabulario() {
    const i = G.indice(this.p); if (!(i > 0) || !LIBRO.listo) return [FILTRADO_OK, VOCAB_OK];
    this._vocLibro ||= [...new Set([...M.DICC, ...LIBRO.extra])].filter(sinTecla);
    if (this._vocI !== i) { const s = renglon(i)?.letras; if (!s) return [FILTRADO_OK, VOCAB_OK]; this._vocI = i; this._vocCerca = this._vocLibro.filter(w => { for (const c of w) if (!s.has(c)) return false; return true; }); }
    return [this._vocCerca, this._vocLibro];
  }
  // Ritmo y pesos de tecla reales (los del sector de letras), recalculados solo si cambiaron.
  _ritmos(p) {
    // aullador: palabras por segundo de su sector ÷ aulladores (con bananas, pluma, releer), y q de los macacos de palabras
    const pal = p.sec.palabras?.monos || {}, nA = pal.aullador || 0;
    if (nA >= 1) { const h = G.hojas({ ...p, sec: { palabras: p.sec.palabras } })[0]; this.rAull = h.Rw / nA; this.qAull = h.q; } else this.rAull = 0;
    const c = p.sec.plata.monos, f = G.CONF.jefeFila && c.mandril ? Math.pow(1 + c.mandril, G.CONF.jefeFila) : 1;
    this.mh = Object.fromEntries([...TECLEAN].map(t => [t, G.multEsp(p, t)]));
    const m = G.mult(p) * f, q = M.qMacacos(c.macaco || 0), clave = m + ':' + q + ':' + Object.values(this.mh).join(',');
    if (clave === this.clave) return;
    this.clave = clave; this.m = m; this.w = KEYS.map(ch => M.pTecla(ch, q, null)); this.ppl = M.plataPorLetra(q, null); this.escala = M.escalaPago(q, null);
    for (const [id, L] of this.lug.entries()) if (L.estado === 'sentado' && TECLEAN.has(L.esp)) this._ritmo(id, L.esp);
  }
  _ritmo(id, esp) {
    if (this.m == null) return;
    this.engine.setRate(id, Math.min(TOPE_RITMO, M.TIPOS[esp].ritmo * this.m * (this.mh?.[esp] ?? 1)));
    this.engine.setWeights(id, this.w);
  }
  // Jornal (pedido del usuario, 2026-12-11): el reloj de la pared cuenta los 5 minutos (scene.jornal) y, cuando se
  // paga, suena y los monos festejan; si no alcanzó, protestan (y los que renuncian salen caminando, por sincronizar).
  // Si pasaron varios jornales de golpe (la pestaña dormida, sin conexión), no se festeja: solo se pone al día.
  _jornal(p, now) {
    const J = G.CONF.jornal, frac = 1 - G.jornalFalta(p) / J, sc = this.scene.jornal ||= { frac: 0, suena: 0 };
    sc.frac = frac;
    const antes = this._jT; this._jT = p.jornalT;
    if (antes == null || !(p.jornalT > antes) || p.jornalT - antes > J * 1.5 || !p.ultimoJornal) return;
    sc.suena = now + 1600;
    const pago = p.ultimoJornal.pago;
    this.cue(pago ? 'jornal' : 'jornalSinPaga', null);
    const sentados = this.lug.map((L, id) => (L.estado === 'sentado' ? id : -1)).filter(id => id >= 0 && !this.eventos.ocupado(id, now));
    for (let i = 0; i < Math.min(6, sentados.length); i++) {
      const j = i + Math.floor(Math.random() * (sentados.length - i)); [sentados[i], sentados[j]] = [sentados[j], sentados[i]];
      const t = now + 300 + i * 140, g = pago ? BANANA_GLOBOS : PROTESTA;
      this.eventos._bubble(null, sentados[i], g[i % g.length], t, t + 1400, pago ? 'normal' : 'grito', true);
    }
  }
  // Lo cobrado por palabra y lo que esos monos habrían cobrado en promedio, desde la última vez (lo lee la tienda en
  // cada tic: suma `pagado` y descuenta `esperado`).
  cobro() { const c = this.cob; if (!c) return null; const r = { pagado: c.pagado, esperado: c.esperado }; c.pagado = c.esperado = 0; return r; }
  _cobrar(now) {
    const e = this.engine, c = this.cob ||= { next: e.count, run: '', idx: [], t: now, pagado: 0, esperado: 0 };
    const dt = now - c.t; c.t = now;
    // pestaña dormida o un salto del reloj: esas letras no se cobran acá (la tienda pagó el promedio)
    if (!(dt > 0) || dt > 2000 || e.count - c.next > e.cap || this.m == null) { c.next = e.count; c.run = ''; c.idx.length = 0; return; }
    const S = this._S ||= new Set(); S.clear();
    let Rm = 0, Re = 0;
    for (const [id, L] of this.lug.entries()) {
      if (L.estado !== 'sentado' || !TECLEAN.has(L.esp)) continue;
      const mk = e.monkeys[id];
      if (!(mk.rate > 0) || mk.forced || mk.mods.some(x => x.weights)) continue;
      S.add(id); Rm += M.TIPOS[L.esp].ritmo * this.m * (this.mh?.[L.esp] ?? 1); Re += mk.rate;
    }
    const k = this.hp * this.mp;
    if (Rm > 0) c.esperado += Rm * dt / 1000 * this.ppl * k;
    this.salaPorSeg = Rm * this.ppl * k; // lo que cobra la sala por segundo, en promedio (para la barra de la fiesta)
    const F = Re > 0 ? Rm / Re : 0;
    for (; c.next < e.count; c.next++) {
      const i = c.next;
      if (e.forcedAt(i) || !S.has(e.monkeyAt(i))) continue; // transparentes: no cortan la racha
      const ch = KEYS[e.keyAt(i)];
      if (!ES_LETRA.test(ch)) { c.run = ''; c.idx.length = 0; continue; }
      c.run = (c.run + ch).slice(-PAL.max); c.idx.push(i); if (c.idx.length > PAL.max) c.idx.shift();
      for (let len = 2; len <= c.run.length; len++) {
        const w = c.run.slice(-len);
        if (!PAL.sets[len]?.has(w)) continue;
        const monto = M.valor(len) * (this.escala?.[len] ?? 1) * F * k; // escala: con todas las palabras del Quijote, el promedio de siempre
        // Álbum (2026-12-12): la primera vez que sale una palabra cobra ×albumX y queda pegada en el álbum
        const nueva = this.p && G.anotarAlbum(this.p, w), pago = nueva ? monto * G.albumX(this.p) : monto;
        c.pagado += pago; this._verCobro(e.monkeyAt(i), pago, w, now, nueva); this._cargarFiesta(monto); // la barra, con el cobro de siempre (sin el extra del álbum)
        if (nueva && this.p.albumN % G.CONF.album.pagina === 0) this.paginaAlbum(now);
        this.screen?.mark(c.idx[c.idx.length - len], i, kindCobrada(len), now); // en la pantalla grande, del color de su largo
      }
    }
  }
  // El «+N» que sube del mono que cerró la palabra. Las de 2 letras, de a una cada tanto (con muchos monos son varias
  // por segundo); las más largas, siempre, con su sonido.
  // Nunca se pisan (2026-12-25): cada uno reserva la franja por la que sube; si está ocupada busca otra cerca, y si no hay
  // lugar no sale (el maravedí se cobra igual). Las «¡NUEVA!» esperan su turno.
  // Los rectángulos que va a ocupar el famoso que pasea durante los próximos ms (con su globo al llegar): su recorrido se
  // sabe de antemano (walkerPos), así las palabras esquivan también el camino y no solo dónde está ahora.
  _cajasFamoso(now, ms) {
    const inst = this.eventos.activo('famoso'); if (!inst) return [];
    const out = [], e = TALLA[inst.quien] || 1.1;
    for (const w of this.eventos.walkers) if (w.inst === inst) for (let dt = 0; dt <= ms; dt += 150) {
      const t = now + dt; if (t > w.end) break;
      const q = walkerPos(w, t), a = 7.8 * e * q.k + 1, p = inst.parada, habla = p && t > p.desde && t < p.desde + 2000;
      out.push({ x0: q.x - (habla ? Math.max(a, 21) : a), x1: q.x + (habla ? Math.max(a, 21) : a), y0: q.y - 18.5 * e * q.k - (habla ? 16 : 0), y1: q.y + 4 });
    }
    return out;
  }
  _lugarCobro(d, x, y, dura = 0) {
    const w = d.offsetWidth / this._k() + 4, h = d.offsetHeight / this._k(), SUBE = 14;
    const pan = document.querySelector('#panels > .panel:not([hidden])') ? document.getElementById('panels').offsetLeft / this._k() - 2 : 636;
    if (this.stage.querySelector('.granja-hito, .granja-premio')) return null; // hay un cartel de festejo en el medio
    if (x > pan) return null; // el mono quedó detrás del panel abierto
    this.cobros = (this.cobros || []).filter(r => r.d.isConnected);
    const adentro = v => Math.max(4 + w / 2, Math.min(pan - w / 2, v)), min = 131 + SUBE + h; // por debajo del monitor y de su tecla
    const fam = this._cajasFamoso(performance.now(), dura), xs = [adentro(x)], pisa = (o, r) => o.x0 < r.x1 && o.x1 > r.x0 && o.y0 < r.y1 && o.y1 > r.y0;
    const fijas = this.maravillas.cajas(); if (fijas.length) xs.push(adentro(fijas[0].x1 + w / 2 + 1)); // tampoco sobre el estante de los libros
    if (fam.length) { // con un famoso paseando también vale correrse a un costado de él (primero, al más cercano)
      const izq = adentro(Math.min(...fam.map(o => o.x0)) - w / 2 - 1), der = adentro(Math.max(...fam.map(o => o.x1)) + w / 2 + 1);
      xs.push(...(Math.abs(izq - x) < Math.abs(der - x) ? [izq, der] : [der, izq]));
    }
    for (const cx of xs) for (const i of [0, 1, -1, 2, -2, 3, -3]) {
      const yb = Math.max(min, y) + i * (h + SUBE); if (yb < min || yb > 338) continue;
      const r = { x0: cx - w / 2, x1: cx + w / 2, y0: yb - h - SUBE, y1: yb, d };
      if (this.cobros.some(o => pisa(o, r)) || fam.some(o => pisa(o, r)) || fijas.some(o => pisa(o, r))) continue;
      this.cobros.push(r); return { x: cx, y: yb };
    }
    return null;
  }
  _k() { return +this.stage.style.getPropertyValue('--k') || 1; }
  _verCobro(id, monto, w, now, nueva = false, intento = 0) {
    const eraNueva = nueva;
    // las nuevas se ven grandes mientras haya pocas en pantalla; si salen muchas juntas (al principio), más chicas, pero
    // siempre con su «¡NUEVA! «PALABRA» +N» (pedido del usuario, 2026-12-16)
    const marca = nueva;
    if (nueva && this.stage.querySelectorAll('.granja-cobro.nueva').length >= 3) nueva = false;
    const gordo = w.length >= 4 || nueva;
    if (!gordo && !marca && (now - (this._tVer || 0) < COBRO.verMs || this.stage.querySelectorAll('.granja-cobro').length >= COBRO.vivos)) return;
    this._tVer = now;
    const s = this.scene.center(id), d = document.createElement('div');
    d.className = 'granja-cobro' + (nueva ? ' gordo nueva' : gordo ? ' gordo' : marca ? ' medio nueva-chica' : w.length === 3 ? ' medio' : '');
    d.textContent = marca ? `¡NUEVA! «${w}» +${fmtNum(monto)}` : (gordo ? w + ' ' : '') + '+' + fmtNum(monto);
    const dura = nueva ? 2600 : gordo ? 2200 : 1100;
    this.stage.append(d);
    const q = this._lugarCobro(d, s.x, s.y - 14 * s.k, dura);
    if (!q) {
      d.remove();
      if (eraNueva && intento < 6) setTimeout(() => this._verCobro(id, monto, w, performance.now(), true, intento + 1), 500);
      return;
    }
    d.style.left = `calc(var(--k) * ${q.x.toFixed(1)}px)`; d.style.top = `calc(var(--k) * ${q.y.toFixed(1)}px)`;
    setTimeout(() => d.remove(), dura);
    if (nueva) { this.cue('palabraNueva', id); this._tSon = now; return; }
    if (w.length >= 3 && now - (this._tSon || 0) > COBRO.sonidoMs) { this._tSon = now; this.cue(gordo ? 'palabraGrande' : 'palabra', id); }
  }
  _cartel(r) {
    const c = this.cartel, ver = r.totalAfuera > 0;
    if (c.hidden === ver) c.hidden = !ver;
    if (!ver) { this._afuera = 0; return; }
    // Con reclutadores la granja crece en cada cuadro: el número se reescribe a lo sumo 10 veces por segundo y el salto
    // (que fuerza un reflujo para reiniciar la animación) a lo sumo una vez por salto (F18a: costaba ~10 fps).
    const ahora = performance.now();
    if (ahora - (this._tTxt || 0) < 100 && r.totalAfuera > (this._afuera || 0) && this._afuera > 0) return;
    const txt = r.totalAfuera < 1e7 ? fmtEntero(r.totalAfuera) : fmtCorto(r.totalAfuera), n = c.querySelector('.n'); // con ocho cifras no entra en la tabla
    if (n.textContent !== txt) {
      this._tTxt = ahora;
      n.textContent = txt; c.querySelector('.m').textContent = r.totalAfuera === 1 ? 'mono' : 'monos';
      if (r.totalAfuera > (this._afuera || 0) && ahora - (this._tSalto || 0) > 700) {
        this._tSalto = ahora; c.classList.remove('salta-n'); void c.offsetWidth; c.classList.add('salta-n');
      }
      this._afuera = r.totalAfuera;
    }
  }
}
export { LUGARES };
