// Cuánto dura cada edición hasta el Quijote entero (2026-12-28), con la economía, el libro y las maravillas del juego.
// Compra la cabeza encantada (js/incremental/cabeza.js), como un jugador atento. Uso: node tools/simular_vueltas.mjs [semilla=1] [ritmo] [plata]
// Orden de las maravillas: ORDEN=balsamo,clavileno,… SIN=1: sin usarlas.
import { readFileSync } from 'node:fs';
import * as G from '../js/incremental/granja.js';
import { ponerLibro, LIBRO } from '../js/incremental/libro.js';
import { elegir } from '../js/incremental/cabeza.js';
const lee = f => readFileSync(new URL('../assets/quijote/' + f, import.meta.url), 'utf8');
ponerLibro(lee('libro.txt'), JSON.parse(lee('libro.json')));
const [semilla = 1, ritmo, plata] = process.argv.slice(2).map(Number);
if (ritmo) G.CONF.ediciones.ritmo = ritmo; if (plata) G.CONF.ediciones.plata = plata;
let s = semilla * 7919 >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const p = G.nuevaPartida(), orden = (process.env.ORDEN || G.MARAVILLAS.join()).split(','), CICLO = ['imprenta', 'pluma', 'imprenta', 'silbato'];
// Cartas del borrador: CARTA=<id> siempre esa; azar; astuto (crecer al principio de la edición, cazar al final); sin CARTA, ninguna.
const quiere = process.env.CARTA || 'no'; let sc = semilla * 104729 >>> 0; const rc = () => (sc = (Math.imul(sc, 1664525) + 1013904223) >>> 0) / 4294967296;
function carta() {
  if (quiere === 'no') { p.oferta = null; return; }
  if (G.CONF.cartas[quiere]) p.oferta = [quiere];
  const l = p.borradores.length < 10 ? ['pique', 'chimpances', 'usurero', 'apuro', 'contratos'] : ['contratos', 'equipo', 'coro', 'aprendices', 'apuro', 'chimpances']; G.elegirCarta(p, quiere === 'azar' ? p.oferta[0] : l.find(id => p.oferta.includes(id)) ?? p.oferta[0]);
}
let gastos = 0, ultima = 0, peor = 0, t0 = Date.now(); const d = x => (x / 86400).toFixed(2) + ' d';
while (!p.completo && p.t < 400 * 86400 && Date.now() - t0 < 100e3) {
  const tr = p.t - p.tBorr;
  if (p.lista) {
    const e = p.edicion, om = p.sec.biblioteca.monos.orangutan || 0;
    G.publicar(p, orden.find(id => !G.tieneMaravilla(p, id)));
    const x = p.ediciones.at(-1); console.log(`semilla ${semilla} · ed ${e} ${G.NOMBRE_EDICION[e - 1].padEnd(19)} ${d(x.durac).padStart(8)} · total ${d(x.t).padStart(8)} · borradores ${x.borradores} · peor espera ${(peor / 3600).toFixed(1)} h · orangutanes ${om}`);
    peor = 0; ultima = p.t; continue;
  }
  if (G.puedeTirar(p)) { G.tirarBorrador(p, rc); carta(); while (p.tinta) G.gastarTinta(p, CICLO[gastos++ % 4]); ultima = p.t; }
  for (let i = 0, op; i < 20 && (op = elegir(p)); i++) { G.comprar(p, op); ultima = p.t; }
  peor = Math.max(peor, p.t - ultima);
  if (!process.env.SIN && !G.vueloFalta(p)) G.volar(p, rnd);
  G.avanzar(p, tr < 600 ? 5 : tr < 7200 ? 30 : 240, rnd);
}
console.log(p.completo ? `semilla ${semilla}: EL QUIJOTE ENTERO en ${d(p.t)}` : `semilla ${semilla}: corta en ed ${p.edicion}, renglón ${p.renglon} de ${LIBRO.texto.length}, ${d(p.t)}, λ 10^${G.lgTasa(p, G.largo(p)).toFixed(1)}`);
