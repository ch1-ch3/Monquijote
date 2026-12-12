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
import { camino, tiempos, enLugar, enPiso, proy, PARED, MESA } from './sala.js';
import * as M from './incremental/modelo.js';
import * as G from './incremental/granja.js';
import { repartir, ESPECIES_SALA, LUGARES } from './incremental/asientos.js';
import { fmtEntero, fmtNum } from './incremental/formato.js';
import { botonAyuda } from './incremental/ayudas.js';
import { lienzoBanana, PAL_BANANA } from './banana_px.js';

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
const DICC_OK = M.DICC.filter(sinTecla), FILTRADO_OK = M.FILTRADO.filter(sinTecla);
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

// Banana dorada: el mismo dibujo de banana de todo el juego (js/banana_px.js), en oro, de 30×20.
const lienzoDorada = () => lienzoBanana(30, 20, PAL_BANANA.dorada);

// Bola de disco (2026-12-12): pixel art por código, 28×28: esfera de espejitos (meridianos y paralelos) con luz de
// arriba a la izquierda; fase hace girar los espejitos y algunos se prenden de colores (reflejos de la pista).
const BOLA_PAL = ['#2a2f3e', '#4a5368', '#6f7b95', '#a2aec6', '#d5deee', '#ffffff'], BOLA_REFLEJO = ['#ff6bd6', '#5fe0ff', '#ffe46a', '#8dff7a'];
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
  sincronizar(p, now = performance.now(), animar = true) {
    if (!this.activo) return;
    this.p = p;
    this.n = Object.fromEntries(Object.keys(PASEOS).map(k => [k, cuantos(p, k)]));
    const r = this.ultimo = repartir(p), quiere = r.adentro, hay = Object.fromEntries(ESPECIES_SALA.map(t => [t, 0]));
    for (const L of this.lug) if (L.esp) hay[L.esp]++;
    // sobran: se van (renuncias, borrador tirado). Primero los que todavía no llegaron a sentarse (esos desaparecen de
    // la cola o del pasillo); los sentados se levantan y salen caminando por la puerta, de a uno.
    const salen = [];
    for (const t of ESPECIES_SALA) {
      let n = hay[t] - quiere[t]; if (n <= 0) continue;
      const suyos = this.orden.filter(id => this.lug[id].esp === t).sort((a, b) => (this.lug[a].estado === 'sentado') - (this.lug[b].estado === 'sentado'));
      for (let i = 0; i < suyos.length && n > 0; i++, n--) {
        if (this.lug[suyos[i]].estado === 'sentado' && animar) salen.push(suyos[i]); else this._vaciar(suyos[i], now);
        hay[t]--;
      }
    }
    if (salen.length) {
      const paso = Math.min(SALE_MAX, SALIDA_MS / salen.length);
      let t0 = Math.max(now, this._proxSale || 0);
      for (const id of salen) { const L = this.lug[id]; L.sale = L.esp; L.esp = null; L.estado = 'sale'; L.tSale = t0; t0 += paso; }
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
    this.hp = G.hojas(p)[0]?.plata ?? 1; this.mp = G.multPlata(p);
    this._jornal(p, now);
    this._cartel(r);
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
    if (b) { if (now >= b.fin) this._sacarDorada(false); else b.el.classList.toggle('apurada', now > b.fin - 3000); }
    else {
      this.proxDor ??= now + D.primera * 1000;
      if (now >= this.proxDor && document.visibilityState === 'visible') this.ponerDorada(now);
    }
    this._frenesi();
  }
  // Pone la banana ya (también desde la consola: RM.granja.sala.ponerDorada()). Devuelve el lugar o null.
  ponerDorada(now = performance.now()) {
    const D = G.CONF.dorada;
    this.proxDor = now + (D.cadaMin + Math.random() * (D.cadaMax - D.cadaMin)) * 1000;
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
    this.dor = { el, id, fin: now + D.vida * 1000 };
    this.cue('dorada', id);
    return id;
  }
  tocarDorada(now = performance.now()) {
    if (!this.dor || !this.p) return false;
    G.tomarDorada(this.p);
    this._ritmos(this.p);              // los de la sala aceleran ya, sin esperar el próximo tic
    this.cue('frenesi', this.dor.id);
    this._festejo(12, now);
    this._sacarDorada(true);
    this.alDorada?.(); this.alTomarDorada?.();
    return true;
  }
  _sacarDorada(tomada) {
    const el = this.dor?.el; this.dor = null; if (!el) return;
    el.classList.add(tomada ? 'tomada' : 'se-va'); el.disabled = true;
    setTimeout(() => el.remove(), tomada ? 600 : 500);
  }
  // El cartel de arriba: lo que está activo ahora (la fiesta, el frenesí, la inspiración), cada uno con su cuenta atrás.
  _frenesi(now = performance.now()) {
    const p = this.p, F = this.fiestaEn, items = [];
    if (F) items.push({ k: 'fiesta', html: `<span class="t">¡FIESTA!</span>${botonAyuda('fiesta', 'la fiesta')}`, s: Math.max(0, (F.fin - now) / 1000) });
    if (p && G.frenesiFalta(p) > 0) items.push({ k: 'frenesi', html: `<span class="t">¡FRENESÍ!</span> ritmo ×${G.CONF.dorada.efecto}${botonAyuda('frenesi', 'el frenesí')}`, s: G.frenesiFalta(p) });
    if (p && G.inspiraFalta(p) > 0) items.push({ k: 'inspira', html: `<span class="t i">INSPIRADOS</span> ritmo ×${G.CONF.fiesta.inspira}${botonAyuda('fiesta', 'la fiesta')}`, s: G.inspiraFalta(p) });
    let c = this.cartelF;
    if (!items.length) { if (c && !c.hidden) { c.hidden = true; this.stage.classList.remove('frenesi'); c._k = ''; } return; }
    if (!c) { c = this.cartelF = document.createElement('div'); c.className = 'granja-frenesi'; c.setAttribute('role', 'status'); this.stage.append(c); }
    const k = items.map(x => x.k).join();
    if (c._k !== k) { c._k = k; c.innerHTML = items.map(x => `<div data-k="${x.k}">${x.html} <span class="s"></span></div>`).join(''); }
    if (c.hidden) c.hidden = false;
    this.stage.classList.toggle('frenesi', items.some(x => x.k === 'frenesi'));
    for (const x of items) { const e = c.querySelector(`[data-k="${x.k}"] .s`), t = `${Math.ceil(x.s)} s`; if (e.textContent !== t) e.textContent = t; }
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
      if (b._l !== lista) { b._l = lista; b.classList.toggle('lista', lista); b.querySelector('.txt').textContent = lista ? '¡FIESTA!' : 'Fiesta'; }
      if (lista && now - (this._tIco || 0) > 120) { this._tIco = now; dibujarBola(this.icoBola, now / 900); }
    }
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
    const plata = G.premioFiesta(p);
    this._ritmos(p);
    this.cue('fiestaPremio', null);
    this._festejo(14, now);
    this._premio(plata);
    this.alFiesta?.(plata);
    return plata;
  }
  // El premio: cartel grande con el número que sube y monedas que llueven.
  _premio(plata) {
    const d = document.createElement('div'); d.className = 'granja-premio'; d.setAttribute('role', 'status');
    d.innerHTML = `<div class="t">¡QUÉ FIESTA!</div><div class="n">+0</div><div class="m">maravedís</div>`
      + `<div class="i">Inspirados: ritmo ×${G.CONF.fiesta.inspira} por ${G.CONF.fiesta.inspiraS} s</div>`;
    this.stage.append(d);
    const n = d.querySelector('.n'), t0 = performance.now(), dur = 1400;
    const paso = () => { const u = Math.min(1, (performance.now() - t0) / dur), e = 1 - (1 - u) ** 3; n.textContent = '+' + fmtNum(plata * e); if (u < 1 && d.isConnected) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
    for (let i = 0; i < 28; i++) {
      const m = document.createElement('div'); m.className = 'moneda-cae';
      m.style.animationDelay = (0.15 + Math.random() * 0.7).toFixed(2) + 's';
      m.style.setProperty('--x', ((Math.random() - 0.5) * 320).toFixed(0)); m.style.setProperty('--y', (40 + Math.random() * 60).toFixed(0));
      this.stage.append(m); setTimeout(() => m.remove(), 3200);
    }
    setTimeout(() => d.remove(), 4800);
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
    this.engine.removeModifiers(id, { tag: APOYO });
    this.engine.addModifier(id, { type: 'caminar', tag: FUERA, rateMul: 0, now });
  }
  // Se levanta y camina hasta la puerta (el mismo caminante de los eventos, al revés que el que entra).
  _salir(id, now) {
    const L = this.lug[id], s = this.scene.slots[id];
    this.eventos._sacarDeEventos(id, now); // si estaba en un evento (comiendo, durmiendo…), lo deja
    for (const x of [...this.engine.monkeys[id].mods]) if (x.tag !== FUERA && x.type !== 'jefe') this.engine.removeModifiers(id, { tag: x.tag });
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
      const w = Math.random() < this.qAull ? FILTRADO_OK[Math.floor(Math.random() * FILTRADO_OK.length)] : DICC_OK[Math.floor(Math.random() * DICC_OK.length)];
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
  // Ritmo y pesos de tecla reales (los del sector de letras), recalculados solo si cambiaron.
  _ritmos(p) {
    // aullador: palabras por segundo de su sector ÷ aulladores (con bananas, pluma, releer), y q de los macacos de palabras
    const pal = p.sec.palabras?.monos || {}, nA = pal.aullador || 0;
    if (nA >= 1) { const h = G.hojas({ ...p, sec: { palabras: p.sec.palabras } })[0]; this.rAull = h.Rw / nA; this.qAull = h.q; } else this.rAull = 0;
    const c = p.sec.plata.monos, f = G.CONF.jefeFila && c.mandril ? Math.pow(1 + c.mandril, G.CONF.jefeFila) : 1;
    const m = G.mult(p) * f, q = M.qMacacos(c.macaco || 0), clave = m + ':' + q;
    if (clave === this.clave) return;
    this.clave = clave; this.m = m; this.w = KEYS.map(ch => M.pTecla(ch, q, null)); this.ppl = M.plataPorLetra(q, null);
    for (const [id, L] of this.lug.entries()) if (L.estado === 'sentado' && TECLEAN.has(L.esp)) this._ritmo(id, L.esp);
  }
  _ritmo(id, esp) {
    if (this.m == null) return;
    this.engine.setRate(id, Math.min(TOPE_RITMO, M.TIPOS[esp].ritmo * this.m));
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
      S.add(id); Rm += M.TIPOS[L.esp].ritmo * this.m; Re += mk.rate;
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
        const monto = M.valor(len) * F * k;
        c.pagado += monto; this._verCobro(e.monkeyAt(i), monto, w, now); this._cargarFiesta(monto);
        this.screen?.mark(c.idx[c.idx.length - len], i, kindCobrada(len), now); // en la pantalla grande, del color de su largo
      }
    }
  }
  // El «+N» que sube del mono que cerró la palabra. Las de 2 letras, de a una cada tanto (con muchos monos son varias
  // por segundo); las más largas, siempre, con su sonido.
  _verCobro(id, monto, w, now) {
    const gordo = w.length >= 4;
    if (!gordo && (now - (this._tVer || 0) < COBRO.verMs || this.stage.querySelectorAll('.granja-cobro').length >= COBRO.vivos)) return;
    this._tVer = now;
    const s = this.scene.center(id), d = document.createElement('div');
    d.className = 'granja-cobro' + (gordo ? ' gordo' : w.length === 3 ? ' medio' : '');
    d.style.left = `calc(var(--k) * ${s.x.toFixed(1)}px)`; d.style.top = `calc(var(--k) * ${(s.y - 14 * s.k).toFixed(1)}px)`;
    d.textContent = (gordo ? w + ' ' : '') + '+' + fmtNum(monto);
    this.stage.append(d); setTimeout(() => d.remove(), gordo ? 2200 : 1100);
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
    const txt = fmtEntero(r.totalAfuera), n = c.querySelector('.n');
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
