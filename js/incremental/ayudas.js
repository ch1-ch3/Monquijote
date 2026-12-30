// Panfletos de ayuda: el botón «?» al lado de cada cosa técnica (λ, Índice Cervantes, sectores, cada mono, la tienda)
// abre un pergamino (el mismo molde que los carteles de primera vez, js/incremental/cartel.js) que lo explica para
// alguien que no sabe de probabilidades. Se abren todas las veces que se quiera. Los números salen de CONF y del
// modelo: si cambia un precio o un exponente, el panfleto dice el nuevo (DISENO §1, regla 5).
//
// Formato fijo (pedido del usuario, 2026-12-08: «me pierdo en la forma en que está escrito»):
//   corto   una frase que lo dice todo (se lee sola);
//   puntos  2 a 4 renglones cortos, con ejemplos en vez de fórmulas;
//   ahora   (opcional) lo que pasa en esta granja, en un recuadro; necesita la partida p.
//   mono    el títere que se ve abajo (ver retrato.js).
import * as M from './modelo.js';
import * as G from './granja.js';
import { abrirPergamino, CARTELES, mostrarCartel } from './cartel.js';
import { coma, fmtNum, fmtCorto, fmtDur } from './formato.js';
import { N } from '../engine.js';
import { repartir, ESPECIES_SALA, LUGARES } from './asientos.js';
import { FAMOSOS, cuantosFamosos } from './famosos.js';
import { MARAVILLA } from './maravillas.js';
import { CARTA, estadoCarta } from './cartas.js';
import { LIBRO } from './libro.js';
// Hitos (2026-12-12): la línea «ahora» de las especies que teclean.
const hitoAhora = t => p => G.CONF.hitos.efecto === 1 ? '' : `Cuando juntás 10, 25, 50, 100, 250… de estos llegás a un hito, y cada hito los hace teclear ×${coma(String(G.efectoHito(p)))}. Ya van ×${fmtNum(G.multHito(p, t))}. El próximo es a los ${fmtNum(G.umbralHito(G.hitosDe(p, t)))}.`;

const c2 = x => coma(x.toFixed(2));
const n = (x, d = 0) => coma(x.toFixed(d));
const SIM = new Set(M.LINEA).size;
const plural = (t, k) => M.TIPOS[t].nombre.toLowerCase() + (k >= 2 ? (t === 'mandril' || t === 'aullador' ? 'es' : 's') : '');
const porSector = (p, sec, solo = null) => Object.entries(p.sec[sec].monos).filter(([t, k]) => k >= 1 && (!solo || solo.includes(t)))
  .map(([t, k]) => `${fmtCorto(Math.floor(k))} ${plural(t, k)}`).join(', ') || 'nadie todavía';
const NOMBRE_RECL = { capataz: k => k >= 2 ? 'capataces' : 'capataz', capatazP: k => k >= 2 ? 'capataces de aulladores' : 'capataz de aulladores', gerente: k => k >= 2 ? 'mayordomos' : 'mayordomo', virrey: k => k >= 2 ? 'virreyes' : 'virrey' };
const nomDe = (q, k) => q in M.TIPOS ? plural(q, k) : NOMBRE_RECL[q](k);
const pot = (base, e) => c2(Math.pow(base, e));

export const AYUDAS = {
  mejor: {
    mono: { esp: 'chimpance', anim: 'pantalla#0', variar: true },
    titulo: 'Mejor comienzo',
    corto: 'Lo más largo del principio del renglón que tus monos ya escribieron.',
    puntos: () => [
      'Tiene que salir de un tirón: entero y en orden.',
      'Sale por azar. Lo que comprás no escribe letras, pero hace que prueben más veces o que acierten más.',
    ],
  },
  // Las ediciones y las maravillas (2026-12-28)
  ediciones: {
    mono: { esp: 'chimpance', anim: 'aplaudir#0', variar: true },
    titulo: 'Las ediciones',
    corto: 'El Quijote es larguísimo, así que lo vas escribiendo y publicando en seis partes.',
    puntos: () => [
      'Cuando sale un renglón entero, queda impreso y los monos pasan al siguiente.',
      `Las seis son: ${G.NOMBRE_EDICION.map(x => x.replace(/^(La|El)/, y => y.toLowerCase())).join(', ')}.`,
      `Al publicar empezás de cero, pero los monos teclean ×${G.CONF.ediciones.ritmo} y las palabras pagan ×${G.CONF.ediciones.plata} para siempre.`,
      'Desde la segunda, los renglones se arman de a palabras enteras, no letra por letra.',
    ],
    ahora: p => `Vas por la ${G.ORDINAL[p.edicion - 1]} edición: ritmo ×${fmtNum(G.edMult(p, 'ritmo'))} y maravedís ×${fmtNum(G.edMult(p, 'plata'))}. ${p.renglon === 1 ? 'Hay 1 renglón impreso' : `Hay ${fmtNum(p.renglon || 0)} renglones impresos`}${LIBRO.listo ? ` de ${fmtNum(LIBRO.texto.length)}` : ''}.`,
  },
  carta: {
    mono: { esp: 'chimpance', anim: 'atento', variar: true },
    titulo: 'La carta',
    corto: 'Cada vez que tirás el borrador salen tres cartas y te quedás con una.',
    puntos: () => ['Todas dan algo bueno y algo malo. Las otras dos se van.', 'Dura hasta el próximo borrador. Ahí elegís otra.', 'Mirá cuánto pensás jugar: unas rinden al principio y otras más tarde. Hay dos que solo sirven si estás mirando la sala.'],
    ahora: p => (CARTA[p.carta] ? `Tenés «${CARTA[p.carta].nombre}». ${CARTA[p.carta].bien()} ${CARTA[p.carta].mal()}${estadoCarta(p) ? ` ${estadoCarta(p)}.` : ''}` : 'Todavía no elegiste ninguna.'),
  },
  maravillas: {
    mono: { esp: 'macaco', anim: 'pantalla#0', variar: true },
    titulo: 'Objetos del Quijote',
    corto: 'Cada vez que publicás te llevás uno, y se queda en la sala ayudándote.',
    puntos: () => ['Cada uno hace algo distinto. Si lo tocás en la sala, te cuenta qué.', 'Son cinco. Al final los vas a tener todos, pero vos elegís el orden.', 'No los perdés nunca, ni tirando el borrador ni publicando.'],
    ahora: p => `Tenés ${G.MARAVILLAS.length - G.maravillasLibres(p).length} de ${G.MARAVILLAS.length}.`,
  },
  maravedis: {
    mono: { esp: 'capuchino', anim: 'atento', variar: true },
    titulo: 'Maravedís',
    corto: 'La plata de la granja: la ganan las palabras que salen por azar.',
    puntos: () => [
      'Cada palabra paga según su largo: 2 letras, <b>1</b>; 3 letras, <b>10</b>; 4, <b>100</b>; 5, <b>1.000</b>.',
      'Cifras grandes: <b>M</b>, millones. Un <b>billón</b> es un millón de millones.',
      'Las palabras largas salen muy de vez en cuando, así que la plata a veces llega toda junta.',
      'El número de al lado (+…/s) es lo que te queda por segundo, en promedio, ya descontados los sueldos.',
    ],
  },
  jornal: {
    mono: { esp: 'chimpance', anim: 'atento', variar: true },
    titulo: 'Sueldos',
    corto: `Cada ${G.CONF.jornal / 60} minutos se pagan todos los sueldos juntos.`,
    puntos: () => [
      `Cobran los monos, los capataces, los mayordomos y los virreyes. Un chimpancé cobra ${fmtCorto(M.TIPOS.chimpance.sueldo * G.CONF.jornal)}. Los demás, mirá su «?».`,
      'Arriba dice cuánto toca pagar y cuándo; mientras tanto, el reloj de la pared se pinta de rojo.',
      'Cuando se llena, suena y se paga. Si no alcanza, renuncia el que más cobra.',
    ],
    ahora: p => { const d = G.sueldosDetalle(p), tot = d.reduce((a, x) => a + x.jornal, 0);
      return d.map(x => `${fmtCorto(Math.floor(x.n))} ${nomDe(x.quien, x.n)}: ${fmtCorto(x.jornal)}`).join(' · ') +
        `. Total: ${fmtCorto(tot)}. Ya van ${fmtCorto(p.deuda || 0)}, faltan ${Math.ceil(G.jornalFalta(p))} s.`; },
  },
  lambda: {
    mono: { esp: 'chimpance', anim: 'atento', variar: true },
    titulo: 'Tasa λ',
    corto: 'Cuántas veces por segundo sale ese pedazo de la frase, en promedio.',
    puntos: () => [
      '<b>λ = 2</b>: sale dos veces por segundo.',
      '<b>λ = 0,00001</b>: sale más o menos una vez por día.',
      '<b>3,5e-37</b>: casi cero (la coma corrida 37 lugares).',
      'Sube con más monos, monos más rápidos y el cartel del macaco.',
    ],
  },
  espera: {
    mono: { esp: 'chimpance', anim: 'dormir', variar: true },
    titulo: 'Cuánto falta',
    corto: 'Cuánto tardaría en salir, en promedio, con los monos que tenés ahora.',
    puntos: () => [
      'Es un promedio: puede salir antes, o mucho después.',
      'Esperar no lo acerca: cada segundo es un sorteo nuevo.',
      '<b>10^29 años</b> = un 1 con 29 ceros: imposible por ahora.',
    ],
  },
  cervantes: {
    mono: { esp: 'chimpance', anim: 'aplaudir#0', variar: true },
    titulo: 'Índice Cervantes',
    corto: 'Una nota de qué tan cerca está el renglón entero. Más alto, más cerca.',
    puntos: () => [
      '<b>0</b>: la escribirías en un año.',
      '<b>1</b>: en 36 días · <b>2</b>: en 3 días y medio.',
      '<b>−29</b>: en 10^29 años.',
      'Cada punto que sube, la espera se divide por 10.',
    ],
  },
  letras: {
    mono: { esp: 'chimpance', anim: 'teclear', variar: true },
    titulo: 'Letras por segundo',
    corto: 'Cuántas teclas aprietan por segundo tus monos de letras.',
    puntos: () => ['Cada tecla es un intento más de que ahí empiece la frase.', 'Cuantas más teclas por segundo, antes sale.'],
    ahora: p => `Ahora hay ${porSector(p, 'plata', ['chimpance', 'mandril'])}.`,
  },
  palabrasSeg: {
    mono: { esp: 'aullador', anim: 'gritar#0', variar: true },
    titulo: 'Palabras gritadas',
    corto: 'Cuántas palabras enteras gritan por segundo tus aulladores.',
    puntos: () => ['Cada palabra es un intento de armar la frase de a palabras.', 'Se suma a lo que hacen los monos de letras.'],
  },
  // Banana dorada (2026-12-12): el cartel del frenesí.
  frenesi: {
    mono: { esp: 'chimpance', anim: 'teclear', variar: true },
    titulo: 'El frenesí',
    corto: 'Cuando agarrás una banana dorada, todos los monos teclean mucho más rápido por un rato.',
    puntos: p => [
      `Cada tanto aparece una banana dorada en una mesa. Dura ${G.CONF.dorada.vida} segundos: si la tocás, frenesí.`,
      `Durante ${G.duraFrenesi(p)} segundos, todos los monos teclean ${G.efectoFrenesi(p)} veces más rápido. Si tocás otra, se alarga.`,
      'Siguen tecleando al azar. La frase puede salir antes porque prueban más veces.',
      'Mientras dura, el tiempo que falta y lo que ganás ya lo tienen en cuenta.',
    ],
    ahora: p => (G.frenesiFalta(p) > 0 ? `Quedan ${Math.ceil(G.frenesiFalta(p))} s de frenesí.` : `Bananas doradas tocadas: ${fmtNum(p.doradas || 0)}.`),
  },
  // Los famosos (2026-12-16)
  // (2026-12-16, pedido del usuario: el «?» revelaba a uno y nombraba a otro) el mono de abajo es un chimpancé común y
  // no se nombra a ninguno que no tengas.
  famosos: {
    mono: { esp: 'chimpance', anim: 'atento', variar: true },
    titulo: 'Los famosos',
    corto: 'Son monos conocidos que están escondidos. Cada uno que conseguís te ayuda para siempre.',
    puntos: () => [
      'Cada uno llega por algo distinto. En Colección tenés una pista de cada uno.',
      'Algunos no esperan: cuando aparecen, hay que tocarlos antes de que se vayan.',
      'Algunos llegan recién desde cierta edición: lo dice su ficha.',
      'Se quedan aunque tires el borrador o publiques.',
    ],
    ahora: p => `Tenés ${cuantosFamosos(p)} de ${FAMOSOS.length}.` + (G.tieneFamoso(p, 'kong') ? ` King Kong se golpeó el pecho ${fmtNum(p.kongN || 0)} veces.` : ''),
  },
  // Álbum (2026-12-12)
  album: {
    mono: { esp: 'macaco', anim: 'pantalla#0', variar: true },
    titulo: 'El álbum de palabras',
    corto: 'Cada palabra que escriben los monos de la sala por primera vez se pega acá.',
    puntos: p => [
      `La primera vez que sale una palabra, se cobra ×${G.albumX(p)}.`,
      `Cada ${G.CONF.album.pagina} palabras nuevas completás una página: maravedís ×${coma(String(G.CONF.album.efecto))} para siempre.`,
      'Las largas son rarísimas: completar las de 8 o 9 letras lleva mucho.',
    ],
    ahora: p => `Tenés ${fmtNum(p.albumN || 0)} palabras y ${G.paginasAlbum(p)} páginas.`,
  },
  // Ánimo y decoración (2026-12-12)
  deco: {
    mono: { esp: 'capuchino', anim: 'aplaudir#2', variar: true },
    titulo: 'La oficina',
    corto: 'Adornos para la sala: los monos trabajan más contentos.',
    puntos: () => [
      `Cada adorno sube el ánimo mínimo. El ánimo es lo contentos que están: con el ánimo lleno teclean ×${coma(String(1 + G.CONF.animo.efecto))}.`,
      'El ánimo sube con las bananas que les das, la banana dorada, las fiestas y los hitos, y baja de a poco.',
      'Nunca baja del mínimo que dan los adornos. Los adornos quedan aunque tires el borrador o publiques.',
      'Si comprás casilleros, a veces algún mono se levanta y va a abrir el suyo.',
    ],
    ahora: p => `Ánimo ${Math.round(G.animo(p) * 100)} % (mínimo ${Math.round(G.pisoAnimo(p) * 100)} %): ritmo ×${coma(G.multAnimo(p).toFixed(2))}.`,
  },
  animo: {
    mono: { esp: 'chimpance', anim: 'aplaudir#1', variar: true },
    titulo: 'El ánimo',
    corto: 'Es lo contentos que están los monos. Cuanto más contentos, más rápido teclean.',
    puntos: () => [
      `Con el ánimo lleno teclean ×${coma(String(1 + G.CONF.animo.efecto))}.`,
      'Lo suben las bananas que les das, la banana dorada, las fiestas y los hitos.',
      'Baja de a poco, hasta el mínimo que dan los adornos de la oficina.',
    ],
    ahora: p => `Ánimo ${Math.round(G.animo(p) * 100)} % (mínimo ${Math.round(G.pisoAnimo(p) * 100)} %): ritmo ×${coma(G.multAnimo(p).toFixed(2))}.`,
  },
  // Logros (2026-12-12)
  logros: {
    mono: { esp: 'capuchino', anim: 'aplaudir#1', variar: true },
    titulo: 'Logros',
    corto: 'Cada vez que llegás a algo te dan una medalla, y con ella ganás más plata.',
    puntos: () => [
      `Cada logro multiplica los maravedís por ${coma(String(G.CONF.logro))}, y se van multiplicando entre sí.`,
      'Tocá una medalla para ver qué pide. Las que no tenés se ven grises, y algunas no dicen qué piden.',
      'Los logros quedan aunque tires el borrador o publiques.',
    ],
    ahora: p => `Tenés ${Object.keys(p.logros || {}).length}: maravedís ×${coma(Math.pow(G.CONF.logro, Object.keys(p.logros || {}).length).toFixed(2))}.`,
  },
  // Fiesta (2026-12-12): el botón de la barra de abajo y el cartel de arriba.
  fiesta: {
    mono: { esp: 'mandril', anim: 'aplaudir#3', variar: true },
    titulo: 'La fiesta',
    corto: 'Con la barra llena armás una fiesta, y al final llega el premio.',
    puntos: () => [
      'El botón «Fiesta» de abajo se va llenando con cada palabra que escriben los monos de esta sala.',
      `Se llena en unos ${Math.round(G.CONF.fiesta.llenaS / 60)} minutos con la sala a la vista. Con una palabra larga sube mucho de golpe.`,
      `Dura ${G.CONF.fiesta.dura} segundos. Los monos bailan, pero siguen tecleando.`,
      `Al final te llevás la plata de ${G.CONF.fiesta.premioS / 60} minutos y los monos teclean ×${G.CONF.fiesta.inspira} por ${G.CONF.fiesta.inspiraS} segundos.`,
    ],
    ahora: p => `Barra: ${Math.floor(Math.min(1, p.fiesta || 0) * 100)} %. Fiestas hechas: ${fmtNum(p.fiestas || 0)}.`,
  },
  // F18a (D65, regla 4): el cartel de la sala cuando la granja pasa de 100 monos.
  afuera: {
    mono: { esp: 'chimpance', anim: 'pantalla#0', variar: true },
    titulo: 'La granja de afuera',
    corto: 'Los monos que no entran en esta sala: trabajan en otras salas iguales.',
    puntos: () => [
      `En la sala hay ${LUGARES} lugares. Los demás teclean igual, en otras salas.`,
      'Cuentan todos: sus letras y sus maravedís suman como los de acá.',
      'Lo de afuera se calcula con la misma cuenta, sin mirar letra por letra.',
    ],
    ahora: p => {
      const r = repartir(p), lista = o => ESPECIES_SALA.filter(t => o[t] > 0).map(t => `${fmtNum(o[t])} ${plural(t, o[t])}`).join(', ') || 'nadie';
      return r.totalAfuera > 0 ? `Adentro: ${lista(r.adentro)}. Afuera: ${lista(r.afuera)}.` : `Entran todos: ${fmtNum(r.total)} de ${LUGARES} lugares.`;
    },
  },
  secPlata: {
    mono: { esp: 'mandril', anim: 'teclear', variar: true },
    titulo: 'Sector de letras',
    corto: 'La hoja donde se escribe letra por letra.',
    puntos: () => [
      'Teclean: <b>chimpancé</b> y <b>mandril</b>.',
      'Ayudan: <b>capuchino</b> (más plata) y <b>macaco de letras</b> (el cartel).',
      'Acá «sector» quiere decir grupo: los que escriben de a letras son uno, los que gritan palabras son otro.',
    ],
    ahora: p => `En este sector: ${porSector(p, 'plata')}.`,
  },
  secPalabras: {
    mono: { esp: 'aullador', anim: 'gritar#0', variar: true },
    titulo: 'Sector de palabras',
    corto: 'La hoja donde se escribe de a palabras enteras.',
    puntos: () => ['Los <b>aulladores</b> gritan las palabras.', 'El <b>macaco de palabras</b> les cuelga un cartel para que acierten más.'],
    ahora: p => `En este sector: ${porSector(p, 'palabras')}.`,
  },
  chimpance: {
    mono: { esp: 'chimpance', anim: 'teclear', variar: true },
    titulo: 'Chimpancé',
    corto: 'El mono básico: barato y teclea al azar.',
    puntos: () => [
      `Una tecla por segundo, cualquiera de las ${N}.`,
      'Gana plata cuando por azar le sale una palabra.',
      'Solo tardaría una eternidad: necesita ayuda.',
    ],
    ahora: hitoAhora('chimpance'),
  },
  mandril: {
    mono: { esp: 'mandril', anim: 'teclear', variar: true },
    titulo: 'Mandril',
    corto: `Teclea ${M.TIPOS.mandril.ritmo} veces más rápido y apura a todo su sector.`,
    puntos: () => G.CONF.jefeFila ? [
      `Con 10 mandriles, todos los de su hoja van ×${pot(11, G.CONF.jefeFila)}; con 1000, ×${pot(1001, G.CONF.jefeFila)}.`,
      'No mejora la puntería: solo la velocidad.',
    ] : ['No mejora la puntería: solo la velocidad.'],
    ahora: hitoAhora('mandril'),
  },
  capuchino: {
    mono: { esp: 'capuchino', anim: 'parado', variar: true },
    titulo: 'Capuchino',
    corto: 'No teclea: multiplica la plata de su sector.',
    puntos: () => [
      G.CONF.capuExp != null ? `Con 10 capuchinos, plata ×${pot(11, G.CONF.capuExp)}; con 1000, ×${pot(1001, G.CONF.capuExp)}.` : 'Cada uno suma +50 % de plata.',
      'No acerca la frase: da plata para comprar lo que sí.',
    ],
  },
  macaco: {
    mono: { esp: 'macaco', anim: 'parado', variar: true },
    titulo: 'Macaco',
    corto: 'Cuelga un cartel con la primera línea del libro, y los que lo miran aciertan más.',
    puntos: () => [
      `El que mira el cartel usa solo las ${SIM} teclas de la primera línea del libro, pero no sabe el orden.`,
      `1 macaco: lo mira el 35 % · 5 macacos: el ${n(100 * M.qMacacos(5))} %. Pasados los 10, casi no suma.`,
      `De yapa sube la plata, hasta ×${c2(M.plataPorLetra(M.qMacacos(40), null) / M.plataPorLetra(0, null))}. Comparte precio con el otro macaco.`,
    ],
  },
  macacoPalabras: {
    mono: { esp: 'macaco', anim: 'parado', variar: true },
    titulo: 'Macaco (palabras)',
    corto: 'Cuelga un cartel para los aulladores: gritan mejor.',
    puntos: p => [
      `El aullador que lo mira grita solo palabras con letras ${G.porPalabras(p) ? 'del renglón' : 'de la frase'}: ${fmtNum(G.porPalabras(p) ? G.vocRenglon(p) : M.FILTRADO.length)} de ${fmtNum(G.porPalabras(p) ? LIBRO.voc : M.VOCAB.length)}.`,
      'Comparte precio con el otro macaco: comprar uno encarece al otro.',
      `1 macaco: lo mira el 35 % · 5 macacos: el ${n(100 * M.qMacacos(5))} %. Pasados los 10, casi no suma.`,
    ],
  },
  aullador: {
    mono: { esp: 'aullador', anim: 'gritar#0', variar: true },
    titulo: 'Aullador',
    corto: 'Grita palabras enteras al azar, no letras.',
    puntos: p => [
      `Una palabra cada ${n(1 / M.TIPOS.aullador.ritmo)} segundos, entre las ${fmtNum(G.porPalabras(p) ? LIBRO.voc : M.VOCAB.length)} que saben.`,
      `Si las grita en orden, arma ${G.porPalabras(p) ? 'el renglón' : 'la frase'}. Son ${G.frase(p).split(' ').length} palabras en vez de ${G.largo(p)} letras.`,
      'No gana plata.',
    ],
    ahora: hitoAhora('aullador'),
  },
  orangutan: {
    mono: { esp: 'orangutan', anim: 'parado', variar: true },
    titulo: 'Orangután',
    corto: 'Acierta más letras que los demás, porque se acuerda de las últimas que escribió.',
    puntos: () => [
            `Un chimpancé acierta 1 letra de cada ${N}. El orangután, 1 de cada ${n(2 ** M.BITS_MEMORIA[1])}.`,
      `Si le comprás memoria, llega a 1 de cada ${n(2 ** M.BITS_MEMORIA[4], 1)}.`,
      'Es lento y trabaja aparte, en su propia hoja. Te conviene tener varios.',
    ],
    ahora: p => `Se acuerdan de ${p.sec.biblioteca.memoria} ${p.sec.biblioteca.memoria === 1 ? 'letra' : 'letras'}. ${hitoAhora('orangutan')(p)}`,
  },
  memoria: {
    mono: { esp: 'orangutan', anim: 'parado', variar: true },
    titulo: 'Memoria',
    corto: 'Tus orangutanes pasan a acordarse de una letra más.',
    puntos: () => ['Cuanto más se acuerdan, más fácil les sale la que sigue. Por ejemplo, después de una Q casi siempre va una U.', 'Se puede comprar hasta que recuerden 4 letras.'],
  },
  tinta: {
    mono: { esp: 'chimpance', anim: 'atento', variar: true },
    titulo: 'Tinta',
    corto: 'Te dan 1 cada vez que tirás el borrador, y con ella comprás mejoras.',
    puntos: () => ['Tirar el borrador es empezar la granja de nuevo. Se hace en la pestaña Borrador.', 'Las mejoras duran hasta que publicás una edición.'],
  },
  banana: {
    mono: { esp: 'chimpance', anim: 'comer', variar: true },
    titulo: 'Cajón de bananas',
    corto: `Todos los monos teclean ×${coma(String(G.CONF.banana.efecto))} más rápido.`,
    puntos: () => [
      `Se acumula: con 2 cajones ×${c2(G.CONF.banana.efecto ** 2)} y con 3 ×${c2(G.CONF.banana.efecto ** 3)}.`,
      `Cada cajón cuesta ${G.CONF.banana.crece} veces la anterior.`,
    ],
  },
  capataz: {
    mono: { esp: 'capataz', anim: 'parado', variar: true },
    titulo: 'Capataz',
    corto: 'Te trae monos solo, sin que los compres.',
    puntos: () => [
      G.CONF.reparto ? 'Vos elegís qué especies trae, en el Reparto.' : `Trae ${fmtNum(G.CONF.capataz.tasa)} chimpancés por segundo.`,
    ],
  },
  capatazP: {
    mono: { esp: 'capataz', anim: 'parado', variar: true },
    titulo: 'Capataz de aulladores',
    corto: 'Te trae aulladores solo, sin que los compres.',
    puntos: () => [`${fmtNum(G.CONF.capatazP.tasa * 3600)} por hora cada uno.`],
  },
  gerente: {
    mono: { esp: 'mayordomo', anim: 'parado', variar: true },
    titulo: 'Mayordomo',
    corto: 'Te trae capataces solo.',
    puntos: () => [`Uno cada ${n(1 / G.CONF.gerente.tasa)} segundos por mayordomo.`, 'Aparece cuando tenés 5 capataces.'],
  },
  virrey: {
    mono: { esp: 'virrey', anim: 'parado', variar: true },
    titulo: 'Virrey',
    corto: 'Te trae mayordomos solo.',
    puntos: () => [
      `Uno cada ${n(1 / G.CONF.virrey.tasa)} segundos por virrey.`,
      'La cadena: virrey → mayordomo → capataz → monos.',
      'Aparece cuando tenés 5 mayordomos.',
    ],
  },
  // La ley (pizarra de la sala): un «?» por término, también en «Ver las cuentas».
  escalera: {
    mono: { esp: 'chimpance', anim: 'pantalla#0', variar: true },
    titulo: 'Por qué tarda tanto',
    corto: 'Acertar una letra es fácil. Acertar muchas seguidas, casi imposible.',
    puntos: () => [
      `Hay ${N} teclas: al azar, una letra sale bien 1 de cada ${N} veces.`,
      `Dos seguidas, 1 de cada ${N * N}. No se suma: se <b>multiplica</b>, letra por letra.`,
      'Si una sale mal, se pierde todo lo anterior y hay que empezar de nuevo.',
      'En las barras, cada tramo igual de largo es multiplicar la espera, no sumarle.',
    ],
  },
  acercar: {
    mono: { esp: 'macaco', anim: 'teclear', variar: true },
    titulo: 'Qué acerca la frase',
    corto: 'Hay dos caminos: probar más veces o acertar más seguido.',
    puntos: () => [
      '<b>Más monos o más rápido</b>: prueban más veces. El doble de intentos es la mitad de espera.',
      `<b>Más puntería</b> (macacos con cartel, orangutanes): el doble en cada una de 24 letras es 2×2×2… = ${(2 ** 24).toLocaleString('es-AR')}.`,
      'Esa cuenta vale si mejoran todos los monos; si mejoran algunos, ayuda menos.',
      'Lo que ya esperaste no cuenta: el azar no se acuerda. Puede salir ahora o tardar el doble.',
    ],
  },
  acertar: {
    mono: { esp: 'chimpance', anim: 'pantalla#0', variar: true },
    titulo: 'Acertar las letras',
    corto: '«1 en 10^34» quiere decir: de cada 10^34 intentos, uno sale bien.',
    puntos: () => [
      `Cada letra tiene que salir justo la de la frase entre ${N} teclas.`,
      'Un intento es cada lugar de la hoja donde podría empezar la frase.',
      'Con el cartel del macaco o el orangután, la puntería mejora (es un promedio de todos tus monos).',
    ],
  },
  prueban: {
    mono: { esp: 'chimpance', anim: 'teclear', variar: true },
    titulo: 'Prueban por segundo',
    corto: 'Cuántos intentos hacen tus monos en un segundo, todos juntos.',
    puntos: () => [
      'Cada letra nueva es un intento: ahí puede terminar la frase.',
      'Cada palabra que grita un aullador también es un intento.',
      'El tiempo esperado es: intentos que hacen falta ÷ intentos por segundo.',
    ],
  },
  camino: {
    mono: { esp: 'chimpance', anim: 'aplaudir#0', variar: true },
    titulo: 'El camino del mono',
    corto: 'Lo que tus compras ya acercaron la frase, en un dibujo.',
    puntos: () => [
      'A la izquierda, la espera al empezar la partida; a la derecha, el libro: 1 día.',
      'Cada paso es dividir la espera por 10.',
      'Cuando una compra baja la espera, el mono da pasos hacia el libro.',
    ],
  },
  teclado: {
    mono: { esp: 'chimpance', anim: 'teclear', variar: true },
    titulo: 'El teclado iluminado',
    corto: 'Cuánto más seguido que al azar se aprieta cada tecla.',
    puntos: () => [
      'Borde y letra amarillos: esa letra está en la frase que están escribiendo.',
      'Relleno azul: cuánto más seguido que al azar la teclean. Apagado, tecleo parejo.',
      'El cartel del macaco rellena las de la frase; molestar a un mono, las de cerca de donde aporrea.',
    ],
  },
  entropia: {
    mono: { esp: 'chimpance', anim: 'enojado', variar: true },
    titulo: 'Entropía',
    corto: 'Qué tan parejo teclean: más bits, más al azar.',
    puntos: () => [
      `Con las ${N} teclas igual de seguidas, es la más alta: ${c2(Math.log2(N))} bits.`,
      'Si un mono aporrea siempre la misma zona, baja.',
      'Más baja no es mejor: solo ayuda si las que más salen son las de la frase.',
    ],
  },
  intentos: {
    mono: { esp: 'chimpance', anim: 'pantalla#1', variar: true },
    titulo: 'Intentos',
    corto: 'Cuántas veces ya pudo haber salido la frase en la pantalla.',
    puntos: () => [
      'Cada letra nueva cierra un intento: las últimas letras, tantas como tiene la frase.',
      'Los intentos se pisan (comparten letras), pero cuenta cada uno.',
    ],
  },
  noEscrito: {
    mono: { esp: 'chimpance', anim: 'dormir', variar: true },
    titulo: 'No escrito',
    corto: 'La chance de que, con todos los intentos que hubo, todavía no haya salido.',
    puntos: () => [
      'Empieza en 1 (seguro que no) y baja de a poquito con cada intento.',
      'Con la frase tan difícil, sigue pegado a 1 por muchísimo tiempo.',
    ],
  },
  ritmo: {
    mono: { esp: 'mandril', anim: 'teclear', variar: true },
    titulo: 'Ritmo',
    corto: 'Cuántas letras por segundo teclea la sala entera.',
    puntos: () => [
      'Con 1x, cada mono aprieta más o menos una tecla por segundo.',
      'La banana lo sube; dormir o comer lo baja un rato.',
      '«Medido» es lo que salió en los últimos segundos: se mueve por el azar.',
    ],
  },
  modificadores: {
    mono: { esp: 'chimpance', anim: 'comer', variar: true },
    titulo: 'Modificadores',
    corto: 'Lo que hoy cambia cómo teclea algún mono: banana, molestarlo, el jefe cerca, un evento.',
    puntos: () => [
      'Unos cambian la velocidad (la banana, ×2).',
      'Otros cambian qué teclas aprieta (molestarlo: aporrea una zona).',
      'Duran un rato y se van solos.',
    ],
  },
  probFrase: {
    mono: { esp: 'chimpance', anim: 'atento', variar: true },
    titulo: 'P de la frase',
    corto: 'La chance de que un intento salga justo la frase.',
    puntos: () => [
      `Con las teclas parejas: 1 en ${N} por letra, multiplicado por cada letra de la frase.`,
      'Si una letra de la frase sale más seguido, P sube; si alguna no sale nunca, P es 0.',
    ],
  },
  borrador: {
    mono: { esp: 'chimpance', anim: 'tirar#bollo', variar: true },
    titulo: 'Borrador',
    corto: 'Empezar la granja de nuevo, pero más fuerte que la vez anterior.',
    puntos: p => [
      '<b>Perdés</b> la plata, las bananas, los monos, los capataces, los mayordomos y los virreyes.',
      '<b>Te quedás</b> con lo escrito, los logros, los famosos, los objetos del Quijote, los adornos, 1 de <b>tinta</b> y una <b>carta</b>.',
      `Con la tinta comprás mejoras que duran hasta publicar. Además teclean ×${coma(String(G.releerDe(p)))} por cada letra de la primera línea ya escrita.`,
      'Conviene cuando la granja ya crece muy lento. Cada borrador te pide ganar 10 veces más que el anterior.',
    ],
    ahora: p => `Llevás ${p.borradores.length} ${p.borradores.length === 1 ? 'borrador tirado' : 'borradores tirados'} y ${fmtCorto(p.tinta)} de tinta. Si lo tirás ahora, por las letras ya escritas teclean ×${coma(Math.pow(G.releerDe(p), Math.max(p.releidas || 0, Math.min(G.L, p.mejor))).toFixed(2))}.`,
  },
};
// El sueldo de cada mono y reclutador, en su «?», igual para todos (pedido del usuario, 2026-12-11): el último renglón.
for (const k of ['chimpance', 'mandril', 'capuchino', 'macaco', 'macacoPalabras', 'aullador', 'orangutan', 'capataz', 'capatazP', 'gerente', 'virrey']) {
  const a = AYUDAS[k]; if (!a) continue;
  const porSeg = () => M.TIPOS[k === 'macacoPalabras' ? 'macaco' : k]?.sueldo ?? G.CONF[k].sueldo, antes = a.puntos;
  a.puntos = p => [...antes(p), `Sueldo: <b>${fmtCorto(porSeg() * G.CONF.jornal)}</b> maravedís cada ${G.CONF.jornal / 60} minutos.`];
}

// Una ficha por maravilla (se abre tocándola en la sala o en Colección): qué hace, de dónde sale y su gag.
for (const [id, m] of Object.entries(MARAVILLA)) AYUDAS['m_' + id] = {
  mono: { esp: 'chimpance', anim: 'atento', variar: true }, titulo: m.nombre, corto: m.corto,
  puntos: () => [...m.puntos(), `<i>${m.gag}</i> (${m.cap})`],
  ahora: p => (!G.tieneMaravilla(p, id) ? 'Todavía no lo tenés. Lo podés elegir cuando publiques una edición.'
    : id === 'clavileno' ? (G.vueloFalta(p) > 0 ? `Está descansando. Le faltan ${fmtDur(G.vueloFalta(p))}.` : 'Ya descansó. Tocalo en la sala para usarlo.') + (p.vuelos ? ` Lo usaste ${p.vuelos === 1 ? '1 vez' : `${fmtNum(p.vuelos)} veces`}.` : '')
    : id === 'molino' ? `Lleva agarradas ${fmtNum(p.atajadas || 0)} bananas.` : id === 'cabeza' ? (p.cabezaOff ? 'Está apagada.' : 'Está prendida.') : 'Ya lo tenés en la sala.'),
};
// El cuerpo del panfleto en HTML (la frase, los puntos y el recuadro «Ahora»). Sin p, sin recuadro.
export function cuerpo(id, p) {
  const a = AYUDAS[id]; if (!a) return '';
  const ahora = p && a.ahora ? `<p class="ahora"><b>Ahora</b> ${a.ahora(p)}</p>` : '';
  return `<p class="corto">${a.corto}</p><ul class="puntos">${a.puntos(p).map(x => `<li>${x}</li>`).join('')}</ul>${ahora}`;
}

// Abre el panfleto `id` (o el cartel de primera vez con ese id, de nuevo). p: la partida, para el recuadro «Ahora».
export function mostrarAyuda(id, p, extra = '') { // extra: HTML al final (la tarjeta de la tienda: qué cambia si comprás)
  const a = AYUDAS[id];
  if (!a) return CARTELES[id] ? mostrarCartel(id, { forzar: true }) : false;
  return !!abrirPergamino({ titulo: a.titulo, html: cuerpo(id, p) + extra, globo: null, boton: 'Entendido', clase: 'panfleto', demora: 450, mono: a.mono });
}
// El botón: <button class="ayuda" data-ayuda="id">?</button> (juego.js escucha los clics de todos).
export const botonAyuda = (id, que = '') => `<button type="button" class="ayuda" data-ayuda="${id}" aria-label="Qué es${que ? ' ' + que : ''}">?</button>`;
