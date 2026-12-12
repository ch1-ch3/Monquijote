// Banana en pixel art (2026-12-12, pedido del usuario: «que parezca una banana»). Se dibuja por código, en la medida que
// haga falta: una curva (arco) con grosor que va y viene, facetas de luz (brillo arriba, la arista del medio, sombra
// abajo), el cuello con el cabito oscuro a la derecha y la punta oscura a la izquierda. La usan la banana dorada de la
// sala (js/granja_sala.js), el botón y el cursor de la herramienta Banana (js/herramientas.js) y la tienda.
export const PAL_BANANA = {
  amarilla: { o: '#3d2c0e', y: '#f6d84a', l: '#fff5b0', d: '#e6bf30', s: '#c99a1e', tip: '#3a2a14', stem: '#7d9a32', cap: '#3a2a14' },
  dorada: { o: '#4a2a0c', y: '#ffcf33', l: '#fff3a8', d: '#e8a81e', s: '#c27a10', tip: '#3a220c', stem: '#9a6a1c', cap: '#3a220c' },
};
const VEC = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// Devuelve un canvas de W×H con la banana (fondo transparente). ox, oy: dónde empieza dentro de un canvas más grande.
export function lienzoBanana(W, H, pal = PAL_BANANA.amarilla, cv = null, ox = 0, oy = 0) {
  if (!cv) { cv = document.createElement('canvas'); cv.width = W; cv.height = H; }
  const c = cv.getContext('2d'), cel = new Map(), key = (x, y) => x + ',' + y;
  const T = H * 0.2, R = W * 0.4, cx = W * 0.47, cy = H - T - 1 - R, a0 = 170 * Math.PI / 180, a1 = 28 * Math.PI / 180;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x + 0.5, Y = y + 0.5, d = Math.hypot(X - cx, Y - cy);
    let a = Math.atan2(Y - cy, X - cx); if (a < -Math.PI / 2) a += 2 * Math.PI;
    const u = (a0 - a) / (a0 - a1); if (!(u >= 0 && u <= 1)) continue;
    const th = T * Math.min(1, (u / 0.18) ** 0.6) * Math.min(1, ((1 - u) / 0.35) ** 0.8) * (1.15 - 0.3 * u) + 0.6, v = (d - R) / th;
    if (Math.abs(v) <= 1) cel.set(key(x, y), { k: 'b', x, y, v });
  }
  // el cuello: sigue la curva desde la punta derecha, doblando hacia arriba, y termina en el cabito oscuro
  const ex = cx + R * Math.cos(a1), ey = cy + R * Math.sin(a1), L = Math.max(3, Math.floor(H * 0.3)), ang = a1 - Math.PI / 2;
  for (let i = 0; i <= L; i++) {
    const t = i / L, dx = Math.cos(ang - 0.5 * t), dy = Math.sin(ang - 0.5 * t);
    for (const w of [0, 1]) {
      const x = Math.floor(ex + dx * i + w * 0.8), y = Math.floor(ey + dy * i + w * 0.6);
      if (x >= 0 && x < W && y >= 0 && y < H) cel.set(key(x, y), { k: i >= L - 1 ? 'cap' : 'stem', x, y });
    }
  }
  // la punta de la flor, a la izquierda
  const lx = cx + R * Math.cos(a0), ly = cy + R * Math.sin(a0);
  for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) {
    const x = Math.floor(lx + dx), y = Math.floor(ly + dy);
    if (x >= 0 && x < W && y >= 0 && y < H) cel.set(key(x, y), { k: 'tip', x, y });
  }
  const px = (x, y, col) => { c.fillStyle = col; c.fillRect(ox + x, oy + y, 1, 1); };
  for (const q of cel.values()) {
    let col;
    if (q.k === 'b') {
      const borde = VEC.some(([dx, dy]) => !cel.has(key(q.x + dx, q.y + dy)));
      col = borde ? pal.o : q.v < -0.35 ? pal.l : Math.abs(q.v - 0.2) < 0.15 ? pal.d : q.v > 0.5 ? pal.s : pal.y;
    } else col = pal[q.k];
    px(q.x, q.y, col);
  }
  for (const q of cel.values()) if (q.k !== 'b') for (const [dx, dy] of VEC) {
    const x = q.x + dx, y = q.y + dy;
    if (!cel.has(key(x, y)) && x >= 0 && x < W && y >= 0 && y < H) px(x, y, pal.o);
  }
  return cv;
}
