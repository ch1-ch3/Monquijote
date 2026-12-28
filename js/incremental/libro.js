// El Quijote entero, renglón por renglón (assets/quijote/, lo genera tools/gen_libro.mjs del texto de Gutenberg). Sin DOM.
// Se carga una vez (cargarLibro) y después todo es síncrono: lo usan la granja (js/incremental/granja.js) y la tienda.
// Los monos teclean normal(renglón): mayúsculas sin tildes ni signos. Las comas y las tildes las pone el corrector.
export const normal = s => s.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ').replace(/[^A-ZÑ]+/g, ' ').trim();

export const LIBRO = { listo: false, texto: [], metas: [1], caps: [], bits: null, voc: 0, extra: [], F: [] };
const datos = new Map(); // renglón → lo que hace falta para su probabilidad (se arma la primera vez que se pide)

export function ponerLibro(txt, meta) {
  datos.clear();
  Object.assign(LIBRO, { listo: true, texto: txt.split('\n'), metas: meta.metas, caps: meta.caps, bits: meta.bits, voc: meta.voc, extra: meta.extra.split(' '), F: meta.f.split(' ').map(x => parseInt(x, 36)) });
}
let pide = null;
// Para arrancar: espera el libro, pero no más de unos segundos (si la red está colgada, la tienda espera sin perder nada).
export const esperarLibro = (ms = 6000) => Promise.race([cargarLibro(), new Promise(r => setTimeout(r, ms, false))]);
export function cargarLibro(base = new URL('../../assets/quijote/', import.meta.url)) {
  if (LIBRO.listo) return Promise.resolve(true);
  const traer = async f => { const r = await fetch(new URL(f, base), { signal: AbortSignal.timeout?.(60000) }); if (!r.ok) throw new Error(`${f}: ${r.status}`); return r; };
  return (pide ||= Promise.all([traer('libro.txt').then(r => r.text()), traer('libro.json').then(r => r.json())])
    .then(([t, m]) => { ponerLibro(t, m); return true; }).catch(() => { pide = null; return false; }));
}
// { txt (como se imprime), n (lo que teclean), pal (palabras), acum (letras hasta el final de cada palabra), F, letras (Set) }
export function renglon(i) {
  let d = datos.get(i); if (d) return d;
  const txt = LIBRO.texto[i]; if (txt == null) return null;
  const n = normal(txt), pal = n.split(' '), acum = []; let a = -1; for (const w of pal) acum.push(a += w.length + 1);
  d = { i, txt, n, pal, acum, F: LIBRO.F[i], letras: new Set(n) };
  if (datos.size > 400) datos.clear();
  datos.set(i, d); return d;
}
// El capítulo de un renglón: { parte, nombre, desde, hasta }.
export function capitulo(i) {
  let a = 0, b = LIBRO.caps.length - 1; if (b < 0) return null;
  while (a < b) { const m = (a + b + 1) >> 1; if (LIBRO.caps[m][0] <= i) a = m; else b = m - 1; }
  const [desde, parte, nombre] = LIBRO.caps[a]; return { k: a, parte, nombre, desde, hasta: LIBRO.caps[a + 1]?.[0] ?? LIBRO.texto.length };
}
