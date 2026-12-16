// Mira a los que no teclean (sin hornear): capuchino, macaco, aullador y orangután, 8 cuadros de cada uno → progreso/ociosos.png
//   node tools/ver_ociosos.mjs [salida.png] [q] [c|e]
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
globalThis.ImageData = class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } };
const { puesto, rasterizar, encuadre, CAM } = await import('../js/titere3d.js');
const sal = process.argv[2] || new URL('../progreso/ociosos.png', import.meta.url), q = +(process.argv[3] || 5);
CAM.yaw = 18; const mira = process.argv[4] === 'e' ? -1 : 1;
const celdas = [];
const OC = [['capuchino', 'cuentas', 4800], ['macaco', 'cartel', 3600], ['aullador', 'garganta', 6000], ['orangutan', 'leer', 5000]];
for (const [e, n, per] of OC) for (let i = 0; i < 8; i++) celdas.push(puesto(e, n, Math.round(per * i / 8) + 150, { mira }));
const imgs = celdas.map(L => rasterizar(L, encuadre(L, 1.5), q, []));
const CW = Math.max(...imgs.map(i => i.width)), CH = Math.max(...imgs.map(i => i.height)), cols = 8, rows = Math.ceil(imgs.length / cols);
const W = CW * cols, H = CH * rows, buf = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) buf.set([226, 230, 236, 255], i * 4);
imgs.forEach((im, n) => { const ox = (n % cols) * CW + ((CW - im.width) >> 1), oy = Math.floor(n / cols) * CH + (CH - im.height);
  for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) { const s = (y * im.width + x) * 4; if (im.data[s + 3]) buf.set(im.data.subarray(s, s + 4), ((oy + y) * W + ox + x) * 4); } });
const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'ascii'); d.copy(b, 8); b.writeUInt32BE(crc32(Buffer.concat([Buffer.from(t, 'ascii'), d])) >>> 0, 8 + d.length); return b; };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
writeFileSync(sal, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('ok', W, H);
