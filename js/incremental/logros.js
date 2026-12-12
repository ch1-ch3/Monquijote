// Logros (2026-12-12, pedido del usuario: «logros o recompensas»). Cada uno da +efecto a los maravedís (se multiplican,
// como la leche de Cookie Clicker): solo plata, nunca P (regla 1). Sin DOM: lo usan la tienda, la sala y los tests.
// p.logros = { id: t (segundos de juego cuando salió) }. Los nombres, con gags de época.
import * as G from './granja.js';
import { LINEA } from './modelo.js';

export const EFECTO_LOGRO = G.CONF.logro;
const total = p => Object.values(p.sec).reduce((a, s) => a + Object.values(s.monos).reduce((b, n) => b + (n || 0), 0), 0);
const esp = t => p => G.cuantosEsp(p, t) >= 1;
const hitosTot = p => G.CONF.hitos.especies.reduce((a, t) => a + G.hitosDe(p, t), 0);
const comienzo = (k, nombre) => ({ id: 'com' + k, nombre, desc: `Mejor comienzo de ${k} letras: «${LINEA.slice(0, k)}»`, si: p => p.mejor >= k });

export const LOGROS = [
  { id: 'mono1', nombre: 'Había una vez un mono', desc: 'Tener tu primer mono.', si: p => total(p) >= 1 },
  { id: 'mono10', nombre: 'Una docena menos dos', desc: 'Tener 10 monos.', si: p => total(p) >= 10 },
  { id: 'mono100', nombre: 'Sala llena', desc: 'Tener 100 monos: no entran más en la sala.', si: p => total(p) >= 100 },
  { id: 'mono1e3', nombre: 'Mil monos, mil teclas', desc: 'Tener 1.000 monos.', si: p => total(p) >= 1e3 },
  { id: 'mono1e4', nombre: 'Los tercios de Flandes', desc: 'Tener 10.000 monos.', si: p => total(p) >= 1e4 },
  { id: 'mono1e6', nombre: 'Más monos que La Mancha', desc: 'Tener un millón de monos.', si: p => total(p) >= 1e6 },
  { id: 'mandril', nombre: 'Fuerza bruta', desc: 'Contratar un mandril.', si: esp('mandril') },
  { id: 'capuchino', nombre: 'Economía simia', desc: 'Contratar un capuchino.', si: esp('capuchino') },
  { id: 'macaco', nombre: 'Leer el cartel', desc: 'Contratar un macaco.', si: esp('macaco') },
  { id: 'aullador', nombre: 'A los gritos', desc: 'Contratar un aullador.', si: esp('aullador') },
  { id: 'orangutan', nombre: 'El bibliotecario', desc: 'Contratar un orangután.', si: esp('orangutan') },
  { id: 'capataz', nombre: 'El capataz', desc: 'Contratar un capataz.', si: p => p.capataz + p.capP >= 1 },
  { id: 'gerente', nombre: 'Mayordomo de palacio', desc: 'Contratar un mayordomo.', si: p => p.gerente >= 1 },
  { id: 'virrey', nombre: 'Sancho, gobernador', desc: 'Contratar un virrey (Sancho gobernó la ínsula Barataria).', si: p => p.virrey >= 1 },
  comienzo(1, 'Se empieza por la E'),
  comienzo(2, 'EN'),
  comienzo(5, 'En un…'),
  comienzo(8, 'Ya se lee algo'),
  comienzo(11, '…lugar'),
  comienzo(14, 'De…'),
  comienzo(17, 'De la…'),
  comienzo(24, 'De cuyo nombre no quiero acordarme'),
  { id: 'ducado', nombre: 'Un ducado', desc: 'Ganar 375 maravedís (lo que valía un ducado).', si: p => p.ganado >= 375 },
  { id: 'plata6', nombre: 'Rico como Camacho', desc: 'Ganar un millón de maravedís.', si: p => p.ganado >= 1e6 },
  { id: 'plata9', nombre: 'Tesoro de Indias', desc: 'Ganar mil millones de maravedís.', si: p => p.ganado >= 1e9 },
  { id: 'plata12', nombre: 'La banca de los Fugger', desc: 'Ganar un billón de maravedís.', si: p => p.ganado >= 1e12 },
  { id: 'borrador', nombre: 'Borrón y cuenta nueva', desc: 'Tirar tu primer borrador.', si: p => p.borradores.length >= 1 },
  { id: 'dorada1', nombre: 'Oro de las Indias', desc: 'Tocar una banana dorada.', si: p => (p.doradas || 0) >= 1 },
  { id: 'dorada10', nombre: 'El Dorado', desc: 'Tocar 10 bananas doradas.', si: p => (p.doradas || 0) >= 10 },
  { id: 'fiesta1', nombre: 'Fiesta en la venta', desc: 'Armar una fiesta.', si: p => (p.fiestas || 0) >= 1 },
  { id: 'fiesta10', nombre: 'Las bodas de Camacho', desc: 'Armar 10 fiestas (la fiesta más grande del Quijote).', si: p => (p.fiestas || 0) >= 10 },
  { id: 'album1', nombre: 'Coleccionista', desc: 'Completar una página del álbum (50 palabras).', si: p => G.paginasAlbum(p) >= 1 },
  { id: 'album10', nombre: 'Diccionario de Covarrubias', desc: 'Completar 10 páginas del álbum (el primer diccionario del castellano es de 1611).', si: p => G.paginasAlbum(p) >= 10 },
  { id: 'hito1', nombre: 'Primer hito', desc: 'Llegar a un hito de una especie.', si: p => hitosTot(p) >= 1 },
  { id: 'hito10', nombre: 'Coleccionista de hitos', desc: 'Sumar 10 hitos entre todas las especies.', si: p => hitosTot(p) >= 10 },
];
// Los que salieron por primera vez (y los anota en p.logros). Al arrancar una partida vieja, salen todos los que ya
// cumplía (sin festejo: quien llama decide).
export function revisarLogros(p) {
  p.logros ||= {}; const nuevos = [];
  for (const l of LOGROS) if (!p.logros[l.id] && l.si(p)) { p.logros[l.id] = p.t || 1; nuevos.push(l); }
  return nuevos;
}
export const cuantosLogros = p => Object.keys(p.logros || {}).length;
