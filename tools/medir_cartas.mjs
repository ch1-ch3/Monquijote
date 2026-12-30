// Cuánto cambia cada carta del borrador (2026-12-30), desde la misma granja: arranca un borrador, compra como la cabeza
// encantada y mide (a) en cuánto tiempo se puede tirar el siguiente y (b) cuánto se acerca lo que falta escribir en ese
// mismo rato (apariciones esperadas, ∫λ dt). ×1 = sin carta. Uso: node tools/medir_cartas.mjs <edición> <borradores ya tirados>
import { readFileSync } from 'node:fs';
import * as G from '../js/incremental/granja.js';
import { ponerLibro } from '../js/incremental/libro.js';
import { elegir } from '../js/incremental/cabeza.js';
const lee = f => readFileSync(new URL('../assets/quijote/' + f, import.meta.url), 'utf8');
ponerLibro(lee('libro.txt'), JSON.parse(lee('libro.json')));
const [ed = 1, nb = 5] = process.argv.slice(2).map(Number);
const CICLO = ['imprenta', 'pluma', 'imprenta', 'silbato'];
function correr(carta, hasta = Infinity) {
  const p = G.nuevaPartida(); Object.assign(p, { edicion: ed, renglon: G.desdeDe(ed), releidas: ed > 1 ? G.L : Math.min(G.L, nb + 2), borradores: Array.from({ length: nb }, () => ({})) });
  for (let i = 0; i < nb; i++) p[CICLO[i % 4]]++;
  if (ed > 1) for (const m of G.MARAVILLAS.slice(0, ed - 1)) if (m !== 'clavileno') p.maravillas[m] = 1;
  G.nuevaGranja(p); p.carta = carta; let lam = 0, tira = 0;
  while (p.t < 6 * 86400) {
    for (let i = 0, op; i < 20 && (op = elegir(p)); i++) G.comprar(p, op);
    const dt = p.t < 600 ? 5 : p.t < 7200 ? 30 : 240, r = p.renglon, m = p.mejor;
    if (p.t < hasta) lam += Math.pow(10, G.lgTasa(p, G.largo(p))) * dt;
    G.avanzar(p, dt, () => 0.999999); p.renglon = r; p.mejor = m; p.lista = false; // el libro no avanza: se compara siempre el mismo renglón
    if (!tira && G.puedeTirar(p)) { tira = p.t; if (hasta === Infinity) hasta = tira; }
    if (tira && p.t >= hasta) break;
  }
  return { tira: tira || Infinity, lam, hasta };
}
const b = correr(null), out = Object.keys(G.CONF.cartas).map(id => { const x = correr(id, b.tira); return { id, vel: b.tira / x.tira, caza: x.lam / b.lam }; });
console.log(`ed ${ed}, borrador ${nb + 1} (sin carta ${(b.tira / 3600).toFixed(1)} h) ` + out.map(x => `${x.id} ${x.vel.toFixed(2)}/${x.caza.toFixed(2)}`).join(' · '));
