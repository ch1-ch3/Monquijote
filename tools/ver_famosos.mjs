// Mira a los famosos (sin hornear): caminando de costado y de frente, y su pose → progreso/famosos.png
//   node tools/ver_famosos.mjs [salida.png] [q]
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
globalThis.ImageData = class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } };
const { puesto, rasterizar, encuadre, CAM } = await import('../js/titere3d.js');
const sal = process.argv[2] || new URL('../progreso/famosos.png', import.meta.url), q = +(process.argv[3] || 4);
CAM.yaw = 0;
const SOLO = process.env.SOLO?.split(',');
const F0 = [['kong', 'kpecho', [300, 900, 1100]], ['cesar', 'cpuno', [500, 2100, 2300]], ['mono', 'kungfu', [500, 1100, 1500, 2100]], ['jorge', 'curioso', [200, 2000, 3000]], ['adivino', 'adivina', [500, 2500]], ['dk', 'kpecho', [300, 1100]], ['rafiki', 'rafiki', [1200, 3000]], ['harambe', 'harambe', [800, 3000]], ['mojo', 'mojo', [900, 2600]], ['platillos', 'platillos', [100, 330]], ['fundador', 'coronel', [600, 3000]]];
const F = SOLO ? F0.filter(([f]) => SOLO.includes(f)) : F0;
const celdas = [];
for (const [f, pose, ts] of F) {
  celdas.push(puesto(f, 'caminar', 140, { ang: 0, cabeza: 0.45, mesa: false }), puesto(f, 'caminar', 140, { ang: 90, cabeza: 0, mesa: false }));
  for (const t of ts) celdas.push(puesto(f, pose, t, { ang: 55, cabeza: 0.45, mesa: false }));
  if (f === 'kong') celdas.push(puesto(f, 'ktrepa', 200, { ang: -90, cabeza: 0, mesa: false }));
}
const imgs = celdas.map(L => rasterizar(L, encuadre(L, 1.5), q, []));
const CW = Math.max(...imgs.map(i => i.width)), CH = Math.max(...imgs.map(i => i.height)), cols = 6, rows = Math.ceil(imgs.length / cols);
const W = CW * cols, H = CH * rows, buf = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) buf.set([226, 230, 236, 255], i * 4);
imgs.forEach((im, n) => { const ox = (n % cols) * CW + ((CW - im.width) >> 1), oy = Math.floor(n / cols) * CH + (CH - im.height);
  for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) { const s = (y * im.width + x) * 4; if (im.data[s + 3]) buf.set(im.data.subarray(s, s + 4), ((oy + y) * W + ox + x) * 4); } });
const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'ascii'); d.copy(b, 8); b.writeUInt32BE(crc32(Buffer.concat([Buffer.from(t, 'ascii'), d])) >>> 0, 8 + d.length); return b; };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
writeFileSync(sal, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('ok', W, H);
