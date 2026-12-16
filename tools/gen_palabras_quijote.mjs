// Genera js/palabras_quijote.js: todas las palabras del Quijote (las dos partes) que no están en la lista propia
// (js/palabras.js). Pedido del usuario (2026-12-16): «¿tiene todas las palabras del Quijote? si no, agregalas».
// El texto es el de Project Gutenberg (eBook #2000, dominio público), bajado con permiso del usuario:
//   curl -L -o pg2000.txt https://www.gutenberg.org/cache/epub/2000/pg2000.txt
//   python tools/filtrar_quijote.py pg2000.txt carpeta_corrector vivas.txt   (las que se usan hoy: ver ese archivo)
//   node tools/gen_palabras_quijote.mjs pg2000.txt vivas.txt
// Sin vivas.txt entran todas, también las de la época («LEELLE», «AGORA»); con él, solo las que se siguen usando.
// Mayúsculas sin tildes ni diéresis (Ñ queda), ≥4 letras, sin números romanos (capítulos) ni el texto de Gutenberg.
import { readFileSync, writeFileSync } from 'node:fs';
import { PALABRAS } from '../js/palabras.js';
import { KEY_INDEX } from '../js/engine.js';

const t = readFileSync(process.argv[2], 'utf8');
const ini = t.indexOf('\n', t.indexOf('*** START OF')), fin = t.indexOf('*** END OF');
if (ini < 0 || fin < 0) throw new Error('No parece el texto de Gutenberg (faltan las marcas START/END)');
const norm = s => s.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ');
const ROMANO = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
const ya = new Set(PALABRAS), out = new Set();
const vivas = process.argv[3] ? new Set(readFileSync(process.argv[3], 'utf8').split(/\s+/).filter(Boolean)) : null;
for (const [w] of norm(t.slice(ini, fin)).matchAll(/[A-ZÑ]+/g))
  if (w.length >= 4 && !ROMANO.test(w) && !ya.has(w) && (!vivas || vivas.has(w)) && [...w].every(c => KEY_INDEX.has(c))) out.add(w);
const arr = [...out].sort((a, b) => a.length - b.length || a.localeCompare(b, 'es'));
const lines = []; let cur = '';
for (const w of arr) { if ((cur + ' ' + w).length > 110) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; }
lines.push(cur);
writeFileSync(new URL('../js/palabras_quijote.js', import.meta.url),
`// Las palabras del Quijote que no están en js/palabras.js (2026-12-16): del texto de Project Gutenberg (eBook #2000,
// dominio público), con tools/gen_palabras_quijote.mjs: solo las que el corrector de LibreOffice da por
// español de hoy (tools/filtrar_quijote.py). Mayúsculas, sin tildes, Ñ incluida, ≥4 letras. ${arr.length} palabras.
export const PALABRAS_QUIJOTE = \`
${lines.join('\n')}
\`.trim().split(/\\s+/);
`);
console.log(arr.length, 'palabras nuevas');
