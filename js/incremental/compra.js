// F18a (D70, D58): qué cambia de verdad con una compra. Sin DOM: lo usan la tienda (el cartel del antes → después) y
// tests/granja.mjs. Copia la partida, aplica la compra en la copia y mide las dos con las mismas funciones que usa la ley
// (G.lgTasa, G.ingreso…): el número que se muestra es el de la fórmula, nunca uno decorado. Si al redondear el antes y
// el después quedaran iguales siendo distintos, se agregan decimales hasta que se vea la diferencia real.
import * as G from './granja.js';
import { esperaLg, fmtEsperaLg, coma } from './formato.js';

// Copia lo que una compra puede cambiar; el álbum, los logros y demás (miles de entradas) se comparten: nadie los toca.
export const copiar = p => ({ ...p, sec: Object.fromEntries(Object.entries(p.sec).map(([k, s]) => [k, { ...s, monos: { ...s.monos } }])), compras: { ...p.compras }, deco: [...(p.deco || [])] });
// Las medidas de la ley que puede mover una compra. fmt(valor, decimales de más) → texto.
const porSeg = (x, extra = 0) => {
  if (!(x > 0)) return '0/s';
  if (x * 3600 < 1) return `1 cada ${coma((1 / x / 3600).toFixed(1 + extra))} h`;
  if (x < 1) return `${coma((x * 3600).toFixed(extra))}/h`;
  return `${coma(x.toFixed(1 + extra))}/s`;
};
const conSigno = (x, extra = 0) => (x >= 0 ? '+' : '−') + (Math.abs(x) < 1 && Math.abs(x) > 0 ? coma(Math.abs(x).toFixed(2 + extra)) : coma(Math.abs(x).toFixed(1 + extra))) + '/s';
const MEDIDAS = [
  { clave: 'linea', etq: p => (G.porPalabras(p) ? 'renglón' : 'línea'), lg: true, valor: p => G.lgTasa(p, G.largo(p)) },
  { clave: 'proximo', etq: p => (G.porPalabras(p) ? 'próxima palabra' : 'próxima letra'), lg: true, valor: p => G.lgTasa(p, G.proximo(p)), solo: p => p.mejor < G.largo(p) },
  { clave: 'ingreso', etq: 'maravedís', valor: p => G.ingreso(p), fmt: conSigno },
  { clave: 'contratos', etq: 'contratos', valor: p => G.contratosPorSeg(p), fmt: (x, e) => `${coma(x.toFixed(3 + e))}/s`, solo: () => G.CONF.reparto },
  { clave: 'capataces', etq: 'capataces nuevos', valor: p => p.gerente * G.CONF.gerente.tasa * G.reclut(p), fmt: porSeg },
  { clave: 'mayordomos', etq: 'mayordomos nuevos', valor: p => p.virrey * G.CONF.virrey.tasa * G.reclut(p), fmt: porSeg },
];
// Texto «etq: antes → después» con los decimales justos para que se vea la diferencia (o «igual» si no cambió).
function texto(m, a, d, etq) {
  const f = m.lg ? (lg, e) => fmtEsperaLg(lg, e) : m.fmt;
  if (a === d) return { txt: `${etq}: igual (${f(a, 0)})`, extra: 0 };
  let e = 0; while (e < 4 && f(a, e) === f(d, e)) e++;
  return { txt: `${etq}: ${f(a, e)} → ${f(d, e)}`, extra: e };
}
// Devuelve { linea: { lgAntes, lgDespues, antes, despues (segundos) }, cambios: [{ clave, etq, antes, despues, txt, mejora }] }.
// cambios: primero la línea (siempre, aunque quede igual), después lo demás que cambió. mejora: el cambio es a favor.
export function efectoCompra(p, op) {
  const q = copiar(p); op.aplicar(q);
  const cambios = [];
  for (const m of MEDIDAS) {
    if (m.solo && !m.solo(p)) continue;
    const a = m.valor(p), d = m.valor(q);
    if (m.clave !== 'linea' && a === d) continue;
    const etq = typeof m.etq === 'function' ? m.etq(p) : m.etq, { txt } = texto(m, a, d, etq);
    cambios.push({ clave: m.clave, etq, antes: a, despues: d, txt, mejora: d > a });
  }
  const lgA = G.lgTasa(p, G.largo(p)), lgD = G.lgTasa(q, G.largo(q));
  return { linea: { lgAntes: lgA, lgDespues: lgD, antes: esperaLg(lgA), despues: esperaLg(lgD) }, cambios };
}
// Lo mismo para las mejoras de tinta (no son opciones de la tienda: G.gastarTinta).
export function efectoTinta(p, cual) {
  return efectoCompra(p, { aplicar: q => { q.tinta -= 1; q[cual]++; } });
}
