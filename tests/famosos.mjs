// Los famosos (2026-12-16): sus poderes son exactos, entran en la ley (G.mult) y se quedan aunque se tire el borrador.
import * as G from '../js/incremental/granja.js';
import { FAMOSOS } from '../js/incremental/famosos.js';
import { _cosasCuriosas } from '../js/granja_sala.js';
import { CURIOSAS } from '../js/incremental/famosos.js';

let fallas = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALLA ') + m); if (!c) fallas++; };
const cerca = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
const C = G.CONF.famosos, rnd = () => 0.999999;

// Mono: el frenesí pasa de ×3 a ×4
{
  const p = G.nuevaPartida(); G.tomarDorada(p);
  const sin = G.mult(p); G.sumarFamoso(p, 'mono');
  ok(cerca(G.mult(p) / sin, C.mono.frenesi / G.CONF.dorada.efecto), `Mono: frenesí ×${G.CONF.dorada.efecto} → ×${C.mono.frenesi}`);
}
// César: cada hito da ×1,15 en vez de ×1,1
{
  const p = G.nuevaPartida(); p.sec.plata.monos.chimpance = 100; const n = G.hitosDe(p, 'chimpance');
  const a = G.multHito(p, 'chimpance'); G.sumarFamoso(p, 'cesar');
  ok(n > 0 && cerca(G.multHito(p, 'chimpance'), Math.pow(C.cesar.hito, n)) && cerca(a, Math.pow(G.CONF.hitos.efecto, n)), `César: ${n} hitos, ×${a.toFixed(4)} → ×${G.multHito(p, 'chimpance').toFixed(4)}`);
}
// Jorge: la palabra nueva paga ×3
{
  const p = G.nuevaPartida(); const a = G.albumX(p); G.sumarFamoso(p, 'jorge');
  ok(a === G.CONF.album.x && G.albumX(p) === C.jorge.album, `Jorge: álbum ×${a} → ×${G.albumX(p)}`);
}
// King Kong: cada cadaS s, ×2 durante dura s; el tiempo exacto aunque los pasos sean largos
{
  const p = G.nuevaPartida(); G.sumarFamoso(p, 'kong'); const t0 = p.t;
  G.avanzar(p, C.kong.cadaS - 1, rnd); ok(G.kong(p) === 1 && !p.kongN, 'King Kong: antes de los 5 min, nada');
  G.avanzar(p, 1, rnd); G.avanzar(p, 0.5, rnd); ok(G.kong(p) === C.kong.efecto && p.kongN === 1, `King Kong: a los ${C.kong.cadaS} s se golpea el pecho (×${G.kong(p)})`);
  G.avanzar(p, C.kong.dura, rnd); ok(G.kong(p) === 1, `King Kong: a los ${C.kong.dura} s se le pasa`);
  // con un paso de 1 h: el paso se corta en cada borde (golpes a los 5, 10 … 55 min) y se gana más
  const q = G.nuevaPartida(), r = G.nuevaPartida(); G.sumarFamoso(q, 'kong'); q.t = r.t = 0;
  q.kongProx = C.kong.cadaS; G.avanzar(q, 3600, rnd); G.avanzar(r, 3600, rnd);
  ok(q.kongN === 11, `King Kong: en 1 h, ${q.kongN} golpes de pecho (a los 5, 10 … 55 min: 11)`);
  ok(q.ganado > r.ganado, 'King Kong: con él se gana más en esa hora');
}
// Se quedan al tirar el borrador
{
  const p = G.nuevaPartida(); for (const f of FAMOSOS) G.sumarFamoso(p, f.id); p.curioso = { reloj: 1 };
  p.ganado = 1e30; G.tirarBorrador(p);
  ok(FAMOSOS.every(f => G.tieneFamoso(p, f.id)) && p.curioso.reloj, 'los cinco (y lo que Jorge ya tocó) se quedan al tirar el borrador');
  ok(!G.sumarFamoso(p, 'kong'), 'no se consigue dos veces');
}
// Las cosas curiosas de Jorge: las ocho, cada una en un lugar distinto
{
  const c = _cosasCuriosas();
  ok(c.length === CURIOSAS.length && CURIOSAS.every(id => c.some(x => x.id === id)) && c.every(x => isFinite(x.X + x.h + x.Z)), `Jorge: ${c.length} cosas curiosas con lugar`);
}
// Textos: cada famoso tiene nombre, pista, cómo y poder
ok(FAMOSOS.length === 10 && !FAMOSOS.some(f => f.id === 'harambe') && FAMOSOS.every(f => f.nombre && f.pista && f.como() && f.poder()), 'cada famoso tiene nombre, pista y poder');

console.log(fallas ? `\n${fallas} FALLAS` : '\nTODAS LAS PRUEBAS PASARON');
process.exit(fallas ? 1 : 0);
