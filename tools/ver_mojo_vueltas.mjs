// Mira a un famoso (sin hornear) caminando de costado, de frente, de espaldas y en 3/4, y su pose → la ruta de salida
//   node tools/ver_mojo_vueltas.mjs salida.png [q] [famoso] [pose] [tiempos,coma]
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
globalThis.ImageData = class { constructor(data, width, height) { Object.assign(this, { data, width, height }); } };
const { puesto, rasterizar, encuadre, CAM } = await import('../js/titere3d.js');
const [sal, q0 = '4', f = 'mojo', pose = 'mojo', ts0 = '600,2000,3000'] = process.argv.slice(2), q = +q0;
CAM.yaw = 0;
const celdas = [0, 90, -90, 45, 135].map((ang, i) => puesto(f, 'caminar', 140 + i * 90, { ang, cabeza: ang === -90 ? 0 : 0.45, mesa: false }));
for (const t of ts0.split(',').map(Number)) celdas.push(puesto(f, pose, t, { ang: 55, cabeza: 0.45, mesa: false }));
const imgs = celdas.map(L => rasterizar(L, encuadre(L, 1.5), q, []));
const CW = Math.max(...imgs.map(i => i.width)), CH = Math.max(...imgs.map(i => i.height)), cols = 4, rows = Math.ceil(imgs.length / cols);
const W = CW * cols, H = CH * rows, buf = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) buf.set([226, 230, 236, 255], i * 4);
imgs.forEach((im, n) => { const ox = (n % cols) * CW + ((CW - im.width) >> 1), oy = Math.floor(n / cols) * CH + (CH - im.height);
  for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) { const s = (y * im.width + x) * 4; if (im.data[s + 3]) buf.set(im.data.subarray(s, s + 4), ((oy + y) * W + ox + x) * 4); } });
const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4);
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'ascii'); d.copy(b, 8); b.writeUInt32BE(crc32(Buffer.concat([Buffer.from(t, 'ascii'), d])) >>> 0, 8 + d.length); return b; };
const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6;
writeFileSync(sal, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('ok', W, H);
