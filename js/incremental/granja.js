// La granja del modo incremental: estado, precios, compras, Borradores y el paso del tiempo. Sin DOM.
// La usan el juego (js/incremental/juego.js) y el simulador (tools/simular_partida.mjs): así el juego tiene
// exactamente los números que se midieron (DISENO_INCREMENTAL.md §7.5–7.6).
// Rigor (DISENO §1): ninguna mejora fija letras; todo cambia ritmo, reclutamiento, maravedís o una distribución, y
// los hitos se sortean con las tasas exactas de modelo.js.
import * as M from './modelo.js';
import { LIBRO, renglon } from './libro.js';

export const L = M.LINEA.length;

// Parámetros (los que dejó F16). `configurar` los cambia para el simulador.
export const CONF = {
  banana: { precio: 2000, crece: 12, efecto: 1.5 },        // ritmo ×1,5 a todos
  // Banana dorada (2026-12-12): aparece en una mesa de la sala cada cadaMin–cadaMax s y dura vida s; si la tocás, frenesí:
  // ritmo ×efecto a toda la granja durante dura s (de juego). Solo ritmo: P no cambia (regla 1) y La ley lo muestra.
  dorada: { efecto: 3, dura: 30, vida: 12, primera: 45, cadaMin: 150, cadaMax: 330 },
  // Fiesta (2026-12-12): la barra se llena con las palabras que cobran los monos de la sala (en promedio, en llenaS s de
  // sala a la vista). Llena, el jugador arma la fiesta: dura s de bola de disco (siguen tecleando, bailando) y al final el
  // premio: premioS s de maravedís brutos de golpe e «inspirados», ritmo ×inspira durante inspiraS s (solo ritmo, regla 1).
  // Hitos de especie (2026-12-12, estilo Antimatter Dimensions): cada umbral de monos de una especie que teclea
  // (10, 25, 50, 100, 250, 500, 1000, …) multiplica el ritmo de esa especie por efecto. Solo ritmo (regla 1).
  hitos: { efecto: 1.1, especies: ['chimpance', 'mandril', 'aullador', 'orangutan'] },
  // Ánimo de la oficina (2026-12-12): de 0 a 1; los monos teclean ×(1 + efecto·ánimo) (solo ritmo, regla 1). Nunca baja del
  // piso que da la decoración; lo suben las bananas que les das, la banana dorada, las fiestas y los hitos, y vuelve al
  // piso de a poco (tau s). La decoración se compra una vez y queda para siempre (también al tirar el borrador).
  animo: { efecto: 0.5, tau: 900, banana: 0.03, dorada: 0.15, fiesta: 0.4, hito: 0.1 },
  deco: [
    { id: 'planta', nombre: 'Palmeras en maceta', precio: 3e3, piso: 0.05 },
    { id: 'cafetera', nombre: 'Cafetera', precio: 4e4, piso: 0.07 },
    // (2026-12-16) el retrato del fundador ya no viene colgado: se compra (y habilita que baje del cuadro: el famoso)
    { id: 'cuadro', nombre: 'Retrato del fundador', precio: 2e5, piso: 0.06 },
    { id: 'banderines', nombre: 'Banderines', precio: 5e5, piso: 0.08 },
    { id: 'alfombra', nombre: 'Alfombra roja', precio: 6e6, piso: 0.1 },
    // (2026-12-16, gag) el mono NFT: el adorno más caro de su tramo y el único que no sube el ánimo. Es un JPG.
    { id: 'nft', nombre: 'Mono NFT (cuadro)', precio: 3e7, piso: 0 },
    { id: 'radio', nombre: 'Radio a válvulas', precio: 8e7, piso: 0.12 },
    { id: 'estanteria', nombre: 'Estantería de libros de caballerías', precio: 3e8, piso: 0.1 },
    { id: 'busto', nombre: 'Busto de Cervantes', precio: 1e9, piso: 0.15 },
  ],
  // Casilleros: de a gabinete (4 casilleros), del fondo hacia adelante; cada uno sube el ánimo mínimo y habilita que los
  // monos vayan a abrirlos (el evento del casillero). precio·crece^n.
  gabinetes: { total: 12, precio: 500, crece: 3, piso: 0.02 },
  logro: 1.02,
  platino: 1.1,    // (2026-12-16) el logro de platino (todos los demás): maravedís ×1,1 más
  // Los famosos (2026-12-16, pedido del usuario: easter eggs con poder, difíciles y para siempre: sobreviven al borrador).
  // Cada uno se consigue en la sala (js/granja_sala.js) y queda en p.famosos = { id: t }. Sus poderes tocan solo ritmo o
  // maravedís (regla 1), y la ley los ve porque entran en mult/multHito/multPlata:
  // kong: cada cadaS s de juego se golpea el pecho y la granja teclea ×efecto durante dura s.
  // cesar: cada hito de especie da ×hito (en vez de CONF.hitos.efecto). mono: el frenesí es ×frenesi.
  // jorge: la palabra nueva del álbum paga ×album. adivino: no toca números (avisa cuándo viene la banana dorada).
  // desde (2026-12-28): en qué edición puede llegar cada uno (así no caen todos en la primera).
  famosos: { kong: { desde: 5, cadaS: 300, dura: 15, efecto: 2 }, cesar: { desde: 4, hito: 1.15, minimo: 10 }, mono: { desde: 3, frenesi: 4, rapidoMs: 1000, seguidas: 3 },
    jorge: { desde: 2, album: 3 }, adivino: { desde: 1, comienzo: 5 },
    // (2026-12-16) dk: tocar `doradas` bananas doradas; la banana dorada sale con la espera × espera. rafiki: tirar un
    // borrador; releer da ×releer por letra. (Harambe, fuera: 2026-12-17.)
    // mojo: una huelga; sueldos ×sueldo. platillos: tocarlo a oscuras en un apagón; el ánimo baja `lento` veces más lento.
    // fundador: comprar su retrato y tocarlo cuando baja del cuadro (cada cadaMin–cadaMax s); maravedís ×plata.
    dk: { desde: 3, doradas: 20, espera: 0.7 }, rafiki: { desde: 2, releer: 1.03 }, mojo: { desde: 4, sueldo: 0.9 }, platillos: { desde: 1, lento: 2 },
    fundador: { desde: 1, plata: 1.11, primera: 60, cadaMin: 300, cadaMax: 600 } },
  // Álbum de palabras (2026-12-12): la primera vez que la sala cobra una palabra paga ×x; cada `pagina` palabras
  // nuevas, maravedís ×efecto para siempre.
  album: { x: 2, pagina: 50, efecto: 1.01 },      // (2026-12-12) maravedís ×1,02 por cada logro (js/incremental/logros.js), se multiplican
  fiesta: { minChimp: 3, porLetra: 0.1, casiDesde: 4, llenaS: 420, dura: 20, premioS: 240, inspira: 2, inspiraS: 90, casi: 0.05, iguala: 0.15,
    doble: { max: 3, chance: 0.5, espera: 12 } },
  memoria: [5e4, 5e6, 5e8, 5e10],
  capataz: { precio: 2e4, crece: 1.4, sueldo: 2, tasa: 0.05 },          // contrata chimpancés
  capatazP: { precio: 5e6, crece: 1.5, sueldo: 50, tasa: 0.00012 },     // contrata aulladores
  gerente: { precio: 2e7, crece: 1.6, sueldo: 200, tasa: 0.02 },        // contrata capataces
  virrey: { precio: 2e11, crece: 1.8, sueldo: 5000, tasa: 0.01 },       // contrata gerentes
  conVirrey: true,
  // Borrador n (desde 0): hay que haber ganado 10^(desde + paso·n) maravedís en él. Da 1 tinta.
  tinta: { desde: 9, paso: 1 },                             // F17 (D66): 0,7 → 1 con el Reparto
  releer: 1.02,                                             // ritmo por cada letra del mejor comienzo ya releída
  pluma: { efecto: 1.1 },                                   // ritmo de todos los monos
  silbato: { efecto: 1.3 },                                 // ritmo de los reclutadores
  imprenta: { efecto: 2 },                                  // maravedís (no toca ritmo ni P)
  plataInicial: 60, // 20 → 60 (2026-12-11): con el cobro por palabra el arranque va a saltos; así la compra 10 sigue a ~6 min
  jornal: 300,      // (2026-12-11, pedido del usuario) los sueldos se juntan y se pagan todos juntos cada tantos segundos
  // Reparto (D66, ajustado en F17: DISENO §7.7): los capataces traen contratos por valor (maravedís de precio base por
  // segundo, `valor` por capataz) y el jugador los reparte entre especies (p.rep). jefeFila: el mandril multiplica el
  // ritmo de su sector por (1 + mandriles)^jefeFila (0 = como siempre). capuExp: plata del sector ×(1 + capuchinos)^capuExp
  // (null = +50 % lineal, el de modelo.js). Con reparto: false vuelve el capataz de chimpancés y el de aulladores.
  reparto: true, valor: 0.015, jefeFila: 0.15, capuExp: 0.35,      // F19 (§7.8): valor 0,03 → 0,015, capuExp 0,2 → 0,35
  // Ediciones (2026-12-28, el reinicio grande): el libro se escribe renglón por renglón (libro.js) y lo impreso queda para
  // siempre. Cada edición tiene una meta (LIBRO.metas); al publicarla la granja y la tinta vuelven a empezar, todo teclea
  // ×ritmo y paga ×plata, y el jugador elige una maravilla: un objeto del Quijote que queda en la sala y hace algo.
  ediciones: { ritmo: 2, plata: 2, orangutan: 2, total: 6 },
  maravillas: {
    cabeza: { cadaMs: 1500 },                                   // compra sola (js/incremental/cabeza.js)
    molino: { cadaS: 600 },                                     // ataja las bananas doradas que se escapan; con el juego cerrado, una cada cadaS
    clavileno: { vuela: 3600, descansa: 4 * 3600 },             // adelanta `vuela` segundos de granja; después descansa
    balsamo: { chimpances: 5, macacos: 5, capuchinos: 5, capataces: 3, bananas: 2 }, // con qué arranca cada granja nueva
    retablo: { espera: 15, premio: 2 },                         // arma la fiesta solo y paga ×premio
  },
  // Cartas del borrador (2026-12-30): al tirar el borrador salen tres y se elige una, que dura hasta el próximo (textos en
  // cartas.js). Todas dan algo y piden algo. Solo tocan ritmo, maravedís, sueldos y contratos (regla 1), y entran en las
  // mismas funciones que usa la ley. ritmo, plata, sueldo, reclut, premio (fiesta), frenesi (segundos): multiplican.
  // esp: ritmo por especie. pique: ×antes las primeras `horas` y ×despues el resto. crece: +suma por hora, hasta `tope`.
  // equipo: ×si con al menos `cada` monos de cada una de las cinco especies, ×no mientras tanto.
  cartas: {
    coro: { esp: { aullador: 2, chimpance: 0.7, mandril: 0.7 } },
    usurero: { plata: 2, ritmo: 0.75 },
    apuro: { ritmo: 1.35, reclut: 0.92 },
    contratos: { reclut: 1.15, plata: 0.75 },
    pique: { pique: { antes: 2, horas: 4, despues: 0.85 } },
    aprendices: { crece: { desde: 0.8, suma: 0.05, tope: 1.8 } },
    equipo: { equipo: { cada: 50, si: 1.35, no: 0.85 } },
    chimpances: { esp: { chimpance: 1.8, aullador: 0.75 } },
    siesta: { frenesi: 2, plata: 0.9 },
    parranda: { premio: 2, ritmo: 0.9 },
  },
  repDefecto: { chimpance: 1, mandril: 1, capuchino: 1, aullador: 1 },   // el de partidas nuevas y guardadas sin p.rep
};
export function configurar(c) {
  for (const [k, v] of Object.entries(c)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(CONF[k], v); else CONF[k] = v;
  }
}

// ---------------- Estado ----------------
export function nuevaGranja(p) {
  Object.assign(p, {
    plata: CONF.plataInicial, ganado: 0, pozo: null, tBorr: p.t || 0,
    sec: { plata: { monos: { chimpance: 1 } }, palabras: { monos: {} }, biblioteca: { monos: {}, memoria: 0 } },
    compras: {}, bananas: 0, capataz: 0, capCompras: 0, gerente: 0, gerCompras: 0, virrey: 0, capP: 0,
    gerFrac: 0, capFrac: 0, chimpFrac: 0, aullFrac: 0, repFrac: {}, deuda: 0, jornalT: (p.t || 0) + CONF.jornal,
  });
  if (tieneMaravilla(p, 'balsamo')) { // el bálsamo de Fierabrás: la granja nueva no arranca de cero
    const b = CONF.maravillas.balsamo;
    Object.assign(p.sec.plata.monos, { chimpance: b.chimpances, macaco: b.macacos, capuchino: b.capuchinos }); p.sec.palabras.monos.macaco = b.macacos;
    p.capataz = b.capataces; p.bananas = b.bananas;
  }
  return p;
}
// Las especies que traen los contratos del Reparto (el macaco se compra a mano: se satura en ~20).
export const REPARTIBLES = ['chimpance', 'mandril', 'capuchino', 'aullador'];
// Completa una partida (nueva o guardada antes del Reparto, sin p.rep) con lo que falte. Devuelve la misma.
export function prepararPartida(p) {
  if (!p.rep || typeof p.rep !== 'object') p.rep = { ...CONF.repDefecto };
  for (const t of REPARTIBLES) if (!(p.rep[t] >= 0)) p.rep[t] = 0;
  if (!p.repFrac || typeof p.repFrac !== 'object') p.repFrac = {};
  if (!(p.deuda >= 0)) p.deuda = 0;
  if (!(p.jornalT > 0)) p.jornalT = (p.t || 0) + CONF.jornal;
  delete p.sinPaga;
  if (!(p.edicion >= 1)) Object.assign(p, { edicion: 1, renglon: p.mejor >= L ? 1 : 0, lista: p.mejor >= L }); // guardada antes de las ediciones
  if (p.edicion === 1 && p.mejor >= L && !p.lista) { p.lista = true; p.renglon = 1; }
  if (p.carta && !CONF.cartas[p.carta]) p.carta = null;
  if (p.oferta && (p.oferta = p.oferta.filter(id => CONF.cartas[id])).length < 1) p.oferta = null;
  if (p.pozo) cobrarPozo(p); // se cerró el juego con el premio en la mano: se planta
  p.maravillas ||= {}; p.ediciones ||= []; p.sec.biblioteca ||= { monos: {}, memoria: 0 };
  return p;
}
// Partida de quien entra por primera vez: la sala vacía y la plata justa para comprar el primer chimpancé (más los 20 de
// siempre). Ese primer mono no cuenta como compra (regalo): después de comprarlo, la partida es igual a nuevaPartida().
export function primeraPartida() {
  const p = nuevaPartida(); p.sec.plata.monos.chimpance = 0; p.plata += precioMono(p, 'chimpance'); p.regalo = 'chimpance';
  return p;
}
export function nuevaPartida() {
  return nuevaGranja({ t: 0, mejor: 0, linea: null, hitos: [], tinta: 0, pluma: 0, silbato: 0, imprenta: 0,
    edicion: 1, renglon: 0, lista: false, maravillas: {}, ediciones: [], releidas: 0, borradores: [], rep: { ...CONF.repDefecto } });
}

// ---------------- Multiplicadores y tasas ----------------
const nCompras = (p, k) => p.compras[k] || 0;
export const precioMono = (p, t) => M.TIPOS[t].precio * Math.pow(M.TIPOS[t].crece, nCompras(p, t));
// (2026-12-16) con Rafiki, releer rinde más por letra
export const releerDe = p => (p?.famosos?.rafiki ? CONF.famosos.rafiki.releer : CONF.releer);
export const edMult = (p, cual) => Math.pow(CONF.ediciones[cual], (p.edicion || 1) - 1);
export const ritmoPerm = p => edMult(p, 'ritmo') * Math.pow(CONF.pluma.efecto, p.pluma) * Math.pow(releerDe(p), p.releidas);
// ---------------- La carta del borrador ----------------
const cartaDe = p => CONF.cartas[p?.carta] || null;
export const porCarta = (p, k) => cartaDe(p)?.[k] ?? 1;
const horasBorr = p => Math.max(0, (p.t || 0) - (p.tBorr || 0) + 1e-6) / 3600;
export const EQUIPO = ['chimpance', 'mandril', 'capuchino', 'macaco', 'aullador'];
export const equipoListo = p => EQUIPO.every(t => cuantosEsp(p, t) >= CONF.cartas.equipo.equipo.cada);
// Lo que la carta multiplica el ritmo de todos en este momento.
export function ritmoCarta(p) {
  const c = cartaDe(p); if (!c) return 1; let x = c.ritmo ?? 1;
  if (c.pique) x *= horasBorr(p) < c.pique.horas ? c.pique.antes : c.pique.despues;
  if (c.crece) x *= Math.min(c.crece.tope, c.crece.desde + c.crece.suma * Math.floor(horasBorr(p)));
  if (c.equipo) x *= equipoListo(p) ? c.equipo.si : c.equipo.no;
  return x;
}
export const ritmoCartaEsp = (p, t) => cartaDe(p)?.esp?.[t] ?? 1;
// Cuándo cambia sola la carta (para partir el paso ahí): el fin del pique o la próxima hora de los aprendices.
function cambiaCarta(p) {
  const c = cartaDe(p), h = horasBorr(p); if (!c) return 0;
  if (c.pique && h < c.pique.horas) return p.tBorr + c.pique.horas * 3600;
  if (c.crece && c.crece.desde + c.crece.suma * Math.floor(h) < c.crece.tope) return p.tBorr + (Math.floor(h) + 1) * 3600;
  return 0;
}
// Tres cartas distintas al azar, sin la que se acaba de usar. Quedan guardadas: recargar la página no las cambia.
export function repartirCartas(p, rnd) {
  const m = Object.keys(CONF.cartas).filter(id => id !== p.cartaAnt);
  for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
  return (p.oferta = m.slice(0, 3));
}
export function elegirCarta(p, id) {
  if (!p.oferta?.includes(id)) return false;
  p.carta = id; p.oferta = null; (p.cartasN ||= {})[id] = (p.cartasN[id] || 0) + 1; return true;
}
export const reclut = p => Math.pow(CONF.silbato.efecto, p.silbato) * porCarta(p, 'reclut');
// Reparto: maravedís de precio base por segundo que traen los capataces, y monos por segundo de cada especie.
export const contratosPorSeg = p => p.capataz * CONF.valor * reclut(p);
export function traePorSeg(p) {
  const rep = p.rep || CONF.repDefecto, tot = REPARTIBLES.reduce((a, t) => a + (rep[t] || 0), 0), v = contratosPorSeg(p), o = {};
  for (const t of REPARTIBLES) o[t] = tot > 0 ? v * (rep[t] || 0) / tot / M.TIPOS[t].precio : 0;
  return o;
}
// Frenesí (banana dorada): ×efecto mientras p.t < p.frenesiHasta. Tocar otra durante el frenesí lo alarga.
export const tieneMaravilla = (p, id) => !!p?.maravillas?.[id];
export const tieneFamoso = (p, id) => !!p?.famosos?.[id];
export const efectoFrenesi = p => (tieneFamoso(p, 'mono') ? CONF.famosos.mono.frenesi : CONF.dorada.efecto);
export const efectoHito = p => (tieneFamoso(p, 'cesar') ? CONF.famosos.cesar.hito : CONF.hitos.efecto);
export const albumX = p => (tieneFamoso(p, 'jorge') ? CONF.famosos.jorge.album : CONF.album.x);
// King Kong: ×efecto mientras p.t < p.kongHasta (lo programa avanzar cada cadaS s, si está).
export const kong = p => (p.t < (p.kongHasta || 0) ? CONF.famosos.kong.efecto : 1);
export const kongFalta = p => Math.max(0, (p.kongHasta || 0) - p.t);
export function sumarFamoso(p, id) { p.famosos ||= {}; if (p.famosos[id]) return false; p.famosos[id] = Math.round(p.t) || 1; if (id === 'kong') p.kongProx = p.t + CONF.famosos.kong.cadaS; return true; }
export const frenesi = p => (p.t < (p.frenesiHasta || 0) ? efectoFrenesi(p) : 1);
export const frenesiFalta = p => Math.max(0, (p.frenesiHasta || 0) - p.t);
export const duraFrenesi = p => CONF.dorada.dura * porCarta(p, 'frenesi');
// sola: la atajó el molino (no cuenta como tocada: ni para Donkey Kong ni para los logros)
export function tomarDorada(p, sola = false) { p.frenesiHasta = Math.max(p.frenesiHasta || 0, p.t) + duraFrenesi(p); if (sola) p.atajadas = (p.atajadas || 0) + 1; else p.doradas = (p.doradas || 0) + 1; subirAnimo(p, CONF.animo.dorada); }
// Inspirados (después de la fiesta): ×inspira mientras p.t < p.inspiraHasta.
export const inspira = p => (p.t < (p.inspiraHasta || 0) ? CONF.fiesta.inspira : 1);
export const inspiraFalta = p => Math.max(0, (p.inspiraHasta || 0) - p.t);
// La carga de la fiesta (0 a 1) sube con lo que cobra la sala por palabra: monto ÷ (lo que cobra la sala por segundo, en
// promedio · llenaS). Devuelve true si con esto se llenó.
export function cargarFiesta(p, monto, salaPorSeg) {
  if (!(salaPorSeg > 0) || !(monto > 0) || (p.fiesta || 0) >= 1) return false;
  p.fiesta = Math.min(1, (p.fiesta || 0) + monto / (salaPorSeg * CONF.fiesta.llenaS));
  return p.fiesta >= 1;
}
export const fiestaLista = p => (p.fiesta || 0) >= 1;
// Lo que suben la barra un casi-récord (a una letra), igualar el récord o un récord nuevo (la llena).
export function empujarFiesta(p, cuanto) { if ((p.fiesta || 0) >= 1) return false; p.fiesta = Math.min(1, (p.fiesta || 0) + cuanto); return p.fiesta >= 1; }
export function empezarFiesta(p) { if (!fiestaLista(p)) return false; p.fiesta = 0; return true; }
// El premio, al terminar: maravedís (premioS segundos de lo bruto de ahora, con todo lo que esté activo) y la inspiración.
export const recordFiesta = k => Math.min(1, CONF.fiesta.porLetra * k);
// (2026-12-30) El premio queda en p.pozo hasta que el jugador se planta (cobrarPozo) o lo pierde a doble o nada (doblarPozo).
// La moneda es justa: en promedio da lo mismo plantarse que arriesgar, así que la economía no cambia. Nunca toca p.plata.
export function premioFiesta(p) { armarPozo(p); return cobrarPozo(p); }
export function cobrarPozo(p) { const m = p.pozo?.monto || 0; p.pozo = null; p.plata += m; p.ganado += m; return m; }
export const puedeDoblar = p => p.pozo?.monto > 0 && p.pozo.n < CONF.fiesta.doble.max;
export function doblarPozo(p, rnd) {
  if (!puedeDoblar(p)) return null;
  const gana = rnd() < CONF.fiesta.doble.chance; p.apuestas = (p.apuestas || 0) + 1;
  if (gana) { p.pozo.monto *= 2; p.pozo.n++; } else p.pozo = null;
  return gana;
}
export function armarPozo(p) {
  // al principio la granja casi no gana: el premio nunca baja de lo que cuestan 3 chimpancés ahora
  const plata = Math.max(bruto(p) * CONF.fiesta.premioS, CONF.fiesta.minChimp * precioMono(p, 'chimpance')) * (tieneMaravilla(p, 'retablo') ? CONF.maravillas.retablo.premio : 1) * porCarta(p, 'premio');
  if (p.pozo) cobrarPozo(p); // el de la fiesta anterior, si quedó sin cobrar
  p.pozo = { monto: plata, n: 0 };
  p.inspiraHasta = Math.max(p.inspiraHasta || 0, p.t) + CONF.fiesta.inspiraS; p.fiestas = (p.fiestas || 0) + 1; subirAnimo(p, CONF.animo.fiesta);
  return p.pozo;
}
export const tieneDeco = (p, id) => (p.deco || []).includes(id);
export const pisoAnimo = p => Math.min(1, CONF.deco.reduce((a, d) => a + (tieneDeco(p, d.id) ? d.piso : 0), 0) + (p.gabinetes || 0) * CONF.gabinetes.piso);
export const animo = p => Math.min(1, Math.max(pisoAnimo(p), p.animo ?? 0));
export const multAnimo = p => 1 + CONF.animo.efecto * animo(p);
export function subirAnimo(p, x) { p.animo = Math.min(1, animo(p) + x); return p.animo; }
export const mult = p => Math.pow(CONF.banana.efecto, p.bananas) * ritmoPerm(p) * frenesi(p) * inspira(p) * multAnimo(p) * kong(p) * ritmoCarta(p);
export const paginasAlbum = p => Math.floor((p.albumN || 0) / CONF.album.pagina);
export const multPlata = p => porCarta(p, 'plata') * edMult(p, 'plata') * Math.pow(CONF.imprenta.efecto, p.imprenta) * Math.pow(CONF.logro, Object.keys(p.logros || {}).length) *
  Math.pow(CONF.album.efecto, paginasAlbum(p)) * (p.logros?.platino ? CONF.platino : 1) * (tieneFamoso(p, 'fundador') ? CONF.famosos.fundador.plata : 1);
// (2026-12-16) Mojo Jojo: el plan malvado baja los sueldos
export const multSueldo = p => (tieneFamoso(p, 'mojo') ? CONF.famosos.mojo.sueldo : 1) * porCarta(p, 'sueldo');
// Devuelve true si la palabra es nueva para el álbum (y la anota). p.album: { palabra: segundo de juego }.
export function anotarAlbum(p, w) { p.album ||= {}; if (p.album[w]) return false; p.album[w] = Math.round(p.t) || 1; p.albumN = (p.albumN || 0) + 1; return true; }
// Hitos: umbral i (desde 0) = 10, 25, 50, 100, 250, 500, 1000, … (la serie 1 · 2,5 · 5 por diez).
export const umbralHito = i => [1, 2.5, 5][i % 3] * Math.pow(10, 1 + Math.floor(i / 3));
export const cuantosEsp = (p, t) => Object.values(p.sec).reduce((a, s) => a + (s.monos[t] || 0), 0);
export function hitosDe(p, t) { if (!CONF.hitos.especies.includes(t)) return 0; const n = cuantosEsp(p, t); let i = 0; while (n >= umbralHito(i)) i++; return i; }
export const multHito = (p, t) => Math.pow(efectoHito(p), hitosDe(p, t));
// Todo lo que multiplica a una sola especie: sus hitos y la carta del borrador (la sala usa lo mismo).
export const multEsp = (p, t) => multHito(p, t) * ritmoCartaEsp(p, t);
export const hojas = p => Object.values(p.sec).map(s => {
  const h = M.hoja(s, { bananas: mult(p) }), c = s.monos;
  for (const m of h.letras) m.r *= multEsp(p, m.t);
  h.R = h.letras.reduce((a, m) => a + m.r, 0); h.Rw *= multEsp(p, 'aullador');
  if (CONF.jefeFila && c.mandril) {
    const f = Math.pow(1 + c.mandril, CONF.jefeFila);
    h.R *= f; h.Rw *= f; for (const m of h.letras) m.r *= f;
  }
  if (CONF.capuExp != null) h.plata = Math.pow(1 + (c.capuchino || 0), CONF.capuExp);
  return h;
});

export function sueldos(p) {
  let s = 0; for (const x of Object.values(p.sec)) s += M.SUELDO(x);
  return (s + p.capataz * CONF.capataz.sueldo + p.capP * CONF.capatazP.sueldo + p.gerente * CONF.gerente.sueldo +
    p.virrey * CONF.virrey.sueldo) * multSueldo(p);
}
export function bruto(p) { let s = 0; for (const h of hojas(p)) s += M.plataPorSeg(h); return s * multPlata(p); }
export const ingreso = p => bruto(p) - sueldos(p);
// Jornal: lo que se va a pagar en el próximo (lo ya juntado más los sueldos de ahora hasta esa hora) y cuánto falta.
export const jornalProx = p => (p.deuda || 0) + sueldos(p) * Math.max(0, (p.jornalT ?? 0) - p.t);
// Quién cobra cuánto: [{ quien (especie o reclutador, como en TIPOS/CONF), n, jornal (lo de todos ellos por jornal) }],
// de mayor a menor. Suma lo mismo que sueldos(p) × CONF.jornal.
export function sueldosDetalle(p) {
  const n = {}, porSeg = {};
  for (const x of Object.values(p.sec)) for (const [t, k] of Object.entries(x.monos)) if (k > 0) { n[t] = (n[t] || 0) + k; porSeg[t] = M.TIPOS[t].sueldo; }
  for (const [k, c] of [['capataz', 'capataz'], ['capP', 'capatazP'], ['gerente', 'gerente'], ['virrey', 'virrey']]) if (p[k] > 0) { n[c] = p[k]; porSeg[c] = CONF[c].sueldo; }
  return Object.keys(n).map(q => ({ quien: q, n: n[q], jornal: n[q] * porSeg[q] * CONF.jornal * multSueldo(p) })).filter(x => x.jornal > 0).sort((a, b) => b.jornal - a.jornal);
}
export const jornalFalta = p => Math.max(0, (p.jornalT ?? 0) - p.t);
// Paga el jornal. Si no alcanza, se paga lo que hay, el resto se pierde y renuncia el que más cobra (y siguen, de a
// uno, mientras la granja pierda plata: «huelga del sindicato simio», §5.1). Así una compra de más nunca la traba.
function pagarJornal(p) {
  const monto = p.deuda; p.deuda = 0;
  if (p.plata >= monto) { p.plata -= monto; p.ultimoJornal = { t: p.t, monto, pago: true }; return; }
  p.plata = 0; p.ultimoJornal = { t: p.t, monto, pago: false };
  if (renunciar(p)) { p.huelgas = (p.huelgas || 0) + 1; while (ingreso(p) < 0 && renunciar(p)); } // huelgas: para Mojo Jojo y el logro oculto
}
// El que más cobra deja la granja (nunca el último chimpancé). Lo anota en p.renuncias (el juego lo pasa a la bitácora).
const RECLUTADORES = { virrey: 'virrey', gerente: 'gerente', capP: 'capatazP', capataz: 'capataz' };
export function renunciar(p) {
  let mejor = null;
  for (const [k, c] of Object.entries(RECLUTADORES)) if (p[k] > 0 && (!mejor || CONF[c].sueldo > mejor.s)) mejor = { s: CONF[c].sueldo, quien: c, k };
  for (const [sec, x] of Object.entries(p.sec)) for (const [t, n] of Object.entries(x.monos)) {
    if (!(n > 0) || (t === 'chimpance' && sec === 'plata' && n <= 1)) continue;
    if (!mejor || M.TIPOS[t].sueldo > mejor.s) mejor = { s: M.TIPOS[t].sueldo, quien: t, sec };
  }
  if (!mejor) return false;
  // con más de mil, se va de a medio por ciento (de a uno, una granja de millones congelaba la página: 2026-12-28)
  const hay = mejor.k ? p[mejor.k] : p.sec[mejor.sec].monos[mejor.quien], van = hay > 1000 ? Math.floor(hay / 200) : 1;
  if (mejor.k) p[mejor.k] -= van; else p.sec[mejor.sec].monos[mejor.quien] -= van;
  (p.renuncias ||= []).push(van > 1 ? [mejor.quien, van] : mejor.quien);
  return true;
}
// log10 de la tasa (apariciones por segundo) del comienzo de largo k en toda la granja (las tasas de los sectores se suman).
// Desde la segunda edición el comienzo avanza de a palabras: k se redondea a la palabra que lo completa.
export function lgTasa(p, k, hs = hojas(p)) {
  const d = datosRenglon(p); let lg = -Infinity;
  if (d) { let j = 1; while (j < d.pal.length && d.acum[j - 1] < k) j++; for (const h of hs) lg = M.lgSuma(lg, M.lgTasaRenglon(h, d, j, LIBRO.voc)); return lg; }
  if (indice(p) > 0) return -Infinity; // falta cargar el libro
  for (const h of hs) lg = M.lgSuma(lg, M.lgTasaPrefijo(h, k)); return lg;
}

// ---------------- El libro y las ediciones (2026-12-28) ----------------
// p.edicion: la que se está escribiendo (1 a 6). p.renglon: cuántos renglones van impresos. p.lista: la meta de esta edición
// ya está; hasta publicarla no se imprime más (y la frase a la vista es la última que salió).
export const indice = p => Math.max(0, (p?.renglon || 0) - (p?.lista ? 1 : 0));
const datosRenglon = p => (indice(p) > 0 && LIBRO.listo ? renglon(indice(p)) : null);
export const frase = p => datosRenglon(p)?.n ?? M.LINEA;                    // lo que teclean
export const fraseImpresa = p => datosRenglon(p)?.txt ?? 'En un lugar de la Mancha,'; // como sale en el libro
export const largo = p => frase(p).length;
export const vocRenglon = p => datosRenglon(p)?.F ?? M.FILTRADO.length; // cuántas palabras se escriben con sus letras
export const porPalabras = p => indice(p) > 0;
// Hasta dónde llega lo próximo que puede salir: una letra más o, desde la segunda edición, una palabra más.
export const proximo = p => { const d = datosRenglon(p); return d ? d.acum.find(a => a > p.mejor) ?? d.n.length : Math.min(p.mejor + 1, L); };
export const NOMBRE_EDICION = ['La primera línea', 'La primera oración', 'El primer párrafo', 'El capítulo I', 'La Primera Parte', 'La Segunda Parte'];
export const ORDINAL = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'];
export const metaDe = e => LIBRO.metas[Math.min(e, LIBRO.metas.length) - 1] ?? 1;
export const desdeDe = e => (e > 1 ? metaDe(e - 1) : 0);
export const MARAVILLAS = ['cabeza', 'molino', 'clavileno', 'balsamo', 'retablo'];
export const maravillasLibres = p => MARAVILLAS.filter(id => !tieneMaravilla(p, id));
export const famosoAbierto = (p, id) => (p.edicion || 1) >= CONF.famosos[id].desde;
export const ultimaEdicion = p => p.edicion >= CONF.ediciones.total;
export const puedePublicar = p => !!p.lista && !p.completo && LIBRO.listo;
// Publica la edición. cual: la maravilla elegida (hace falta si queda alguna). La última no reinicia nada: es el final.
export function publicar(p, cual) {
  if (!puedePublicar(p)) return false;
  const libres = maravillasLibres(p), fin = ultimaEdicion(p);
  if (!fin && libres.length && !libres.includes(cual)) return false;
  p.ediciones.push({ n: p.edicion, t: p.t, durac: p.t - (p.tEd || 0), borradores: p.borradores.length, renglones: p.renglon - desdeDe(p.edicion),
    marcas: p.borradores.map(b => Math.round((b.t || 0) - (p.tEd || 0))) });
  if (fin) { p.completo = Math.round(p.t) || 1; return true; }
  if (libres.length) p.maravillas[cual] = Math.round(p.t) || 1;
  Object.assign(p, { edicion: p.edicion + 1, lista: false, mejor: 0, hitos: [], tinta: 0, pluma: 0, imprenta: 0, silbato: 0, borradores: [], releidas: L,
    tEd: p.t, frenesiHasta: 0, inspiraHasta: 0, kongHasta: 0, casi: null, monoRacha: 0, fiesta: 0, carta: null, cartaAnt: null, oferta: null, base: { doradas: p.doradas || 0, huelgas: p.huelgas || 0 } });
  if (!tieneFamoso(p, 'jorge')) p.curioso = {};
  nuevaGranja(p);
  return true;
}
// Lo hecho en esta edición (los famosos que piden cantidades empiezan a contar cuando se publica la anterior).
export const enEdicion = (p, k) => (p[k] || 0) - (p.base?.[k] || 0);
// La carrera contra la edición anterior (2026-12-30): se compara a qué hora de cada edición se tiró cada borrador (piden lo
// mismo en todas: `requisito`) y, al final, cuándo se publicó. dif: segundos de ventaja (negativo: vas atrás; null: todavía
// no hay con qué comparar). fantasma: cuántos borradores llevaba la otra a esta altura. Las publicadas antes de este cambio
// no tienen marcas: queda solo lo que tardaron.
export function carrera(p) {
  const ant = p.completo ? null : p.ediciones?.[p.ediciones.length - 1]; if (!ant) return null;
  const T = p.t - (p.tEd || 0), ellos = ant.marcas || [], k = p.borradores.length, n = ellos.length;
  const dif = T > ant.durac ? ant.durac - T : k < n && T > ellos[k] ? ellos[k] - T : k > 0 && k <= n ? ellos[k - 1] - (p.borradores[k - 1].t - (p.tEd || 0)) : null;
  return { n: ant.n, k, dif, borradores: n, fantasma: T >= ant.durac ? n + 1 : ellos.filter(t => t <= T).length, falta: ant.durac - T, prox: k < n ? ellos[k] - T : null };
}
// Clavileño: adelanta la granja una hora de verdad (los mismos sorteos) y después descansa.
export const vueloFalta = p => Math.max(0, (p.vueloProx || 0) - p.t);
export function volar(p, rnd) {
  if (!tieneMaravilla(p, 'clavileno') || vueloFalta(p) > 0) return false;
  const c = CONF.maravillas.clavileno, antes = { plata: p.plata, renglon: p.renglon, mejor: p.mejor };
  for (let i = 0; i < 360; i++) avanzar(p, c.vuela / 360, rnd);
  p.vueloProx = p.t + c.descansa; p.vuelos = (p.vuelos || 0) + 1;
  return antes;
}
// El sorteo de los renglones en dt segundos: el tiempo hasta cada uno es exponencial con su λ exacta, uno atrás de otro.
function sortearRenglones(p, dt, rnd) {
  const hs = hojas(p), meta = metaDe(p.edicion), antes = p.mejor; let resta = dt, nuevos = 0;
  while (!p.lista) {
    const d = renglon(p.renglon); if (!d) return 0;
    const n = d.pal.length, lam = j => { let lg = -Infinity; for (const h of hs) lg = M.lgSuma(lg, M.lgTasaRenglon(h, d, j, LIBRO.voc)); return Math.pow(10, lg); };
    const l = lam(n), espera = l > 0 ? -Math.log(Math.max(1e-300, 1 - rnd())) / l : Infinity;
    if (espera > resta) {
      // no salió entero: el mejor comienzo, sorteado sabiendo eso (acoplamiento monótono, como en la primera línea)
      const f = -Math.expm1(-l * resta), U = f + (1 - f) * rnd();
      for (let j = n - 1; j > 0 && d.acum[j - 1] > p.mejor; j--) if (U < -Math.expm1(-lam(j) * resta)) { p.mejor = d.acum[j - 1]; p.hitos[p.mejor] = p.t + dt; break; }
      if (!nuevos && p.mejor === antes && antes > 0) { const j = d.acum.indexOf(antes) + 1; if (j && U < -Math.expm1(-lam(j) * resta)) p.casi = { k: antes, t: p.t, n: (p.casi?.n || 0) + 1 }; }
      break;
    }
    resta -= espera; nuevos++; p.renglon++;
    if (p.renglon >= meta) { p.lista = true; p.mejor = d.n.length; p.hitos = []; p.hitos[p.mejor] = p.t + dt; } else { p.mejor = 0; p.hitos = []; }
  }
  if (nuevos) p.impresos = (p.impresos || 0) + nuevos; // los lee y los pone en 0 la tienda
  return nuevos ? p.mejor : p.mejor - antes;
}

// ---------------- Compras ----------------
// Cada opción: { id, nombre, precio, visible, aplicar(q) }. `id` es estable (lo usa el juego para los botones).
export function opciones(p) {
  const o = [];
  const mono = (t, sec, nombre) => ({ id: `${t}@${sec}`, nombre, tipo: t, sec, precio: precioMono(p, t), aplicar: q => {
    q.sec[sec].monos[t] = (q.sec[sec].monos[t] || 0) + 1;
    if (q.regalo === t) delete q.regalo; else q.compras[t] = nCompras(q, t) + 1; } }); // el primero (partida nueva) no encarece el siguiente
  o.push(mono('chimpance', 'plata', 'Chimpancé'), mono('mandril', 'plata', 'Mandril'),
    mono('capuchino', 'plata', 'Capuchino'), mono('macaco', 'plata', 'Macaco (cartel de letras)'));
  o.push(mono('aullador', 'palabras', 'Aullador'), mono('macaco', 'palabras', 'Macaco (cartel de palabras)'));
  o.push({ id: 'banana', nombre: 'Cajón de bananas', precio: CONF.banana.precio * Math.pow(CONF.banana.crece, p.bananas), aplicar: q => { q.bananas++; } });
  o.push({ id: 'capataz', nombre: 'Capataz', precio: CONF.capataz.precio * Math.pow(CONF.capataz.crece, p.capCompras), aplicar: q => { q.capataz++; q.capCompras++; } });
  if (!CONF.reparto) o.push({ id: 'capatazP', nombre: 'Capataz de aulladores', precio: CONF.capatazP.precio * Math.pow(CONF.capatazP.crece, p.capP), aplicar: q => { q.capP++; } });
  if (p.capataz >= 5 || p.gerente > 0) o.push({ id: 'gerente', nombre: 'Mayordomo', precio: CONF.gerente.precio * Math.pow(CONF.gerente.crece, p.gerCompras), aplicar: q => { q.gerente++; q.gerCompras++; } });
  if (CONF.conVirrey && (p.gerente >= 5 || p.virrey > 0)) o.push({ id: 'virrey', nombre: 'Virrey', precio: CONF.virrey.precio * Math.pow(CONF.virrey.crece, p.virrey), aplicar: q => { q.virrey++; } });
  const gb = p.gabinetes || 0;
  if (gb < CONF.gabinetes.total) o.push({ id: 'gabinete', deco: 'gabinete', nombre: `Casilleros (gabinete ${gb + 1} de ${CONF.gabinetes.total})`,
    precio: CONF.gabinetes.precio * Math.pow(CONF.gabinetes.crece, gb), aplicar: q => { q.gabinetes = (q.gabinetes || 0) + 1; } });
  // Oficina: los adornos que faltan, de a dos (el más barato y el siguiente)
  for (const d of CONF.deco.filter(d => !tieneDeco(p, d.id)).slice(0, 2))
    o.push({ id: 'deco:' + d.id, deco: d.id, nombre: d.nombre, precio: d.precio, aplicar: q => { q.deco = [...(q.deco || []), d.id]; } });
  if (p.edicion >= CONF.ediciones.orangutan) o.push(...opcionesOrangutan(p));
  return o;
}
// El orangután bibliotecario (desde la segunda edición): escribe en su propia hoja, para que nadie le ensucie la memoria.
export function opcionesOrangutan(p) {
  const o = [], m = p.sec.biblioteca.memoria;
  o.push({ id: 'orangutan@biblioteca', nombre: 'Orangután', tipo: 'orangutan', sec: 'biblioteca', precio: precioMono(p, 'orangutan'), aplicar: q => {
    q.sec.biblioteca.monos.orangutan = (q.sec.biblioteca.monos.orangutan || 0) + 1; q.compras.orangutan = nCompras(q, 'orangutan') + 1; q.sec.biblioteca.memoria ||= 1; } });
  if (m < 4 && p.sec.biblioteca.monos.orangutan) o.push({ id: 'memoria', nombre: 'Memoria', precio: CONF.memoria[m], aplicar: q => { q.sec.biblioteca.memoria++; } });
  return o;
}
export function comprar(p, op) {
  if (!op || op.precio > p.plata) return false;
  p.plata -= op.precio; op.aplicar(p); return true;
}

// ---------------- Borradores ----------------
export const requisito = p => CONF.tinta.desde + CONF.tinta.paso * p.borradores.length; // log10 de los maravedís a ganar
export const puedeTirar = p => p.ganado > 0 && Math.log10(p.ganado) >= requisito(p);
export function tirarBorrador(p, rnd = Math.random) {
  if (!puedeTirar(p)) return false;
  p.borradores.push({ t: p.t, durac: p.t - p.tBorr, mejor: p.mejor });
  p.tinta += 1; p.releidas = Math.max(p.releidas || 0, Math.min(L, p.mejor));
  p.cartaAnt = p.carta || null; p.carta = null;
  nuevaGranja(p);
  repartirCartas(p, rnd);
  return true;
}
export const MEJORAS_TINTA = {
  pluma: { nombre: 'Pluma', desc: () => `Todos los monos teclean ×${String(CONF.pluma.efecto).replace('.', ',')}.` },
  imprenta: { nombre: 'Imprenta', desc: () => `Las palabras pagan ×${CONF.imprenta.efecto}.` },
  silbato: { nombre: 'Silbato', desc: () => `Capataces, mayordomos y virreyes trabajan ×${String(CONF.silbato.efecto).replace('.', ',')}.` },
};
export function gastarTinta(p, cual) {
  if (p.tinta < 1 || !MEJORAS_TINTA[cual]) return false;
  p.tinta -= 1; p[cual]++; return true;
}

// ---------------- El tiempo ----------------
// Avanza dt segundos: reclutadores, maravedís y el sorteo exacto del mejor comienzo (un solo U para todos los largos:
// ver un comienzo de largo k implica ver todos los más cortos). Devuelve las letras nuevas (0 si ninguna).
export function avanzar(p, dt, rnd, junto = false) { // junto: ya viene partido por el ánimo
  // si el frenesí termina dentro del paso, se parte en dos (cada mitad con su ritmo de verdad)
  // (lo mismo con la inspiración: el corte que llegue primero)
  // (y con King Kong: su golpe de pecho empieza y termina en el medio de un paso)
  const kp = tieneFamoso(p, 'kong') ? (p.kongProx ??= p.t + CONF.famosos.kong.cadaS) : 0;
  if (kp && kp <= p.t) { p.kongHasta = p.t + CONF.famosos.kong.dura; p.kongProx = p.t + CONF.famosos.kong.cadaS; p.kongN = (p.kongN || 0) + 1; }
  const t0 = p.t, fh = Math.min(...[p.frenesiHasta || 0, p.inspiraHasta || 0, p.kongHasta || 0, p.kongProx || 0, cambiaCarta(p)].filter(x => x > t0), Infinity);
  if (fh < t0 + dt) { const a = avanzar(p, fh - t0, rnd, junto); p.t = fh; return a + avanzar(p, t0 + dt - fh, rnd, junto); }
  // con el ánimo bajando hacia el piso, de a 30 s, o más si el paso es largo (volver después de días: 2026-12-28) (tau = 900 s: el ritmo cambia de a poco; así la cuenta sigue la curva)
  if (!junto && dt > 30 && p.animo != null && p.animo > pisoAnimo(p) + 1e-9) { const tr = Math.max(30, dt / 4); let a = 0, r = dt; while (r > 1e-6) { const d = Math.min(tr, r); a += avanzar(p, d, rnd, true); r -= d; } return a; }
  const r = reclut(p);
  p.gerFrac += p.virrey * CONF.virrey.tasa * r * dt; const ng = Math.floor(p.gerFrac); p.gerFrac -= ng; p.gerente += ng;
  p.capFrac += p.gerente * CONF.gerente.tasa * r * dt; const nc = Math.floor(p.capFrac); p.capFrac -= nc; p.capataz += nc;
  if (CONF.reparto) {
    const trae = traePorSeg(p); p.repFrac ||= {};
    for (const t of REPARTIBLES) {
      const fr = (p.repFrac[t] || 0) + trae[t] * dt, n = Math.floor(fr); p.repFrac[t] = fr - n;
      const m = p.sec[t === 'aullador' ? 'palabras' : 'plata'].monos; m[t] = (m[t] || 0) + n;
    }
  } else {
  p.chimpFrac += p.capataz * CONF.capataz.tasa * r * dt; const nch = Math.floor(p.chimpFrac); p.chimpFrac -= nch;
  p.sec.plata.monos.chimpance += nch;
  }
  p.aullFrac += p.capP * CONF.capatazP.tasa * r * dt; const na = Math.floor(p.aullFrac); p.aullFrac -= na;
  p.sec.palabras.monos.aullador = (p.sec.palabras.monos.aullador || 0) + na;
  // Las palabras pagan ahora; los sueldos se juntan y se pagan en el jornal (cada CONF.jornal s): mismo total, otro
  // momento. ganado (para tirar el borrador) cuenta lo neto, como antes.
  if (p.animo != null) { const pi = pisoAnimo(p); if (p.animo > pi) p.animo = pi + (p.animo - pi) * Math.exp(-dt / (CONF.animo.tau * (tieneFamoso(p, 'platillos') ? CONF.famosos.platillos.lento : 1))); }
  const b = bruto(p), s = sueldos(p);
  p.plata += b * dt; p.deuda = (p.deuda || 0) + s * dt; if (b > s) p.ganado += (b - s) * dt;
  for (const fin = p.t + dt; p.jornalT <= fin; p.jornalT += CONF.jornal) pagarJornal(p);
  if (indice(p) > 0) { const n = p.lista ? 0 : sortearRenglones(p, dt, rnd); p.t += dt; return n; }
  if (p.lista) { p.t += dt; return 0; }
  const antes = p.mejor, U = rnd();
  for (let k = L; k > p.mejor; k--) {
    const lam = Math.pow(10, lgTasa(p, k));
    if (U < -Math.expm1(-lam * dt)) { for (let j = p.mejor + 1; j <= k; j++) p.hitos[j] = p.t; p.mejor = k; break; }
  }
  // Casi-récord (2026-12-12): con el mismo U, el mejor intento de este paso (acoplamiento monótono: es exacto). Si igualó
  // el récord o quedó a una letra, queda anotado en p.casi (lo muestra la sala; no cambia nada más).
  if (p.mejor === antes && antes >= 2) {
    for (const k of [antes, antes - 1]) if (U < -Math.expm1(-Math.pow(10, lgTasa(p, k)) * dt)) { p.casi = { k, t: p.t, n: (p.casi?.n || 0) + 1 }; break; }
  }
  if (p.mejor === L) { p.linea ??= p.t; p.renglon = 1; p.lista = true; p.impresos = (p.impresos || 0) + 1; }
  p.t += dt;
  return p.mejor - antes;
}

// Índice Cervantes = −log10(tiempo esperado de la línea, en años) = log10(λ_línea · segundos por año).
export const indiceCervantes = p => lgTasa(p, largo(p)) + Math.log10(365.25 * 86400);
