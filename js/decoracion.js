// La decoración de la oficina (2026-12-12): los adornos que se compran en la tienda («La oficina»), dibujados en la sala
// con la misma perspectiva (proy) y el mismo estilo que el matafuego y el reloj: contorno oscuro, luz de arriba a la
// izquierda, colores planos con una rampa de luz. Lo quieto va en el fondo prerenderizado (scene._buildBackground:
// queda detrás de los monos y del jefe); lo que se mueve (vapor de la cafetera, notas de la radio, brillo del busto) se
// dibuja en cada cuadro (scene._decorado). Sitios libres: arriba de los casilleros, las paredes y el pasillo del medio.
import { proy, PARED, CASILLERO, Z_FONDO, ZX } from './sala.js';

const BORDE = '#2a2433';
const pt = (X, h, Z) => { const p = proy(X, h, Z); return [p.x, p.y]; };
const sOf = Z => proy(0, 0, Z).s * 1.35;   // los adornos, un poco más grandes que en la vida real: que se lean
const TAPA = CASILLERO.alto;                          // arriba de los casilleros
const sobreCasillero = lado => lado * (PARED - CASILLERO.fondo / 2);
// Dónde va cada cosa (lado −1: izquierda, +1: derecha; Z a lo largo de la pared)
export const SITIO = {
  planta: [{ lado: -1, Z: 612 }, { lado: 1, Z: 468 }],
  cafetera: { lado: -1, Z: 548 },
  radio: { lado: -1, Z: 586 },
  busto: { lado: 1, Z: 606 },
};

function poli(c, pts, fill, stroke = BORDE, lw = 0.5) {
  c.beginPath(); c.moveTo(...pts[0]); for (const q of pts.slice(1)) c.lineTo(...q); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function sombraPiso(c, x, y, rx, ry, a = 0.3) { c.fillStyle = `rgba(28,36,52,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); }

// ---------------- Lo quieto (en el fondo) ----------------
export function dibujarDecoFondo(c, D, deco) {
  const lw = 1 / D;
  if (deco.has('alfombra')) alfombra(c, lw);
  if (deco.has('banderines')) for (const lado of [-1, 1]) banderines(c, lw, lado);
  if (deco.has('planta')) for (const s of SITIO.planta) palmera(c, lw, s.lado, s.Z);
  if (deco.has('cafetera')) cafetera(c, lw, SITIO.cafetera.lado, SITIO.cafetera.Z);
  if (deco.has('radio')) radio(c, lw, SITIO.radio.lado, SITIO.radio.Z);
  if (deco.has('busto')) busto(c, lw, SITIO.busto.lado, SITIO.busto.Z);
}

// Alfombra roja por el pasillo del medio, de la puerta al fondo, con guarda dorada y flecos en la punta de adelante.
function alfombra(c, lw) {
  const xa = -15, xb = 15, za = ZX - 6, zb = Z_FONDO - 4;
  poli(c, [pt(xa - 0.6, 0, za), pt(xb + 0.6, 0, za), pt(xb + 0.6, 0, zb), pt(xa - 0.6, 0, zb)], 'rgba(28,36,52,.25)', null); // sombra
  poli(c, [pt(xa, 0, za), pt(xb, 0, za), pt(xb, 0, zb), pt(xa, 0, zb)], '#9c1f2a', '#4a0d14', lw);
  poli(c, [pt(xa + 2, 0, za + 3), pt(xb - 2, 0, za + 3), pt(xb - 2, 0, zb - 3), pt(xa + 2, 0, zb - 3)], null, '#e0b03a', Math.max(lw, 0.9 * sOf(za)));
  poli(c, [pt(xa + 3.4, 0, za + 5), pt(xb - 3.4, 0, za + 5), pt(xb - 3.4, 0, zb - 5), pt(xa + 3.4, 0, zb - 5)], '#b52a34', null);
  // rombos del medio, cada tanto
  for (let z = za + 30; z < zb - 20; z += 46) poli(c, [pt(0, 0, z - 7), pt(5, 0, z), pt(0, 0, z + 7), pt(-5, 0, z)], '#e0b03a', '#7a1a20', lw);
  // flecos adelante
  c.strokeStyle = '#f1e9d2'; c.lineWidth = Math.max(lw, 0.5 * sOf(za)); c.beginPath();
  for (let x = xa + 1; x <= xb - 1; x += 2) { c.moveTo(...pt(x, 0, za)); c.lineTo(...pt(x, 0, za - 3)); } c.stroke();
}

// Banderines colgados a lo largo de la pared lateral, arriba: un hilo que cae en guirnaldas y triángulos de colores.
function banderines(c, lw, lado) {
  const X = lado * (PARED - 0.6), z0 = 452, z1 = Z_FONDO - 2, H = 188, COL = ['#d0342b', '#f3d34a', '#3b7dd8', '#4fb35a', '#f4f2ec', '#e07a2a'];
  const tramos = 3, L = (z1 - z0) / tramos, cae = z => { const u = ((z - z0) % L) / L; return H - 9 * Math.sin(Math.PI * u); };
  c.strokeStyle = '#5e5a70'; c.lineWidth = Math.max(lw, 0.4 * sOf(z0)); c.beginPath();
  for (let z = z0; z <= z1; z += 2) { const q = pt(X, cae(z), z); z === z0 ? c.moveTo(...q) : c.lineTo(...q); } c.stroke();
  for (const zz of [z0, z0 + L, z0 + 2 * L, z1]) poli(c, [pt(X, H + 1, zz - 1), pt(X, H + 1, zz + 1), pt(X, H - 1, zz + 1), pt(X, H - 1, zz - 1)], '#8a8496', BORDE, lw); // clavitos
  let i = 0;
  for (let z = z0 + 3; z < z1 - 6; z += 9, i++) {
    const a = cae(z), b = cae(z + 7), m = (a + b) / 2;
    poli(c, [pt(X, a, z), pt(X, b, z + 7), pt(X, m - 10, z + 3.5)], COL[i % COL.length], BORDE, lw);
    poli(c, [pt(X, a, z), pt(X, (a + b) / 2, z + 3.5), pt(X, m - 10, z + 3.5)], 'rgba(255,255,255,.22)', null);   // luz de un lado
  }
}

// Palmera en una maceta de barro, arriba del casillero.
function palmera(c, lw, lado, Z) {
  const X = sobreCasillero(lado), s = sOf(Z), [bx, by] = pt(X, TAPA, Z), u = v => v * s;
  sombraPiso(c, bx + u(1.5), by + u(0.6), u(5.5), u(1.4), 0.28);
  // maceta: tronco de cono, borde, y la luz de la izquierda
  poli(c, [[bx - u(4.2), by - u(8)], [bx + u(4.2), by - u(8)], [bx + u(3.2), by], [bx - u(3.2), by]], '#c0603a', BORDE, lw);
  poli(c, [[bx - u(4.2), by - u(8)], [bx - u(1.2), by - u(8)], [bx - u(0.9), by], [bx - u(3.2), by]], '#df8a5c', null);
  poli(c, [[bx + u(1.8), by - u(8)], [bx + u(4.2), by - u(8)], [bx + u(3.2), by], [bx + u(1.4), by]], '#8e3f22', null);
  poli(c, [[bx - u(4.8), by - u(9.4)], [bx + u(4.8), by - u(9.4)], [bx + u(4.6), by - u(7.8)], [bx - u(4.6), by - u(7.8)]], '#d97a4c', BORDE, lw);
  c.fillStyle = '#3a2618'; c.beginPath(); c.ellipse(bx, by - u(9.4), u(4.2), u(1), 0, 0, Math.PI * 2); c.fill();
  // tronco con anillos
  const top = by - u(24);
  poli(c, [[bx - u(1.1), by - u(9.4)], [bx + u(1.1), by - u(9.4)], [bx + u(0.8), top], [bx - u(0.6), top]], '#8a5a2e', BORDE, lw);
  c.strokeStyle = '#5c3a1c'; c.lineWidth = Math.max(lw, 0.4 * s); c.beginPath();
  for (let h = 11; h < 24; h += 2.4) { c.moveTo(bx - u(1), by - u(h)); c.lineTo(bx + u(0.9), by - u(h - 0.6)); } c.stroke();
  // hojas: arcos que salen de la punta y caen, cada una con su nervio
  const hojas = [[-1, 0.9, 13], [1, 0.8, 13], [-1, 0.25, 11], [1, 0.3, 11], [-0.35, 1.3, 9], [0.4, 1.25, 9], [0, 1.5, 7]];
  for (const [dx, sube, largo] of hojas) {
    const ex = bx + u(dx * largo), ey = top + u(6 - sube * 4), cx = bx + u(dx * largo * 0.45), cy = top - u(sube * 6);
    const n = 9, lado1 = [], lado2 = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = (1 - t) ** 2 * bx + 2 * (1 - t) * t * cx + t * t * ex, y = (1 - t) ** 2 * top + 2 * (1 - t) * t * cy + t * t * ey, w = u(1.6) * Math.sin(Math.PI * Math.min(1, t * 1.15));
      lado1.push([x, y - w]); lado2.unshift([x, y + w * 0.6]);
    }
    poli(c, [...lado1, ...lado2], dx < 0 ? '#4f9e42' : '#3f8a3a', '#1f4a22', lw);
    c.strokeStyle = '#8fd46a'; c.lineWidth = Math.max(lw, 0.35 * s); c.beginPath(); c.moveTo(bx, top); c.quadraticCurveTo(cx, cy, ex, ey); c.stroke();
  }
}

// Cafetera de filtro con su jarra, arriba del casillero (el vapor sale en cada cuadro).
function cafetera(c, lw, lado, Z) {
  const s = sOf(Z), [bx, by] = pt(sobreCasillero(lado), TAPA, Z), u = v => v * s;
  sombraPiso(c, bx + u(1.5), by + u(0.5), u(6), u(1.3), 0.28);
  poli(c, [[bx - u(5), by], [bx + u(5), by], [bx + u(5), by - u(2)], [bx - u(5), by - u(2)]], '#3a3846', BORDE, lw);            // base
  poli(c, [[bx + u(1.5), by - u(2)], [bx + u(5), by - u(2)], [bx + u(5), by - u(15)], [bx + u(1.5), by - u(15)]], '#4a4658', BORDE, lw); // torre
  poli(c, [[bx - u(5), by - u(12)], [bx + u(5), by - u(12)], [bx + u(5), by - u(16)], [bx - u(5), by - u(16)]], '#5e5a70', BORDE, lw); // tapa
  poli(c, [[bx - u(5), by - u(16)], [bx - u(1), by - u(16)], [bx - u(1), by - u(15.2)], [bx - u(5), by - u(15.2)]], '#8a8496', null);  // brillo
  // jarra de vidrio con café
  poli(c, [[bx - u(4), by - u(2)], [bx + u(1), by - u(2)], [bx + u(1.4), by - u(9)], [bx - u(4.4), by - u(9)]], 'rgba(200,225,240,.55)', BORDE, lw);
  poli(c, [[bx - u(4), by - u(2)], [bx + u(1), by - u(2)], [bx + u(1.2), by - u(5.5)], [bx - u(4.2), by - u(5.5)]], '#5a3214', null);
  c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(bx - u(3.6), by - u(8.4), u(0.6), u(5));
  c.strokeStyle = BORDE; c.lineWidth = Math.max(lw, 0.7 * s); c.beginPath(); c.arc(bx - u(4.8), by - u(5.6), u(1.6), Math.PI * 0.5, Math.PI * 1.5); c.stroke(); // manija
  c.fillStyle = '#ff4a3a'; c.fillRect(bx + u(3), by - u(4.4), u(1), u(1));                                                         // luz prendida
}

// Radio a válvulas de madera, con el parlante de tela, el dial que brilla y dos perillas (las notas, en cada cuadro).
function radio(c, lw, lado, Z) {
  const s = sOf(Z), [bx, by] = pt(sobreCasillero(lado), TAPA, Z), u = v => v * s;
  sombraPiso(c, bx + u(1.5), by + u(0.5), u(7.5), u(1.4), 0.28);
  // caja con el techo redondeado
  c.fillStyle = '#7a4a26'; c.strokeStyle = BORDE; c.lineWidth = lw; c.beginPath();
  c.moveTo(bx - u(7), by); c.lineTo(bx - u(7), by - u(8)); c.quadraticCurveTo(bx - u(7), by - u(13), bx, by - u(13)); c.quadraticCurveTo(bx + u(7), by - u(13), bx + u(7), by - u(8)); c.lineTo(bx + u(7), by); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9a6638'; c.beginPath(); c.moveTo(bx - u(6.2), by - u(8)); c.quadraticCurveTo(bx - u(6.2), by - u(12.2), bx - u(1), by - u(12.2)); c.lineTo(bx - u(1), by - u(11.4)); c.quadraticCurveTo(bx - u(5.4), by - u(11.4), bx - u(5.4), by - u(8)); c.fill(); // luz del borde
  // parlante de tela con rejillas
  c.fillStyle = '#d8c39a'; c.beginPath(); c.ellipse(bx - u(1.8), by - u(7.2), u(3.6), u(3.6), 0, Math.PI, 0); c.lineTo(bx + u(1.8), by - u(4)); c.lineTo(bx - u(5.4), by - u(4)); c.closePath(); c.fill(); c.strokeStyle = BORDE; c.stroke();
  c.strokeStyle = '#5c3a1c'; c.lineWidth = Math.max(lw, 0.45 * s); c.beginPath();
  for (let i = -2; i <= 2; i++) { c.moveTo(bx - u(1.8) + u(i * 1.3), by - u(4.2)); c.lineTo(bx - u(1.8) + u(i * 1.3), by - u(9.6 - Math.abs(i) * 0.9)); } c.stroke();
  // dial y perillas
  poli(c, [[bx + u(2.8), by - u(9)], [bx + u(6), by - u(9)], [bx + u(6), by - u(7)], [bx + u(2.8), by - u(7)]], '#f3d34a', BORDE, lw);
  c.fillStyle = '#d0342b'; c.fillRect(bx + u(4.2), by - u(9), u(0.4), u(2));
  for (const x of [3.6, 5.4]) { c.fillStyle = '#2c2a36'; c.beginPath(); c.arc(bx + u(x), by - u(4.6), u(0.9), 0, Math.PI * 2); c.fill(); }
  poli(c, [[bx - u(7), by], [bx + u(7), by], [bx + u(7), by - u(1.4)], [bx - u(7), by - u(1.4)]], '#5c3a1c', BORDE, lw);         // zócalo
}

// Busto de Cervantes en mármol, sobre su pedestal: hombros con la gorguera (el cuello de encaje de la época), barba en
// punta, bigote y la frente alta. Mármol claro con la sombra a la derecha.
function busto(c, lw, lado, Z) {
  const s = sOf(Z), [bx, by] = pt(sobreCasillero(lado), TAPA, Z), u = v => v * s, MAR = '#ece8e0', MAR2 = '#c9c2b6', MAR3 = '#a39b8f';
  sombraPiso(c, bx + u(1.5), by + u(0.5), u(5.5), u(1.3), 0.3);
  poli(c, [[bx - u(4.4), by], [bx + u(4.4), by], [bx + u(4.4), by - u(1.6)], [bx - u(4.4), by - u(1.6)]], MAR2, BORDE, lw);       // base
  poli(c, [[bx - u(3.2), by - u(1.6)], [bx + u(3.2), by - u(1.6)], [bx + u(3.2), by - u(9)], [bx - u(3.2), by - u(9)]], MAR, BORDE, lw); // pedestal
  poli(c, [[bx + u(1.4), by - u(1.6)], [bx + u(3.2), by - u(1.6)], [bx + u(3.2), by - u(9)], [bx + u(1.4), by - u(9)]], MAR2, null);
  poli(c, [[bx - u(4), by - u(9)], [bx + u(4), by - u(9)], [bx + u(4), by - u(10.2)], [bx - u(4), by - u(10.2)]], MAR2, BORDE, lw);
  // hombros y pecho
  c.fillStyle = MAR; c.strokeStyle = BORDE; c.lineWidth = lw; c.beginPath();
  c.moveTo(bx - u(5.4), by - u(10.2)); c.quadraticCurveTo(bx - u(5.6), by - u(15), bx - u(2), by - u(16)); c.lineTo(bx + u(2), by - u(16)); c.quadraticCurveTo(bx + u(5.6), by - u(15), bx + u(5.4), by - u(10.2)); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = MAR2; c.beginPath(); c.moveTo(bx + u(2), by - u(16)); c.quadraticCurveTo(bx + u(5.6), by - u(15), bx + u(5.4), by - u(10.2)); c.lineTo(bx + u(2.4), by - u(10.2)); c.closePath(); c.fill();
  // gorguera: rueda de encaje con festones
  c.fillStyle = '#f8f6f0'; c.beginPath(); c.ellipse(bx, by - u(16.4), u(4.2), u(1.5), 0, 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = MAR3; c.lineWidth = Math.max(lw, 0.3 * s); c.beginPath();
  for (let i = -3; i <= 3; i++) { c.moveTo(bx + u(i * 1.1), by - u(15.1)); c.lineTo(bx + u(i * 1.25), by - u(17.6)); } c.stroke();
  // cabeza: frente alta, barba en punta, bigote
  c.fillStyle = MAR; c.strokeStyle = BORDE; c.lineWidth = lw; c.beginPath();
  c.moveTo(bx - u(2.6), by - u(19)); c.quadraticCurveTo(bx - u(3), by - u(25.5), bx, by - u(25.8)); c.quadraticCurveTo(bx + u(3), by - u(25.5), bx + u(2.6), by - u(19));
  c.lineTo(bx + u(1.6), by - u(17.4)); c.lineTo(bx, by - u(16.2)); c.lineTo(bx - u(1.6), by - u(17.4)); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = MAR2; c.beginPath(); c.moveTo(bx + u(0.6), by - u(25.6)); c.quadraticCurveTo(bx + u(3), by - u(25.4), bx + u(2.6), by - u(19)); c.lineTo(bx + u(1.6), by - u(17.4)); c.lineTo(bx + u(0.8), by - u(18)); c.closePath(); c.fill();
  c.strokeStyle = MAR3; c.lineWidth = Math.max(lw, 0.4 * s); c.beginPath();
  c.moveTo(bx - u(1.6), by - u(19.4)); c.quadraticCurveTo(bx, by - u(20.4), bx + u(1.6), by - u(19.4));                          // bigote
  c.moveTo(bx - u(1.4), by - u(22)); c.lineTo(bx - u(0.6), by - u(22)); c.moveTo(bx + u(0.6), by - u(22)); c.lineTo(bx + u(1.4), by - u(22)); // ojos
  c.moveTo(bx, by - u(22)); c.lineTo(bx + u(0.3), by - u(20.6)); c.stroke();                                                       // nariz
}

// ---------------- Lo que se mueve (cada cuadro) ----------------
export function dibujarDecoVivo(c, now, deco, D) {
  if (deco.has('cafetera')) { // tres hilos de vapor que suben y se desvanecen
    const { lado, Z } = SITIO.cafetera, s = sOf(Z), [bx, by] = pt(sobreCasillero(lado), TAPA, Z);
    for (let i = 0; i < 3; i++) {
      const t = ((now / 2200) + i / 3) % 1, x = bx - 1.5 * s + Math.sin(t * 6 + i) * 1.4 * s, y = by - (16 + t * 12) * s;
      c.fillStyle = `rgba(255,255,255,${0.5 * (1 - t)})`; c.beginPath(); c.arc(x, y, (0.8 + t * 1.6) * s, 0, Math.PI * 2); c.fill();
    }
  }
  if (deco.has('radio')) { // notas que salen del parlante y suben bailando
    const { lado, Z } = SITIO.radio, s = sOf(Z), [bx, by] = pt(sobreCasillero(lado), TAPA, Z);
    for (let i = 0; i < 3; i++) {
      const t = ((now / 2600) + i / 3) % 1, x = bx - (2 + i * 2) * s + Math.sin(t * 7 + i * 2) * 2 * s, y = by - (12 + t * 16) * s;
      c.globalAlpha = Math.min(1, (1 - t) * 1.6); c.fillStyle = ['#f3d34a', '#f39ad6', '#8fc6ff'][i];
      c.beginPath(); c.ellipse(x, y, 1.1 * s, 0.8 * s, -0.4, 0, Math.PI * 2); c.fill();
      c.fillRect(x + 0.8 * s, y - 3.6 * s, Math.max(1 / D, 0.45 * s), 3.6 * s);
      if (i !== 1) c.fillRect(x + 0.8 * s, y - 3.6 * s, 1.8 * s, Math.max(1 / D, 0.6 * s));
      c.globalAlpha = 1;
    }
  }
  if (deco.has('busto')) { // un destello que pasa por el mármol cada tanto
    const t = (now % 6000) / 6000; if (t < 0.12) {
      const { lado, Z } = SITIO.busto, s = sOf(Z), [bx, by] = pt(sobreCasillero(lado), TAPA, Z), k = t / 0.12;
      c.fillStyle = `rgba(255,255,255,${0.9 * Math.sin(Math.PI * k)})`;
      const x = bx - 2 * s, y = by - 23 * s; c.fillRect(x - 0.3 * s, y - 2 * s, 0.6 * s, 4 * s); c.fillRect(x - 2 * s, y - 0.3 * s, 4 * s, 0.6 * s);
    }
  }
}
