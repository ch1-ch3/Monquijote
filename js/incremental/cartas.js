// Las cartas del borrador (2026-12-30, pedido del usuario): al tirar el borrador salen tres y se elige una. Sin DOM: los
// textos. Los números salen de G.CONF.cartas, que es lo que usa la economía. Cada una: qué da (bien) y qué pide (mal).
import * as G from './granja.js';
import { coma, fmtDur } from './formato.js';
const C = G.CONF.cartas, pct = x => `${Math.round(Math.abs(x - 1) * 100)} %`, por = x => (x === 2 ? 'el doble' : x < 1 ? `un ${pct(x)} menos` : `un ${pct(x)} más`);
const n = x => coma(String(x));

export const CARTA = {
  coro: { nombre: 'Coro de aulladores', mono: { esp: 'aullador', anim: 'gritar#0' }, bien: () => `Los aulladores gritan ${por(C.coro.esp.aullador)}.`, mal: () => `Los chimpancés y los mandriles teclean ${por(C.coro.esp.chimpance)}.` },
  usurero: { nombre: 'Capuchino usurero', mono: { esp: 'capuchino', anim: 'aplaudir#1' }, bien: () => `Las palabras pagan ${por(C.usurero.plata)}.`, mal: () => `Todos teclean ${por(C.usurero.ritmo)}.` },
  apuro: { nombre: 'Café doble', mono: { esp: 'mandril', anim: 'aplaudir#3' }, bien: () => `Todos teclean ${por(C.apuro.ritmo)}.`, mal: () => `Los capataces, mayordomos y virreyes traen ${por(C.apuro.reclut)}.` },
  contratos: { nombre: 'Monos por docena', mono: { esp: 'capataz', anim: 'parado' }, bien: () => `Los capataces, mayordomos y virreyes traen ${por(C.contratos.reclut)}.`, mal: () => `Las palabras pagan ${por(C.contratos.plata)}.` },
  pique: { nombre: 'Pique corto', mono: { esp: 'chimpance', anim: 'gritar#0' }, bien: () => `Las primeras ${C.pique.pique.horas} horas todos teclean ${por(C.pique.pique.antes)}.`, mal: () => `Después se cansan y teclean ${por(C.pique.pique.despues)}.` },
  aprendices: { nombre: 'Monos aprendices', mono: { esp: 'macaco', anim: 'pantalla#0' }, bien: () => `Cada hora teclean un poco más rápido, hasta ×${n(C.aprendices.crece.tope)}.`, mal: () => `Arrancan tecleando ${por(C.aprendices.crece.desde)}.` },
  equipo: { nombre: 'Equipo completo', mono: { esp: 'mandril', anim: 'pantalla#0' }, bien: () => `Con ${C.equipo.equipo.cada} chimpancés, mandriles, capuchinos, macacos y aulladores, todos teclean ${por(C.equipo.equipo.si)}.`, mal: () => `Mientras falte alguno, teclean ${por(C.equipo.equipo.no)}.` },
  chimpances: { nombre: 'Chimpancés primero', mono: { esp: 'chimpance', anim: 'aplaudir#0' }, bien: () => `Los chimpancés teclean ${por(C.chimpances.esp.chimpance)}.`, mal: () => `Los aulladores gritan ${por(C.chimpances.esp.aullador)}.` },
  siesta: { nombre: 'Banana madura', mono: { esp: 'capuchino', anim: 'comer' }, bien: () => `El frenesí de la banana dorada dura ${por(C.siesta.frenesi)}.`, mal: () => `Las palabras pagan ${por(C.siesta.plata)}.` },
  parranda: { nombre: 'Noche de parranda', mono: { esp: 'mandril', anim: 'aplaudir#1' }, bien: () => `El premio de la fiesta es ${por(C.parranda.premio)}.`, mal: () => `Todos teclean ${por(C.parranda.ritmo)}.` },
};
// Cómo viene la carta que se está jugando (las que cambian solas); '' si no hay nada que contar.
export function estadoCarta(p) {
  const h = Math.max(0, p.t - p.tBorr);
  if (p.carta === 'pique') return h < C.pique.pique.horas * 3600 ? `Quedan ${fmtDur(C.pique.pique.horas * 3600 - h)} de pique` : 'Ya se cansaron';
  if (p.carta === 'aprendices') return `Van ×${coma(G.ritmoCarta(p).toFixed(2))}`;
  if (p.carta === 'equipo') { const f = G.EQUIPO.filter(t => G.cuantosEsp(p, t) < C.equipo.equipo.cada).length; return f ? `Van ${G.EQUIPO.length - f} de ${G.EQUIPO.length}` : 'Completo'; }
  return '';
}
