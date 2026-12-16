// Mira una pose sentada (sin hornear) desde la cámara de la sala → PNG.
//   node tools/ver_pose.mjs salida.png esp pose t1,t2,... [q] [mira]
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
globalThis.ImageData = class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } };
const { puesto, rasterizar, encuadre, CAM } = await import('../js/titere3d.js');
const [sal, esp, pose, ts = '0', q = '4', mira = '1'] = process.argv.slice(2);
CAM.yaw = 0;
const celdas = ts.split(',').map(Number).flatMap(t => [puesto(esp, pose, t, { mira: +mira }), puesto(esp, pose, t, { mira: -(+mira) })]);
const imgs = celdas.map(L => rasterizar(L, encuadre(L, 1.3), +q, []));
const CW = Math.max(...imgs.map(i => i.width)), CH = Math.max(...imgs.map(i => i.height)), cols = Math.min(6, imgs.length), rows = Math.ceil(imgs.length / cols);
const W = CW * cols, H = CH * rows, buf = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) buf.set([226, 230, 236, 255], i * 4);
imgs.forEach((im, n) => { const ox = (n % cols) * CW + ((CW - im.width) >> 1), oy = Math.floor(n / cols) * CH + (CH - im.height);
  for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) { const s = (y * im.width + x) * 4; if (im.data[s + 3]) buf.set(im.data.subarray(s, s + 4), ((oy + y) * W + ox + x) * 4); } });
const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'ascii'); d.copy(b, 8); b.writeUInt32BE(crc32(Buffer.concat([Buffer.from(t, 'ascii'), d])) >>> 0, 8 + d.length); return b; };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
writeFileSync(sal, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('ok', W, H);
