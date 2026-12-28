// Las ediciones, el libro y las maravillas (2026-12-28). node tests/ediciones.mjs
import { readFileSync } from 'node:fs';
import * as G from '../js/incremental/granja.js';
import * as M from '../js/incremental/modelo.js';
import { ponerLibro, LIBRO, renglon, normal, capitulo } from '../js/incremental/libro.js';
import { elegir } from '../js/incremental/cabeza.js';
import { efectoCompra } from '../js/incremental/compra.js';
import { MARAVILLA } from '../js/incremental/maravillas.js';
import { Engine } from '../js/engine.js';
import { Jefe } from '../js/herramientas.js';
import { buildSlots } from '../js/scene.js';
import * as T3 from '../js/titere3d.js';
import { LOGROS } from '../js/incremental/logros.js';
let mal = 0; const ok = (c, t) => { console.log((c ? 'OK   ' : 'FALLA ') + t); if (!c) mal++; };
const cerca = (a, b, e) => Math.abs(a / b - 1) < e;
const lee = f => readFileSync(new URL('../assets/quijote/' + f, import.meta.url), 'utf8');
const semilla = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// 0. sin el libro cargado, nada se rompe
{ const p = G.nuevaPartida(); Object.assign(p, { edicion: 3, renglon: 9 }); ok(G.lgTasa(p, 5) === -Infinity && G.avanzar(p, 60, Math.random) === 0 && p.renglon === 9 && !G.puedePublicar(p), 'sin el libro cargado: no imprime ni publica, y no tira error'); }
ponerLibro(lee('libro.txt'), JSON.parse(lee('libro.json')));

// 1. el libro
const Ls = LIBRO.texto;
ok(normal(Ls[0]) === M.LINEA && Ls[1] === 'de cuyo nombre no quiero', 'empieza «En un lugar de la Mancha, | de cuyo nombre no quiero»');
ok(/Vale\.$/.test(Ls.at(-1)) && LIBRO.metas.at(-1) === Ls.length, `termina en «Vale.» (${Ls.length} renglones)`);
ok(LIBRO.F.length === Ls.length && LIBRO.metas.every((m, i) => !i || m > LIBRO.metas[i - 1]) && LIBRO.metas.length === G.CONF.ediciones.total, 'una F por renglón y seis metas que crecen: ' + LIBRO.metas.join(', '));
ok(/algo corredor\.$/.test(Ls[LIBRO.metas[1] - 1]) && capitulo(LIBRO.metas[3]).nombre === 'Capítulo II' && capitulo(LIBRO.metas[4]).parte === 2, 'las metas caen en el punto de la oración, el fin del capítulo I y el de la Primera Parte');
ok(!Ls.some(l => /gutenberg|copyright|https?:|_/i.test(l)) && Ls.every(l => normal(l)), 'sin restos de la edición digital ni renglones vacíos');
const voc = new Set([...M.DICC, ...LIBRO.extra]);
ok(voc.size === LIBRO.voc && [1, 40, 469, 20000, 60000, 95000].every(i => renglon(i).pal.every(w => voc.has(w))), 'todas las palabras de los renglones están en el vocabulario');
ok([1, 777, 50000, 95109].every(i => { const d = renglon(i); let n = 0; for (const w of voc) if ([...w].every(c => d.letras.has(c))) n++; return n === d.F; }), 'F es exactamente cuántas palabras se escriben con las letras del renglón');

// 2. la tasa de un renglón: contra la fórmula y contra una simulación palabra por palabra
{ const d = { n: 'EN UN', pal: ['EN', 'UN'], acum: [2, 5], F: 5 }, h = { Rw: 10, R: 0, q: 0.6, letras: [], memoria: 0, teclado: null }, V = 40, p1 = 0.6 / 5 + 0.4 / 40;
  ok(cerca(10 ** M.lgTasaRenglon(h, d, 2, V), 10 * p1 ** 2, 1e-9), 'λ = palabras/s × P(palabra)^n');
  const r = semilla(3); let racha = 0, n = 0; const T = 4e6; for (let i = 0; i < T; i++) { const w = r() < 0.6 ? Math.floor(r() * 5) : Math.floor(r() * 40); if (racha === 1 && w === 1) { n++; racha = 0; } else racha = w === 0 ? 1 : 0; }
  ok(cerca(n / T, p1 ** 2, 0.02), `sorteando 4 millones de palabras sale lo mismo (${(n / T).toExponential(3)} y ${(p1 ** 2).toExponential(3)})`); }
const armar = (e, x = {}) => { const p = G.nuevaPartida(); p.sec.palabras.monos = { aullador: 1e4, macaco: 8 }; Object.assign(p, { edicion: e, renglon: G.desdeDe(e), plata: 1e30, t: 100, tEd: 100, tBorr: 100, jornalT: 1e12 }, x); return p; };

// 3. los renglones por hora son los que dice la suma de esperas (proceso exacto, sin importar el paso)
{ const cuenta = (dt, s) => { const p = armar(5), r = semilla(s); p.rep = {}; Object.assign(p, { pluma: 0 }); p.sec.palabras.monos.aullador = 2e12; const a = p.renglon; for (let t = 0; t < 40; t += dt) G.avanzar(p, dt, r); return p.renglon - a; };
  const N = 24; let a = 0, b = 0; for (let i = 0; i < N; i++) { a += cuenta(40, 10 + i); b += cuenta(0.5, 900 + i); }
  const p = armar(5); p.sec.palabras.monos.aullador = 2e12; let T = 0, n = 0; while (T < 40) { T += 10 ** -G.lgTasa(p, G.largo(p)); p.renglon++; n++; }
  ok(a > 200 && cerca(a, b, 0.12) && cerca(a / N, n, 0.15), `mismo ritmo de impresión con pasos de 40 s y de 0,5 s (${(a / N).toFixed(0)} y ${(b / N).toFixed(0)}; esperado ${n})`); }

// 4. publicar
{ const p = armar(1, { renglon: 0, borradores: [{}, {}], tinta: 2, pluma: 3, famosos: { adivino: 5 }, deco: ['planta'], logros: { mono1: 3 }, album: { SOL: 1 }, albumN: 1 });
  ok(!G.publicar(p, 'molino'), 'sin la meta lista no se publica');
  Object.assign(p, { renglon: 1, lista: true, mejor: 24, linea: 90 });
  ok(!G.publicar(p, null) && !G.publicar(p, 'nada') && p.edicion === 1, 'hay que elegir una maravilla que exista');
  const antes = G.ritmoPerm(p) / Math.pow(G.CONF.pluma.efecto, 3) / Math.pow(G.CONF.releer, p.releidas), rel = p.releidas;
  ok(G.publicar(p, 'molino') && p.edicion === 2 && p.maravillas.molino && !p.lista && p.mejor === 0 && p.renglon === 1, 'publica: segunda edición, con el molino y lo impreso');
  ok(p.pluma === 0 && p.tinta === 0 && !p.borradores.length && !p.sec.palabras.monos.aullador && p.ediciones[0].borradores === 2, 'la granja y la tinta vuelven a empezar');
  ok(p.famosos.adivino && p.deco[0] === 'planta' && p.logros.mono1 && p.albumN === 1, 'famosos, adornos, logros y álbum se quedan');
  ok(cerca(G.ritmoPerm(p) / Math.pow(G.CONF.releer, G.L), antes * G.CONF.ediciones.ritmo, 1e-9), `ritmo permanente ×${G.CONF.ediciones.ritmo} (antes releía ${rel} letras; ahora, ${G.L})`);
  ok(G.frase(p) === 'DE CUYO NOMBRE NO QUIERO' && G.proximo(p) === 2, 'sigue con el segundo renglón, de a palabras');
  Object.assign(p, { lista: true, renglon: LIBRO.metas[1] }); ok(!G.publicar(p, 'molino') && G.publicar(p, 'cabeza'), 'no se puede elegir dos veces la misma'); }
{ const p = armar(6, { maravillas: Object.fromEntries(G.MARAVILLAS.map(m => [m, 1])), renglon: Ls.length, lista: true }), plata = p.plata;
  ok(G.publicar(p, null) && p.completo && p.edicion === 6 && p.plata === plata && !G.puedePublicar(p), 'la última no reinicia nada: el libro queda completo'); G.avanzar(p, 1000, Math.random); ok(p.renglon === Ls.length, 'y la granja sigue andando sin pasarse del final'); }

// 5. las maravillas
ok(G.MARAVILLAS.every(id => MARAVILLA[id]) && G.MARAVILLAS.length === G.CONF.ediciones.total - 1, 'una maravilla por edición, todas con su ficha');
{ const p = armar(2, { maravillas: { balsamo: 1 } }); G.nuevaGranja(p); const b = G.CONF.maravillas.balsamo; ok(p.sec.plata.monos.macaco === b.macacos && p.capataz === b.capataces && p.bananas === b.bananas, 'bálsamo: la granja nueva arranca con lo prometido'); }
{ const p = armar(2, { maravillas: { clavileno: 1 } }), t = p.t; ok(G.volar(p, Math.random) && Math.abs(p.t - t - 3600) < 1e-6 && !G.volar(p, Math.random) && cerca(G.vueloFalta(p), G.CONF.maravillas.clavileno.descansa, 1e-6), 'Clavileño: una hora justa, y después descansa'); }
{ const p = armar(1, { fiesta: 1 }), q = { ...p, maravillas: { retablo: 1 } }; ok(cerca(G.premioFiesta(q) / G.premioFiesta({ ...p }), G.CONF.maravillas.retablo.premio, 1e-9), 'retablo: el premio de la fiesta, al doble'); }
{ const p = armar(1); G.tomarDorada(p, true); ok(!p.doradas && p.atajadas === 1 && G.frenesiFalta(p) > 0, 'molino: hay frenesí y no cuenta como tocada'); }
{ const p = G.nuevaPartida(); p.plata = 5000; let n = 0, op; while (n < 200 && (op = elegir(p))) { if (op.deco === 'nft' || !G.comprar(p, op)) break; n++; } ok(n > 5 && p.plata >= 0 && !p.deco?.includes('nft'), `cabeza: compró ${n} cosas sin pasarse ni caer en el NFT`);
  const foto = JSON.stringify(p); elegir({ ...p, plata: 1e9 }); for (const o of G.opciones(p)) efectoCompra(p, o); ok(JSON.stringify(p) === foto, 'mirar las compras posibles no cambia la partida'); }

// 6. famosos por edición, el orangután y las partidas viejas
{ const n = [1, 2, 3, 4, 5].map(e => Object.keys(G.CONF.famosos).filter(id => G.famosoAbierto({ edicion: e }, id)).length); ok(n.join() === '3,5,7,9,10', 'famosos que pueden llegar por edición: ' + n.join(', ')); }
ok(!G.opciones(armar(1)).some(o => /orangutan/.test(o.id)) && G.opciones(armar(2)).some(o => o.id === 'orangutan@biblioteca'), 'el orangután se vende desde la segunda edición');
{ const p = armar(4); for (let i = 0; i < 10; i++) G.comprar(p, G.opciones(p).find(o => o.id === 'orangutan@biblioteca')); ok(G.cuantosEsp(p, 'orangutan') >= G.CONF.famosos.cesar.minimo, 'se pueden juntar los orangutanes que pide César'); }
{ const v = G.nuevaPartida(); for (const k of ['edicion', 'renglon', 'lista', 'maravillas', 'ediciones']) delete v[k]; const w = JSON.parse(JSON.stringify({ ...v, mejor: 24, linea: 5, famosos: { kong: 1 } })), a = G.prepararPartida(JSON.parse(JSON.stringify({ ...v, mejor: 7 }))), b = G.prepararPartida(w);
  ok(a.edicion === 1 && a.renglon === 0 && !a.lista, 'partida vieja a medio camino: sigue en la primera edición'); ok(b.lista && b.renglon === 1 && b.famosos.kong && G.puedePublicar(b), 'partida vieja con la línea escrita: lista para publicar, y no pierde famosos'); }
{ const p = armar(5); p.plata = 0; p.sec.palabras.monos.aullador = 1e11; p.deuda = 1e15; p.jornalT = p.t + 1; const t = performance.now(); G.avanzar(p, 10, Math.random); ok(performance.now() - t < 500 && G.ingreso(p) >= 0, `una granja enorme sin plata para los sueldos no congela la página (${Math.round(performance.now() - t)} ms)`); }
{ const p = G.nuevaPartida(); Object.assign(p, { edicion: 2, renglon: 1, maravillas: { balsamo: 1 }, releidas: G.L }); G.nuevaGranja(p); const i = G.ingreso(p); for (let t = 0; t < 8 * 3600; t += 10) G.avanzar(p, 10, Math.random);
  ok(i > 0 && !p.huelgas && p.sec.plata.monos.macaco === G.CONF.maravillas.balsamo.macacos, `bálsamo: lo que regala se paga solo (+${i.toFixed(0)}/s), nadie renuncia en 8 h sin tocar nada`); }
{ const p = armar(5, { animo: 1, maravillas: { molino: 1 } }), t = p.t; for (const dt of [31, 90, 260, 5000]) { G.tomarDorada(p, true); G.avanzar(p, dt, Math.random); } ok(Math.abs(p.t - t - 5381) < 1e-3, 'los pasos largos no pierden ni repiten tiempo, con frenesí y ánimo en el medio'); }
{ const p = armar(1, { renglon: 1, lista: true, mejor: 24, linea: 9, fiesta: 1 }); G.publicar(p, 'molino'); ok(p.fiesta === 0, 'al publicar, la barra de la fiesta empieza vacía'); }
ok(new Set(LOGROS.map(l => l.id)).size === LOGROS.length, 'logros sin repetidos');
// 9. el final: el jefe hojea el libro, lo guarda, saca las hojas y se va; si está ocupado, no viene
{ const slots = buildSlots(), scene = { slots, boss: null, center: id => ({ x: slots[id].ax, y: slots[id].ay }) }, eng = new Engine({ now: 0 }), j = new Jefe(eng, scene), pasos = [], acc = new Set();
  const q = { punto: { X: -240, Z: 300, carril: -219 }, mira: 20, paso: n => pasos.push(n) };
  const va = j.hojear(q, 0), otra = j.hojear(q, 0); let fin = 0, mal2 = 0;
  for (let t = 0; t < 40000 && !fin; t += 16) { j.update(t); const b = scene.boss; if (b) { acc.add(b.accion); if (!Number.isFinite(b.x + b.y)) mal2++; if (['hojea', 'saca'].includes(b.accion) && !(b.mira < b.x)) mal2++; } else if (t > 1000) fin = t; }
  ok(va && !otra && fin > 0 && !mal2, `el jefe entra, hojea y se va (${(fin / 1000).toFixed(1)} s)`);
  ok(pasos.filter((x, i) => x !== pasos[i - 1]).join() === 'agarra,lee,hoja,gusta,guarda,fuerza,apoya,senala' && ['hojea', 'saca', 'senala'].every(a => acc.has(a)), 'los pasos del final, en orden y una sola vez: ' + pasos.join(' '));
  ok(new RegExp(`JHOJEA_MS = ${T3.JHOJEA_MS}, JSACA_MS = ${T3.JSACA_MS}, JSACA_APOYA = ${T3.JSACA_APOYA};`).test(readFileSync(new URL('../js/herramientas.js', import.meta.url), 'utf8')), 'los tiempos del jefe son los de sus poses'); }
console.log(mal ? `\n${mal} FALLA(S)` : '\nTodo bien'); process.exit(mal ? 1 : 0);
