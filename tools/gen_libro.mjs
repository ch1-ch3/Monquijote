// Genera assets/quijote/libro.txt y libro.json: el Quijote entero partido en renglones, para las ediciones (js/incremental/libro.js).
// Texto: Project Gutenberg, eBook #2000 (dominio público), bajado con permiso del usuario (2026-12-28):
//   curl -L -o pg2000.txt https://www.gutenberg.org/cache/epub/2000/pg2000.txt
//   node tools/gen_libro.mjs pg2000.txt
// libro.txt: un renglón por línea, con su ortografía, sus comas y sus tildes (lo que se muestra). Lo que teclean los monos es
// normal(renglón): mayúsculas sin tildes ni signos. Orden: Primera Parte desde el capítulo I, su prólogo y versos (Cervantes
// dice que fue lo que más le costó), y la Segunda Parte. Quedan afuera los papeles legales (tasas, privilegios, aprobaciones).
// Cada renglón se corta para que cueste casi lo mismo que la primera línea: con todos los aulladores mirando el cartel, la
// chance por intento es (1/F)^palabras, F = cuántas palabras del vocabulario se escriben con las letras del renglón.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { DICC, FILTRADO } from '../js/incremental/modelo.js';
import { normal } from '../js/incremental/libro.js';

const t = readFileSync(process.argv[2], 'utf8').replace(/\r/g, '').split('\n');
const busca = (re, desde = 0) => { const i = t.findIndex((l, k) => k >= desde && re.test(l)); if (i < 0) throw new Error('No está ' + re); return i; };
const cap1 = busca(/^Capítulo primero\. Que trata de la condición/), prol1 = busca(/^PRÓLOGO/), seg = busca(/^Segunda parte del ingenioso caballero/, cap1),
  prol2 = busca(/^PRÓLOGO AL LECTOR/, seg), fin = busca(/\*\*\* END OF/);
const bloques = [[1, t.slice(cap1, seg)], [1, t.slice(prol1, cap1)], [2, t.slice(prol2, fin)]];

// Vocabulario de los aulladores desde la segunda edición: el diccionario del juego más todas las palabras del libro.
const dicc = new Set(DICC), extra = new Set();
for (const [, ls] of bloques) for (const w of normal(ls.join(' ')).split(' ')) if (w && !dicc.has(w)) extra.add(w);
const VOC = [...dicc, ...extra], mascara = s => { let m = 0; for (const c of s) if (c !== ' ') m |= 1 << (c === 'Ñ' ? 26 : c.charCodeAt(0) - 65); return m >>> 0; };
const porMasc = new Map(); for (const w of VOC) { const m = mascara(w); porMasc.set(m, (porMasc.get(m) || 0) + 1); }
const MS = Int32Array.from(porMasc.keys()), CS = Int32Array.from(porMasc.values()), memo = new Map();
const filtro = m => { let n = memo.get(m); if (n) return n; n = 0; const no = ~m; for (let i = 0; i < MS.length; i++) if ((MS[i] & no) === 0) n += CS[i]; memo.set(m, n); return n; };

const TOPE = 14.4, renglones = [], F = [], caps = [];
let parrafo = 0, oracion = 0, capitulo1 = 0, primera = 0;
const cerrar = (toks, m, w) => { renglones.push(toks.join(' ')); F.push(filtro(m)); };
function partir(palabras) { // palabras: las del párrafo, con sus signos
  let toks = [], m = 0, w = 0;
  const cierra = () => { if (w) { cerrar(toks, m, w); toks = []; m = 0; w = 0; } };
  for (const p of palabras) {
    const ns = normal(p).split(' ').filter(Boolean), m2 = (m | mascara(ns.join(''))) >>> 0, w2 = w + ns.length;
    if (w && ns.length && w2 * Math.log10(filtro(m2)) > TOPE) { cierra(); toks = [p]; m = mascara(ns.join('')); w = ns.length; } else { toks.push(p); m = m2; w = w2; }
  }
  if (w) cierra(); else if (toks.length && renglones.length) renglones[renglones.length - 1] += ' ' + toks.join(' ');
}
let primerParrafo = true;
for (const [parte, ls] of bloques) {
  for (const par of ls.join('\n').split(/\n\s*\n/)) {
    const txt = par.replace(/_/g, '').replace(/\s+/g, ' ').trim(); if (!normal(txt)) continue;
    const cap = /^Capítulo\s+([\wáéíóú]+)\.?\s*(.*)$/i.exec(txt), prol = /^PRÓLOGO/.test(txt);
    if (cap || prol) {
      if (renglones.length && caps.length === 1) capitulo1 = renglones.length;
      caps.push([renglones.length, parte, prol ? 'Prólogo' : 'Capítulo ' + (/^primero$/i.test(cap[1]) ? 'I' : cap[1])]);
      if (caps.length === 1) continue; // el juego empieza por la frase, no por el título del primer capítulo
    }
    if (primerParrafo) { // la primera línea es exactamente la de siempre
      primerParrafo = false; const corte = 'En un lugar de la Mancha,';
      if (!txt.startsWith(corte)) throw new Error('El primer párrafo no empieza como se espera: ' + txt.slice(0, 60));
      renglones.push(corte); F.push(FILTRADO.length);
      const punto = txt.indexOf('.') + 1; partir(txt.slice(corte.length, punto).trim().split(' ')); oracion = renglones.length;
      partir(txt.slice(punto).trim().split(' ')); parrafo = renglones.length; continue;
    }
    if (/^fin\.?$/i.test(txt)) continue; // la última palabra del Quijote es «Vale»
    partir(txt.split(' '));
  }
  if (parte === 1) primera = renglones.length;
}
// Entropía del castellano del libro con memoria de k letras (bits por letra): lo que le cuesta al orangután cada letra.
const todo = renglones.map(normal).join(' '), bits = [];
const H = n => { const c = new Map(); for (let i = 0; i + n <= todo.length; i++) { const g = todo.slice(i, i + n); c.set(g, (c.get(g) || 0) + 1); } let h = 0, N = todo.length - n + 1; for (const x of c.values()) h -= x / N * Math.log2(x / N); return h; };
{ let ant = H(1); for (let k = 1; k <= 4; k++) { const h = H(k + 1); bits.push(+(h - ant).toFixed(3)); ant = h; } }
mkdirSync(new URL('../assets/quijote/', import.meta.url), { recursive: true });
writeFileSync(new URL('../assets/quijote/libro.txt', import.meta.url), renglones.join('\n'));
const metas = [1, oracion, parrafo, capitulo1, primera, renglones.length];
writeFileSync(new URL('../assets/quijote/libro.json', import.meta.url), JSON.stringify({ metas, caps, bits, voc: VOC.length, extra: [...extra].sort().join(' '), f: F.map(x => x.toString(36)).join(' ') }));
const costo = renglones.map((r, i) => normal(r).split(' ').length * Math.log10(F[i])).sort((a, b) => a - b), q = f => costo[Math.floor(f * (costo.length - 1))].toFixed(1);
console.log({ metas, caps: caps.length, voc: VOC.length, extra: extra.size, bits, letras: todo.length, costo: [0, .1, .5, .9, 1].map(q) });
console.log(renglones.slice(0, 14).join(' | ')); console.log(renglones.slice(-6).join(' | ')); console.log(caps.slice(0, 3), caps.slice(50, 56), caps.slice(-2));
