// El dibujo de las maravillas (js/incremental/maravillas.js), la prensa y el libro: pixel art por código, como la bola de
// disco. Cada uno se dibuja con formas simples en una grilla chica y `pixelar` le pone el borde oscuro de la sala y le
// saca lo borroso; se agranda sin suavizar. Luz de arriba a la izquierda.
export const N = 64; // la grilla (64 × 64; los pies en y = 62)
const BORDE = [42, 36, 51];
const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const P = (c, pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const O = (c, x, y, rx, ry, col, rot = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill(); };
function pixelar(c, w, h) {
  const im = c.getImageData(0, 0, w, h), d = im.data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) { a[i] = d[i * 4 + 3] > 110 ? 1 : 0; d[i * 4 + 3] = a[i] * 255; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (a[i]) continue;
    if ((x && a[i - 1]) || (x < w - 1 && a[i + 1]) || (y && a[i - w]) || (y < h - 1 && a[i + w])) { [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]] = BORDE; d[i * 4 + 3] = 255; }
  }
  c.putImageData(im, 0, 0);
}

// Cada dibujo recibe el tiempo t (segundos) y e, lo que está haciendo (0 a 1: la prensa que baja, la cabeza que habla…).
const DIBUJO = {
  molino(c, t, e) {
    P(c, [[21, 61], [25, 27], [41, 27], [45, 61]], '#f1ece0'); P(c, [[36, 61], [35, 27], [41, 27], [45, 61]], '#cfc8ba');
    R(c, 22, 57, 23, 4, '#6f8fc0'); R(c, 36, 57, 9, 4, '#54719e');
    P(c, [[22, 28], [33, 13], [44, 28]], '#5b4a5e'); P(c, [[34, 28], [33, 13], [44, 28]], '#43364a');
    R(c, 29, 48, 8, 10, '#7a4a26'); R(c, 29, 48, 2, 10, '#9a6638'); R(c, 35, 53, 1, 1, '#ffd23a');
    R(c, 27, 36, 4, 5, '#3a4660'); R(c, 28, 37, 1, 3, '#8fc6ff');
    c.save(); c.translate(33, 25); c.rotate(t * (0.7 + e * 9));
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); R(c, -1, 0, 2, 24, '#7a4a26'); R(c, 1, 6, 6, 17, e ? '#fff3b0' : '#f7f1df'); R(c, 1, 11, 6, 1, '#c9b98e'); R(c, 1, 17, 6, 1, '#c9b98e'); }
    c.restore(); O(c, 33, 25, 3, 3, '#4e301a'); R(c, 32, 24, 1, 1, '#c8703a');
  },
  clavileno(c, t, e) {
    const y = Math.round(Math.sin(t * 5) * e * 2);
    R(c, 13, 57, 40, 4, '#7a4a26'); R(c, 13, 57, 40, 1, '#b07a44'); R(c, 16, 61, 5, 1, '#4e301a'); R(c, 45, 61, 5, 1, '#4e301a');
    c.save(); c.translate(0, y);
    for (const [x, col] of [[20, '#8a5a2e'], [25, '#6b4322'], [38, '#8a5a2e'], [43, '#6b4322']]) R(c, x, 42, 4, 15, col);
    P(c, [[16, 32], [44, 30], [49, 36], [47, 45], [18, 45], [14, 40]], '#b07a44'); P(c, [[15, 40], [48, 38], [47, 45], [18, 45]], '#8a5a2e');
    P(c, [[40, 34], [45, 12], [53, 11], [51, 34]], '#b07a44'); P(c, [[48, 34], [50, 14], [53, 11], [51, 34]], '#8a5a2e');
    P(c, [[44, 10], [52, 8], [62, 18], [60, 23], [53, 22], [46, 18]], '#c08a50'); P(c, [[46, 9], [47, 3], [51, 9]], '#8a5a2e');
    P(c, [[44, 9], [40, 13], [38, 30], [43, 31]], '#5c2a1a'); P(c, [[15, 33], [7, 38], [8, 50], [13, 46], [17, 38]], '#5c2a1a');
    R(c, 47, 12, 10, 4, '#f4f2ec'); R(c, 43, 13, 4, 2, '#d5cfc0');                         // los ojos vendados
    P(c, [[25, 31], [37, 30], [36, 37], [26, 38]], '#c0392b'); R(c, 26, 36, 11, 1, '#ffd23a');
    R(c, 53, 21, 2, 2, '#4e301a'); O(c, 43, 25, 2.2, 2.2, '#ffd23a'); R(c, 43, 20, 1, 5, '#e0a020'); // la clavija de la frente
    for (const [x, z] of [[21, 41], [30, 42], [40, 41]]) R(c, x, z, 1, 1, '#5c3a1c');
    c.restore();
  },
  cabeza(c, t, e) {
    R(c, 14, 46, 36, 4, '#4f8a6a'); R(c, 14, 46, 36, 1, '#8fd0a8'); R(c, 16, 50, 32, 2, '#356148');         // la mesa de jaspe
    P(c, [[28, 52], [36, 52], [38, 59], [26, 59]], '#4f8a6a'); R(c, 22, 59, 20, 3, '#356148'); R(c, 22, 59, 20, 1, '#8fd0a8');
    P(c, [[20, 46], [23, 38], [41, 38], [44, 46]], '#a86a2e'); P(c, [[34, 46], [35, 38], [41, 38], [44, 46]], '#7e4a1c'); // hombros de bronce
    R(c, 27, 32, 10, 7, '#c98a3e'); O(c, 32, 21, 11, 14, '#d99a48'); O(c, 37, 23, 6, 12, '#b0702c'); O(c, 28, 14, 4, 5, '#f2c67a');
    P(c, [[20, 16], [23, 6], [32, 3], [41, 6], [44, 16], [38, 11], [26, 11]], '#8a5420');                      // el pelo
    R(c, 20, 14, 24, 2, '#ffd23a');
    const luz = e > 0 ? '#9ffcff' : '#3a2a14'; R(c, 25, 19, 5, 3, luz); R(c, 34, 19, 5, 3, luz); R(c, 25, 17, 5, 1, '#8a5420'); R(c, 34, 17, 5, 1, '#8a5420');
    R(c, 31, 21, 2, 6, '#b0702c'); const b = e > 0 && Math.floor(t * 9) % 2 ? 4 : 1; R(c, 28, 29, 8, b, e > 0 ? '#9ffcff' : '#3a2a14');
  },
  balsamo(c, t, e) {
    R(c, 14, 57, 36, 4, '#7a4a26'); R(c, 14, 57, 36, 1, '#b07a44');
    O(c, 32, 43, 15, 14, '#b5532a'); O(c, 38, 45, 9, 12, '#8e3a1c'); O(c, 26, 37, 4, 6, '#e08a58');
    R(c, 26, 22, 12, 10, '#b5532a'); R(c, 34, 22, 4, 10, '#8e3a1c'); R(c, 23, 19, 18, 4, '#d0693a'); R(c, 23, 19, 18, 1, '#f0a070');
    c.strokeStyle = '#8e3a1c'; c.lineWidth = 3; c.beginPath(); c.arc(20, 32, 6, Math.PI * 0.6, Math.PI * 1.75); c.stroke(); c.beginPath(); c.arc(44, 32, 6, -Math.PI * 0.75, Math.PI * 0.4); c.stroke();
    R(c, 22, 39, 20, 11, '#f4e4bc'); R(c, 22, 49, 20, 1, '#c9b98e'); R(c, 25, 42, 14, 1, '#7a1f12'); R(c, 27, 45, 10, 1, '#7a1f12');
    P(c, [[29, 19], [27, 8], [31, 18]], '#4f8a3a'); P(c, [[33, 19], [36, 6], [35, 19]], '#6fb04f'); P(c, [[31, 19], [31, 10], [33, 19]], '#5fa045'); // el romero
    for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; O(c, 32 + Math.sin(u * 7 + i * 2) * 5, 17 - u * 13, 2.4 - u * 1.4, 2.4 - u * 1.4, i % 2 ? '#a6f07a' : '#d6ffb0'); }
  },
  retablo(c, t, e) {
    R(c, 9, 14, 46, 44, '#7a4a26'); R(c, 9, 14, 3, 44, '#b07a44'); R(c, 52, 14, 3, 44, '#5c3a1c'); R(c, 9, 48, 46, 3, '#b07a44'); R(c, 9, 57, 46, 4, '#5c3a1c');
    P(c, [[6, 15], [32, 3], [58, 15]], '#c0392b'); P(c, [[32, 3], [58, 15], [36, 15]], '#8e2a20'); O(c, 32, 11, 3, 3, '#ffd23a');
    R(c, 13, 17, 38, 31, '#2a2f52'); for (const [x, y] of [[17, 20], [27, 22], [38, 19], [46, 23]]) R(c, x, y, 1, 1, '#ffe46a');
    const s = Math.round(Math.sin(t * (e ? 9 : 2)) * (e ? 3 : 1));
    R(c, 23 + s, 26, 1, 7, '#8a90a2'); R(c, 41 - s, 26, 1, 7, '#8a90a2');
    O(c, 23 + s, 35, 3, 3, '#e8c39a'); P(c, [[19 + s, 47], [21 + s, 38], [26 + s, 38], [28 + s, 47]], '#6f8fc0'); R(c, 20 + s, 31, 7, 2, '#c9cfd8'); // el caballero
    O(c, 41 - s, 35, 3, 3, '#7a4a26'); P(c, [[37 - s, 47], [39 - s, 38], [44 - s, 38], [46 - s, 47]], '#ffd23a'); R(c, 39 - s, 30, 5, 2, '#d0342b');  // el mono
    const w = e ? 4 : 8; for (let i = 0; i < w; i += 2) { R(c, 13 + i, 17, 1, 31, '#d0342b'); R(c, 14 + i, 17, 1, 31, '#8e2a20'); R(c, 50 - i, 17, 1, 31, '#d0342b'); R(c, 49 - i, 17, 1, 31, '#8e2a20'); }
    for (let x = 13; x < 51; x += 6) { O(c, x + 3, 17, 3, 3, '#d0342b'); R(c, x + 2, 19, 2, 1, '#ffd23a'); }
  },
  prensa(c, t, e) {
    const b = Math.round(e * 9);
    R(c, 10, 6, 6, 55, '#8a5a2e'); R(c, 10, 6, 2, 55, '#b07a44'); R(c, 48, 6, 6, 55, '#6b4322'); R(c, 7, 5, 50, 7, '#9a6638'); R(c, 7, 5, 50, 2, '#c08a50'); R(c, 6, 57, 52, 4, '#5c3a1c');
    R(c, 29, 12, 6, 14 + b, '#9aa3b0'); for (let y = 13; y < 25 + b; y += 3) R(c, 29, y, 6, 1, '#5e6478');
    c.save(); c.translate(32, 18 + b); c.rotate(-0.35 + e * 0.7); R(c, -2, -1, 27, 3, '#7a4a26'); O(c, 24, 0.5, 3, 3, '#c0392b'); c.restore();
    R(c, 17, 26 + b, 30, 5, '#6f7b95'); R(c, 17, 26 + b, 30, 1, '#a9b4c4');
    R(c, 14, 45, 36, 5, '#9a6638'); R(c, 14, 45, 36, 1, '#c08a50'); R(c, 18, 41, 28, 4, '#f4efe2'); R(c, 21, 42, 20, 1, '#2f3646');
    R(c, 18, 50, 28, 7, '#e6dcc0'); for (let y = 51; y < 57; y += 2) R(c, 18, y, 28, 1, '#b7a985');
  },
};
export function dibujar(cv, id, t = 0, e = 0) {
  if (cv.width !== N || cv.height !== N) cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, N, N); DIBUJO[id](c, t, e); pixelar(c, N, N);
}
// La tapa del libro: cuero, herrajes y un mono en el escudo. n: la edición; el color cambia en cada una.
const TAPA = [['#9a2414', '#6a150a'], ['#1f4a8a', '#12305e'], ['#2f6b33', '#1c4620'], ['#5a2a6e', '#3b1849'], ['#a8620e', '#734006'], ['#1a1a2a', '#0c0c16']];
export function dibujarLibro(cv, n = 1) {
  cv.width = 60; cv.height = 76; const c = cv.getContext('2d', { willReadFrequently: true }), [a, b] = TAPA[(n - 1) % 6], ORO = '#ffd23a', ORO2 = '#c08a1e';
  R(c, 8, 4, 48, 68, '#e6dcc0'); for (let y = 6; y < 72; y += 2) R(c, 53, y, 3, 1, '#b7a985');
  R(c, 3, 2, 49, 70, a); R(c, 3, 2, 7, 70, b); R(c, 10, 2, 1, 70, ORO2); R(c, 3, 70, 49, 2, b);
  for (const [x, y] of [[13, 5], [44, 5], [13, 62], [44, 62]]) { R(c, x, y, 5, 5, ORO); R(c, x + 1, y + 1, 3, 3, ORO2); }
  R(c, 20, 6, 22, 1, ORO); R(c, 20, 66, 22, 1, ORO); R(c, 18, 14, 26, 2, ORO); R(c, 21, 18, 20, 1, ORO); R(c, 23, 21, 16, 1, ORO);
  O(c, 31, 41, 12, 13, ORO); O(c, 31, 41, 10, 11, b);
  O(c, 23, 40, 3, 3, '#7a4a26'); O(c, 39, 40, 3, 3, '#7a4a26'); O(c, 31, 39, 7, 8, '#7a4a26'); O(c, 31, 42, 5, 5, '#e8c39a'); O(c, 28.5, 38, 2.4, 2.4, '#e8c39a'); O(c, 33.5, 38, 2.4, 2.4, '#e8c39a');
  R(c, 28, 37, 2, 2, '#1b1720'); R(c, 33, 37, 2, 2, '#1b1720'); R(c, 29, 44, 5, 1, '#1b1720'); R(c, 25, 47, 12, 2, '#f8f6f0'); // con su gorguera
  for (let i = 0; i < n; i++) R(c, 31 - n * 2 + i * 4, 58, 3, 3, ORO);
  pixelar(c, 60, 76);
}
// El estante de los libros publicados (2026-12-28): un mueble bajo con seis lugares. hay: las ediciones que ya están (los
// otros lugares quedan marcados en la madera). borde: el color del contorno (dorado con el mouse encima).
export const ESTANTE = { w: 80, h: 61, lw: 17, lh: 19, lugar: n => [8 + ((n - 1) % 3) * 22, n > 3 ? 35 : 11] };
export function dibujarEstante(cv, hay, borde = null) {
  const { w, h, lw, lh, lugar } = ESTANTE, B = '#2a2433', ORO = '#ffd23a'; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, w, h);
  for (const x of [3, 67]) { R(c, x, 56, 5, 4, '#5c3a1c'); R(c, x, 56, 2, 4, '#7a4a26'); }
  P(c, [[1, 6], [74, 6], [78, 1], [5, 1]], '#b07a42'); P(c, [[74, 6], [78, 1], [78, 52], [74, 57]], '#4e301a'); // el techo y el costado
  R(c, 1, 5, 73, 52, '#8a5a2e'); R(c, 1, 5, 73, 1, '#c08a50'); R(c, 1, 5, 1, 52, '#a8713a'); R(c, 72, 6, 2, 51, '#6b4322'); R(c, 1, 56, 73, 1, '#6b4322');
  for (const y of [8, 33]) { R(c, 4, y, 67, y === 8 ? 22 : 21, '#33210f'); R(c, 4, y, 67, 2, '#24160a'); R(c, 4, y, 1, 21, '#24160a'); }
  R(c, 4, 30, 67, 1, '#c08a50');
  for (let n = 1; n <= 6; n++) {
    const [x, y] = lugar(n), [a, b] = TAPA[n - 1];
    if (!hay.includes(n)) { R(c, x + 1, y + 1, lw - 2, lh - 1, '#442d18'); R(c, x + 2, y + 2, lw - 4, lh - 2, '#3b2613'); continue; }
    R(c, x, y, lw, lh, B); R(c, x + 1, y + 1, lw - 2, lh - 2, a); R(c, x + 1, y + 1, 2, lh - 2, b); R(c, x + 3, y + 1, 1, lh - 2, '#c08a1e');
    R(c, x + lw - 3, y + 2, 2, lh - 3, '#e6dcc0'); R(c, x + lw - 3, y + 4, 2, 1, '#b7a985'); R(c, x + lw - 3, y + 8, 2, 1, '#b7a985'); R(c, x + lw - 3, y + 12, 2, 1, '#b7a985');
    R(c, x + 5, y + 3, 8, 1, ORO); R(c, x + 6, y + 5, 6, 1, ORO); // el título
    R(c, x + 6, y + 7, 6, 8, ORO); R(c, x + 5, y + 8, 8, 6, ORO); R(c, x + 6, y + 8, 6, 6, '#7a4a26'); R(c, x + 7, y + 10, 4, 4, '#e8c39a'); R(c, x + 7, y + 10, 1, 1, B); R(c, x + 10, y + 10, 1, 1, B); R(c, x + 8, y + 12, 2, 1, B); // el mono del escudo
    R(c, x + 5, y + 16, 8, 1, ORO);
  }
  pixelar(c, w, h);
  if (borde) { const im = c.getImageData(0, 0, w, h), d = im.data, v = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[(y * w + x) * 4 + 3], q = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!v(x, y) && (v(x - 1, y) || v(x + 1, y) || v(x, y - 1) || v(x, y + 1))) q.push([x, y]);
    for (const [x, y] of q) R(c, x, y, 1, 1, borde); }
}
