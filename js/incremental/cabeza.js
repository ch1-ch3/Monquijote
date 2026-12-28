// La cabeza encantada (Quijote II, 62: responde siempre bien): decide la próxima compra. Sin DOM: la usan la tienda y el
// simulador (tools/simular_vueltas.mjs). Mira lo mismo que un jugador atento: lo que se paga solo antes; si no hay, lo que
// más acerca el renglón por maravedí. Guarda la plata del próximo jornal. Nunca compra el mono NFT: es sabia.
import * as M from './modelo.js';
import * as G from './granja.js';
import { copiar } from './compra.js';

export function elegir(p) {
  const C = G.CONF, hora = 3600, base = G.ingreso(p), k = G.largo(p), lg0 = G.lgTasa(p, k), plazo = Math.max(hora, 0.5 * (p.t - p.tBorr));
  const libre = p.plata - G.jornalProx(p), r = G.reclut(p), porMono = G.mult(p) * M.plataPorLetra(0, null) * G.multPlata(p);
  let plata = null, caza = null;
  for (const op of G.opciones(p)) {
    if (!(op.precio <= libre)) continue;
    const q = copiar(p); op.aplicar(q);
    let gana = G.ingreso(q) - base;
    // los reclutadores valen por lo que van a traer
    if (op.id === 'capataz') gana += C.capataz.tasa * r * hora * porMono / 2;
    if (op.id === 'gerente') gana += C.gerente.tasa * C.capataz.tasa * r ** 2 * hora * 1800 * porMono / 4;
    if (op.id === 'virrey') gana += C.virrey.tasa * C.gerente.tasa * C.capataz.tasa * r ** 3 * hora * 1800 * 1200 * porMono / 8;
    const paga = op.precio / gana;
    if (gana > 0 && paga < plazo && (!plata || paga < plata.v)) plata = { op, v: paga };
    const acerca = G.lgTasa(q, k) - lg0, v = acerca / Math.log10(op.precio + 10);
    if (acerca > 0.002 && G.ingreso(q) > 0 && (!caza || v > caza.v)) caza = { op, v };
  }
  return plata?.op ?? caza?.op ?? null;
}
