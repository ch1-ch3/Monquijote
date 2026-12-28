// Logros (2026-12-12, pedido del usuario: «logros o recompensas»). Cada uno da +efecto a los maravedís (se multiplican,
// como la leche de Cookie Clicker): solo plata, nunca P (regla 1). Sin DOM: lo usan la tienda, la sala y los tests.
// p.logros = { id: t (segundos de juego cuando salió) }. Los nombres, con gags de época.
import * as G from './granja.js';
import { LINEA } from './modelo.js';
import { FAMOSOS } from './famosos.js';
const FAMOSOS_IDS = FAMOSOS.map(f => f.id);

export const EFECTO_LOGRO = G.CONF.logro;
const total = p => Object.values(p.sec).reduce((a, s) => a + Object.values(s.monos).reduce((b, n) => b + (n || 0), 0), 0);
const esp = t => p => G.cuantosEsp(p, t) >= 1;
const hitosTot = p => G.CONF.hitos.especies.reduce((a, t) => a + G.hitosDe(p, t), 0);
const comienzo = (k, nombre) => ({ id: 'com' + k, nombre, desc: `Que salga bien el comienzo hasta acá: «${LINEA.slice(0, k)}»`, si: p => p.mejor >= k });

// (2026-12-16, pedido del usuario: logros escondidos y de distintas categorías, «como si fuera la Play») cada logro tiene
// su nivel: bronce, plata u oro (según lo difícil) y uno solo de platino, que pide todos los demás. Los ocultos no dicen
// qué piden hasta que salen («???»). Todos dan ×CONF.logro a los maravedís; el platino, además, ×CONF.platino.
export const NIVELES = {
  bronce: { nombre: 'bronce', orden: 0 }, plata: { nombre: 'plata', orden: 1 }, oro: { nombre: 'oro', orden: 2 }, platino: { nombre: 'platino', orden: 3 },
};
const publicadas = p => (p.ediciones || []).length;
const B = 'bronce', P = 'plata', O = 'oro';
const n = (nivel, l) => ({ ...l, nivel });
export const LOGROS = [
  n(B, { id: 'mono1', nombre: 'Había una vez un mono', desc: 'Tener tu primer mono.', si: p => total(p) >= 1 }),
  n(B, { id: 'mono10', nombre: 'Una docena menos dos', desc: 'Tener 10 monos.', si: p => total(p) >= 10 }),
  n(P, { id: 'mono100', nombre: 'Sala llena', desc: 'Tener 100 monos: no entran más en la sala.', si: p => total(p) >= 100 }),
  n(O, { id: 'mono1e3', nombre: 'Mil monos, mil teclas', desc: 'Tener 1.000 monos.', si: p => total(p) >= 1e3 }),
  n(O, { id: 'mono1e4', nombre: 'Los tercios de Flandes', desc: 'Tener 10.000 monos.', si: p => total(p) >= 1e4 }),
  n(O, { id: 'mono1e6', nombre: 'Más monos que La Mancha', desc: 'Tener un millón de monos.', si: p => total(p) >= 1e6 }),
  n(B, { id: 'mandril', nombre: 'Fuerza bruta', desc: 'Contratar un mandril.', si: esp('mandril') }),
  n(B, { id: 'capuchino', nombre: 'Economía simia', desc: 'Contratar un capuchino.', si: esp('capuchino') }),
  n(B, { id: 'macaco', nombre: 'Leer el cartel', desc: 'Contratar un macaco.', si: esp('macaco') }),
  n(B, { id: 'aullador', nombre: 'A los gritos', desc: 'Contratar un aullador.', si: esp('aullador') }),
  n(P, { id: 'orangutan', nombre: 'El bibliotecario', desc: 'Contratar un orangután.', si: esp('orangutan') }),
  n(B, { id: 'capataz', nombre: 'El capataz', desc: 'Contratar un capataz.', si: p => p.capataz + p.capP >= 1 }),
  n(P, { id: 'gerente', nombre: 'Mayordomo de palacio', desc: 'Contratar un mayordomo.', si: p => p.gerente >= 1 }),
  n(O, { id: 'virrey', nombre: 'Sancho, gobernador', desc: 'Contratar un virrey (Sancho gobernó la ínsula Barataria).', si: p => p.virrey >= 1 }),
  n(B, comienzo(1, 'Se empieza por la E')),
  n(B, comienzo(2, 'EN')),
  n(P, comienzo(5, 'En un…')),
  n(P, comienzo(8, 'Ya se lee algo')),
  n(O, comienzo(11, '…lugar')),
  n(O, comienzo(14, 'De…')),
  n(O, comienzo(17, 'De la…')),
  n(O, comienzo(24, 'De cuyo nombre no quiero acordarme')),
  n(B, { id: 'ducado', nombre: 'Un ducado', desc: 'Ganar 375 maravedís (lo que valía un ducado).', si: p => p.ganado >= 375 }),
  n(P, { id: 'plata6', nombre: 'Rico como Camacho', desc: 'Ganar un millón de maravedís.', si: p => p.ganado >= 1e6 }),
  n(O, { id: 'plata9', nombre: 'Tesoro de Indias', desc: 'Ganar mil millones de maravedís.', si: p => p.ganado >= 1e9 }),
  n(O, { id: 'plata12', nombre: 'La banca de los Fugger', desc: 'Ganar un billón de maravedís.', si: p => p.ganado >= 1e12 }),
  n(P, { id: 'borrador', nombre: 'Borrón y cuenta nueva', desc: 'Tirar tu primer borrador.', si: p => p.borradores.length >= 1 }),
  n(B, { id: 'dorada1', nombre: 'Oro de las Indias', desc: 'Tocar una banana dorada.', si: p => (p.doradas || 0) >= 1 }),
  n(P, { id: 'dorada10', nombre: 'El Dorado', desc: 'Tocar 10 bananas doradas.', si: p => (p.doradas || 0) >= 10 }),
  n(B, { id: 'fiesta1', nombre: 'Fiesta en la venta', desc: 'Armar una fiesta.', si: p => (p.fiestas || 0) >= 1 }),
  n(P, { id: 'fiesta10', nombre: 'Las bodas de Camacho', desc: 'Armar 10 fiestas (la fiesta más grande del Quijote).', si: p => (p.fiestas || 0) >= 10 }),
  n(P, { id: 'album1', nombre: 'Coleccionista', desc: 'Completar una página del álbum (50 palabras).', si: p => G.paginasAlbum(p) >= 1 }),
  n(O, { id: 'album10', nombre: 'Diccionario de Covarrubias', desc: 'Completar 10 páginas del álbum (el primer diccionario del castellano es de 1611).', si: p => G.paginasAlbum(p) >= 10 }),
  n(B, { id: 'hito1', nombre: 'Primer hito', desc: 'Llegar a un hito de una especie.', si: p => hitosTot(p) >= 1 }),
  n(P, { id: 'hito10', nombre: 'Coleccionista de hitos', desc: 'Sumar 10 hitos entre todas las especies.', si: p => hitosTot(p) >= 10 }),
  // Las ediciones (2026-12-28)
  n(P, { id: 'ed1', nombre: 'Primera edición', desc: 'Publicar la primera línea.', si: p => publicadas(p) >= 1 }),
  n(P, { id: 'ed2', nombre: 'Punto y seguido', desc: 'Publicar la primera oración.', si: p => publicadas(p) >= 2 }),
  n(O, { id: 'ed3', nombre: 'Punto y aparte', desc: 'Publicar el primer párrafo.', si: p => publicadas(p) >= 3 }),
  n(O, { id: 'ed4', nombre: 'Un capítulo por noche', desc: 'Publicar el capítulo I entero.', si: p => publicadas(p) >= 4 }),
  n(O, { id: 'ed5', nombre: 'Éxito de 1605', desc: 'Publicar la Primera Parte.', si: p => publicadas(p) >= 5 }),
  n(O, { id: 'ed6', nombre: 'Vale', desc: 'Escribir el Quijote entero.', si: p => !!p.completo }),
  n(O, { id: 'maravillas', nombre: 'Casa de antigüedades', desc: 'Tener los cinco objetos del Quijote en la sala.', si: p => G.maravillasLibres(p).length === 0 }),
  n(B, { id: 'vuelo', nombre: 'Con los ojos vendados', desc: 'Usar a Clavileño, el caballo de madera.', si: p => (p.vuelos || 0) >= 1 }),
  // Los ocultos: no dicen qué piden hasta que salen.
  n(B, { id: 'jpg', oculto: true, nombre: 'Compraste un JPG', desc: 'Colgar el cuadro del mono NFT en la oficina. Ya vale menos.', si: p => (p.deco || []).includes('nft') }),
  n(B, { id: 'huelga', oculto: true, nombre: 'Sindicato simio', desc: 'Que renuncien monos porque no alcanzó para los sueldos.', si: p => (p.huelgas || 0) >= 1 }),
  n(B, { id: 'blanca', oculto: true, nombre: 'Sin blanca', desc: 'Quedarte sin un maravedí y sin ganar nada.', si: p => !!p.sinBlanca }),
  n(O, { id: 'casi', oculto: true, nombre: 'Se le escapó la A', desc: 'Que el mejor comienzo quede a una letra de la línea entera.', si: p => p.mejor >= LINEA.length - 1 }),
  n(P, { id: 'fundador', oculto: true, nombre: 'Once hierbas y especias', desc: 'Conseguir al mono fundador, el del cuadro.', si: p => !!p.famosos?.fundador }),
  n(P, { id: 'platillos', oculto: true, nombre: 'No le des cuerda', desc: 'Conseguir al mono de los platillos, a oscuras.', si: p => !!p.famosos?.platillos }),
  n(O, { id: 'fama', oculto: true, nombre: 'Paseo de la fama', desc: 'Tener a todos los monos famosos.', si: p => FAMOSOS_IDS.every(id => p.famosos?.[id]) }),
];
// El platino: todos los demás (también los ocultos).
LOGROS.push({ id: 'platino', nivel: 'platino', nombre: 'El Quijote de platino', desc: 'Conseguir todos los demás logros. Maravedís ×' + String(G.CONF.platino).replace('.', ',') + ' más.',
  si: p => LOGROS.every(l => l.id === 'platino' || p.logros?.[l.id]) });
// Los que salieron por primera vez (y los anota en p.logros). Al arrancar una partida vieja, salen todos los que ya
// cumplía (sin festejo: quien llama decide).
export function revisarLogros(p) {
  p.logros ||= {}; const nuevos = [];
  for (const l of LOGROS) if (!p.logros[l.id] && l.si(p)) { p.logros[l.id] = p.t || 1; nuevos.push(l); }
  return nuevos;
}
export const cuantosLogros = p => Object.keys(p.logros || {}).length;
