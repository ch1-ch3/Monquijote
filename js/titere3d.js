// Mono "títere" en 3D simple, visto desde arriba (como la imagen de referencia: escritorios largos que van hacia el
// fondo, monos sentados a los dos lados). Cada parte es una cápsula, un elipsoide o una caja; se proyecta con una
// cámara inclinada y se rasteriza píxel por píxel con profundidad (lo de adelante tapa a lo de atrás solo), luz de
// arriba a la izquierda en 3 tonos y contorno de 1 píxel. Las poses son las mismas de titere.js (mismos números).
import { ESPECIES as ESP2 } from './titere.js';
// Detalles propios de cada especie que solo usa el títere 3D (se suman a los de titere.js):
// mechones: pelos sueltos en la cabeza [desde (adelante, abajo, costado), hasta (...), radio] en ejes de la cabeza
// barbita: mechón claro en el mentón · melena: aro de pelo que enmarca la cara · copete: cresta baja en el medio del gorro
// trasero: callosidad de color · garganta: buche que se infla al abrir la boca
// flecos: pelo largo que cuelga de los brazos · caraF: cuánto sale la cara del cráneo (cara chata y grande del orangután)
// cara/hocico acá pisan los colores de titere.js solo en 3D (más claros, para que se lea la cara a este tamaño)
const EXTRA = {
  // Del arte de Gemini (Arte/, la banana en 6 especies): cabeza lisa y redonda (sin mechones parados arriba, que a este
  // tamaño se leían como un cuerno), orejas grandes y claras, macaco pardo oliva, aullador negro con reflejos rojizos.
  chimpance: { barbita: '#ece6da', orejaR: 2.7, oreja: '#d29a7e', mechones: [[-3.6, -2.6, 1.4, -5.4, -3.4, 2.2, 0.5]] },
  capuchino: { copete: true, orejaR: 1.8, mechones: [[-3.8, -1.6, 2.6, -5.4, -1.6, 3.6, 0.5]] },
  macaco: { melena: '#a8987a', pelo: '#86765a', mejilla: '#9a8a6c', orejaR: 2.0, oreja: '#e29a8a', mechones: [[-3.4, -3.4, 1.4, -5, -3.6, 2, 0.6]] },
  mandril: { trasero: '#7d5fd0', pelo: '#77724e', mechones: [[-3.8, -3, 0, -5.4, -3.8, 0, 0.6]] },
  aullador: { garganta: true, cara: '#6a5651', hocico: '#7a6560', lomo: '#8a3418', mechones: [[-3.4, -3.2, -1, -5, -3.6, -1.8, 0.5]] },
  orangutan: { flecos: true, caraF: 1, cara: '#8a6450', hocico: '#a07b65', mejillas: '#6e5040', mechones: [[-1.4, -5, -1.4, -2.4, -6.2, -1.9, 0.65], [-0.8, -5, 0, -1.8, -6.7, 0.0, 0.7], [-1.4, -5, 1.4, -2.4, -6.2, 1.9, 0.65]] }
};
export const ESPECIES = Object.fromEntries(Object.entries(ESP2).map(([k, e]) => [k, { ...e, ...EXTRA[k] }]));
// El jefe: un chimpancé (sin la barbita) de traje oscuro a rayas finas, camisa blanca, corbata roja y zapatos negros,
// como el arte anterior. Se pide con puesto('jefe', ...) o con jefe(); sus poses son JPOSES.
export const JEFE = { ...ESPECIES.chimpance, nombre: 'Jefe', barbita: null, mechones: [[-2.4, -4.6, 0, -4.4, -4.2, 0, 1.1]], traje: '#323b58', traje2: '#232a40', camisa: '#eef0f2', corbata: '#cf3038',
  zapato: '#18191e', maletin: '#7a4c26' };
// Los médicos: chimpancés (sin barbita) de guardapolvo blanco abotonado sobre ropa celeste, zapatillas blancas y la cofia
// con la cruz roja (adelante; atrás, en la espalda del guardapolvo, otra cruz para cuando se los ve de espaldas).
export const MEDICO = { ...ESPECIES.chimpance, nombre: 'Médico', barbita: null, traje: '#eef0f0', traje2: '#cdd3db', camisa: '#86c3df', corbata: null,
  zapato: '#e3e6ea', boton: '#9aa6b4', sinRayas: true, cofia: true };
const CRUZ = '#d8312a';
// El barrendero (pedido del usuario, 2026-12-05): un capuchino de enterito azul de servicio (cierre adelante, bolsillo
// en el pecho, franjas reflectivas en brazos y piernas), remera blanca asomando en el cuello, botines negros y gorra azul
// con visera. Se pide con puesto('barrendero', ...); poses: 'bcaminar' (camina con la escoba) y 'barrer'.
export const BARRENDERO = { ...ESPECIES.capuchino, nombre: 'Barrendero', gorro: null, copete: null, pecho: null, mechones: [],
  traje: '#22529a', traje2: '#1b427d', camisa: '#f1f3f5', corbata: null, zapato: '#1d1e24', boton: '#c9d1dc', sinRayas: true,
  enterizo: true, gorra: '#1b427d', visera: '#143260', franja: '#d6ac24', colaSuave: true };
const PAJA = '#dcb25c', PAJA2 = '#b98a36', PALO = '#b5793d', ATADO = '#c8352d';
// F18b (DISENO §10.1): los reclutadores de la granja, derivados del jefe (chimpancés sin barbita, de pie). v3 (pedido
// del usuario): una escalera de mando, no oficios sueltos. Capataz, mayordomo y virrey llevan el mismo uniforme (casaca
// larga y tricornio), con grados que suben: color, dorado, pluma y altura (escala). pantalon: color de las piernas (si
// no, el de traje2). Poses: ccaminar/anota, mcaminar/mparado, vcaminar/vparado.
// - Capataz: casaca marrón lisa, sin nada dorado; tricornio negro simple; vara de madera; botas.
export const CAPATAZ = { ...JEFE, nombre: 'Capataz', traje: '#8b6a44', traje2: '#6c5133', camisa: '#ece6d6', corbata: null, pantalon: '#3a2e26',
  zapato: '#141416', botas: true, boton: '#4a3220', sinRayas: true, casaca: true, tricornio: '#1e1d24', escala: 1.04 };
// - Mayordomo: casaca azul noche con galón dorado en puños y solapa y botones dorados; chaleco claro; tricornio negro
//   con borde dorado, sin pluma; bastón con puño dorado; botas.
export const MAYORDOMO = { ...JEFE, nombre: 'Mayordomo', traje: '#1f2d57', traje2: '#162142', camisa: '#e9dfc2', corbata: null, pantalon: '#1a1f33',
  zapato: '#141416', botas: true, boton: '#e2b843', sinRayas: true, casaca: true, galon: '#e4b63c', solapa: true, punos: true,
  tricornio: '#1e1d24', escala: 1.08 };
// - Virrey: casaca roja larga con charreteras doradas, banda azul cruzada, chorrera blanca, calzas claras con botas,
//   tricornio negro con galón dorado y pluma blanca, y bastón.
export const VIRREY = { ...JEFE, nombre: 'Virrey', escala: 1.12, traje: '#b3262d', traje2: '#8a1b22', camisa: '#f6f2e6', corbata: null, pantalon: '#ece3cc',
  zapato: '#141416', botas: true, boton: '#e2b843', sinRayas: true, charreteras: '#e4b63c', banda: '#2f62b4', chorrera: true, casaca: true,
  tricornio: '#1e1d24', galon: '#e4b63c', pluma: '#f6f3ea' };
// - Guardia del virrey (la comitiva, F18b): casaca roja sin dorado con peto de acero, morrión con cresta y alabarda.
export const GUARDIA = { ...JEFE, nombre: 'Guardia', escala: 1.06, traje: '#9b2128', traje2: '#761820', camisa: '#e9e3d6', corbata: null, pantalon: '#2a2a33',
  zapato: '#141416', botas: true, boton: '#8b8f98', sinRayas: true, casaca: true, peto: '#aeb7c2', morrion: '#b8c1cc' };
// Los famosos (2026-12-16, pedido del usuario: easter eggs que se consiguen y quedan para siempre). Todos de pie y sin
// ropa (son monos), cada uno con lo que lo distingue a este tamaño; mismas piezas que las especies de la sala.
// - King Kong: gorila gigante (×1,9), negro, cara gris oscura, pecho gris y la cresta arriba; sin cola.
// (2026-12-25) gorila de verdad: espalda ancha, brazos largos, piernas cortas, la cresta y el arco de las cejas; la cara
// salía hundida en el cráneo (caraF la trae adelante).
export const KONG = { ...ESPECIES.chimpance, nombre: 'King Kong', pelo: '#2b2729', cara: '#6a6470', hocico: '#7b7582', oreja: '#4a4550', mano: '#4a4550',
  barbita: null, orejaR: 1.2, orejaZ: 1.0, hocicoL: 2.4, R: 5.9, caraF: 1.3, caraG: 1.12, sinCola: true, escala: 1.9, grueso: 1.35, mechones: [],
  gorila: true, pectoral: '#5f5966', lomoG: '#8d8893', cresta: true, piernas: 0.78, brazos: 1.16, ojoBlanco: '#f2d9a0' };
// - César: chimpancé de pelo oscuro, mirada seria y (por el otro César) una corona de laurel.
// (2026-12-16, pedido del usuario: que se reconozca al toque) sin la corona de laurel (no es el de Roma): la pintura de
// guerra blanca en la frente y las mejillas, como en las películas.
// (2026-12-17, pedido del usuario: «la pintura de batalla como en la foto») cara gris clara y una raya roja de la frente
// a la nariz; quedan las marcas blancas en las mejillas.
// (2026-12-17, pedido del usuario, con una foto de referencia) pelo gris carbón largo que le enmarca la cara (patillas y
// barba), cara gris con el ceño siempre fruncido y ojos verdosos; solo la raya roja (sin la pintura blanca).
export const CESAR = { ...ESPECIES.chimpance, nombre: 'César', pelo: '#2b2b30', cara: '#8e8984', hocico: '#9c9792', oreja: '#6a6662', barbita: null, pinturaR: '#a8332a', escala: 1.1,
  mechones: [], mano: '#5c5856', melena: '#3b3a40', barba: '#46454b', ojoBlanco: '#a9b892', serio: true, metralleta: true }; // (2026-12-17) con su metralleta
// - Mono: langur dorado de cara negra, cola larga y parada (el maestro de kung fu).
// (2026-12-16) cara clara, como el de la película, no negra
// (2026-12-25, mirando al de la película) antifaz y hocico oscuros con los cachetes crema, ojos celestes, muñequeras,
// pantalón marrón con faja dorada, vendas en las canillas y manos y pies negros.
export const MONO = { ...ESPECIES.chimpance, nombre: 'Mono', pelo: '#d3a552', cara: '#f0dcae', hocico: '#4a434a', oreja: '#c9a160', mano: '#37323a',
  barbita: null, orejaR: 1.3, hocicoL: 1.9, R: 5.8, caraF: 0.9, caraG: 1.15, cola: 'arriba', palo: '#8a5a2b', mechones: [[-1.6, -5.2, 0, -0.4, -6.4, 0, 0.8]],
  antifaz: '#4a434a', ceja: '#1d181d', ojoBlanco: '#a8e0f4', ojoG: 1.3, cachetes: '#f0dcae', pecho: '#ecd3a0', pantalon: '#6b3826', faja: '#d9a62e', vendas: '#e6d9b8', munequeras: '#4a2a1c' };
// - Jorge el Curioso: monito marrón chico (×0,85), cara clara y grande, orejas grandes; sin cola.
// (2026-12-16, pedido del usuario: «es más chico en la realidad») bastante más chico que los demás (×0,62) y con la
// cabeza grande de monito de dibujito, la cara clara que le llega hasta arriba de los ojos y orejas redondas.
// (2026-12-25, pedido del usuario: «desproporcionado») cuerpo de nene como en el dibujo (nene: cuánto se achica el alto del
// cuerpo sin tocar la cabeza): cabeza grande, torso corto con pancita, piernas cortas, manos y pies grandes; mochila amarilla.
export const JORGE = { ...ESPECIES.chimpance, nombre: 'Jorge el Curioso', pelo: '#7d4a2a', cara: '#f4d3a6', hocico: '#f8dfb8', oreja: '#efc89a', mano: '#f4d3a6',
  barbita: null, orejaR: 2.3, orejaZ: 1.06, orejaX: -0.4, hocicoL: 1.9, R: 6.9, caraF: 1.5, caraG: 1.14, sinCola: true, escala: 0.78, mechones: [], sombrero: '#f6d13a', mochila: '#f2c22e',
  nene: 0.66, piernas2: 0.7, brazos: 0.86, manoR: 1.25, ojoG: 1.15, sonrisaL: true };
// (2026-12-17, pedido del usuario) el sombrero amarillo grande, con la cinta negra; caraF: con la cabeza tan grande, la
// cara quedaba adentro del cráneo y de frente se veía todo marrón.
// - El mono adivino de Maese Pedro (Quijote, II, 25): capuchino con un gorro rojo de feria.
// (2026-12-25) el gorro rojo no decía «adivino»: turbante violeta con su joya y pluma, chaleco, y la bola de cristal.
// Como en el libro: «grande y sin cola, con las posaderas de fieltro».
export const ADIVINO = { ...ESPECIES.capuchino, nombre: 'Mono adivino', gorro: null, copete: false, sinCola: true, trasero: '#b98a5c', turbante: '#6a3fb0', chaleco: '#b8302a', chalecoB: '#f2cf3a', escala: 0.95 };
// Los nuevos (2026-12-16, pedido del usuario), con lo que los hace reconocibles a este tamaño:
// - Donkey Kong: gorila marrón con el mechón arriba y su corbata roja con las iniciales.
// (2026-12-25) mismo cuerpo de gorila, con el pecho claro, el jopo y la corbata más ancha con su marca amarilla.
export const DK = { ...ESPECIES.chimpance, nombre: 'Donkey Kong', pelo: '#7a3f1c', cara: '#e7b884', hocico: '#f0ca9a', oreja: '#e7b884', mano: '#eec08c',
  barbita: null, orejaR: 1.7, orejaZ: 1.02, hocicoL: 2.5, R: 5.9, caraF: 1.4, caraG: 1.15, sinCola: true, escala: 1.5, grueso: 1.3, corbataSola: '#d42a2a',
  gorila: true, pectoral: '#eec08c', ojoG: 1.35, piernas: 0.78, brazos: 1.16, mechones: [[-0.6, -5.2, 0, 1.4, -7.6, 0, 1.3], [1.4, -7.6, 0, -0.4, -8.7, 0, 0.8]] };
// - Rafiki: mandril viejo, canoso, de barba larga y blanca, con su vara de calabazas.
// (2026-12-25) la cara salía tapada por la melena: más adelante, con cejas blancas y la barba larga en punta.
// (2026-12-25, mirando al de la película) la franja roja de la nariz entre los cachetes azules, ojos amarillos, la melena
// blanca que cae alrededor de la cara, la barba larga, la panza clara, manos y pies rojizos y la vara con calabazas.
export const RAFIKI = { ...ESPECIES.mandril, nombre: 'Rafiki', pelo: '#66716f', cara: '#3f7ed0', hocico: '#4b8bdc', hocicoClaro: '#9cc8f2', nariz: '#dd2f2a', narizR: 1.35, mano: '#a8503a', barba: '#f6f3ea',
  melena: '#f6f3ea', melenaL: '#f6f3ea', ceja: '#23405f', barbaLarga: '#f6f3ea', caraF: 1.1, pecho: '#d8d4c8', vara: true, cola: 'arriba', mejillas: null, mejilla: null, barbita: null, lomo: null,
  ojoBlanco: '#ffe04a', ojoG: 1.2, mechones: [] };
// - Mojo Jojo: mono verde de capa violeta y el casco blanco con el cerebro al aire.
// (2026-12-17, pedido del usuario, con la imagen de referencia) bajito y ancho, de cabeza grande; la cara verde lima con
// la melena negra que la enmarca y los ojos rosados; el traje azul índigo con las hombreras en punta, la pechera blanca,
// guantes y botas blancos; la capa violeta de cuello alto; el casco blanco alto con rayas violetas onduladas y la banda
// gris con lunares.
export const MOJO = { ...ESPECIES.chimpance, nombre: 'Mojo Jojo', pelo: '#1b1a22', cara: '#a9d84c', hocico: '#bde46c', oreja: '#a9d84c', mano: '#f4f2ee',
  barbita: null, mechones: [], melena: '#1b1a22', ojoBlanco: '#f3a9c6', R: 6.3, caraF: 1.2, caraG: 1.25, orejaR: 2.3, orejaZ: 1.28, orejaX: 0.4, guantes: true,
  traje: '#33348a', traje2: '#25266b', camisa: '#f4f2ee', corbata: null, sinRayas: true, pantalon: '#f4f2ee', zapato: '#f4f2ee', boton: '#33348a',
  hombreras: true, brazosPelo: true, sinCola: true, capa: '#8d3f8f', capa2: '#4b2a72', casco: true, escala: 0.82, grueso: 1.6, piernas: 0.72 };
// - El mono de los platillos: el juguete de cuerda que da miedo: chiquito, chaleco y fez rojos, la cara pálida con la
//   sonrisa fija y los platillos dorados.
// (2026-12-25) ojos saltones de borde rojo y sonrisa de dientes siempre, chaleco con borde amarillo, pantalón a rayas.
// (2026-12-25) ojos saltones de borde rojo, chaleco rojo con borde amarillo, pantalón a rayas y el fez. Se probó igual al
// juguete original (pelo negro, chaleco amarillo, sin fez) y el usuario prefirió esta versión: no cambiarla.
export const PLATILLOS = { ...ESPECIES.chimpance, nombre: 'Mono de los platillos', pelo: '#7a4a28', cara: '#f3e2c4', hocico: '#f7ead2', oreja: '#f3c9a4', mano: '#f3e2c4',
  barbita: null, mechones: [], R: 6.0, caraF: 1.0, caraG: 1.15, orejaR: 2.5, chaleco: '#c62f28', chalecoB: '#f2cf3a', pantalon: '#e9d9a8', rayasP: '#c62f28',
  fez: '#c62f28', saltones: '#d0342b', sonrisa: true, platillos: true, sinCola: true, escala: 0.7 };
// - El fundador: el del cuadro (js/scene.js, _retrato), un mono viejo de traje blanco, canas, bigote y chivita blancos,
//   anteojos y moñito de cordón negro (un guiño a cierto coronel de las presas fritas).
// (2026-12-25) todo era blanco sobre blanco: traje crema con sombra, pelo blanco, lentes con vidrio, bigote ancho y bastón.
export const FUNDADOR = { ...JEFE, nombre: 'El fundador', traje: '#f6f2e8', traje2: '#d5cfc0', mechones: [], camisa: '#ffffff', corbata: null, cordon: '#1a1a1a', sinRayas: true,
  pelo: '#f6f4f0', ceja: '#ffffff', barbita: '#ffffff', chiva: '#ffffff', bigote: '#ffffff', anteojos: true, caraF: 0.8, sinCola: true, bastonF: '#3b2414',
  zapato: '#2a2220', boton: '#8a7f66', escala: 1.04 };
export const FAMOSOS3D = { kong: KONG, cesar: CESAR, mono: MONO, jorge: JORGE, adivino: ADIVINO, dk: DK, rafiki: RAFIKI, mojo: MOJO, platillos: PLATILLOS, fundador: FUNDADOR };
const FIGURAS = { jefe: JEFE, medico: MEDICO, barrendero: BARRENDERO, capataz: CAPATAZ, mayordomo: MAYORDOMO, virrey: VIRREY, guardia: GUARDIA, ...FAMOSOS3D };
export const RECLUTADORES = ['capataz', 'mayordomo', 'virrey'];
const BASTON = '#3b2414';

// ---- vectores ----
const v = (x, y, z) => [x, y, z];
const ad = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sb = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mu = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const nz = a => mu(a, 1 / (Math.hypot(...a) || 1));
const Y = [0, 1, 0];

// ---- F10 (D50): cosas de la sala (sin mono): sobre las mesas de insumos y en el piso ----
// Apoyadas en la altura h (la tapa de la mesa o el piso), centradas en el origen. x: hacia el pasillo del medio, z: hacia la cámara.
const GIRO = (a) => { const c = Math.cos(a), s = Math.sin(a); return [[c, 0, -s], Y, [s, 0, c]]; }; // ejes girados en el piso
const PAPEL = '#f3f2ec', CARTON = '#b98a52', GRIS = '#cfd5dd', GRIS2 = '#9aa3b0', OSCURO = '#323a48';
export const OBJETOS3D = ['teclados#1', 'teclados#2', 'teclados#3', 'teclados#4', 'resma', 'impresora', 'rubik', 'avion', 'laptop', 'caja', 'cajas', 'tacho', 'bollos', 'fotocopiadora', 'avionPiso', 'rubikPiso', 'bolloPiso', 'matafuego', 'bananaPiso', 'hojaPiso', 'polloPiso', 'pedorroPiso'];
export function objeto(nombre, h = 0) {
  const L = [], parte = (g, c, f) => L.push({ g, c: typeof c === 'string' ? rampa(c) : c, f }), P = (x, y, z) => [x, h + y, z];
  const [base, n] = nombre.split('#');
  switch (base) {
    case 'teclados': for (let i = 0; i < +n; i++) { // pila de teclados de repuesto, cada uno un poco girado
      const [A, , Wd] = GIRO((i % 2 ? 1 : -1) * 0.07 * (i + 1)); teclado(parte, P(0, 0.45 + i * 0.86, (i % 2) * 0.4), A, Y, Wd); } break;
    case 'resma': // resma de papel con su faja, y una hoja suelta arriba
      parte('papel', PAPEL, caja(P(0, 1.3, 0), GIRO(0.1), [3, 1.3, 4.2])); parte('faja', '#6fa8dc', caja(P(0, 1.3, 0), GIRO(0.1), [3.04, 1.33, 1.1]));
      parte('hoja', PAPEL, caja(P(0.6, 2.68, 0.4), GIRO(-0.25), [3, 0.06, 4.2])); break;
    case 'impresora': // impresora de escritorio: cuerpo, tapa, bandeja de salida con una hoja, panel y luz verde
      parte('cuerpo', GRIS, caja(P(0, 2.6, 0), GIRO(0), [4.6, 2.6, 5.8])); parte('tapa', GRIS2, caja(P(-0.3, 5.45, 0), GIRO(0), [4.2, 0.25, 5.5]));
      parte('bandeja', '#8c96a3', caja(P(5.6, 1.2, 0), GIRO(0), [1.4, 0.18, 4.4])); parte('hoja', PAPEL, caja(P(5.4, 1.55, 0.3), GIRO(0.08), [1.9, 0.06, 3.6]));
      parte('ranura', OSCURO, caja(P(4.62, 2.5, 0), GIRO(0), [0.04, 0.3, 4.4])); parte('panel', OSCURO, caja(P(2.6, 5.75, 3.4), GIRO(0), [1.2, 0.12, 1.6]));
      parte('luz', '#4be07a', esf(P(2.6, 5.95, 1.2), 0.45)); break;
    case 'rubik': { // cubo de Rubik mezclado: cuerpo negro y 9 stickers por cara
      const E = GIRO(0.45), Cc = P(0, 1.45, 0), col = ['#f4f4f0', '#d63a32', '#2f63d6', '#2fae5c', '#f2d23a', '#f08a2a'];
      parte('cubo', '#1b1d24', caja(Cc, E, [1.45, 1.45, 1.45]));
      let k = 0; for (const [ax, sg] of [[1, 1], [0, 1], [2, 1], [0, -1], [2, -1]]) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const u = [0, 1, 2].filter(i => i !== ax), off = [0, 0, 0]; off[ax] = sg * 1.47; off[u[0]] = a * 0.94; off[u[1]] = b * 0.94;
        const c = ad(Cc, ad(ad(mu(E[0], off[0]), mu(E[1], off[1])), mu(E[2], off[2]))), hh = [0.41, 0.41, 0.41]; hh[ax] = 0.04;
        parte('sticker', col[Math.floor(azar(7, k++) * 6)], caja(c, E, hh));
      } break; }
    case 'avionPiso': avionPapel(parte, P(0, 0.6, 0), GIRO(0.6), 0.75); break;            // los que vuelan y quedan en el piso
    case 'rubikPiso': cuboRubik(parte, P(0, 1.45, 0), GIRO(0.3), 1.45, { semilla: 11 }); break;
    case 'matafuego': { // matafuego rojo colgado de la pared (atrás, en -x), con manguera, manómetro y su cartel
      const R = '#e0362b'; parte('soporte', OSCURO, caja(P(-2.2, 15, 0), GIRO(0), [0.35, 1.2, 1.3]));
      parte('cuerpo', R, cap(P(0, 9.6, 0), P(0, 18.4, 0), 1.9)); parte('etiqueta', '#f1e9d2', cap(P(0, 12.4, 0), P(0, 15.2, 0), 1.95));
      parte('franja', '#2c2a36', cap(P(0, 13.6, 0), P(0, 14, 0), 1.97));
      parte('valvula', '#3a3846', caja(P(0, 20.6, 0), GIRO(0), [0.7, 0.8, 0.7])); parte('palanca', '#c9cfd8', caja(P(0.9, 21.6, 0), GIRO(0), [1.4, 0.22, 0.4]));
      parte('manometro', '#f7f3e8', esf(P(0.8, 20.7, -0.7), 0.45));
      parte('manguera', '#1d1b26', cap(P(0.5, 20.4, 0.5), P(1.9, 18.6, 1.1), 0.32)); parte('manguera', '#1d1b26', cap(P(1.9, 18.6, 1.1), P(2.2, 11.6, 0.9), 0.32));
      parte('boquilla', '#3a3846', cap(P(2.2, 11.6, 0.9), P(2.3, 10.2, 0.8), 0.45));
      parte('cartel', '#d0342b', caja(P(-2.3, 27, 0), GIRO(0), [0.08, 2.4, 2])); parte('cartel', '#f7f3e8', caja(P(-2.2, 27, 0), GIRO(0), [0.06, 1.4, 0.4])); break; }
    case 'polloPiso': polloGoma(parte, P(0, 1.2, 0), GIRO(-0.5), 1); break;                     // cosas de los casilleros
    case 'pedorroPiso': almohadon(parte, P(0, 0.6, 0), GIRO(0.3)); break;
    case 'bananaPiso': { const pt = u => P(-2.6 + u * 5.2, 0.7, Math.sin(u * Math.PI) * 1.4 - 0.7);
      parte('banana', '#f3d34a', cap(pt(0.04), pt(0.5), 0.7)); parte('banana', '#f3d34a', cap(pt(0.5), pt(0.96), 0.7));
      parte('punta', '#5a3d10', esf(pt(0), 0.32)); parte('punta', '#5a3d10', esf(pt(1), 0.3)); break; }
    case 'hojaPiso': { // hoja impresa: con renglones de letras al azar
      const E = GIRO(0.35); parte('hoja', PAPEL, caja(P(0, 0.05, 0), E, [2.1, 0.05, 2.9]));
      for (let i = 0; i < 5; i++) parte('letras', '#7d8594', caja(P(0, 0.11, -2.1 + i * 0.9), E, [1.5 - (i % 2) * 0.4, 0.02, 0.14])); break; }
    case 'bolloPiso': { const d = dimsHoja(7); parte('hoja', PAPEL, caja(P(0, d.g / 2, 0), GIRO(0.4), [d.a / 2, d.g / 2, d.b / 2])); break; }
    case 'avion': { // avión de papel: dos alas en V y la quilla
      const a = 0.6, E = GIRO(a), al = 0.42;
      for (const sg of [-1, 1]) { const U2 = nz(ad(Y, mu(E[2], sg * al))), W2 = nz(cr(E[0], U2)); parte('ala', PAPEL, caja(ad(P(0, 1.1, 0), mu(E[2], sg * 1.1)), [E[0], U2, W2], [3.3, 0.05, 1.1])); }
      parte('quilla', PAPEL, caja(P(0, 0.55, 0), E, [3, 0.5, 0.06])); break; }
    case 'laptop': { // notebook abierta, la pantalla (verde, como las de la sala) mira al pasillo
      const a = 0.28, Ut = [-Math.sin(a), Math.cos(a), 0], At = [Math.cos(a), Math.sin(a), 0];
      parte('base', '#5b6472', caja(P(0, 0.3, 0), GIRO(0), [3.2, 0.3, 4.4])); parte('teclas', OSCURO, caja(P(0.4, 0.62, 0), GIRO(0), [1.8, 0.04, 3.6]));
      parte('tapa', '#5b6472', caja(P(-3 - Math.sin(a) * 3, 0.6 + Math.cos(a) * 3, 0), [At, Ut, [0, 0, 1]], [0.2, 3, 4.4]));
      parte('pantalla', '#6fae8a', caja(P(-2.8 - Math.sin(a) * 3, 0.6 + Math.cos(a) * 3.1, 0), [At, Ut, [0, 0, 1]], [0.05, 2.6, 4])); break; }
    case 'caja': { // caja de cartón con cinta, abierta arriba y un teclado asomando
      parte('caja', CARTON, caja(P(0, 4, 0), GIRO(0.15), [5, 4, 6.4])); parte('cinta', '#d8c28a', caja(P(0, 4, 0), GIRO(0.15), [5.04, 4.04, 1]));
      const E = GIRO(0.15), A2 = nz(ad(E[0], [0, 0.9, 0])); teclado(parte, ad(P(0, 8.6, 1.2), mu(E[0], 0.6)), A2, nz(cr(E[2], A2)), E[2]); break; }
    case 'cajas': // cajas apiladas
      parte('caja', CARTON, caja(P(0, 4, 0), GIRO(0.1), [5.4, 4, 6.4])); parte('cinta', '#d8c28a', caja(P(0, 8.04, 0), GIRO(0.1), [5.44, 0.05, 1]));
      parte('caja2', '#a87a46', caja(P(0.6, 10.6, -0.4), GIRO(-0.2), [4.2, 2.6, 5])); parte('caja3', CARTON, caja(P(4, 3, 9), GIRO(0.5), [3, 3, 3])); break;
    case 'tacho': // tacho de basura lleno de bollos de papel
      parte('tacho', '#6b7787', caja(P(0, 4.4, 0), GIRO(0.3), [3.2, 4.4, 3.2])); parte('borde', '#4d5664', caja(P(0, 8.9, 0), GIRO(0.3), [3.4, 0.25, 3.4]));
      for (const [x, y, z, r] of [[-1, 9.6, 0.6, 1.5], [1.2, 9.9, -0.4, 1.4], [0.2, 10.9, -0.2, 1.3], [-0.6, 9.4, -1.6, 1.2]]) parte('bollo', PAPEL, esf(P(x, y, z), r)); break;
    case 'bollos': for (const [x, z, r] of [[0, 0, 1.2], [3.4, 2, 1.05], [-2.6, 3.6, 1.15]]) parte('bollo', PAPEL, esf(P(x, r * 0.9, z), r)); break;
    case 'fotocopiadora': // fotocopiadora grande de piso
      parte('cuerpo', '#d7dbe2', caja(P(0, 8.6, 0), GIRO(0), [7.6, 8.6, 10])); parte('tapa', GRIS2, caja(P(-0.4, 17.6, 0), GIRO(0), [7.2, 0.45, 9.6]));
      parte('panel', OSCURO, caja(P(4.6, 18.2, 5.6), GIRO(0), [2.4, 0.2, 3.2])); parte('luz', '#4be07a', esf(P(4.6, 18.5, 2), 0.5));
      for (const y of [3.2, 7.4, 11.6]) parte('cajon', GRIS2, caja(P(7.62, y, 0), GIRO(0), [0.05, 1.7, 9.2]));
      parte('bandeja', '#8c96a3', caja(P(9.2, 13.4, 0), GIRO(0), [1.6, 0.2, 6.6])); parte('hoja', PAPEL, caja(P(9.1, 13.75, 0.4), GIRO(0.06), [1.7, 0.06, 4.6])); break;
    case 'casilleros': { // n: qué puerta está abierta (0 = ninguna). Girada para que las puertas se vean desde el pasillo
      const i0 = L.length; casilleros(parte, P, +n);
      const c = Math.cos(0.75), s = Math.sin(0.75), rot = q => [q[0] * c - q[2] * s, q[1], q[0] * s + q[2] * c];
      for (const { f } of L.slice(i0)) { for (const k of ['c', 'a', 'b']) if (f[k]) f[k] = rot(f[k]); if (f.e) f.e = f.e.map(rot); }
      break;
    }
  }
  return L;
}
// Fila de 3 casilleros de chapa contra la pared del costado, con el frente hacia el pasillo (+x): donde los monos
// guardan sus cosas. abierta = 1..3: esa puerta está abierta (bisagra atrás) y se ve lo que hay adentro.
const LOCKER = '#6f93b4', LOCKER2 = '#5d7f9e';
function casilleros(parte, P, abierta, giro = 1.25) {
  // hueca por dentro (fondo, costados y divisiones) para que se vea lo guardado en la que está abierta
  parte('fondo', LOCKER2, caja(P(-3.3, 13.4, 0), GIRO(0), [0.3, 13.4, 9.6]));
  for (const z of [-9.45, -3.15, 3.15, 9.45]) parte('lado', LOCKER2, caja(P(0, 13.4, z), GIRO(0), [3.6, 13.4, 0.15]));
  parte('techo', '#8fb0cc', caja(P(0.1, 26.9, 0), GIRO(0), [3.8, 0.25, 9.8]));
  parte('zocalo', OSCURO, caja(P(0.2, 0.9, 0), GIRO(0), [3.6, 0.9, 9.6]));
  for (let i = 0; i < 3; i++) {
    const zc = -6.3 + i * 6.3;
    if (abierta === i + 1) { // estante, una banana guardada, una taza, una toalla colgada y la puerta abierta
      parte('hueco', '#262a36', caja(P(-2.95, 13.8, zc), GIRO(0), [0.05, 12, 2.95]));
      for (const d of [-1, 1]) parte('hueco', '#343a4c', caja(P(0, 13.8, zc + d * 2.95), GIRO(0), [3.55, 12, 0.04]));
      parte('estante', GRIS2, caja(P(0.4, 19.2, zc), GIRO(0), [3.2, 0.18, 2.9]));
      const pt = t => P(0.6 + Math.sin(t * Math.PI) * 1.2, 20, zc - 1.9 + t * 3.8);
      parte('banana', '#f3d34a', cap(pt(0.08), pt(0.5), 0.6)); parte('banana', '#f3d34a', cap(pt(0.5), pt(0.92), 0.6)); parte('banana', '#5a3d10', esf(pt(0.02), 0.32));
      parte('taza', '#d0342b', caja(P(-1.4, 20.3, zc + 1.4), GIRO(0.4), [0.7, 0.9, 0.7]));
      parte('toalla', '#e9e2cf', caja(P(-1.6, 13.4, zc - 0.3), GIRO(0.1), [0.25, 4.4, 1.8])); parte('toalla', '#cf3038', caja(P(-1.58, 10.1, zc - 0.3), GIRO(0.1), [0.27, 0.45, 1.82]));
      const [A, , Wd] = GIRO(giro), bis = [3.75, zc + 2.95], c = [bis[0] + 2.85 * Wd[0], bis[1] + 2.85 * Wd[2]];
      parte('puerta', LOCKER, caja(P(c[0], 13.8, c[1]), GIRO(giro), [0.1, 12.2, 2.85]));
      for (const y of [22.6, 23.6, 24.6]) parte('rejilla', OSCURO, caja(P(c[0] + 0.12 * A[0], y, c[1] + 0.12 * A[2]), GIRO(giro), [0.03, 0.2, 1.8]));
      continue;
    }
    parte('puerta', LOCKER, caja(P(3.66, 13.8, zc), GIRO(0), [0.08, 12.2, 2.85]));
    for (const y of [22.6, 23.6, 24.6]) parte('rejilla', OSCURO, caja(P(3.76, y, zc), GIRO(0), [0.03, 0.2, 1.8]));
    parte('chapita', '#f1e9d2', caja(P(3.76, 19.6, zc), GIRO(0), [0.03, 0.55, 1]));
    parte('manija', '#d7dbe2', caja(P(3.9, 13.2, zc + 2), GIRO(0), [0.18, 1.1, 0.3]));
  }
}
// ---- cámara: inclinada PITCH grados hacia abajo, mirando hacia el fondo (-z) ----
// yaw: giro de la cámara (grados); con la mesa a la izquierda del pasillo se mira un poco desde la derecha y al revés,
// como haría la perspectiva real desde el centro de la sala.
export const CAM = { pitch: 30, yaw: 0 };
function camara() {
  const p = CAM.pitch * Math.PI / 180, y = CAM.yaw * Math.PI / 180;
  const R = [Math.cos(y), 0, -Math.sin(y)], B = [Math.sin(y), 0, Math.cos(y)]; // B: hacia la cámara en el piso
  return { R, U: ad(mu(Y, Math.cos(p)), mu(B, -Math.sin(p))), D: ad(mu(Y, -Math.sin(p)), mu(B, -Math.cos(p))) };
}
const LUZ = nz([-0.5, 0.85, 0.55]);

// ---- colores ----
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
function rampa(c, sombra = [24, 16, 40]) {
  c = typeof c === 'string' ? hx(c) : c;
  return { borde: mix(c, sombra, 0.75), osc: mix(c, sombra, 0.32), base: c, luz: mix(c, [255, 246, 226], 0.22) };
}

// ---- formas ----
// cápsula (a, b, r) · elipsoide (c, ejes [e1,e2,e3], radios [r1,r2,r3]) · caja (c, ejes, medios [h1,h2,h3])
const cap = (a, b, r) => ({ t: 'cap', a, b, r });
const esf = (c, r) => ({ t: 'eli', c, e: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], r: [r, r, r] });
const eli = (c, e, r) => ({ t: 'eli', c, e, r });
const caja = (c, e, h) => ({ t: 'caja', c, e, h });
const cil = (a, b, r) => ({ t: 'cil', a, b, r }); // (2026-12-17) cilindro de tapas planas (el casco de Mojo)

function choque(f, O, D) { // devuelve { t, n } o null
  if (f.t === 'cil') { // cilindro con tapas planas (iq)
    const ba = sb(f.b, f.a), oc = sb(O, f.a), baba = dt(ba, ba), bard = dt(ba, D), baoc = dt(ba, oc);
    const k2 = baba - bard * bard, k1 = baba * dt(oc, D) - baoc * bard, k0 = baba * dt(oc, oc) - baoc * baoc - f.r * f.r * baba;
    let h = k1 * k1 - k2 * k0; if (h < 0) return null; h = Math.sqrt(h);
    let t = (-k1 - h) / (k2 || 1e-9); const y = baoc + t * bard;
    if (y > 0 && y < baba) return { t, n: nz(sb(ad(oc, mu(D, t)), mu(ba, y / baba))) };
    t = ((y < 0 ? 0 : baba) - baoc) / (bard || 1e-9);
    if (Math.abs(k1 + k2 * t) < h) return { t, n: nz(mu(ba, y < 0 ? -1 : 1)) };
    return null;
  }
  if (f.t === 'cap') {
    const u = sb(f.b, f.a), w = sb(O, f.a), c = dt(u, u) || 1e-9, b = dt(D, u), d = dt(D, w), e = dt(u, w);
    const den = c - b * b; let tc = den > 1e-9 ? (e - b * d) / den : 0; tc = Math.max(0, Math.min(1, tc));
    const Q = ad(f.a, mu(u, tc)), tq = dt(sb(Q, O), D), P = ad(O, mu(D, tq)), d2 = dt(sb(P, Q), sb(P, Q));
    if (d2 > f.r * f.r) return null;
    const t = tq - Math.sqrt(f.r * f.r - d2), H = ad(O, mu(D, t));
    return { t, n: nz(sb(H, Q)) };
  }
  if (f.t === 'eli') {
    const w = sb(O, f.c), o = f.e.map((e, i) => dt(w, e) / f.r[i]), dl = f.e.map((e, i) => dt(D, e) / f.r[i]);
    const A = dt(dl, dl), B = 2 * dt(o, dl), C = dt(o, o) - 1, disc = B * B - 4 * A * C;
    if (disc < 0) return null;
    const t = (-B - Math.sqrt(disc)) / (2 * A), nl = ad(o, mu(dl, t));
    return { t, n: nz(f.e.reduce((s, e, i) => ad(s, mu(e, nl[i] / f.r[i])), [0, 0, 0])) };
  }
  // caja orientada
  const w = sb(O, f.c); let t0 = -1e9, t1 = 1e9, n = null;
  for (let i = 0; i < 3; i++) {
    const o = dt(w, f.e[i]), dd = dt(D, f.e[i]), h = f.h[i];
    if (Math.abs(dd) < 1e-9) { if (o < -h || o > h) return null; continue; }
    let a = (-h - o) / dd, b = (h - o) / dd, s = -1; if (a > b) { [a, b] = [b, a]; s = 1; }
    if (a > t0) { t0 = a; n = mu(f.e[i], s); } if (b < t1) t1 = b; if (t0 > t1) return null;
  }
  return { t: t0, n };
}
// caja que entra en la pantalla: proyección de sus puntos (para no recorrer toda la celda con cada parte)
function cajaPantalla(f, cam) {
  let pts;
  if (f.t === 'cap' || f.t === 'cil') { const r = f.r; pts = [f.a, f.b].flatMap(p => [ad(p, [r, r, r]), ad(p, [-r, -r, -r]), ad(p, [r, -r, r]), ad(p, [-r, r, -r]), ad(p, [r, r, -r]), ad(p, [-r, -r, r])]); }
  else if (f.t === 'eli') { const m = Math.max(...f.r); pts = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => ad(f.c, [a * m, b * m, c * m])))); }
  else pts = [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => ad(ad(ad(f.c, mu(f.e[0], a * f.h[0])), mu(f.e[1], b * f.h[1])), mu(f.e[2], c * f.h[2])))));
  const xs = pts.map(p => dt(p, cam.R)), ys = pts.map(p => -dt(p, cam.U));
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

// ---- poses (mismos números que titere.js: x hacia adelante, y hacia abajo; acá se pasan a 3D) ----
export const POSES = ['teclear', 'parado', 'atento', 'comer', 'gritar', 'enojado', 'dormir', 'estirarse', 'aplaudir', 'pantalla', 'romper', 'roto', 'caminar', 'caido', 'vacio', 'tirarAtras', 'tirar', 'doblar', 'forcejear', 'rubik', 'rubikArmado', 'pollo', 'desmayo', 'acostado', 'camilla', 'susto'];
const BRAZO = [7.5, 7.3];
// Poses que hacen todos los monos a la vez (aplaudir, gritar) tienen varios estilos, para que no se vean todos iguales.
// Se pide con 'aplaudir#2' o con la opción { estilo: 2 } de puesto().
export const ESTILOS = { aplaudir: 4, gritar: 4, pantalla: 3, jcomer: 2 };
// Poses del jefe (de pie, sin silla ni mesa). La dirección (de frente, de espaldas, de costado) la da jefe(..., { dir }).
export const JPOSES = ['jcaminar', 'jparado', 'reta', 'llevar', 'jcomer#0', 'jcomer#1', 'jteclado', 'jdar', 'jcaido', 'jlevanta', 'jruge', 'jhojea', 'jsaca', 'jpila'];
// El final del Quijote (2026-12-28): cuánto duran hojear el libro y sacar la pila de hojas del maletín, y cuándo la apoya.
const PILA_HOJAS = 9; // paquetes de hojas en la pila
export const JHOJEA_MS = 5200, JSACA_MS = 2800, JSACA_APOYA = 2200;
export const JLEVANTA_MS = 900, JRUGE_SUBE_MS = 280; // F12: lo que tarda en levantarse del piso y en subir los brazos para rugir
function pose(nombre, t, estilo) {
  const [base, est] = nombre.split('#'); nombre = base; estilo = estilo ?? (+est || 0); const estS = est ?? '';
  const p = { cadera: [20, 27.2], pieA: [28, 36.8], pieF: [29.9, 37], cuello: [22.4, 16.6], cabezaD: [1.8, -5.3], inclina: 0, boca: 'cerrada', ojos: 'abiertos',
    manoA: [35, 24], manoF: [38.8, 24], abreA: 0, abreF: 0, silla: 0, escritorio: true, teclado: 'sano', cola: null, gira: 0 };
  const f2 = ms => Math.floor(t / ms) % 2;
  switch (nombre) {
    case 'teclear': { const s = f2(140); p.cuello = [23.2, 17]; p.inclina = 0.06; p.manoA = [34.6, 22.7 - s * 1.6]; p.manoF = [36.2, 22.7 - (1 - s) * 1.6]; p.tecla = [[0, s ? 3.4 : -3.6]]; break; }
    case 'parado': { // sin hacer nada: echado atrás en la silla con las manos en la panza, mira hacia un lado y al otro,
      // parpadea y de vez en cuando se rasca la cabeza (así no se confunde con teclear, ni quieto ni de lejos)
      const m = t % 5200; p.gira = m < 2000 ? 0 : m < 2600 ? 0.7 : m < 3600 ? -0.25 : 0.3;
      p.cuello = [20.6, 16.8]; p.cabezaD = [1.4, -5.3]; p.inclina = -0.12;
      p.manoA = [25.6, 24.6]; p.manoF = [26.2, 24.2]; p.lat = [-3.6, 3.6]; p.ojos = (t % 2700) < 150 ? 'cerrados' : 'abiertos';
      if (m >= 3800 && m < 4900) { const s = f2(120); p.manoF = [21.6 + s * 0.6, 6.6 + s * 0.6]; p.lat = [-3.6, 5.2]; p.abreF = 1; p.ojos = 'apretados'; }
      break; }
    case 'atento': { // el mouse está encima: deja de teclear (manos quietas sobre el teclado), se endereza y mira de
      // frente a la cámara (contacto visual con el jugador), esperando qué le van a hacer; parpadea y cada tanto mueve
      // apenas la cabeza, curioso. El de espaldas gira la cabeza por encima del hombro (giraE). Los ángulos salen de la
      // cámara del horneado (yaw 18, pitch 30): hacia la cámara en el piso es (sen 18°, 0, cos 18°), así que la cara va a
      // 72° del frente del cuerpo (gira 0,807 + 0,45) en los que miran al pasillo y a 108° (giraE 1,435) en los de
      // espaldas; y sube 30° (inclina −0,52) para quedar a la altura de la cámara
      const m = t % 3600, d = m < 2200 ? 0 : 0.08; p.cuello = [21.8, 16.2]; p.cabezaD = [1.4, -5.4]; p.inclina = m < 2200 ? -0.52 : -0.44;
      p.gira = 0.807 - d; p.giraE = 1.435 + d;
      p.manoA = [34.2, 23.4]; p.manoF = [35.8, 23.4]; p.ojos = (t % 2600) < 140 ? 'cerrados' : 'abiertos'; break; }
    case 'comer': { // 16 pasos de 300 ms: mirar la banana, pelarla (3 tiras) y comerla en 4 mordiscos
      const k = Math.floor(t / 300) % 16; p.inclina = 0.14; p.lat = [-3.2, 1];
      p.manoA = [33.5, 23.4]; p.manoF = [31.4, 21.4];
      if (k < 2) p.banana = { pelada: 0 };
      else if (k < 8) { const j = k - 2, tira = j >> 1, tira0 = j & 1; p.banana = { pelada: tira + tira0, tirando: !tira0 };
        p.lat = [0.4, 1.2]; p.manoA = tira0 ? [32.2, 21] : [33.6, 16.6]; }
      else { const j = k - 8, muerde = !(j & 1); p.inclina = -0.05; p.banana = { pelada: 3, comiendo: true, largo: 5 - (j >> 1) * 0.9 };
        p.manoF = muerde ? [31.6, 18.4] : [32.4, 20.4]; p.boca = muerde ? 'abierta' : 'mastica'; }
      break; }
    case 'gritar': {
      const s = f2(110); p.boca = 'grito'; p.ojos = 'enojados'; p.cola = 'arriba';
      if (estilo % 4 === 1) { // de pie al lado de la silla, sacudiendo los dos puños arriba de la cabeza
        p.cadera = [20, 23.8]; p.pieA = [18.6, 40]; p.pieF = [21.8, 40]; p.cuello = [21.4 + s * 0.3, 12.4]; p.cabezaD = [1.8, -5.2]; p.inclina = -0.25;
        p.cuerpo = 0.5; p.manoA = [22 + s * 0.8, 1.6 + s * 1.2]; p.manoF = [23.4 - s * 0.8, 2.2 - s * 1.2]; p.lat = [-5.4, 5.4]; p.abreA = -1; p.abreF = 1; p.silla = -6;
      } else if (estilo % 4 === 2) { // subido arriba de la mesa, piernas abiertas, golpeándose el pecho como un gorila
        const u = 16.1; p.cadera = [39.2, 41 - u - 16.6]; p.pieA = [38, 41 - u - 0.4]; p.pieF = [40.4, 41 - u - 0.4]; p.cuello = [39.8, p.cadera[1] - 11.2 + s * 0.2];
        p.cabezaD = [1.6, -5.2]; p.inclina = -0.35; p.cuerpo = 0.6; p.lat = [-3.4, 3.4]; p.abreA = -1; p.abreF = 1;
        p.manoA = s ? [42.8, p.cadera[1] - 6.4] : [45.2, p.cadera[1] - 8.4]; p.manoF = s ? [45.2, p.cadera[1] - 8.4] : [42.8, p.cadera[1] - 6.4]; p.lat = s ? [-1.6, 5.6] : [-5.6, 1.6];
      } else if (estilo % 4 === 3) { // sentado, con las manos alrededor de la boca como un megáfono, tirado hacia adelante
        p.cuello = [24.4 + s * 0.2, 16.6]; p.cabezaD = [2.6, -4.8]; p.inclina = -0.1; p.gira = 0.15;
        p.manoA = [30.8 + s * 0.3, 15.4]; p.manoF = [31.2 + s * 0.3, 15.2]; p.lat = [-2.6, 2.6]; p.abreA = -1; p.abreF = 1; p.ojos = 'apretados';
      } else { // sentado: el cuerpo se tira hacia adelante, mentón afuera, brazos tensos abajo con los puños apretados que tiemblan
        p.cuello = [24.6 + s * 0.3, 16.4]; p.cabezaD = [2.8, -4.6]; p.inclina = -0.2; p.gira = 0.25;
        p.manoA = [22.4 + s * 0.5, 25.4 - s * 0.6]; p.manoF = [23 - s * 0.5, 25 + s * 0.6]; p.lat = [-6.4, 6.4]; p.abreA = -1; p.abreF = 1;
      }
      break; }
    case 'enojado': { // golpea la mesa con el puño (sube despacio, baja de golpe) y el teclado salta; encorvado y con los dientes
      const m = t % 760, sube = m < 560, e = sube ? m / 560 : 1 - (m - 560) / 200; p.cuello = [24.2, 18.2]; p.cabezaD = [2.6, -4.6]; p.inclina = 0.2;
      p.manoA = [33.2, 24.4]; p.manoF = [33.6 - e * 2.6, 24.6 - e * 9]; p.lat = [-6.4, 7]; p.salta = m < 120 ? 0.7 : 0;
      p.ojos = 'enojados'; p.boca = 'dientes'; break; }
    case 'dormir': { // dormido sobre el teclado, con la burbuja de la nariz que se infla y desinfla al respirar
      const r = Math.sin(t / 900 * Math.PI) * 0.35; p.burbuja = 0.4 + (r / 0.35 + 1) * 1.1; p.cuello = [26, 19.8 + r * 0.3]; p.cabezaD = [5.4, 0.4 + r]; p.inclina = 0.38;
      p.manoA = [35.5, 24.6]; p.manoF = [32.5, 24.6]; p.ojos = 'cerrados'; break; }
    case 'estirarse': { // bostezo: se echa hacia atrás en la silla, sube los brazos bien abiertos en V, tira la cabeza
      // atrás, cierra los ojos y abre la boca despacio, y vuelve
      const u = Math.sin(((t % 2800) / 2800) * Math.PI) ** 2; p.cuello = [21.8 - u * 1.6, 16.4 - u * 0.4]; p.cabezaD = [1.2 - u * 0.4, -5.3]; p.inclina = -0.1 - u * 0.3; p.gira = 0.2;
      p.manoA = [16.5 - u * 3, 9.5 - u * 5]; p.manoF = [16.5 - u * 3, 9.5 - u * 5]; p.lat = [-(4.6 + u * 1.6), 4.6 + u * 1.6]; p.abreA = -1; p.abreF = 1;
      p.boca = 'bostezo'; p.abre = 0.7 + u * 0.9; p.ojos = 'apretados'; break; }
    case 'aplaudir': {
      p.cola = 'arriba'; p.boca = 'abierta';
      if (estilo % 4 === 1) { // sentado, festejando con los dos brazos bien arriba que se sacuden de un lado al otro
        // (aplaudir por encima de la cabeza no se leía con esta cámara: las manos tapaban la cara o se perdían atrás)
        const s = f2(150); p.cuello = [21.6, 16]; p.cabezaD = [1.4, -5.3]; p.inclina = -0.2; p.gira = 0.2;
        p.manoA = s ? [21.4, 2] : [23, 2.6]; p.manoF = s ? [25.2, 2.6] : [26.8, 2]; p.lat = [-6.2, 6.2]; p.abreA = -1; p.abreF = 1; p.ojos = 'apretados';
      } else if (estilo % 4 === 2) { // sentado y echado atrás, muerto de risa, pataleando y aplaudiendo delante del pecho
        const s = f2(200), k = f2(260); p.cuello = [20.6, 16.8]; p.cabezaD = [0.8, -5.3]; p.inclina = -0.32; p.gira = 0.3;
        p.pieA = [30 + k * 1.6, 33 - k * 2]; p.pieF = [31.6 - k * 1.6, 31 + k * 2]; p.manoA = s ? [27.4, 18.6] : [27, 17.4]; p.manoF = p.manoA;
        p.lat = s ? [-0.8, 0.8] : [-4.8, 4.8]; p.abreA = s ? 0 : -1; p.abreF = s ? 0 : 1; p.ojos = 'apretados'; p.boca = 'bostezo'; p.abre = 1;
      } else if (estilo % 4 === 3) { // de pie, saltando en el lugar y aplaudiendo arriba en cada salto
        const c = (t % 520) / 520, salto = Math.sin(c * Math.PI) * 2.6, s = c < 0.5 ? 1 : 0; p.silla = -6; p.cuerpo = 0.6; p.gira = -0.1;
        p.cadera = [20, 23.8 - salto]; p.pieA = [19.2, 40 - salto]; p.pieF = [21, 40 - salto]; p.cuello = [20.8, 12.4 - salto]; p.cabezaD = [1.4, -5.3]; p.inclina = -0.15;
        p.manoA = s ? [24, 4 - salto] : [23.6, 6.4 - salto]; p.manoF = p.manoA; p.lat = s ? [-0.8, 0.8] : [-5, 5]; p.abreA = -1; p.abreF = 1;
      } else { // de pie, derecho y girado hacia la cámara: abre bien las manos y las junta con un golpe delante del pecho
        const s = f2(170); p.cadera = [20, 23.8]; p.pieA = [19.4, 40]; p.pieF = [21, 40]; p.cuello = [20.6, 12.4 - s * 0.3]; p.cabezaD = [1.4, -5.3];
        p.cuerpo = 0.75; p.gira = -0.3; p.inclina = -0.1; p.manoA = s ? [25.8, 16.4] : [25, 15.2]; p.manoF = p.manoA; p.lat = s ? [-0.8, 0.8] : [-6, 6];
        p.abreA = s ? 0 : -1; p.abreF = s ? 0 : 1; p.silla = -6;
      }
      break; }
    case 'pantalla': { // salió una palabra buena: se da vuelta a mirar la pantalla del fondo de la sala (-z, lejos de la cámara)
      const m = t % 3000; p.boca = 'abierta'; p.ojos = (t % 2300) < 140 ? 'cerrados' : 'abiertos';
      if (estilo % 3 === 1) { // de pie, girado hacia la pantalla, señalándola con el brazo estirado (lo sacude un poco)
        const s = f2(260); p.silla = -6; p.cuerpo = -0.9; p.cadera = [20, 23.8]; p.pieA = [19.2, 40]; p.pieF = [21.4, 40];
        p.cuello = [21, 12.4]; p.cabezaD = [1.6, -5.3]; p.inclina = -0.3; p.gira = -0.9;
        p.manoF = [32.4, 5.6 + s * 0.8]; p.manoA = [20.6, 26.6]; p.lat = [-4.2, 3.4]; p.abreF = 1; p.cola = 'arriba';
      } else if (estilo % 3 === 2) { // de pie, de espaldas a la cámara, con las manos en la cintura, ladeando la cabeza
        // como diciendo "a ver, a ver" (la visera con la mano no se leía de espaldas: parecía rascarse la nuca)
        const u = Math.sin(t / 1500 * Math.PI);
        p.silla = -6; p.cuerpo = -1.3; p.cadera = [20, 23.8]; p.pieA = [19, 40]; p.pieF = [21.4, 40];
        p.cuello = [21, 12.4]; p.cabezaD = [1.6, -5.3]; p.inclina = -0.25; p.gira = -0.7 + u * 0.3;
        p.manoA = [19.4, 24.2]; p.manoF = [20.6, 24.2]; p.lat = [-5.2, 5.2]; p.abreA = -1; p.abreF = 1; p.boca = 'cerrada';
      } else { // sentado: deja de teclear con una mano en el aire y gira la cabeza hacia la pantalla
        p.cuello = [21.8, 16.4]; p.cabezaD = [1.6, -5.3]; p.inclina = -0.28; p.gira = -1.55 + (m < 1500 ? 0 : 0.12);
        p.manoA = [34, 23.6]; p.manoF = [31.6, 19.6]; p.lat = [-6.2, 5.4];
      }
      break; }
    case 'romper': { // agarra el teclado, lo levanta sobre la cabeza y lo estrella contra la mesa tres veces seguidas;
      // en el tercer golpe se parte y los pedazos vuelan. Cada golpe: baja de golpe (80 ms), rebota y vuelve a subir.
      const N = 2900, m = t % N, ez = x => x * x * (3 - 2 * x), A = [34.8, 24.4], B = [28.4, 6.2], B2 = [30.4, 10.4];
      const lleva = (pt, inc) => { p.teclado = 'mano'; p.tecladoEn = pt; p.tecladoInc = inc; p.manoA = pt; p.manoF = pt; p.lat = [-5.6, 5.6]; };
      const entre = (P0, P1, e) => [P0[0] + (P1[0] - P0[0]) * e, P0[1] + (P1[1] - P0[1]) * e];
      const arriba = e => { p.cuello = [22.4 - e * 1.4, 16.6 - e * 0.6]; p.inclina = -0.3 * e; };          // se echa atrás para tomar envión
      const golpe = e => { p.cuello = [21 + e * 4.4, 16 + e * 2.4]; p.inclina = 0.3 * e; p.boca = 'grito'; }; // se tira con todo el cuerpo
      p.ojos = 'enojados'; p.boca = 'dientes'; p.abreA = -1; p.abreF = 1;
      const G = [640, 1020, 1400];                                     // instantes de los tres golpes
      if (m < 200) { p.manoA = [34.6, 23.8]; p.manoF = [34.6, 23.8]; p.lat = [-5.6, 5.6]; p.cuello = [23.2, 17.2]; }
      else if (m < G[0] - 80) { const e = ez((m - 200) / (G[0] - 280)); lleva(entre(A, B, e), -0.8 * e); arriba(e); p.boca = e > 0.6 ? 'grito' : 'dientes'; }
      else if (m < G[2]) {
        const i = m < G[0] ? 0 : m < G[1] ? 1 : 2, g = G[i];               // i: el próximo golpe
        if (m >= g - 80) { const e = 1 - (g - m) / 80; lleva(entre(i ? B2 : B, A, e * e), -0.8 * (1 - e)); golpe(e); }  // baja acelerando
        else { const d = m - G[i - 1], e = d < 60 ? 0 : ez(Math.min(1, (d - 60) / 240));                                   // rebota y sube
          lleva(entre(A, B2, e), -0.6 * e); golpe(1 - e); }
      }
      else { const r = m - G[2]; p.teclado = 'roto'; p.rotoT = r; p.variante = Math.floor(t / N); p.cuello = [25.4, 18.4 - Math.min(1, r / 350) * 1.8]; p.inclina = 0.3 - Math.min(1, r / 350) * 0.4;
        if (r < 220) { p.manoA = [34.4, 23.8]; p.manoF = [34.4, 23.8]; p.lat = [-5.4, 5.4]; p.boca = 'grito'; }
        else { p.manoA = [30.6, 18.6]; p.manoF = [31.2, 18]; p.lat = [-6.4, 6.4]; p.ojos = 'abiertos'; p.boca = 'abierta'; } }
      break; }
    case 'roto': { // el teclado quedó partido en dos con teclas por todos lados: las manos sobre la cabeza y se hamaca, triste
      const r = Math.sin(t / 700 * Math.PI); p.teclado = 'roto'; p.rotoT = Infinity; p.cuello = [23 + r * 0.4, 17.6]; p.cabezaD = [1.8, -4.8]; p.inclina = 0.18 + r * 0.08;
      p.manoA = [24 + r * 0.4, 6.8]; p.manoF = [25.6 + r * 0.4, 7.2]; p.lat = [-2.2, 2.6]; p.abreA = -1; p.abreF = 1; p.boca = 'triste'; p.ojos = 'tristes'; break; }
    case 'caminar': { const c = (t / 560) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.6;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.2 - b]; p.cuello = [21.6, 12.6 - b]; p.gira = 0.2;
      p.pieA = [20 - s * 4, 40 - Math.max(0, -Math.cos(c)) * 1.4]; p.pieF = [20 + s * 4, 40 - Math.max(0, Math.cos(c)) * 1.4];
      p.manoA = [20 + s * 6, 27.6 - Math.abs(s) * 1.6]; p.manoF = [20 - s * 6, 27.6 - Math.abs(s) * 1.6]; p.cola = 'arriba'; break; }
    case 'caido': { // boca arriba y mareado: la pierna de atrás doblada con el pie apoyado, la de adelante estirada en el piso
      // (con los dedos hacia arriba) que se sacude un poco, y estrellas girando sobre la cabeza
      const s = f2(300); p.escritorio = false; p.silla = null; p.cadera = [26, 37.2]; p.cuello = [15.6, 36.2]; p.cabezaD = [-5, -0.6]; p.inclina = -1.45; p.gira = 0.7;
      p.pieA = [35.6, 40]; p.pieF = [42.2 - s * 0.4, 38.2 - s * 0.9]; p.pieDir = [[2.6, 0.2], [0.7, -2.5]];
      p.manoA = [14 - s * 0.6, 33.5 - s * 0.8]; p.manoF = [21 + s * 0.6, 37.6]; p.lat = [-5.5, 7.5]; p.abreA = -1; p.abreF = 1;
      p.ojos = 'mareados'; p.boca = 'abierta'; p.cola = 'suelo'; p.estrellas = true; break; }
    case 'tirarAtras': { // terminó la banana: levanta la cáscara y la tira por encima del hombro, para atrás (sale a los 180 ms)
      const ez = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, en = (a, b, e) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      const A0 = [31.4, 21.4], A1 = [25.4, 7.6], A2 = [16.4, 6.2], A3 = [36.2, 22.7];
      p.manoA = [34.6, 22.7]; p.lat = [-3.2, 3.6]; p.abreF = 1;
      if (t < 180) { p.manoF = en(A0, A1, ez(t / 180)); p.banana = { pelada: 3, comiendo: true, largo: 0 }; p.inclina = -0.1 * ez(t / 180); }
      else if (t < 340) { const e = ez((t - 180) / 160); p.manoF = en(A1, A2, e); p.inclina = -0.1 - 0.12 * e; p.cuello = [22.4 - e * 0.8, 16.6]; p.gira = -0.4 * e; p.boca = 'abierta'; }
      else { const e = ez((t - 340) / 360); p.manoF = en(A2, A3, e); p.inclina = -0.22 * (1 - e); p.cuello = [21.6 + e * 0.8, 16.6]; p.gira = -0.4 * (1 - e); }
      break; }
    case 'tirar': { // tira algo hacia adelante (avión de papel, cubo, bollo): toma envión con el brazo arriba y atrás y lo larga
      // (sale de la mano a los 430 ms). estS: qué tira ('avion', 'rubik', 'bollo').
      const ez = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, en = (a, b, e) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      const A0 = [32, 19.6], A1 = [21.6, 5.8], A2 = [40.4, 11.4], A3 = [36.4, 21];
      p.manoA = [33.6, 23.6]; p.lat = [-4.6, 4.2]; p.abreF = 1; p.cola = 'arriba';
      const avion = estS === 'avion'; p.ojos = avion ? 'abiertos' : 'enojados'; p.boca = avion ? 'abierta' : 'dientes';
      if (t < 330) { const e = ez(t / 330); p.manoF = en(A0, A1, e); p.cuello = [22.4 - e * 1.4, 16.6 - e * 0.5]; p.inclina = -0.25 * e; }
      else if (t < 470) { const e = ez((t - 330) / 140); p.manoF = en(A1, A2, e); p.cuello = [21 + e * 4, 16.1 + e * 1.6]; p.inclina = -0.25 + 0.5 * e; p.boca = avion ? 'abierta' : 'grito'; }
      else { const e = ez((t - 470) / 330); p.manoF = en(A2, A3, e); p.cuello = [25 - e * 2.6, 17.7 - e * 1.1]; p.inclina = 0.25 - 0.25 * e; }
      if (t < 430) { p.lleva = estS || 'avion'; p.llevaEn = 'mano'; }
      break; }
    case 'doblar': { // dobla una hoja por la mitad: #n = dobleces hechos (0–7). Cuadro 0: la sostiene de los bordes; cuadro 1:
      // aprieta el doblez (las manos se juntan y ya se ve la hoja con un doblez más). Cada doblez: el doble de capas.
      const aprieta = (t % 700) >= 350 && estilo < 7, n = Math.min(7, estilo + (aprieta ? 1 : 0)), d = dimsHoja(n);
      p.cuello = [23.6, 17.4]; p.cabezaD = [2, -5]; p.inclina = 0.32; p.gira = 0.05; // mira la hoja
      p.objEn = [33.6, 18.6]; p.lleva = 'hoja'; p.hoja = n; // la hoja arriba de las manos (si no, la mano de adelante la tapa)
      const l = Math.max(1.3, d.b / 2 - (aprieta ? 0.9 : 0.3)); p.manoA = [33.2 - (aprieta ? 0 : 0.4), 20.4]; p.manoF = [34 + (aprieta ? 0 : 0.4), 20.4]; p.lat = [-l, l];
      p.abreA = -1; p.abreF = 1; p.ojos = aprieta ? 'apretados' : 'abiertos'; p.boca = aprieta && n >= 5 ? 'dientes' : 'cerrada';
      break; }
    case 'forcejear': { // el octavo doblez no sale: aprieta el taco de 128 capas con todo, tiembla, con los dientes
      const s = f2(90), d = dimsHoja(7); p.cuello = [24.2 + s * 0.2, 17.6]; p.cabezaD = [2.2, -4.8]; p.inclina = 0.25;
      p.objEn = [33.2, 18.4 - s * 0.2]; p.lleva = 'hoja'; p.hoja = 7;
      const l = 1.2 + s * 0.2; p.manoA = [32.4, 19.6 - s * 0.3]; p.manoF = [34.2, 19.4 + s * 0.3]; p.lat = [-l, l];
      p.abreA = -1; p.abreF = 1; p.ojos = 'enojados'; p.boca = 'dientes'; break; }
    case 'rubik': { // gira un cubo de Rubik delante de la cara: la capa de arriba gira y los colores se mezclan
      const k = Math.floor(t / 160) % 8, s = k & 1; p.cuello = [23.2, 17]; p.cabezaD = [2, -5]; p.inclina = 0.22; p.gira = 0.1;
      p.objEn = [32.4, 16.2]; p.lleva = 'rubik'; p.rubik = { giro: (k % 4) * 0.42, semilla: k };
      p.manoA = [32.2, 17.8 + s * 0.4]; p.manoF = [32.6, 16.4 - s * 0.6]; p.lat = [-2.3, 2.2]; p.abreA = -1; p.abreF = 1;
      p.ojos = (t % 2100) < 140 ? 'cerrados' : 'abiertos'; break; }
    case 'pollo': { // aprieta un pollo de goma delante de la cara: cuadros 1 y 2 lo estruja (chilla) y se ríe
      const k = Math.floor(t / 150) % 4, ap = k === 1 || k === 2; p.cuello = [22.8, 16.8]; p.cabezaD = [1.8, -5.1]; p.inclina = ap ? -0.08 : 0.12; p.gira = 0.1;
      p.objEn = [33.4, 14.6]; p.lleva = 'pollo'; p.pollo = ap;
      p.manoA = [32.2, 18 - (ap ? 0.5 : 0)]; p.manoF = [32.8, 15.6 + (ap ? 0.6 : 0)]; p.lat = [-3.2 + (ap ? 0.8 : 0), 3.1 - (ap ? 0.8 : 0)]; p.abreA = -1; p.abreF = 1;
      p.ojos = ap ? 'apretados' : 'abiertos'; p.boca = ap ? 'abierta' : 'cerrada'; break; }
    case 'rubikArmado': { // ¡lo armó! lo levanta bien alto con una mano y festeja con la otra
      const s = f2(150); p.cuello = [21.6, 16]; p.cabezaD = [1.4, -5.3]; p.inclina = -0.25; p.gira = 0.2; p.cola = 'arriba';
      p.manoF = [27.6, 1.6 - s * 0.8]; p.manoA = s ? [21.4, 3] : [22.6, 3.6]; p.lat = [-5.6, 4.6]; p.abreA = -1; p.abreF = 1;
      p.lleva = 'rubik'; p.llevaEn = 'arriba'; p.rubik = { armado: true }; p.boca = 'abierta'; p.ojos = 'apretados'; break; }
    case 'desmayo': { // se desmaya sobre el teclado: se va de cara contra las teclas (una queda apretada) y los brazos le cuelgan
      // a los costados de la silla, con los ojos en cruz y la lengua afuera. t: 0 → 450 ms la caída; después, quieto.
      const u = Math.min(1, t / 450), e = u * u, en = (a, b) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      p.cuello = en([23.2, 17], [26.4, 20.2]); p.cabezaD = en([1.8, -5.3], [5.6, 0.9]); p.inclina = 0.06 + 0.4 * e; p.gira = 0.35 * e;
      p.manoA = en([34.6, 22.7], [22.8, 34.2]); p.manoF = en([36.2, 22.7], [23.6, 34.6]); p.lat = [-3.6 - 3.4 * e, 3.6 + 3.4 * e];
      p.ojos = u < 0.4 ? 'apretados' : 'mareados'; p.boca = u < 0.5 ? 'abierta' : 'lengua'; p.cola = 'cuelga'; p.tecla = u >= 1 ? [[1, 0.4]] : null;
      break; }
    case 'acostado': { // en la camilla, boca arriba y desmayado (los ojos en cruz), un brazo cuelga por el costado
      // (la camilla está a 14 unidades del piso: todo sale de 'caido' subido; la cabeza hacia atrás, los pies adelante)
      p.escritorio = false; p.silla = null; p.cadera = [26, 22.8]; p.cuello = [15, 22.4]; p.cabezaD = [-5, -1.2]; p.inclina = -1.5; p.gira = 0.6;
      p.pieA = [36.6, 24.2]; p.pieF = [37.2, 23.8]; p.pieDir = [[0.6, -2.4], [0.6, -2.4]];
      p.manoA = [24, 20]; p.manoF = [22.4, 30.6]; p.lat = [-1.4, 7.2]; p.ojos = 'mareados'; p.boca = 'lengua'; p.cola = 'suelo'; break; }
    case 'camilla': { // médico que lleva la camilla corriendo: #0 va adelante (la camilla atrás de él, los brazos para atrás),
      // #1 va atrás (la camilla adelante). #2 y #3: lo mismo pero parados (cuando cargan al mono)
      const atras = estilo % 2 === 1, quieto = estilo >= 2, c = (t / 420) * Math.PI * 2, s = quieto ? 0 : Math.sin(c), b = quieto ? 0 : Math.abs(Math.cos(c)) * 0.8;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.2 - b]; p.cuello = [atras ? 21.4 : 22.4, 12.6 - b]; p.cabezaD = [1.8, -5.3]; p.inclina = atras ? 0.08 : -0.04;
      p.pieA = [20 - s * 5, 40 - Math.max(0, -Math.cos(c)) * (quieto ? 0 : 2)]; p.pieF = [20 + s * 5, 40 - Math.max(0, Math.cos(c)) * (quieto ? 0 : 2)];
      if (quieto) { p.pieA = [18.6, 40]; p.pieF = [21.6, 40]; }
      const m = atras ? [27, 27 - b * 0.3] : [13, 27 - b * 0.3]; p.manoA = m; p.manoF = m; p.lat = [-4.6, 4.6]; p.abreA = -1; p.abreF = 1;
      p.boca = quieto ? 'cerrada' : 'abierta'; p.cola = 'arriba'; break; }
    case 'susto': { // se le cayó la camilla: de pie, las manos en la cabeza y la boca abierta
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [18.4, 40]; p.pieF = [22, 40]; p.cuello = [20.8, 12.4]; p.cabezaD = [1.6, -5.3]; p.inclina = -0.15;
      p.manoA = [20.4, 4.6]; p.manoF = [21.6, 4.4]; p.lat = [-4.4, 4.4]; p.abreA = -1; p.abreF = 1; p.boca = 'grito'; p.ojos = 'abiertos'; p.cola = 'arriba'; break; }
    // ---- el barrendero (de pie, con la escoba agarrada con las dos manos) ----
    case 'bcaminar': { // camina por el pasillo con la escoba adelante, el cepillo apenas arriba del piso
      const c = (t / 560) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.6;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.2 - b]; p.cuello = [21.4, 12.6 - b]; p.cabezaD = [1.6, -5.3]; p.gira = 0.15;
      p.pieA = [20 - s * 4, 40 - Math.max(0, -Math.cos(c)) * 1.4]; p.pieF = [20 + s * 4, 40 - Math.max(0, Math.cos(c)) * 1.4];
      const T = [23.2, 16.4 - b], B = [32.6, 39 - b * 0.5], en = u => [T[0] + (B[0] - T[0]) * u, T[1] + (B[1] - T[1]) * u];
      p.escoba = { arriba: T, abajo: B }; p.manoA = en(0.1); p.manoF = en(0.42); p.lat = [1.2, 2.6]; p.abreA = 1; p.abreF = 1; p.cola = 'cuelga'; break; }
    case 'barrer': { // barre: el cepillo va y viene por el piso (de adelante hacia él), inclinado sobre la escoba
      const c = (t / 600) * Math.PI * 2, s = Math.sin(c), e = Math.cos(c);
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.6]; p.cuello = [22.6 + s * 0.4, 13 + Math.abs(s) * 0.2]; p.cabezaD = [1.8, -5]; p.inclina = 0.22; p.gira = 0.1;
      p.pieA = [17.6, 40]; p.pieF = [22.8, 40];
      const T = [24.2 + s * 1.2, 17.6], B = [32.4 + s * 3.4, 40.7], en = u => [T[0] + (B[0] - T[0]) * u, T[1] + (B[1] - T[1]) * u];
      p.escoba = { arriba: T, abajo: B, barre: -e }; p.manoA = en(0.06); p.manoF = en(0.4); p.lat = [1.2, 2.6]; p.abreA = 1; p.abreF = 1;
      p.boca = Math.floor(t / 1200) % 2 ? 'cerrada' : 'dientes'; p.cola = 'cuelga'; break; }
    // ---- F18b: los reclutadores (de pie) ----
    case 'ccaminar': { // el capataz: paso firme de campo, la vara de mando en la mano de adelante acompaña cada paso
      const c = (t / 600) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.55;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4 - b]; p.cuello = [21, 12.4 - b]; p.cabezaD = [1.6, -5.3]; p.inclina = 0.02;
      p.pieA = [20 - s * 3.8, 40 - Math.max(0, -Math.cos(c)) * 1.3]; p.pieF = [20 + s * 3.8, 40 - Math.max(0, Math.cos(c)) * 1.3];
      const T = [26.4 + s * 1.2, 17.6 - b], B = [28.6 + s * 2.6, 40.6]; p.vara = { arriba: T, abajo: B, s: 4.6 };
      p.manoF = [26.9 + s * 1.3, 24.4 - b]; p.manoA = [20 + s * 3.2, 28.2]; p.lat = [-4.6, 4.6]; break; }
    case 'anota': { // el capataz parado junto a un mono: la vara plantada, la otra mano en la cintura; vigila y cada tanto
      // golpea el piso con la vara
      const m = t % 2400, mira = m > 1500 && m < 2100, golpe = m > 600 && m < 900 ? Math.sin((m - 600) / 300 * Math.PI) : 0;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [18.6, 40]; p.pieF = [22, 40];
      p.cuello = [21, 12.4]; p.cabezaD = [1.8, -5.2]; p.inclina = mira ? -0.05 : 0.15; p.gira = mira ? 0.4 : -0.1;
      const T = [27.4, 17.2 - golpe * 1.6], B = [28.4, 40.6 - golpe * 1.6]; p.vara = { arriba: T, abajo: B, s: 3.6 };
      p.manoF = [27.6, 23.6 - golpe * 1.6]; p.manoA = [21.2, 24]; p.lat = [-4.8, 3.6]; p.abreA = -1;
      p.ojos = mira ? 'enojados' : (t % 2900) < 140 ? 'cerrados' : 'abiertos'; break; }
    case 'mcaminar': { // el mayordomo: paso medido, el bastón de puño dorado en la mano de adelante; la otra se balancea
      const c = (t / 700) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.4;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4 - b]; p.cuello = [20.6, 12.3 - b]; p.cabezaD = [1.4, -5.4]; p.inclina = -0.1;
      p.pieA = [20 - s * 3.2, 40 - Math.max(0, -Math.cos(c)) * 1.1]; p.pieF = [20 + s * 3.2, 40 - Math.max(0, Math.cos(c)) * 1.1];
      const T = [27 + s * 1.3, 23.6 - b], B = [29.2 + s * 2.6, 40.6];
      p.baston = { arriba: T, abajo: B, s: 4.2 }; p.manoF = [T[0], T[1] + 0.9]; p.manoA = [20 - s * 3, 28]; p.lat = [-4.6, 4.2];
      p.ojos = (t % 2100) < 160 ? 'cerrados' : 'abiertos'; break; }
    case 'mparado': { // parado con el bastón plantado y la otra mano en la cintura; cada 3 s asiente, mirando de reojo
      const m = t % 3000, u = m > 1800 && m < 2600 ? Math.sin((m - 1800) / 800 * Math.PI) : 0;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19, 40]; p.pieF = [21.4, 40];
      p.cuello = [20.4 + u * 0.6, 12.2 + u * 0.3]; p.cabezaD = [1.4, -5.4]; p.inclina = -0.12 + u * 0.3; p.gira = u * 0.3;
      const T = [26.6, 24], B = [27.8, 40.6]; p.baston = { arriba: T, abajo: B, s: 3.6 };
      p.manoF = [T[0], T[1] + 0.9]; p.manoA = [21.2, 24]; p.lat = [-4.8, 3.6]; p.abreA = -1;
      p.ojos = u > 0.3 ? 'cerrados' : 'abiertos'; break; }
    case 'vcaminar': { // el virrey: lento y solemne, el bastón acompaña cada paso; la otra mano atrás, en la espalda
      const c = (t / 1000) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.35;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4 - b]; p.cuello = [20.4, 12.2 - b]; p.cabezaD = [1.4, -5.4]; p.inclina = -0.18;
      p.pieA = [20 - s * 3, 40 - Math.max(0, -Math.cos(c)) * 1]; p.pieF = [20 + s * 3, 40 - Math.max(0, Math.cos(c)) * 1];
      const T = [27.2 + s * 1.4, 24.2 - b], B = [29.6 + s * 2.6, 40.6];
      p.baston = { arriba: T, abajo: B, s: 3.8 }; p.manoF = [T[0], T[1] + 0.9]; p.manoA = [15.8, 25.4]; p.lat = [-1.2, 3.8];
      p.ojos = (t % 2600) < 150 ? 'cerrados' : 'abiertos'; break; }
    case 'vparado': { // parado, las dos manos sobre el bastón; cada tanto saluda con la mano en alto y asiente
      const m = t % 3200, sal = m > 1700 && m < 2900, s = Math.floor(t / 180) & 1;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [18.8, 40]; p.pieF = [21.6, 40];
      p.cuello = [20.4, 12.2]; p.cabezaD = [1.4, -5.4]; p.inclina = sal ? -0.05 + s * 0.08 : -0.18;
      const T = [25.8, 24.4], B = [27.2, 40.6]; p.baston = { arriba: T, abajo: B, s: 0.1 };
      p.manoA = [T[0], T[1] + 0.9]; p.manoF = sal ? [22.4 + s * 0.8, 5.8] : [T[0] + 0.2, T[1] + 0.5]; p.lat = sal ? [-0.6, 4.6] : [-0.6, 0.8];
      p.abreF = sal ? 1 : 0; p.ojos = sal ? 'apretados' : 'abiertos'; p.boca = sal ? 'abierta' : 'cerrada'; break; }
    case 'gcaminar': { // el guardia: paso marcial, la alabarda derecha en la mano de adelante; la otra se balancea
      const c = (t / 800) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.45;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4 - b]; p.cuello = [20.4, 12.2 - b]; p.cabezaD = [1.4, -5.4]; p.inclina = -0.14;
      p.pieA = [20 - s * 3.4, 40 - Math.max(0, -Math.cos(c)) * 1.4]; p.pieF = [20 + s * 3.4, 40 - Math.max(0, Math.cos(c)) * 1.4];
      p.alabarda = { arriba: [26.6, -9 - b], abajo: [27.2, 40.6 - b], s: 4.2 }; p.manoF = [26.7, 21.4 - b]; p.manoA = [20 - s * 3.4, 28]; p.lat = [-4.6, 4.2];
      p.ojos = (t % 2700) < 150 ? 'cerrados' : 'enojados'; break; }
    case 'gparado': { // firme, la alabarda plantada al costado; no se mueve (parpadea)
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.4, 40]; p.pieF = [20.8, 40];
      p.cuello = [20.4, 12.2]; p.cabezaD = [1.4, -5.4]; p.inclina = -0.16;
      p.alabarda = { arriba: [26.2, -9], abajo: [26.4, 40.6], s: 3.8 }; p.manoF = [26.3, 21]; p.manoA = [20.6, 28]; p.lat = [-4.6, 3.8];
      p.ojos = (t % 3300) < 150 ? 'cerrados' : 'enojados'; break; }
    // ---- los que no teclean (2026-12-13): cada especie hace lo suyo en su lugar, sin teclado ----
    case 'cuentas': { // capuchino, el economista: agarra un maravedí de una pila, lo mira, lo muerde (¿será de oro?), lo pasa a
      // la otra pila y se frota las manos. 12 pasos de 400 ms.
      const k = Math.floor(t / 400) % 12, u = (t % 400) / 400, e = u * u * (3 - 2 * u), L2 = (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x];
      const REP = [31.4, 22.4], PI = [35, 24.2], OJO = [29.6, 14.8], BOCA = [28.2, 13.8], PD = [35, 24.2];
      p.teclado = null; p.cuello = [23, 16.8]; p.inclina = 0.14; p.manoA = [31, 23.8]; p.manoF = REP; p.lat = [-3.4, 2];
      let lf = 2;
      if (k === 0) { p.manoF = L2(REP, PI, e); lf = 2 + e * 1.2; }
      else if (k === 1) { p.manoF = PI; lf = 3.2; }
      else if (k < 4) { const x = k === 2 ? e : 1; p.manoF = L2(PI, OJO, x); lf = 3.2 - x * 2; p.inclina = 0.14 - x * 0.2; p.ojos = 'abiertos'; }
      else if (k === 4) { p.manoF = L2(OJO, BOCA, Math.min(1, e * 2)); lf = 1.2 - e * 0.8; p.inclina = -0.1; p.boca = u > 0.4 ? 'dientes' : 'abierta'; }
      else if (k === 5) { p.manoF = OJO; lf = 1.2; p.inclina = -0.06; p.ojos = 'apretados'; }
      else if (k === 6) { p.manoF = L2(OJO, PD, e); lf = 1.2 - e * 4.2; }
      else if (k === 7) { p.manoF = PD; lf = -3; }
      else { const s = f2(110); p.manoA = [30.2, 19.8]; p.manoF = [30.2, 19.8 - s * 0.6]; p.lat = [-0.6 - s * 0.7, 0.6 + (1 - s) * 0.7]; lf = p.lat[1];
        p.ojos = 'apretados'; p.boca = 'dientes'; p.inclina = 0; }
      if (k < 8) p.lat = [-3.4, lf];
      p.monedas = { a: 6, b: k >= 7 ? 5 : 4, mano: k >= 1 && k < 7 }; break; }
    case 'cartel': { // macaco, el de la cultura: levanta en alto, adelante de la cara (sobre la mesa), el cartel con la frase
      // escrita (renglones, de frente a la sala) y lo pasea; cada tanto suelta una mano y lo señala, para que lo miren.
      // (2026-12-16, pedido del usuario) antes lo tenía arriba de la cabeza y el brazo de atrás le atravesaba la cabeza;
      // ahora lo agarra de las esquinas de abajo, lejos de la cara, y la cabeza mira para arriba, hacia el cartel.
      const m = t % 3600, cx = Math.sin(t / 3600 * Math.PI * 2) * 0.8, bob = Math.abs(Math.sin(t / 450 * Math.PI)) * 0.4, se = m > 2300 && m < 3300;
      p.teclado = null; p.cuello = [21.2, 16.2]; p.cabezaD = [0.9, -5.3]; p.inclina = -0.32; p.gira = 0.25;
      const C = [29.4 + cx, 3.8 - bob]; p.cartel = { c: C };
      p.manoA = [C[0] - 2.1, C[1] + 2.9]; p.manoF = [C[0] + 2.1, C[1] + 2.9]; p.lat = [0.5, 0.7]; p.abreA = -1; p.abreF = 1;
      if (se) { const s = f2(160); p.manoF = [C[0] + 1.4, C[1] + 5.4 + s * 0.6]; p.lat = [0.5, 2.2]; p.dedo = true; p.abreF = 0; p.boca = 'abierta'; p.ojos = 'apretados'; }
      break; }
    case 'garganta': { // aullador entre grito y grito: toma agua, hace gárgaras con la cabeza para atrás y calienta la voz
      // («mi-mi-mi», marcando con la mano). Vuelta de 6 s.
      const m = t % 6000, ez = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, L2 = (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x];
      const MESA = [35.2, 22.6], BOCA = [27.4, 14.6];
      p.teclado = null; p.manoA = [26.4, 24.4]; p.lat = [-4.4, 2.6]; p.manoF = MESA; p.vaso = { mesa: true };
      if (m < 1200) { const e = ez(m / 700); p.manoF = L2(MESA, BOCA, e); p.lat = [-4.4, 2.6 - e * 2]; p.inclina = -0.5 * ez((m - 400) / 800); p.vaso = { inclina: ez((m - 500) / 700) }; p.ojos = m > 700 ? 'cerrados' : 'abiertos'; }
      else if (m < 3000) { const s = f2(80); p.cuello = [21.6, 16.2 + s * 0.25]; p.cabezaD = [0.8, -5.4]; p.inclina = -0.62; p.boca = 'abierta'; p.ojos = 'cerrados';
        p.manoF = [29.2, 19.4]; p.lat = [-4.4, 1.8]; p.vaso = {}; }
      else if (m < 3600) { const e = ez((m - 3000) / 600); p.manoF = L2([29.2, 19.4], MESA, e); p.lat = [-4.4, 1.8 + e * 0.8]; p.vaso = e < 1 ? {} : { mesa: true }; }
      else { const k = Math.floor((m - 3600) / 300), s = k & 1; p.manoF = MESA; p.vaso = { mesa: true };
        p.manoA = [27.6, 12.6 + s * 2.6]; p.lat = [-5.6, 2.6]; p.abreA = -1; p.inclina = -0.22; p.boca = s ? 'cerrada' : 'abierta'; p.ojos = 'apretados'; }
      break; }
    case 'leer': { // orangután, el bibliotecario: lee un libro gordo abierto sobre la mesa, con el mentón en la mano, siguiendo
      // los renglones con la cabeza; cada tanto da vuelta la hoja. Vuelta de 5 s.
      const m = t % 5000, pasa = m > 3700 && m < 4500, u = pasa ? (m - 3700) / 800 : 0;
      p.teclado = null; p.cuello = [24, 17.4]; p.cabezaD = [2.2, -5]; p.inclina = 0.4; p.gira = pasa ? 0.1 : ((m % 1250) / 1250 - 0.5) * 0.3;
      p.manoA = [27.6, 15.6]; p.manoF = [33.8, 23.6]; p.lat = [-1.6, 3.4]; p.libro = { hoja: pasa ? u : null };
      if (pasa) { p.manoF = [34.4, 23.2 - Math.sin(u * Math.PI) * 2.2]; p.lat = [-1.6, 3.4 - u * 5.6]; }
      p.ojos = (t % 3300) < 150 ? 'cerrados' : 'abiertos'; break; }
    // ---- los famosos (2026-12-16), de pie ----
    case 'kpecho': { // King Kong: ruge con los brazos abiertos y se golpea el pecho, una mano y la otra, con las piernas abiertas
      const m = t % 2400, s = f2(140); p.escritorio = false; p.silla = null; p.cadera = [20, 24.2]; p.pieA = [19.6, 40]; p.pieF = [20.6, 40]; p.pieLat = [-3.6, 3.6];
      p.cuello = [20.8, 13]; p.cabezaD = [1.6, -5.2]; p.inclina = -0.28; p.boca = 'grito'; p.ojos = 'enojados';
      if (m < 700) { p.manoA = [21, 6]; p.manoF = [21, 6]; p.lat = [-10, 10]; p.abreA = -1; p.abreF = 1; }
      else { p.manoA = s ? [26, 16] : [24, 16.6]; p.manoF = s ? [24, 16.6] : [26, 16]; p.lat = s ? [-1.4, 2.4] : [-2.4, 1.4]; p.abreA = -1; p.abreF = 1; p.inclina = -0.35; }
      break; }
    case 'ktrepa': { // King Kong trepa (se lo ve de espaldas): una mano arriba y la otra, y las piernas que empujan
      const c = (t / 800) * Math.PI * 2, s = Math.sin(c); p.escritorio = false; p.silla = null; p.cadera = [19.4, 23.4];
      p.pieA = [19.6, 40 - Math.max(0, s) * 3.4]; p.pieF = [19.6, 40 - Math.max(0, -s) * 3.4]; p.pieLat = [-3, 3];
      p.cuello = [20.2, 12.2]; p.cabezaD = [1.4, -5.3]; p.inclina = -0.4; p.manoA = [21, 0.6 + s * 2.2]; p.manoF = [21, 0.6 - s * 2.2]; p.lat = [-5.4, 5.4]; p.ojos = 'abiertos'; break; }
    case 'cpuno': { // César: de brazos cruzados, serio; cada tanto levanta el puño y grita («¡juntos, fuertes!», sin palabras)
      const m = t % 3200; p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.4, 40]; p.pieF = [21, 40]; p.pieLat = [-2.6, 2.6];
      p.cuello = [20.6, 12.2]; p.cabezaD = [1.6, -5.3]; p.inclina = -0.12; p.ojos = (t % 2900) < 140 ? 'cerrados' : 'enojados';
      if (m < 1800) { p.manoA = [24.6, 18.6]; p.manoF = [24.8, 18]; p.lat = [2.4, -2.4]; p.arma = { a: 0.75 }; } // la metralleta cruzada en el pecho
      else { const u = Math.min(1, (m - 1800) / 250); p.manoA = [24.6, 18.6]; p.lat = [2.4, 4 + u * 1]; p.manoF = [22 - u * 0.4, 14 - u * 13]; p.inclina = -0.3; p.boca = m > 1950 && m < 2800 ? 'grito' : 'cerrada'; p.arma = { a: 0.75 - u * 0.65 }; } // y la levanta en alto
      break; }
    case 'kungfu': { // Mono: en guardia de caballo, con su bastón (2026-12-17, pedido del usuario: «que haga algo con el
      // mismo»): estocada con el bastón, golpe con la otra mano (el bastón parado), la grulla con el bastón sobre la cabeza,
      // lo hace girar a un costado (una vuelta entera) y el saludo con el bastón clavado al lado. 5 partes de 600 ms.
      // La mano del bastón va siempre bien afuera (lat ≥ 5,5): así el palo no le atraviesa el cuerpo.
      const k = Math.floor(t / 600) % 5, u = (t % 600) / 600, e = Math.min(1, u * 3); p.escritorio = false; p.silla = null;
      p.cadera = [20, 26]; p.pieA = [20, 40]; p.pieF = [20, 40]; p.pieLat = [-5.4, 5.4]; p.cuello = [20.6, 14.8]; p.cabezaD = [1.6, -5.3]; p.inclina = -0.1; p.ojos = 'enojados';
      if (k === 0) { p.manoF = [22 + e * 8, 19]; p.manoA = [21, 24.6]; p.lat = [-4.6, 5]; p.abreA = -1; p.palo = { a: Math.PI / 2, arriba: 5 + e * 5, abajo: 1.5 };
        p.boca = e > 0.9 ? 'abierta' : 'cerrada'; }
      else if (k === 1) { p.manoA = [21.4 + e * 12, 16.6]; p.manoF = [24, 23]; p.lat = [-1.6, 6]; p.abreF = 1; p.palo = { a: 0, arriba: 8, abajo: 7 }; p.boca = e > 0.9 ? 'abierta' : 'cerrada'; }
      else if (k === 2) { p.cadera = [20, 23.4]; p.pieLat = [-2, 2.4]; p.pieF = [25, 32]; p.pieDir = [[2.6, 0.6], [1.6, 1.6]];
        p.cuello = [20.6, 12.2]; p.manoA = [20.4, 2.4]; p.manoF = [20.4, 2.4]; p.lat = [-6.6, 6.6]; p.inclina = -0.2; p.ojos = 'apretados'; p.palo = { entre: true }; }
      else if (k === 3) { p.manoF = [24, 18]; p.manoA = [21, 24.6]; p.lat = [-4.6, 7]; p.palo = { a: u * Math.PI * 2, arriba: 6.5, abajo: 6.5 }; p.boca = 'abierta'; }
      else { p.cadera = [20, 23.4]; p.pieLat = [-2, 2]; p.cuello = [21.4, 12.6]; p.inclina = 0.25; p.manoA = [26, 18]; p.manoF = [22, 22]; p.lat = [-0.5, 6.5]; p.ojos = 'cerrados';
        p.palo = { a: 0, arriba: 8, abajo: 11.5 }; }
      break; }
    case 'curioso': { // Jorge el Curioso: mira a un lado y al otro con la cabeza ladeada, se rasca la cabeza y se queda pensando
      const m = t % 3600; p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.6, 40]; p.pieF = [21, 40];
      p.cuello = [20.8, 12.4]; p.cabezaD = [1.6, -5.3]; p.inclina = 0.12; p.gira = Math.floor(t / 900) % 2 ? 0.6 : -0.4;
      p.manoA = [20.2, 26.6]; p.lat = [-4.6, 4.6]; p.ojos = (t % 2300) < 140 ? 'cerrados' : 'abiertos';
      if (m < 1800) { const s = f2(120); p.manoF = [21.4 + s * 0.6, 4.8 + s * 0.6]; p.lat = [-4.6, 5.4]; p.abreF = 1; p.boca = 'abierta'; }
      else { p.manoF = [27.6, 14.6]; p.lat = [-4.6, 1.2]; p.gira = 0.2; p.boca = m > 2700 ? 'abierta' : 'cerrada'; p.ojos = m > 2700 ? 'apretados' : p.ojos; }
      break; }
    case 'adivina': { // el mono adivino: escucha con la mano en la oreja y los ojos cerrados; después levanta el índice: ¡ya sabe!
      const m = t % 3600; p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.4, 40]; p.pieF = [21.2, 40];
      p.cuello = [20.6, 12.2]; p.cabezaD = [1.6, -5.3]; p.manoA = [26, 21.6]; p.lat = [-2.4, 4.6]; p.bola = true;
      if (m < 2000) { p.manoF = [21.2, 8.4]; p.lat = [-2.4, 6]; p.abreF = 1; p.ojos = 'cerrados'; p.inclina = 0.18; p.gira = -0.45; }
      else { p.manoF = [22.6, 3]; p.lat = [-2.4, 8]; p.abreF = 1; p.dedo = true; p.boca = 'abierta'; p.ojos = 'apretados'; p.inclina = -0.2; }
      break; }
    // (2026-12-16) los famosos nuevos
    case 'rafiki': { // Rafiki: apoyado en su vara; levanta algo en alto con la otra mano (como cuando presenta al rey), con
      // los ojos cerrados, y después canturrea (sin palabras)
      const m = t % 4000; p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.4, 40]; p.pieF = [21, 40]; p.pieLat = [-2.4, 2.4];
      p.cuello = [20.8, 12.4]; p.cabezaD = [1.6, -5.3]; p.manoA = [23.6, 21]; p.lat = [-4.2, 3.8];
      if (m < 2200) { const u = Math.min(1, m / 450); p.manoF = [23 + u, 20 - u * 18.5]; p.lat = [-4.2, 3 + u * 4]; p.abreF = 1; p.inclina = -0.35 * u; p.boca = m > 500 ? 'abierta' : 'cerrada'; p.ojos = 'cerrados'; }
      else { p.manoF = [24.8, 18.6]; p.lat = [-4.2, 3]; p.ojos = (t % 2900) < 150 ? 'cerrados' : 'abiertos'; p.boca = f2(300) ? 'abierta' : 'cerrada'; }
      break; }
    case 'platillos': { // el mono de juguete: golpea los platillos sin parar, con la sonrisa fija y los ojos bien abiertos
      const s = f2(220); p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.6, 40]; p.pieF = [20.6, 40]; p.pieLat = [-2.2, 2.2];
      p.cuello = [20.6, 12.2]; p.cabezaD = [1.6, -5.3]; p.inclina = s ? -0.12 : 0.04; p.boca = 'dientes'; p.ojos = 'abiertos';
      p.manoA = [25.6, 15.8]; p.manoF = [25.6, 15.8]; p.lat = s ? [-1.1, 1.1] : [-6.4, 6.4]; p.abreA = -1; p.abreF = 1; break; }
    case 'mojo': { // Mojo Jojo: se frota las manos tramando un plan y después levanta los puños con una risa malvada
      const m = t % 3600; p.escritorio = false; p.silla = null; p.cadera = [20, 25.4]; p.pieA = [19.2, 40]; p.pieF = [21.2, 40]; p.pieLat = [-3.4, 3.4]; // petiso: rodillas flojas
      p.cuello = [20.6, 14.2]; p.cabezaD = [1.6, -5.3]; p.ojos = 'enojados';
      // (2026-12-17) primero trama, como en la imagen: una mano en el mentón y la otra en la cintura, la cabeza ladeada
      if (m < 1600) { p.manoF = [25.6, 13.2]; p.lat = [-4.4, 1]; p.dedo = true; p.manoA = [21.6, 25.6]; p.abreA = -1; p.inclina = 0.12; p.gira = 0.25; p.boca = 'cerrada'; }
      else if (m < 2400) { const s = f2(110); p.manoA = [25, 19 + s * 0.5]; p.manoF = [25.4, 18.6 - s * 0.5]; p.lat = [-0.9, 0.9]; p.inclina = 0.15; p.boca = 'dientes'; }
      else { p.manoA = [22, 6]; p.manoF = [22, 6]; p.lat = [-6.5, 6.5]; p.abreA = -1; p.abreF = 1; p.inclina = -0.4; p.boca = 'grito'; }
      break; }
    case 'coronel': { // el fundador: derecho, se acomoda los anteojos y levanta el índice (la receta es secreta)
      const m = t % 4000; p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.2, 40]; p.pieF = [21.4, 40];
      p.cuello = [20.6, 12.2]; p.cabezaD = [1.6, -5.3]; p.ojos = (t % 3100) < 140 ? 'cerrados' : 'abiertos'; p.manoA = [22.6, 25]; p.lat = [-4.2, 4];
      if (m < 1500) { p.manoF = [24.6, 17.8]; p.lat = [-4.2, 1.8]; }
      else if (m < 2400) { p.manoF = [24.4, 8.6]; p.lat = [-4.2, 1.6]; p.inclina = 0.1; }
      else { p.manoF = [23, 4.4]; p.lat = [-4.2, 8]; p.abreF = 1; p.dedo = true; p.boca = 'abierta'; p.inclina = -0.15; }
      break; }
    case 'vacio': p.mono = false; break;
    // ---- el jefe: siempre de pie, derecho, serio ----
    case 'jcaminar': case 'llevar': { // camina por el pasillo con el maletín; llevar: más rápido, con un mono que lo sigue atrás
      const lleva = nombre === 'llevar', c = (t / (lleva ? 480 : 620)) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.5;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4 - b]; p.cuello = [lleva ? 21.6 : 20.8, 12.4 - b]; p.cabezaD = [1.6, -5.3]; p.inclina = lleva ? 0.05 : -0.06;
      p.pieA = [20 - s * 3.6, 40 - Math.max(0, -Math.cos(c)) * 1.2]; p.pieF = [20 + s * 3.6, 40 - Math.max(0, Math.cos(c)) * 1.2];
      p.manoF = [20 - s * 3.6, 29.4 - Math.abs(s) * 0.6]; p.lat = [-4.6, 5]; p.ojos = 'enojados'; // brazo casi recto (bien abajo, no se quiebra)
      // llevar: el mono lo sigue solo, atrás (sin tomarse de la mano): el jefe va más rápido y apretando los dientes
      p.manoA = [20 + s * 2.4, 28.6]; p.maletin = true; if (lleva) p.boca = 'dientes';
      break; }
    case 'jparado': { // parado esperando: se acomoda las solapas del saco (tira hacia abajo cada tanto) y parpadea
      const m = t % 2600, tira = m > 1900 && m < 2300 ? 1 : 0;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.2, 40]; p.pieF = [21.4, 40]; p.cuello = [20.6, 12.2 + tira * 0.2]; p.cabezaD = [1.6, -5.3];
      p.inclina = -0.08 + tira * 0.06; p.manoA = [24.2, 17.4 + tira * 1.6]; p.manoF = [24.4, 17.8 + tira * 1.6]; p.lat = [-1.7, 1.7];
      p.ojos = (t % 3100) < 140 ? 'cerrados' : 'enojados'; break; }
    case 'jreverencia': { // F18b: reverencia al virrey que pasa: se inclina con una mano en la panza y la otra atrás (t: 0–1600)
      const u = Math.sin(Math.min(1, t / 1600) * Math.PI);
      p.escritorio = false; p.silla = null; p.cadera = [20 - u * 0.6, 23.4]; p.pieA = [19.2, 40]; p.pieF = [21.4, 40];
      p.cuello = [20.6 + u * 4.2, 12.2 + u * 2.6]; p.cabezaD = [1.6, -5.3]; p.inclina = -0.08 + u * 0.75;
      p.manoF = [23.6 + u * 1.6, 21.6 + u * 1.2]; p.manoA = [16.4, 24.6]; p.lat = [-1.7, 3.2];
      p.ojos = u > 0.4 ? 'cerrados' : 'abiertos'; break; }
    case 'jbaila': { // fiesta (2026-12-13): una coreografía disco de 8 tiempos a 120 bpm (500 ms el tiempo, 4 s la vuelta), de frente.
      // 1–4: el «Travolta»: el índice arriba en diagonal y abajo cruzado, la otra mano en la cintura, la cadera de un lado al
      // otro y el pie que marca; 5–6: las manos que ruedan delante del pecho con la cadera que tiembla; 7: un giro entero
      // con los brazos en V; 8: salto con los brazos abiertos («¡ta-da!»). Rebota con las rodillas en cada tiempo.
      const b = Math.floor(t / 500) % 8, u = (t % 500) / 500, ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
      const L2 = (a, c, e) => [a[0] + (c[0] - a[0]) * e, a[1] + (c[1] - a[1]) * e], dip = (1 - Math.cos(2 * Math.PI * u)) / 2 * 0.9;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4 + dip]; p.pieA = [19.4, 40]; p.pieF = [20.6, 40];
      p.cuello = [20.4, 12.2 + dip]; p.cabezaD = [1.5, -5.3]; p.inclina = -0.12; p.ojos = 'apretados'; p.boca = 'abierta'; p.cola = 'arriba';
      if (b < 4) { // Travolta: en los pares apunta arriba (y el pie marca afuera); en los impares, abajo cruzado
        const arriba = b % 2 === 0, e = ss(u * 3.2), lado = arriba ? 1 : -1;
        const de = arriba ? [25.2, 26.4] : [21.4, 2.6], a = arriba ? [21.4, 2.6] : [25.2, 26.4];
        p.manoF = L2(de, a, e); const latF = arriba ? -1.4 + e * 11.9 : 10.5 - e * 11.9;
        p.manoA = [19.4, 24.2]; p.lat = [-5.4, latF]; p.abreA = -1; p.dedo = true;
        p.ladeo = lado * (-1 + 2 * e) * 2; p.ladeoC = -p.ladeo * 0.2; p.gira = arriba ? 0.35 * e : -0.25 * e; p.inclina = arriba ? -0.3 * e : 0.1 * e;
        p.pieLat = arriba ? [-3, 3 + e * 2.6] : [-3 - e * 1.2, 3]; if (arriba) p.pieF = [20.6, 40 - Math.sin(Math.PI * u) * 0.8];
        p.ojos = arriba && e > 0.5 ? 'apretados' : 'abiertos';
      } else if (b < 6) { // las manos ruedan una alrededor de la otra delante del pecho; la cadera tiembla
        const g = (t / 250) * Math.PI * 2, r = 1.6;
        p.manoA = [27.6 + Math.cos(g) * r, 17.8 + Math.sin(g) * r]; p.manoF = [27.6 - Math.cos(g) * r, 17.8 - Math.sin(g) * r];
        p.lat = [-1.6, 1.6]; p.ladeo = Math.sin(t / 125 * Math.PI) * 1.4; p.ladeoC = -p.ladeo * 0.3; p.inclina = -0.2; p.gira = Math.sin(t / 500 * Math.PI) * 0.3;
        p.pieLat = [-3.2, 3.2]; p.boca = 'abierta';
      } else if (b === 6) { // el giro, con los brazos en V
        const e = ss(u * 1.15); p.cuerpo = e * Math.PI * 2;
        p.manoA = [20.6, 2.8]; p.manoF = [20.6, 2.8]; p.lat = [-7, 7]; p.abreA = -1; p.abreF = 1; p.inclina = -0.3; p.pieLat = [-1.4, 1.4];
      } else { // ¡ta-da!: salto y brazos abiertos
        const s = Math.sin(Math.PI * Math.min(1, u * 1.6)), al = s * 2.2;
        p.cadera = [20, 23.4 - al]; p.cuello = [20.4, 12.2 - al]; p.pieA = [19.4, 40 - al]; p.pieF = [20.6, 40 - al]; p.pieLat = [-3, 3];
        p.manoA = [21.6, 11.4 - al]; p.manoF = [21.6, 11.4 - al]; p.lat = [-11, 11]; p.abreA = -1; p.abreF = 1; p.inclina = -0.35; p.boca = 'grito';
      }
      break; }
    case 'jcomer': { // de pie, se come una banana bien tranquilo. #0: la saca del bolsillo del saco; #1: ya la tiene (la robada).
      // Después, como el mono sentado: la mira, la pela en 3 tiras y la come en 4 mordiscos (pasos de 360 ms), sobrador.
      const bol = estilo % 2 === 0, ini = bol ? 1300 : 0, m = t % (ini + 14 * 360);
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [19.2, 40]; p.pieF = [21.4, 40]; p.cuello = [20.6, 12.2]; p.cabezaD = [1.6, -5.3];
      p.manoA = [19.4, 24]; p.lat = [-5.2, 4.2]; p.abreA = -1; p.ojos = 'abiertos';
      const sh = ([x, y]) => [x - 1.8, y - 4.4];                       // lo de comer sentado, subido a la altura de parado
      if (m < ini) { // mano al bolsillo del costado y sale con la banana
        if (m < 600) p.manoF = [22.6, 26.4];
        else { const u = (m - 600) / 700, e = u * u * (3 - 2 * u); p.manoF = [22.6 + e * 6.6, 26.4 - e * 9.4]; p.banana = { pelada: 0 }; p.lat = [-5.2, 4.2 - e * 2]; }
        p.ojos = m < 600 ? 'enojados' : 'abiertos'; break;
      }
      const k = Math.floor((m - ini) / 360); p.inclina = 0.1; p.lat = [-3.2, 1.6];
      p.manoA = sh([33.5, 23.4]); p.manoF = sh([31.4, 21.4]); p.abreA = 0;
      if (k < 2) p.banana = { pelada: 0 };
      else if (k < 8) { const j = k - 2, tira = j >> 1, tira0 = j & 1; p.banana = { pelada: tira + tira0, tirando: !tira0 };
        p.lat = [0.4, 1.6]; p.manoA = sh(tira0 ? [32.2, 21] : [33.6, 16.6]); }
      else { const j = k - 8, muerde = !(j & 1); p.inclina = -0.05; p.banana = { pelada: 3, comiendo: true, largo: 5 - (j >> 1) * 0.9 };
        p.manoA = [19.4, 24]; p.lat = [-5.2, 1.6]; p.abreA = -1; p.manoF = sh(muerde ? [31.6, 18.4] : [32.4, 20.4]); p.boca = muerde ? 'abierta' : 'mastica'; p.ojos = muerde ? 'abiertos' : 'apretados'; }
      break; }
    case 'jteclado': { // F10 (D50): camina con un teclado de repuesto agarrado con las dos manos delante de la panza (sin maletín)
      const c = (t / 620) * Math.PI * 2, s = Math.sin(c), b = Math.abs(Math.cos(c)) * 0.5;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4 - b]; p.cuello = [21, 12.4 - b]; p.cabezaD = [1.6, -5.3]; p.inclina = 0.02;
      p.pieA = [20 - s * 3.6, 40 - Math.max(0, -Math.cos(c)) * 1.2]; p.pieF = [20 + s * 3.6, 40 - Math.max(0, Math.cos(c)) * 1.2];
      const en = [27.4, 21.2 - b]; p.teclado = 'mano'; p.tecladoEn = en; p.tecladoInc = -0.15; p.manoA = en; p.manoF = en; p.lat = [-5.6, 5.6]; p.ojos = 'enojados';
      break; }
    case 'jdar': { // F10 (D50): se lo da al mono: los brazos estirados con el teclado; #1: lo agarra de la mesa (inclinado)
      const agarra = estilo % 2 === 1;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [18.6, 40]; p.pieF = [22.2, 40];
      p.cuello = agarra ? [24.4, 14.2] : [22, 12.6]; p.cabezaD = [2, -5.1]; p.inclina = agarra ? 0.35 : 0.06;
      const en = agarra ? [31.6, 24.4] : [32.2, 18.6]; p.teclado = 'mano'; p.tecladoEn = en; p.tecladoInc = agarra ? 0 : -0.25; p.manoA = en; p.manoF = en; p.lat = [-5.6, 5.6];
      p.ojos = 'enojados'; p.boca = agarra ? 'cerrada' : 'dientes'; break; }
    // F12: se resbaló con una cáscara. Las mismas piezas que el mono caído: boca arriba, mareado y con estrellas, una
    // pierna doblada y la otra que se sacude; el maletín quedó tirado en el piso, al lado.
    case 'jcaido': { const s = f2(300); p.escritorio = false; p.silla = null; p.cadera = [26, 37.2]; p.cuello = [15.6, 36.2]; p.cabezaD = [-5, -0.6]; p.inclina = -1.45; p.gira = 0.7;
      p.pieA = [35.6, 40]; p.pieF = [42.2 - s * 0.4, 38.2 - s * 0.9]; p.pieDir = [[2.6, 0.2], [0.7, -2.5]];
      p.manoA = [14 - s * 0.6, 33.5 - s * 0.8]; p.manoF = [21 + s * 0.6, 37.6]; p.lat = [-5.5, 7.5]; p.abreA = -1; p.abreF = 1;
      p.ojos = 'mareados'; p.boca = 'abierta'; p.cola = 'suelo'; p.estrellas = true; p.maletinPiso = [47, 2.5]; break; }
    // F12: se levanta del piso (de jcaido a jparado en JLEVANTA_MS): se sienta, apoya un pie y se para, ya enojado.
    case 'jlevanta': { const u = Math.min(1, Math.max(0, t / JLEVANTA_MS)), e = u * u * (3 - 2 * u), A = pose('jcaido', 0), B = pose('jparado', 0);
      const mz = (a, b) => Array.isArray(a) ? a.map((x, i) => mz(x, b[i])) : a + (b - a) * e;
      Object.assign(p, B); for (const k of ['cadera', 'cuello', 'cabezaD', 'inclina', 'gira', 'pieA', 'pieF', 'manoA', 'manoF', 'lat']) p[k] = mz(A[k] ?? 0, B[k] ?? 0);
      p.pieDir = e < 0.5 ? A.pieDir : null; p.ojos = e < 0.35 ? 'mareados' : 'enojados'; p.boca = e < 0.6 ? 'abierta' : 'dientes'; p.maletinPiso = A.maletinPiso; break; }
    // F12: ruge de furia como un gorila: sube los brazos bien abiertos con los puños cerrados, la cabeza para atrás, la
    // boca bien abierta, y tiembla. El maletín sigue en el piso.
    case 'jruge': { const s = f2(90), u = Math.min(1, t / JRUGE_SUBE_MS), e = u * u * (3 - 2 * u), q = (a, b) => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [17.6, 40]; p.pieF = [22.8, 40]; p.cuello = [20.4 - e * 0.6, 12.2 - e * 0.3]; p.cabezaD = [1.2, -5.5];
      p.inclina = -0.08 - e * 0.14; p.manoA = q([24.2, 17.4], [20.2, 3.4 + s * 0.7]); p.manoF = q([24.4, 17.8], [21, 3.2 - s * 0.7]); p.lat = [-1.7 - e * 8.3, 1.7 + e * 8.3];
      p.ojos = 'enojados'; p.boca = e > 0.4 ? 'grito' : 'dientes'; p.cola = 'arriba'; p.maletinPiso = [47, 2.5]; break; }
    // El final del Quijote (2026-12-28): hojea el libro terminado, con el maletín en el piso. Da vuelta una hoja despacio,
    // otra, después muchas de golpe, y termina asintiendo con la cabeza.
    case 'jhojea': { const m = Math.min(JHOJEA_MS - 1, t), H = [[700, 600], [1700, 500], [2700, 180], [2900, 180], [3100, 180], [3300, 180], [3500, 180], [3700, 180]];
      const h = H.find(([a, d]) => m >= a && m < a + d), u = h ? (m - h[0]) / h[1] : 0, si = m > 4100 ? Math.max(0, Math.sin((m - 4100) / 550 * Math.PI * 2)) : 0;
      p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [18.8, 40]; p.pieF = [21.8, 40]; p.cuello = [20.8, 12.3]; p.cabezaD = [2.4, -4.7 + si * 1.1];
      p.inclina = 0.3 + si * 0.3; p.gira = h ? 0 : ((m % 900) / 900 - 0.5) * 0.24;
      p.libro = { en: [29.2, 19], hoja: h ? u : null, tapa: '#3a2a6e' }; p.manoA = [28.2, 19.6]; p.manoF = [28.2, 19.6]; p.lat = [-4.4, 4.4];
      if (h) { p.manoF = [28.8, 18.6 - Math.sin(u * Math.PI) * 3]; p.lat = [-4.4, 4.2 - u * 6]; }
      p.ojos = m > 4100 ? (si > 0.3 ? 'cerrados' : 'abiertos') : (m % 1900) < 130 ? 'cerrados' : 'abiertos'; p.boca = m > 2700 && m < 3900 ? 'abierta' : 'cerrada'; p.maletinPiso = [15, -5.5]; break; }
    // Se agacha al maletín y saca una pila de hojas en blanco más alta que él; hace fuerza, tambalea y la apoya adelante.
    case 'jsaca': { const ss = (a, b) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x); }, mz = (a, b, e) => a.map((x, i) => x + (b[i] - x) * e);
      const baja = ss(0, 450), sube = ss(750, 1350), deja = ss(1750, JSACA_APOYA), suelta = ss(JSACA_APOYA + 60, JSACA_MS - 150), dob = Math.max(baja * (1 - sube), deja * (1 - suelta));
      const tam = t > 750 && t < 1750 ? Math.sin(t / 90) * 0.8 : 0;
      p.escritorio = false; p.silla = null; p.cadera = [20 - dob * 2.2, 23.4 + dob * 4]; p.pieA = [18.4, 40]; p.pieF = [21.8, 40]; p.cuello = [20.6 + dob * 5 + tam * 0.5, 12.2 + dob * 8]; p.cabezaD = [1.9, -5.1];
      p.inclina = dob * 0.35; p.lat = [-4.6, 4.6]; p.maletinPiso = [15, -5.5];
      const abajo = [32.5, 36.6], arriba = [29, 24];
      if (t < 750) { p.manoA = p.manoF = mz([24.2, 17.4], [28.5, 35.5], baja); if (t > 450) p.lat = [-3 + Math.sin(t / 45), 3 + Math.sin(t / 45)]; }
      else { const en = mz(mz([28.5, 35.5], arriba, sube), abajo, deja); en[0] += tam * 0.6; p.manoA = p.manoF = suelta > 0 ? mz(abajo, [24.2, 17.4], suelta) : en;
        if (t < JSACA_APOYA) p.resmas = { en: [en[0], en[1] + deja * 4.4], n: Math.max(1, Math.round(PILA_HOJAS * sube)), tam }; }
      p.ojos = t > 750 && t < JSACA_APOYA ? 'apretados' : 'abiertos'; p.boca = t > 750 && t < JSACA_APOYA ? 'dientes' : 'cerrada'; break; }
    case 'jpila': p.escritorio = false; p.silla = null; p.mono = false; p.resmas = { en: [32.5, 41], n: PILA_HOJAS }; break; // la pila sola, donde la dejó
    case 'reta': { // reta a un mono: se inclina hacia él, lo señala con el brazo estirado y le grita; la otra mano en la cintura
      const s = f2(450); p.escritorio = false; p.silla = null; p.cadera = [20, 23.4]; p.pieA = [18.4, 40]; p.pieF = [22.4, 40];
      p.cuello = [22.2, 12.6]; p.cabezaD = [2, -5.1]; p.inclina = -0.05; p.gira = -0.1;
      p.manoF = [34.4, 13.6 + s * 0.8]; p.manoA = [18.6, 24]; p.lat = [-5.4, 3]; p.abreA = -1; p.dedo = true;
      p.ojos = 'enojados'; p.boca = s ? 'dientes' : 'grito'; break; }
  }
  return p;
}

// Dos huesos en 3D: el codo se dobla en el plano (adelante, arriba) del mono, hacia abajo o hacia el costado pedido.
function ik3(S, T, L1, L2, pista) {
  let d = sb(T, S), L = Math.hypot(...d) || 0.01; const max = L1 + L2 - 0.05;
  if (L > max) { T = ad(S, mu(d, max / L)); d = sb(T, S); L = max; }
  const a = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L * L - L2 * L2) / (2 * L1 * L)))), dn = nz(d);
  let perp = sb(pista, mu(dn, dt(pista, dn))); perp = nz(perp);
  return { codo: ad(S, ad(mu(dn, L1 * Math.cos(a)), mu(perp, L1 * Math.sin(a)))), fin: T };
}

// ---- teclado ----
// O: centro de la carcasa; A: hacia el lado lejano del mono, U: arriba, Wd: a lo ancho. mitad: 0 entero, ±1 una mitad.
function teclado(parte, O, A, U, Wd, mitad = 0, tecla = null) {
  const caso = rampa(TECLAS), tc = rampa(TECLA), ej = [A, U, Wd], pt = (a, u, w) => ad(O, ad(ad(mu(A, a), mu(U, u)), mu(Wd, w)));
  parte('teclado', caso, caja(pt(0, 0, mitad * 3.2), ej, [2.9, 0.38, mitad ? 3.05 : 6.3]));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
    const w = -5.1 + c * 2.04 + r * 0.5; if (w > 5.6 || (mitad && Math.sign(w) !== mitad) || (mitad && Math.abs(w) < 0.6)) continue;
    const hunde = tecla && tecla.some(([tr, ts]) => tr === r && Math.abs(ts - w) < 1) ? 0.22 : 0;
    parte('teclas', tc, caja(pt(-0.3 + r * 1.95, 0.55 - hunde, w), ej, [0.62, 0.2, 0.78]));
  }
  parte('teclas', tc, caja(pt(-2.1, 0.55, mitad * 1.6), ej, [0.42, 0.2, mitad ? 1.2 : 2.9]));
}
// Pedazos del teclado roto, r ms después del golpe (Infinity: ya quietos). Cada rotura es distinta: la variante elige
// cómo quedan las dos mitades y dónde caen las teclas sueltas (que vuelan y caen sobre la mesa o al piso).
// Cada pedazo: { f, u, s, giro, tumba, mitad | tecla }.
const MITADES = [
  // partido al medio y doblado como techito: los bordes rotos quedan levantados
  [{ f: 0.2, s: -0.5, u: 2.1, giro: -0.3, tumba: -0.34 }, { f: 0.2, s: 0.5, u: 2.1, giro: 0.3, tumba: 0.34 }],
  // dos mitades sueltas: una se queda cerca del mono, la otra se va al fondo de la mesa, giradas
  [{ f: 1.2, s: -1, u: 0, giro: 0.45, tumba: 0 }, { f: 4.6, s: 1.4, u: 0, giro: -0.7, tumba: 0 }],
  // una mitad queda inclinada sobre la mesa y la otra sale volando y cae al piso
  [{ f: 0.6, s: -0.6, u: 0.9, giro: 0.25, tumba: -0.18 }, { f: 4, s: 12.5, u: -15.6, giro: 1.6, tumba: 0.5, vuela: true }]
];
const azar = (n, i) => { const x = Math.sin(n * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
// Hoja A4 doblada n veces (unidades del títere: la cabeza mide ~10): cada doblez parte por la mitad un lado (se alternan)
// y duplica las capas. El grosor está exagerado (si no, no se ve), pero a los 7 queda casi un cubito, como en la realidad
// (2^7 = 128 capas de 0,1 mm ≈ 1,3 cm contra un lado de ~2–3 cm). a: a lo largo del mono, b: a lo ancho.
export function dimsHoja(n) {
  return { a: Math.max(2.1, 9.4 / 2 ** Math.ceil(n / 2)), b: Math.max(2.1, 6.6 / 2 ** Math.floor(n / 2)), g: 0.06 * 1.6 ** n };
}
const COLORES_RUBIK = ['#f4f4f0', '#d63a32', '#2f63d6', '#2fae5c', '#f2d23a', '#f08a2a'];
// Cubo de Rubik de lado 2r en C con ejes E = [adelante, arriba, costado]: 3 capas; la de arriba girada `giro` radianes.
// Armado: cada cara de un solo color; si no, colores al azar según la semilla.
function cuboRubik(parte, C, E, r, { giro = 0, semilla = 0, armado = false } = {}) {
  const [A, U, S] = E, c = Math.cos(giro), si = Math.sin(giro), At = ad(mu(A, c), mu(S, si)), St = sb(mu(S, c), mu(A, si));
  let k = 0;
  for (let L = 0; L < 3; L++) {
    const ej = L === 2 ? [At, U, St] : [A, U, S], cc = ad(C, mu(U, (L - 1) * r * 2 / 3));
    parte('cubo', rampa('#1b1d24'), caja(cc, ej, [r, r / 3 - 0.02, r]));
    const caras = [[0, 1], [2, 1], [0, -1], [2, -1]]; if (L === 2) caras.push([1, 1]);
    caras.forEach(([ax, sg], ci) => {
      const otros = ax === 1 ? [0, 2] : [ax === 0 ? 2 : 0], filas = ax === 1 ? [-1, 0, 1] : [0];
      for (const f of filas) for (const g of [-1, 0, 1]) {
        const off = [0, 0, 0]; off[ax] = sg * (r + 0.02);
        if (ax === 1) { off[0] = f * r * 2 / 3; off[2] = g * r * 2 / 3; } else off[otros[0]] = g * r * 2 / 3;
        const ctr = ad(cc, ad(ad(mu(ej[0], off[0]), mu(ej[1], off[1])), mu(ej[2], off[2])));
        const hh = [r / 3 - 0.08, r / 3 - 0.1, r / 3 - 0.08]; hh[ax] = 0.04;
        const col = armado ? COLORES_RUBIK[ax === 1 ? 0 : 1 + ci] : COLORES_RUBIK[Math.floor(azar(semilla + 3, k) * 6)]; k++;
        parte('sticker', rampa(col), caja(ctr, ej, hh), { plano: true });
      }
    });
  }
}
// Avión de papel con la punta hacia F (ejes [F, arriba, costado]), centrado en C.
// Pollo de goma amarillo (cuerpo, cuello largo, cabeza con cresta roja, pico y patas naranjas). apretado: lo estrujan.
function polloGoma(parte, C, E, e = 1, apretado = false) {
  const [F, U, S] = E, at = (f, u, s2 = 0) => ad(C, ad(ad(mu(F, f * e), mu(U, u * e)), mu(S, s2 * e)));
  const am = rampa('#f2d23c'), na = rampa('#f08a24'), q = apretado ? 0.65 : 1, hu = apretado ? 2.2 : 3.5;
  parte('pollo', am, eli(at(0, 0), E, [2.2 * e * (apretado ? 1.15 : 1), 1.2 * e * q, 1.3 * e * (apretado ? 1.15 : 1)]));
  parte('pollo', am, cap(at(1.5, 0.5), at(2.5, hu - 0.4), 0.45 * e));
  parte('pollo', am, esf(at(2.6, hu), 0.8 * e));
  parte('cresta', rampa('#d0342b'), esf(at(2.4, hu + 0.85), 0.38 * e));
  parte('pico', na, cap(at(3.2, hu - 0.1), at(apretado ? 4.3 : 3.9, hu - 0.2), (apretado ? 0.34 : 0.26) * e));
  for (const k of [-0.5, 0.5]) { parte('ojo', rampa('#1b1a22'), esf(at(2.95, hu + 0.25, k), 0.16 * e)); parte('pata', na, cap(at(-0.2, -0.9, k), at(0.4, -1.6, k * 1.4), 0.2 * e)); }
}
// Almohadón pedorro: un globo de goma rosado chato con la boquilla.
function almohadon(parte, C, E) {
  const [F, U] = E; parte('almohadon', rampa('#e2557a'), eli(C, E, [2.5, 0.6, 2.5]));
  parte('boquilla', rampa('#c43d63'), cap(ad(C, mu(F, 2.2)), ad(C, ad(mu(F, 3.4), mu(U, -0.2))), 0.45));
}
function avionPapel(parte, C, E, e = 1) {
  const [F, U, S] = E, al = 0.42;
  for (const sg of [-1, 1]) { const U2 = nz(ad(U, mu(S, sg * al))), W2 = nz(cr(F, U2)); parte('ala', rampa(PAPEL), caja(ad(ad(C, mu(U, 0.5 * e)), mu(S, sg * 1.1 * e)), [F, U2, W2], [3.3 * e, 0.05, 1.1 * e])); }
  parte('quilla', rampa(PAPEL), caja(C, E, [3 * e, 0.5 * e, 0.06]));
}
function piezasRotas(r, hw, variante = 0) {
  const KF = 14.8, KU = 16.1, G = 95, u0 = KU + 0.4, tt = Math.min(r, 2500) / 1000, L = [];
  for (const [i, m] of MITADES[variante % MITADES.length].entries()) {
    const k = Math.min(1, tt / (m.vuela ? 0.45 : 0.22)), salto = Math.sin(Math.PI * k) * (m.vuela ? 7 : 2.6);
    L.push({ f: KF + m.f * k, u: u0 + m.u * k + salto, s: m.s * k, giro: m.giro * k, tumba: m.tumba * k, mitad: i ? 1 : -1 });
  }
  for (let i = 0; i < 7; i++) { // teclas sueltas: salen hacia arriba y a los costados y caen donde caigan
    const a = azar(variante, i) * Math.PI * 2, vel = 7 + azar(variante, i + 9) * 11, v = [Math.cos(a) * vel, 17 + azar(variante, i + 20) * 11, Math.sin(a) * vel * 1.2];
    const f0 = KF + (azar(variante, i + 30) - 0.5) * 4, s0 = (azar(variante, i + 40) - 0.5) * 10, ua = u0 + 0.6;
    const tm = 2 * v[1] / G, fm = f0 + v[0] * tm, sm = s0 + v[2] * tm, piso = Math.abs(fm - 17) < 5.6 && Math.abs(sm) < hw - 0.4 ? KU + 0.3 : 0.3;
    const tl = (v[1] + Math.sqrt(v[1] ** 2 + 2 * G * (ua - piso))) / G, ti = Math.min(tt, tl), gi = (azar(variante, i + 50) - 0.5) * 10;
    L.push({ f: f0 + v[0] * ti, u: Math.max(piso, ua + v[1] * ti - G * ti * ti / 2), s: s0 + v[2] * ti, giro: gi * ti, tumba: ti < tl ? gi * ti * 0.7 : Math.round(gi * tl * 0.7 / Math.PI) * Math.PI, tecla: true });
  }
  return L;
}

// ---- el puesto: silla, escritorio largo (tramo), monitor, teclado y el mono ----
// o: { mira: ±1 (mira hacia +x o -x), giro: grados hacia la cámara, x, z: posición del puesto, ancho del tramo de mesa }
const MADERA = '#d9dde3', MADERA2 = '#aab3bf', PATA = '#8c96a3', SILLA = '#8f9bad', SILLA2 = '#646f80', TECLA = '#363e4c', TECLAS = '#8f9cb2', MONITOR = '#b9c1cc', PANTALLA = '#6fae8a';
export function puesto(esp, nombre, t, o = {}) {
  const { mira = 1, giro = 0, x = 0, z = 0, mesa = true, conMono = true } = o;
  const E = FIGURAS[esp] || ESPECIES[esp], P = pose(nombre, t, o.estilo), hay = conMono && P.mono !== false; P.tt = t; // tt: la capa flamea con el reloj
  if (E.serio && (P.ojos === 'abiertos' || P.ojos == null)) P.ojos = 'enojados'; // César: el ceño siempre fruncido
  if (E.piernas && P.silla == null) { // (2026-12-17) piernas más cortas: todo lo de la cintura para arriba baja lo que se acortaron
    const b = (1 - E.piernas) * 17.2, baja = k => { if (Array.isArray(P[k])) P[k] = [P[k][0], P[k][1] + b]; };
    for (const k of ['cadera', 'cuello', 'manoA', 'manoF']) baja(k);
  }
  if (E.nene && P.silla == null) { const f = E.nene; // cuerpo de nene: el alto del cuerpo y el paso, más cortos
    for (const k of ['cadera', 'cuello', 'manoA', 'manoF', 'pieA', 'pieF']) if (Array.isArray(P[k])) P[k] = [20 + (P[k][0] - 20) * 0.85, 40 - (40 - P[k][1]) * f];
    P.cabezaD = [P.cabezaD[0] * 0.6, P.cabezaD[1] - 0.6]; }
  const g = o.ang != null ? o.ang * Math.PI / 180 : (mira > 0 ? 0 : Math.PI) + (giro * Math.PI / 180) * mira; // ang: hacia dónde mira, en grados (90 = hacia la cámara)
  let F = [Math.cos(g), 0, Math.sin(g)];                         // hacia donde mira
  let S = nz(cr(F, Y)); if (S[2] < 0) S = mu(S, -1);              // costado que da a la cámara (ahí van los brazos y piernas "de adelante")
  let base = [x, 0, z];
  const W = (f, u, s = 0) => ad(base, ad(ad(mu(F, f), mu(Y, u)), mu(S, s)));
  const D2 = (pt, s = 0) => W(pt[0] - 20, 41 - pt[1], s);         // de los números 2D al mundo
  let ejes = [F, Y, S];
  const L = [];
  const parte = (g, c, f, extra = {}) => L.push({ g, c, f, ...extra });
  const pelo = rampa(E.pelo), atras = rampa(mix(hx(E.pelo), [16, 10, 26], 0.18)), cara = rampa(E.cara), hoc = rampa(E.hocico), oreja = rampa(E.oreja), mano = rampa(E.mano);
  // con traje (el jefe): saco y pantalón en vez de pelo, zapatos negros; la cabeza, las manos y la cola siguen siendo de mono
  const saco = E.traje ? rampa(E.traje, [8, 8, 20]) : pelo, saco2 = E.traje ? rampa(E.traje2, [8, 8, 20]) : atras, zap = E.traje ? rampa(E.zapato, [0, 0, 0]) : mano, tela = E.traje ? (E.sinRayas ? {} : { rayas: true }) : { pelo: true };
  // silla
  if (P.silla != null) {
    const sx = P.silla, s1 = rampa(SILLA), s2 = rampa(SILLA2), m = rampa(PATA);
    parte('silla', s1, caja(W(-1.5 + sx, 12.7, 0), ejes, [4.6, 0.75, 4.6]));
    parte('respaldo', s1, caja(W(-7.6 + sx, 22.2, 0), ejes, [0.8, 5, 4.2]));
    parte('respaldo', s2, cap(W(-5.6 + sx, 13.4, 0), W(-7.4 + sx, 17.6, 0), 0.7));
    parte('columna', s2, cap(W(-1.5 + sx, 3.4, 0), W(-1.5 + sx, 12, 0), 0.75));
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, e = W(-1.5 + sx + Math.cos(a) * 5.2, 2.4, Math.sin(a) * 5.2);
      parte('base', s2, cap(W(-1.5 + sx, 3.2, 0), e, 0.6)); parte('ruedas', m, esf(ad(e, [0, -1.2, 0]), 1.05)); }
  }
  // escritorio: tramo de mesa larga (tapa gruesa, faldón y patas con travesaño), monitor y teclado
  if (P.escritorio && mesa) {
    L.mesaMarco = { base, F }; // al hornear: para separar lo que queda debajo de la mesa (capa de abajo, ver rasterizar)
    const mad = rampa(MADERA), m2 = rampa(MADERA2), pt = rampa(PATA), hw = o.ancho ?? 7.6;
    // la tapa entera de la mesa larga (de 11 a 31, como en la sala: js/sala.js MESA): al hornear tapa las rodillas y los
    // pies que quedan debajo (si cubría solo la mitad del mono, se le veían las piernas encima de la mesa en la sala)
    if (!o.tapa) parte('mesa', mad, caja(W(21, 15, 0), ejes, [10, 1.1, hw]));
    else { // al hornear: la tapa hasta la punta (o.tapa a cada lado) con las esquinas redondeadas como en la sala (RR: js/scene.js)
      const RR = 2.2, L2 = o.tapa - RR;
      parte('mesa', mad, caja(W(21, 15, 0), ejes, [10, 1.1, L2]));
      for (const sg of [-1, 1]) {
        parte('mesa', mad, caja(W(21, 15, sg * (L2 + RR / 2)), ejes, [10 - RR, 1.1, RR / 2]));
        for (const f of [11 + RR, 31 - RR]) parte('mesa', mad, eli(W(f, 15, sg * L2), ejes, [RR, 1.1, RR]));
      }
    }
    // los faldones de los dos lados largos (en la sala, el del lado del pasillo tapa los muslos que entran bajo la mesa);
    // van como 'mesa': al hornear no se pintan, solo tapan al mono con su color plano (el del faldón de la sala)
    if (o.tapa) for (const f of [11.8, 30.2]) parte('mesa', m2, caja(W(f, 12.55, 0), ejes, [0.15, 1.35, o.tapa]));
    parte('faldon', m2, caja(W(17, 12.6, 0), ejes, [5.2, 1.4, hw - 0.3]));
    for (const s of [-hw + 0.8, hw - 0.8]) { parte('patas', pt, caja(W(11.8, 6.6, s), ejes, [0.55, 6.6, 0.55])); parte('patas', pt, caja(W(22.2, 6.6, s), ejes, [0.55, 6.6, 0.55])); }
    parte('patas', pt, caja(W(17, 2.6, hw - 0.8), ejes, [5.2, 0.4, 0.4]));
    // sin monitor ni mouse: solo teclean (pedido del usuario)
    // teclado: carcasa clara y baja, dos filas de teclas oscuras grandes y la barra espaciadora del lado del mono
    // (las teclas que tocan las manos se hunden al teclear). Roto: dos mitades separadas y teclas sueltas.
    const KF = 14.8, KU = 16.1;
    if (P.teclado === 'sano') teclado(parte, W(KF, KU + 0.4 + (P.salta || 0), 0), F, Y, S, 0, P.tecla);
    else if (P.teclado === 'roto') for (const z of piezasRotas(P.rotoT ?? Infinity, hw, P.variante ?? o.variante ?? 0)) {
      const cg = Math.cos(z.giro), sg = Math.sin(z.giro), ct = Math.cos(z.tumba), st = Math.sin(z.tumba);
      const A = ad(mu(F, cg), mu(S, sg)), Wd = sb(mu(S, cg), mu(F, sg)), U = ad(mu(Y, ct), mu(Wd, st)), Wt = sb(mu(Wd, ct), mu(Y, st));
      if (z.tecla) parte('migas', rampa(TECLA), caja(W(z.f, z.u, z.s), [A, U, Wt], [0.55, 0.3, 0.75]));
      else teclado(parte, W(z.f, z.u, z.s), A, U, Wt, z.mitad);
    }
  }
  if (hay && P.cuerpo) { // el mono (no los muebles) girado hacia la cámara, sobre su propio lugar: el punto entre los pies no se mueve
    const pie = [(P.pieA[0] + P.pieF[0]) / 2, Math.max(P.pieA[1], P.pieF[1])], antes = D2(pie);
    F = nz(ad(mu(F, Math.cos(P.cuerpo)), mu(S, Math.sin(P.cuerpo)))); S = nz(cr(F, Y)); if (S[2] < 0) S = mu(S, -1); ejes = [F, Y, S];
    base = ad(base, sb(antes, D2(pie)));
  }
  if (P.resmas) { // la pila de hojas en blanco que el jefe saca del maletín: paquetes un poco corridos, con su faja azul
    const { en, n, tam = 0 } = P.resmas, b0 = ad(D2(en), mu(F, 1.2));
    for (let i = 0; i < n; i++) { const c = ad(b0, ad(mu(Y, 1 + i * 2.05), ad(mu(F, (i % 3 - 1) * 0.35 + tam * i * 0.12), mu(S, (i % 2 - 0.5) * 0.6))));
      parte('resma' + i, rampa('#fbf8ee', [90, 90, 120]), caja(c, ejes, [3.6, 0.95, 4.6])); parte('resma' + i, rampa(i % 2 ? '#8fb4dc' : '#6f8fc0'), caja(c, ejes, [3.66, 0.97, 0.7]), { plano: true }); }
  }
  if (hay && P.teclado === 'mano') { // el teclado en las manos, inclinado hacia el mono
    const c = Math.cos(P.tecladoInc || 0), si = Math.sin(P.tecladoInc || 0);
    teclado(parte, D2(P.tecladoEn), sb(mu(F, c), mu(Y, si)), ad(mu(Y, c), mu(F, si)), S);
  }
  if (hay) {
    // cola
    if (!E.sinCola) {
      const tipo = P.cola || E.cola || 'cuelga';
      const pts2 = tipo === 'arriba' ? [[-4.2, 2.6], [-7.6, 4.2], [-10.4, 1.8], [-11, -2], [-9.4, -4]] : tipo === 'suelo' ? [[3, 0.4], [7, 1.6], [10.5, 1.8], [12.6, 0.2]]
        : P.silla == null ? [[-2.6, 0.8], [-5.4, 2.4], [-7.6, 5.6], [-8.8, 9.6], [-11.2, 11.4], [-12.6, 10]] // de pie: sale de la cola del saco, pegada
        : [[-4.2, 2.6], [-6.8, 6.6], [-8.8, 11.4], [-11.6, 12.2], [-12.4, 10]];
      let pts = pts2.map(([dx, dy]) => D2([P.cadera[0] + dx, P.cadera[1] + dy], -0.6));
      if (P.silla === 0 && tipo !== 'suelo' && P.cadera[1] > 26) { // solo si está sentado en la silla
        // sentado: la cola sale por detrás, pasa por encima del asiento y por el hueco bajo el respaldo (al costado del
        // caño) y cae detrás de la silla hacia el piso, sin tocarlo; la prensil sube por detrás del respaldo
        const c = D2([P.cadera[0] - 1.6, P.cadera[1] + 0.6], 1.2), w = (f, u) => W(f, u, 1.9);
        pts = tipo === 'arriba' ? [c, w(-4, 14.9), w(-7.8, 15.4), w(-10.4, 17), w(-11.4, 20.6), w(-10.4, 23.4)]
          : [c, w(-4, 14.9), w(-7.8, 15.4), w(-10.2, 12.6), w(-11, 8.6), w(-10.6, 5.2), w(-9.4, 4.2)];
      }
      const n = E.colaCorta ? 2 : pts.length - 1;
      if (E.colaSuave) { // de pie y con ropa: la cola sale de atrás y cuelga en una curva pareja que se afina de a poco (sin saltos de grosor)
        const c = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 3; j++) { const u = j / 3, a = pts[Math.max(0, i - 1)], b = pts[i], d = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
          c.push(b.map((_, k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u * u * u))); }
        c.push(pts[pts.length - 1]);
        for (let i = 0; i < c.length - 1; i++) parte('cola', atras, cap(c[i], c[i + 1], 1.05 - 0.45 * i / (c.length - 1)), { pelo: true });
      } else for (let i = 0; i < n; i++) parte('cola', atras, cap(pts[i], pts[i + 1], (i ? 0.95 : 1.2) - i * 0.05), { pelo: true });
    }
    // piernas (la rodilla va adelante)
    const pant = E.pantalon ? rampa(E.pantalon, [8, 8, 20]) : null, pant2 = E.pantalon ? rampa(mix(hx(E.pantalon), [8, 8, 20], 0.12), [8, 8, 20]) : null;
    for (const [lado, pie, c0] of [[-1, P.pieA, saco2], [1, P.pieF, E.traje ? saco2 : pelo]]) {
      const c = pant ? (lado > 0 ? pant : pant2) : c0;
      const h = D2(P.cadera, (P.ladeo || 0) + lado * 1.9), pf = D2(pie, P.pieLat ? P.pieLat[lado > 0 ? 1 : 0] : lado * 2.1), r = ik3(h, pf, 7.8 * (E.piernas || E.piernas2 || 1), 9.4 * (E.piernas || E.piernas2 || 1), ad(F, mu(Y, 0.3))); // piernas: más cortas (Mojo)
      parte('pierna' + lado, c, cap(h, r.codo, 2.35 * (E.grueso || 1)), pant ? {} : tela);
      if (E.botas) { const d = sb(r.fin, r.codo); parte('pierna' + lado, zap, cap(ad(r.codo, mu(d, -0.08)), r.fin, 2.05)); parte('pierna' + lado, zap, cap(ad(r.codo, mu(d, -0.1)), ad(r.codo, mu(d, 0.06)), 2.3)); } // bota alta con la caña doblada
      else parte('pierna' + lado, c, cap(r.codo, r.fin, (E.traje ? 1.95 : 1.7) * (E.grueso || 1)), pant ? {} : tela);
      const pd = P.pieDir ? P.pieDir[lado > 0 ? 1 : 0] : [2.6, 0.6];
      if (E.traje) parte('pie' + lado, zap, cap(ad(r.fin, mu(F, -0.6)), ad(r.fin, ad(mu(F, 2.4), mu(Y, -0.7))), 1.25)); // zapato
      if (E.franja) { const d = sb(r.fin, r.codo), a = ad(r.codo, mu(d, 0.55)); parte('franja' + lado, rampa(E.franja), cap(a, ad(a, mu(nz(d), 0.7)), 2.02)); } // reflectiva en la canilla
      else if (!E.bastonF) parte('pie' + lado, mano, cap(r.fin, ad(r.fin, ad(mu(F, pd[0]), mu(Y, -pd[1]))), 1.15 * (E.manoR || 1)));
    }
    // torso (un poco girado hacia la cámara cuando la pose lo pide)
    const cad = D2(P.cadera, P.ladeo || 0), cue = D2(P.cuello, P.ladeoC ?? P.ladeo ?? 0); // ladeo: cadera corrida al costado (baile)
    parte('torso', saco, cap(cad, cue, 3.5 * (E.grueso || 1)), tela); parte('torso', saco, esf(ad(cad, mu(F, 0.6)), 3.9 * (E.grueso || 1)), tela); // grueso: King Kong
    if (E.traje) { // camisa en V, corbata roja con nudo y el saco que cierra abajo (botón)
      const fr = (f, u, s2 = 0) => ad(ad(cue, ad(mu(F, f), mu(Y, u))), mu(S, s2));
      parte('camisa', rampa(E.camisa), eli(fr(2.55, -1.6), ejes, [1.2, 2.3, 1.55]));
      if (E.chorrera) for (const [f, u, r] of [[3.6, -0.9, 0.72], [3.75, -1.9, 0.62], [3.8, -2.8, 0.5]]) parte('chorrera', rampa(E.camisa, [90, 80, 60]), eli(fr(f, u), ejes, [0.5, r * 0.8, r * 1.3])); // encaje blanco que cae
      if (E.corbata) {
        parte('corbata', rampa(E.corbata), esf(fr(3.55, -0.7), 0.62), { plano: true });
        parte('corbata', rampa(E.corbata), cap(fr(3.6, -1.2), fr(3.75, -5.2), 0.5));
        parte('corbata', rampa(E.corbata), esf(fr(3.85, -5.4), 0.62));
      }
      parte('torso', saco, cap(ad(cad, mu(F, 3.2)), ad(cad, ad(mu(F, 3.2), mu(Y, 1.5))), 1.1), tela);
      parte('boton', rampa(E.boton || '#c9a640'), esf(ad(cad, ad(mu(F, 4.25), mu(Y, 0.9))), 0.42), { plano: true });
      if (E.cofia) { // cruz roja en la espalda del guardapolvo (de espaldas es lo que se ve)
        const es = (f, u, s2 = 0) => ad(ad(cue, ad(mu(F, f), mu(Y, u))), mu(S, s2));
        parte('cruz', rampa(CRUZ), cap(es(-3.62, -1.6), es(-3.62, -5.2), 0.55), { plano: true });
        parte('cruz', rampa(CRUZ), cap(es(-3.62, -3.4, -1.7), es(-3.62, -3.4, 1.7), 0.55), { plano: true });
      }
      if (E.enterizo) { // el cierre de arriba abajo, el bolsillo del pecho (con su tapa) y una franja reflectiva en la espalda
        const fr2 = (f, u, s2 = 0) => ad(ad(cue, ad(mu(F, f), mu(Y, u))), mu(S, s2));
        parte('cierre', rampa(E.boton), cap(fr2(3.55, -3.4), ad(cad, ad(mu(F, 3.75), mu(Y, 0.2))), 0.22), { plano: true });
        parte('bolsillo', rampa(E.traje2, [8, 8, 20]), caja(fr2(3.35, -4.2, 1.6), ejes, [0.25, 1.1, 1.05]));
        parte('bolsillo', rampa(E.visera, [8, 8, 20]), caja(fr2(3.5, -3.2, 1.6), ejes, [0.25, 0.3, 1.1]), { plano: true });
        parte('franja', rampa(E.franja), cap(fr2(-3.55, -5.6, -2.4), fr2(-3.55, -5.6, 2.4), 0.5), { plano: true });
      }
      const at = (f, u, s2 = 0) => ad(ad(cad, ad(mu(F, f), mu(Y, u))), mu(S, s2));
      if (E.casaca) { // los faldones de la casaca: hasta medio muslo, adelante y atrás, con el borde dorado
        parte('casaca', saco, eli(at(0.4, -2.2), ejes, [4.4, 3.6, 4.1]));
        if (E.galon) parte('casaca', rampa(E.galon, [90, 60, 10]), eli(at(0.4, -5.3), ejes, [4.25, 0.45, 3.95]));
      }
      if (E.solapa) { // la solapa con galón dorado, a cada lado de la abertura, y los botones dorados de la casaca
        const gl = rampa(E.galon, [90, 60, 10]);
        for (const l of [-1, 1]) { parte('solapa', gl, cap(fr(3.3, -0.4, l * 1.3), fr(3.45, -4.4, l * 1.85), 0.3), { plano: true });
          for (const u of [-1.6, -2.9, -4.2]) parte('boton', rampa(E.boton, [90, 60, 10]), esf(fr(3.5, u, l * 2.45), 0.32), { plano: true }); }
      }
      if (E.peto) { // peto de acero sobre el pecho de la casaca, con el borde del cuello y una línea al medio
        const ac = rampa(E.peto, [90, 90, 110]);
        parte('peto', ac, eli(fr(2.1, -2.7), ejes, [2.3, 3.0, 3.75]));
        parte('peto', rampa(E.peto, [40, 40, 60]), cap(fr(4.3, -1.2), fr(4.35, -4.4), 0.22), { plano: true });
      }
      if (E.banda) { // banda cruzada: del hombro de adelante a la cadera del otro lado, por el pecho y por la espalda
        const bd = rampa(E.banda, [8, 8, 30]), h0 = ad(cue, ad(mu(Y, -0.8), mu(S, 2.6)));
        parte('banda', bd, cap(ad(h0, mu(F, 2.9)), at(3.7, 1.4, -2.3), 0.85));
        parte('banda', bd, cap(ad(h0, mu(F, -2.9)), at(-3.4, 1.4, -2.3), 0.85));
        parte('banda', rampa(E.galon, [90, 60, 10]), esf(at(3.9, 1.6, -2.5), 0.7), { plano: true }); // el nudo con la medalla
      }
    }
    if (E.gorila) { // tórax en barril, los dos pectorales, la panza y el lomo plateado
      const g = (f, u, s2 = 0) => ad(ad(cue, ad(mu(F, f), mu(Y, u))), mu(S, s2));
      parte('torso', pelo, eli(g(0, -3.2), ejes, [4.9, 4.8, 6.3]), { pelo: true });
      if (E.pectoral) { for (const l of [-1, 1]) parte('pecho', rampa(E.pectoral), eli(g(2.9, -3.2, l * 2.3), ejes, [2.5, 2.3, 2.6])); parte('pecho', rampa(E.pectoral), eli(ad(cad, ad(mu(F, 2.7), mu(Y, 1.6))), ejes, [3.0, 3.0, 3.4])); }
      if (E.lomoG) parte('torso', rampa(E.lomoG), eli(g(-2.6, -3.6), ejes, [3.3, 4.2, 5.0]), { pelo: true });
    }
    if (E.chaleco) { // chaleco abierto, con el borde de otro color
      const g = (f, u, s2 = 0) => ad(ad(cue, ad(mu(F, f), mu(Y, u))), mu(S, s2)), ch = rampa(E.chaleco, [20, 8, 10]), bo = rampa(E.chalecoB, [90, 60, 10]);
      parte('chaleco', ch, eli(g(-0.7, -4), ejes, [3.7, 5, 4.2]));
      for (const l of [-1, 1]) { parte('chaleco', ch, cap(g(1.5, -1, l * 2.5), g(2, -7, l * 2.7), 1.75)); parte('chaleco', bo, cap(g(3.2, -1.2, l * 1.5), g(3.7, -7.4, l * 1.6), 0.42), { plano: true }); }
    }
    if (E.rayasP) for (const [lado, pie] of [[-1, P.pieA], [1, P.pieF]]) { // rayas del pantalón
      const h = D2(P.cadera, (P.ladeo || 0) + lado * 1.9), q = D2(pie, P.pieLat ? P.pieLat[lado > 0 ? 1 : 0] : lado * 2.1), k3 = ik3(h, q, 7.8, 9.4, ad(F, mu(Y, 0.3))), ra = rampa(E.rayasP, [20, 8, 10]);
      for (const [a, b, w] of [[h, k3.codo, 2.42], [k3.codo, k3.fin, 1.8]]) for (const u of [0.35, 0.8]) { const m = ad(a, mu(sb(b, a), u)); parte('pierna' + lado, ra, cap(m, ad(m, mu(nz(sb(b, a)), 0.9)), w)); }
    }
    if (E.mochila) { // mochila amarilla: el cuerpo redondeado, la tapa, el bolsillo con su broche y las dos correas
      const am = rampa(E.mochila, [100, 60, 10]), os = rampa('#cf9a1c', [90, 50, 10]), g = (f, u, s2 = 0) => ad(ad(cue, ad(mu(F, f), mu(Y, u))), mu(S, s2));
      parte('mochila', am, eli(g(-5.4, -3.6), ejes, [3.1, 4.7, 4.3])); parte('mochilaT', os, eli(g(-5.7, -1.4), ejes, [3.1, 2.9, 4.45]));
      parte('mochilaB', am, eli(g(-7.6, -5.5), ejes, [1.7, 2.1, 2.9])); parte('mochilaB', rampa('#7a4a20'), esf(g(-8.7, -3.9), 0.75), { plano: true });
      for (const l of [-1, 1]) { const pt = [g(-3.2, -0.2, l * 2.7), g(0.2, 0.9, l * 2.9), g(3.3, -1.6, l * 2.6), g(3.4, -5, l * 2.7), g(0.4, -7.2, l * 3.5)]; for (let n = 0; n < 4; n++) parte('correa', am, cap(pt[n], pt[n + 1], 0.8)); }
    }
    if (E.faja) { parte('faja', rampa(E.faja, [90, 60, 10]), eli(ad(cad, mu(Y, 2.2)), ejes, [4.1, 1.15, 4.1])); parte('faja', rampa(E.faja, [90, 60, 10]), cap(ad(cad, ad(mu(F, 3.9), mu(Y, 1.8))), ad(cad, ad(mu(F, 4.3), mu(Y, -2))), 0.7)); }
    if (E.vendas) for (const [lado, pie] of [[-1, P.pieA], [1, P.pieF]]) { // vendas en las canillas, con sus vueltas marcadas
      const h = D2(P.cadera, (P.ladeo || 0) + lado * 1.9), q = D2(pie, P.pieLat ? P.pieLat[lado > 0 ? 1 : 0] : lado * 2.1), k3 = ik3(h, q, 7.8, 9.4, ad(F, mu(Y, 0.3))), d = sb(k3.fin, k3.codo);
      for (let n = 0; n < 4; n++) parte('venda' + lado, rampa(n % 2 ? E.vendas : '#c9b98f', [60, 45, 25]), cil(ad(k3.codo, mu(d, 0.26 + n * 0.17)), ad(k3.codo, mu(d, 0.43 + n * 0.17)), 2.05)); }
    if (E.largo) { parte('torso', pelo, cap(ad(cue, mu(F, -2.4)), ad(cad, mu(F, -2.6)), 1.8), { pelo: true }); }
    if (E.pecho) parte('torso', rampa(E.pecho), cap(ad(cue, ad(mu(F, 2.6), mu(Y, -1))), ad(cue, ad(mu(F, 2.9), mu(Y, -5))), 2));
    if (E.lomo) parte('torso', rampa(E.lomo), cap(ad(cad, ad(mu(F, -2.3), mu(Y, 2))), ad(cue, ad(mu(F, -2.1), mu(Y, -1))), 1.5), { pelo: true });
    if (E.trasero) parte('torso', rampa(E.trasero), eli(ad(cad, ad(mu(F, -3.1), mu(Y, 0.6))), ejes, [1.4, 2, 2.6]));
    // brazos
    const manos = {}, codos = {};
    // brazosPelo (Mojo, 2026-12-17): con traje, pero los brazos de pelo (la tela es solo el torso y las hombreras)
    const telaB = E.brazosPelo ? { pelo: true } : tela;
    for (const [lado, m, abre, c] of E.brazosPelo ? [[-1, P.manoA, P.abreA, atras], [1, P.manoF, P.abreF, pelo]] : [[-1, P.manoA, P.abreA, saco2], [1, P.manoF, P.abreF, saco]]) {
      const hombro = ad(cue, ad(mu(S, lado * (E.gorila ? 5.4 : 3.1)), mu(Y, E.gorila ? -2.2 : -1.8)));
      if (E.gorila) parte('brazo' + lado, c, esf(hombro, 3.5), telaB); // el hombro redondo del gorila
      let fin = D2(m, P.lat ? P.lat[lado > 0 ? 1 : 0] : lado * (P.juntas != null ? 0.6 + P.juntas * 0.6 : E.gorila ? 6.6 : 3.2));
      if (E.gorila && !P.lat) fin = ad(fin, mu(Y, -4.5)); // camina con los nudillos más cerca del piso
      const pista = abre ? ad(mu(S, lado * 1.2), mu(Y, -0.3)) : ad(mu(Y, -1), mu(S, lado * 0.5));
      const r = ik3(hombro, fin, BRAZO[0] * (E.brazos || 1), BRAZO[1] * (E.brazos || 1), pista);
      parte('brazo' + lado, c, cap(hombro, r.codo, (E.traje && !E.brazosPelo ? 2 : 1.8) * (E.grueso || 1)), telaB);
      if (E.arremangado) { // la manga enrollada arriba del codo y el antebrazo con su pelo
        const d = nz(sb(r.codo, hombro)); parte('brazo' + lado, c, cap(ad(r.codo, mu(d, -1.6)), ad(r.codo, mu(d, -0.4)), 2.25));
        parte('brazo' + lado, lado > 0 ? pelo : atras, cap(r.codo, r.fin, 1.45), { pelo: true });
      } else parte('brazo' + lado, c, cap(r.codo, r.fin, (E.traje && !E.brazosPelo ? 1.75 : 1.55) * (E.grueso || 1)), telaB);
      if (E.charreteras) { // charretera dorada en el hombro, con flecos que cuelgan hacia afuera
        const ch = rampa(E.charreteras, [90, 60, 10]), q = ad(hombro, ad(mu(Y, 1.1), mu(S, lado * 0.5)));
        parte('charretera', ch, eli(q, ejes, [1.7, 0.6, 1.6]));
        for (const f of [-1.1, 0, 1.1]) { const a = ad(q, ad(mu(F, f), mu(S, lado * 1.35))); parte('charretera', ch, cap(a, ad(a, ad(mu(Y, -1.3), mu(S, lado * 0.3))), 0.36)); }
      }
      if (E.munequeras) { const d = sb(r.fin, r.codo); parte('puno' + lado, rampa(E.munequeras, [20, 8, 8]), cil(ad(r.codo, mu(d, 0.35)), ad(r.codo, mu(d, 0.88)), 1.95)); parte('puno' + lado, rampa('#c9973a', [90, 60, 10]), cil(ad(r.codo, mu(d, 0.35)), ad(r.codo, mu(d, 0.45)), 2.05)); }
      if (E.punos) { const d = nz(sb(r.codo, r.fin)), pu = ad(r.fin, mu(d, 2.1)); parte('puno' + lado, rampa(E.galon, [90, 60, 10]), cap(pu, ad(pu, mu(d, 1.1)), 1.62)); } // puño de galón dorado
      if (E.traje && !E.enterizo && !E.arremangado && !E.guantes) { const pu = ad(r.fin, mu(nz(sb(r.codo, r.fin)), 1.5)); parte('puno' + lado, rampa(E.camisa), cap(pu, ad(pu, mu(nz(sb(r.codo, r.fin)), 0.5)), 1.5)); } // puño de la camisa
      if (E.franja) { const d = sb(r.fin, r.codo), a = ad(r.codo, mu(d, 0.5)); parte('franja' + lado, rampa(E.franja), cap(a, ad(a, mu(nz(d), 0.6)), 1.8)); } // reflectiva en el antebrazo
      parte('mano' + lado, mano, esf(r.fin, (E.gorila ? 2.0 : 1.55) * (E.manoR || 1) * (E.grueso || 1))); // manos grandes de gorila
      manos[lado] = r.fin; codos[lado] = r.codo;
      if (E.guantes) { const d = nz(sb(r.codo, r.fin)), pu = ad(r.fin, mu(d, 0.6)); parte('mano' + lado, mano, esf(r.fin, 1.85 * (E.grueso || 1))); parte('mano' + lado, mano, cil(pu, ad(pu, mu(d, 2.2)), 1.75 * (E.grueso || 1))); } // guante: la boca ancha
      if (P.dedo && lado > 0) { const d = nz(sb(r.fin, r.codo)); parte('mano' + lado, mano, cap(r.fin, ad(r.fin, mu(d, 2.6)), 0.55)); } // el índice que señala
      if (E.flecos) for (const [a, b] of [[hombro, r.codo], [r.codo, r.fin]]) for (const k of [0.45, 0.8]) {
        const q = ad(a, mu(sb(b, a), k)); parte('brazo' + lado, c, cap(q, ad(q, ad(mu(Y, -1.8), ad(mu(S, lado * 0.4), mu(F, -0.4)))), 0.7), { pelo: true });
      }
    }
    // cabeza: ejes propios (adelante, abajo, costado), con la inclinación y el giro hacia la cámara
    const ci = Math.cos(P.inclina), si = Math.sin(P.inclina), gg = (mira < 0 && P.giraE != null ? P.giraE : P.gira || 0) + (o.cabeza ?? 0.45); // la cabeza mira un poco hacia la cámara
    const Fh = nz(ad(mu(F, Math.cos(gg)), mu(S, Math.sin(gg)))), Sh = nz(cr(Fh, Y)[2] < 0 ? mu(cr(Fh, Y), -1) : cr(Fh, Y));
    const aF = sb(mu(Fh, ci), mu(Y, si)), aD = mu(ad(mu(Fh, si), mu(Y, ci)), -1);   // derivadas de hp en dx y dy
    const C = D2([P.cuello[0] + P.cabezaD[0], P.cuello[1] + P.cabezaD[1]], P.ladeoC ?? P.ladeo ?? 0), R = E.R * 0.92;
    L.cabeza = C; // centro de la cabeza (lo usa el horneado: globos y ojos en el apagón)
    const hp = (dx, dy, dz = 0) => ad(ad(ad(C, mu(aF, dx)), mu(aD, dy)), mu(Sh, dz));
    const he = [aF, mu(aD, -1), Sh];
    parte('cuello', pelo, cap(cue, C, 2.6), { pelo: true });
    parte('cabeza', pelo, esf(C, R), { pelo: true });
    if (E.largo) parte('cabeza', pelo, eli(hp(-2.2, 2.2), he, [3.4, 4, 4.6]), { pelo: true });
    if (E.gorro) parte('cabeza', rampa(E.gorro), eli(hp(-0.3, -3.1), he, [4.6, 2.6, 4.8]));
    if (E.cofia) { // cofia blanca con la cruz roja adelante
      parte('cofia', rampa('#f7f7f4'), eli(hp(-0.4, -3.4), he, [4.5, 2.7, 4.7]));
      parte('cruz', rampa(CRUZ), cap(hp(3.75, -5.3), hp(3.9, -3.7), 0.42), { plano: true });
      parte('cruz', rampa(CRUZ), cap(hp(3.85, -4.5, -0.9), hp(3.85, -4.5, 0.9), 0.42), { plano: true });
    }
    if (E.gorra) { // gorra de servicio: copa redondeada que cubre la coronilla, visera adelante y el botón de arriba
      const gc = rampa(E.gorra, [8, 8, 20]);
      parte('gorra', gc, eli(hp(-0.5, -3.3), he, [R * 0.98, 2.9, R * 1.02]));
      parte('gorra', gc, eli(hp(-0.6, -2.0), he, [R * 1.0, 1.0, R * 1.04])); // la banda de abajo
      parte('visera', rampa(E.visera, [8, 8, 20]), eli(hp(R * 0.82, -1.9), he, [2.9, 0.42, 3.3]));
      parte('gorra', rampa(E.franja), esf(hp(-0.5, -6.1), 0.55), { plano: true });
      parte('gorra', rampa(E.franja), cap(hp(R * 0.86, -3.6, -1.1), hp(R * 0.86, -3.6, 1.1), 0.42), { plano: true }); // el escudito
    }
    if (E.morrion) { // morrión: casco de acero con la cresta al medio y el ala que sube en punta adelante y atrás
      const mr = rampa(E.morrion, [110, 110, 130]);
      parte('morrion', mr, eli(hp(-0.3, -3.3), he, [R * 0.92, 3.0, R * 0.9]));
      parte('morrion', mr, cap(hp(R * 0.55, -6.0), hp(-R * 0.95, -6.1), 0.55));
      parte('morrion', mr, eli(hp(-0.2, -2.1), he, [R * 1.12, 0.32, R * 1.0]));
      parte('morrion', mr, cap(hp(R * 1.05, -2.2), hp(R * 1.55, -3.6), 0.55)); parte('morrion', mr, cap(hp(-R * 1.25, -2.2), hp(-R * 1.75, -3.6), 0.55));
    }
    if (E.tricornio) { // tricornio: copa baja y el ala levantada en tres picos (uno adelante), con galón dorado y pluma
      const tc = rampa(E.tricornio, [60, 60, 90]), gl = E.galon && rampa(E.galon, [90, 60, 10]), pk = [hp(R * 1.3, -3.4), hp(-R * 0.95, -3.7, -R * 1.15), hp(-R * 0.95, -3.7, R * 1.15)];
      parte('tricornio', tc, eli(hp(-0.3, -3.5), he, [R * 0.86, 2.4, R * 0.9]));
      parte('tricornio', tc, eli(hp(0, -2.5), he, [R * 1.1, 0.5, R * 1.1]));
      for (let i = 0; i < 3; i++) {
        const a = pk[i], b = pk[(i + 1) % 3], m = ad(mu(ad(a, b), 0.5), mu(aD, -1.3)); // el borde se levanta entre pico y pico
        parte('tricornio', tc, cap(a, m, 0.95)); parte('tricornio', tc, cap(m, b, 0.95));
        if (E.galon) { parte('galon', gl, cap(ad(a, mu(aD, -0.7)), ad(m, mu(aD, -0.7)), 0.32), { plano: true }); parte('galon', gl, cap(ad(m, mu(aD, -0.7)), ad(b, mu(aD, -0.7)), 0.32), { plano: true }); }
      }
      if (E.pluma) { parte('galon', rampa('#c8352d'), esf(hp(R * 0.95, -4.6, 1.3), 0.6), { plano: true }); // la escarapela
      const pl = rampa(E.pluma, [80, 80, 110]);
      parte('pluma', pl, cap(hp(0.2, -5.4, 1.8), hp(-2.6, -7.6, 2.9), 1.05));
      parte('pluma', pl, cap(hp(-2.6, -7.6, 2.9), hp(-5.2, -6.9, 3.4), 0.8));
      parte('pluma', pl, cap(hp(-5.2, -6.9, 3.4), hp(-6.6, -5.4, 3.5), 0.5)); }
    }
    if (E.laurel) for (let i = 0; i < 14; i++) { // corona de laurel: hojitas alrededor de la cabeza, abierta adelante
      const a = Math.PI * (0.18 + 1.64 * i / 13) , q = hp(-Math.cos(a) * R * 0.9, -2.9 - Math.abs(Math.sin(a)) * 0.3, Math.sin(a) * R * 0.92);
      parte('laurel', rampa(i % 2 ? E.laurel : '#6db84f', [10, 40, 10]), eli(q, he, [0.95, 0.42, 0.62]));
    }
    if (E.cresta) parte('cabeza', pelo, eli(hp(-1.6, -3.4), he, [3.8, 3.9, 2.5]), { pelo: true }); // la cresta del gorila
    if (E.turbante) { // turbante enrollado (tres vueltas), la joya dorada con su piedra y la pluma
      const tu = rampa(E.turbante, [20, 8, 40]), tu2 = rampa('#8a5fd0', [20, 8, 40]);
      parte('gorro', tu, eli(hp(-0.5, -3.2), he, [R * 1.12, 2, R * 1.12])); parte('gorro', tu2, eli(hp(-0.7, -4.9), he, [R * 1.02, 1.8, R * 1.02])); parte('gorro', tu, eli(hp(-0.9, -6.4), he, [R * 0.7, 1.7, R * 0.7]));
      parte('joya', rampa('#f2cf3a', [90, 60, 10]), esf(hp(R * 0.98, -4), 1.25), { plano: true }); parte('joya', rampa('#3fd0c0'), esf(hp(R * 1.12, -4), 0.75), { plano: true });
      parte('pluma', rampa('#f4f0e6'), cap(hp(R * 0.8, -5), hp(R * 0.55, -9.4), 0.7));
    }
    if (E.copete) parte('cabeza', rampa(E.gorro), cap(hp(0.6, -5.2), hp(-2.2, -5.3), 1));
    if (E.melenaL) for (let n = 0; n < 17; n++) { // melena larga: mechones que salen alrededor de la cara y caen
      const a = Math.PI * (0.12 + 1.76 * n / 16) + Math.PI, c = -Math.cos(a), z = Math.sin(a), q = hp(0.6, -c * -R * 0.98, z * R * 1.0), lg = 2.6 + (n % 2) * 1.1;
      parte('cabeza', rampa(n % 2 ? E.melenaL : '#dcd8cc'), cap(q, hp(-0.6, c * R * 0.98 + lg * (c > 0 ? 1.4 : 0.5), z * (R + lg * 0.6)), 1.15), { pelo: true });
    }
    if (E.melena) parte('cabeza', rampa(E.melena), eli(hp(0.8, 0.9), he, [1.6, R * 1.12, R * 1.2]), { pelo: true });
    for (const [a, b, c, d, e, f, r] of E.mechones || []) parte('cabeza', pelo, cap(hp(a, b, c), hp(d, e, f), r), { pelo: true });
    if (E.orejaR) for (const l of [-1, 1]) parte('oreja', oreja, eli(hp(E.orejaX ?? -1, -0.2, l * R * (E.orejaZ || 0.92)), he, [E.orejaR, E.orejaR, 0.7])); // orejaZ/X: Mojo, que asomen de la melena
    if (E.mejillas) for (const l of [-1, 1]) parte('cara', rampa(E.mejillas), eli(hp(1.4, 0.9, l * 3), he, [1.4, 4.3, 1.6]));
    const hf = (dx, dy, dz = 0) => hp(dx + (E.caraF || 0), dy, dz);
    parte('cara', cara, eli(hf(2.6, 0.5 + (E.caraG ? 0.6 : 0)), he, [3.2, 3.9 * (E.caraG || 1), 3.7 * (E.caraG || 1)])); // caraG: cara más grande (Mojo)
    if (E.antifaz) { for (const l of [-1, 1]) parte('cara', rampa(E.antifaz), eli(hf(2.6, -0.8, l * 1.5), he, [2.65, 2.4, 2.1])); parte('cara', rampa(E.antifaz), eli(hf(3.4, 1, 0), he, [2.7, 1.8, 1.6])); }
    if (E.cachetes) for (const l of [-1, 1]) parte('cara', rampa(E.cachetes), eli(hf(0.4, 1.9, l * 4), he, [2.4, 3.6, 2.1]), { pelo: true });
    if (E.mejilla) for (const l of [-1, 1]) parte('cara', rampa(E.mejilla), eli(hf(1.2, 2.4, l * 2.6), he, [1.8, 1.4, 1.2]));
    const hl = E.hocicoL, abre = P.abre ?? ({ grito: 1.6, bostezo: 1.5, abierta: 0.7, dientes: 0.4 }[P.boca] || 0);
    parte('cara', hoc, eli(hf(3.4 + hl * 0.55, 2.3), he, [hl, 1.9, 2.4]));
    parte('cara', hoc, eli(hf(3.2 + hl * 0.5, 3.5 + abre), he, [hl * 0.82, 1.2, 2]));
    if (E.hocicoClaro) for (const l of [-1, 1]) parte('cara', rampa(E.hocicoClaro), eli(hf(3.4 + hl * 0.5, 1.9, l * 1.6), he, [hl * 0.8, 0.6, 0.7]));
    if (E.narizR) for (let n = 0; n < 6; n++) parte('cara', rampa(E.nariz), esf(hf(4.4 + (hl * 1.25 - 0.9) * n / 5, -1.1 + 2.3 * n / 5), 0.5 + n * 0.13), { plano: true }); // la franja: del entrecejo a la punta, cada vez más ancha
    else if (E.nariz) parte('cara', rampa(E.nariz), cap(hf(3, 0.5), hf(3.3 + hl * 1.42, 1.6), E.narizR || 0.8));
    if (E.barba) parte('barba', rampa(E.barba), eli(hf(1.4, 4.7 + abre * 0.6), he, [2.6, 1.6, 2.6]));
    if (E.garganta) parte('barba', rampa(E.barba), eli(hf(1.2, 5.6 + abre * 0.7), he, [3.2, 2.6 + abre * 0.8, 3.4]), { pelo: true }); // el buche del aullador
    if (E.barbita) parte('barba', rampa(E.barbita), eli(hf(2.4 + hl * 0.5, 4.5 + abre * 0.8), he, [1.5, 1.1, 1.5]));
    // ojos, cejas, nariz y boca
    const og = E.ojoG || 1, negro = [22, 14, 14], ceja = E.ceja ? hx(E.ceja) : mix(cara.base, [30, 18, 18], 0.6);
    if (E.gorila) parte('cabeza', pelo, cap(hf(3.0, -2.9, -2.1), hf(3.0, -2.9, 2.1), 1.15), { pelo: true }); // el arco de las cejas
    if (E.sonrisa && (P.boca == null || P.boca === 'cerrada')) P.boca = 'dientes';
    for (const l of [-1, 1]) {
      const o = hf(4.55, -0.75, l * 1.65);
      if (E.saltones) { // ojos saltones de juguete, con el borde rojo
        parte('cara', rampa(E.saltones), eli(hf(3.95, -0.9, l * 1.75), he, [1.0, 1.75, 1.6]), { plano: true }); parte('cara', rampa([252, 250, 240]), eli(hf(4.5, -0.9, l * 1.75), he, [1.0, 1.35, 1.2]), { plano: true });
        parte('cara', rampa(negro), esf(hf(5.4, -0.9, l * 1.65), 0.55), { plano: true });
      } else
      if (P.ojos === 'cerrados') parte('cara', rampa(negro), cap(hf(4.6, -0.6, l * 1.1), hf(4.4, -0.6, l * 2.3), 0.3), { plano: true });
      else if (P.ojos === 'apretados') { parte('cara', rampa(negro), cap(hf(4.6, -0.4, l * 1.0), hf(4.65, -1.0, l * 1.65), 0.3), { plano: true }); parte('cara', rampa(negro), cap(hf(4.65, -1.0, l * 1.65), hf(4.45, -0.4, l * 2.3), 0.3), { plano: true });
        parte('cara', rampa(ceja), cap(hf(4.3, -2.3, l * 0.7), hf(4.1, -2.1, l * 2.6), 0.4), { plano: true }); }
      else if (P.ojos === 'mareados') { parte('cara', rampa(negro), cap(hf(4.7, -1.3, l * 1.1), hf(4.5, 0, l * 2.2), 0.28), { plano: true }); parte('cara', rampa(negro), cap(hf(4.7, 0, l * 1.1), hf(4.5, -1.3, l * 2.2), 0.28), { plano: true }); }
      else if (P.ojos === 'enojados') {
        // ceño fruncido: ojos entrecerrados (el párpado de arriba baja), cejas gruesas y oscuras en V que se juntan
        // y bajan hasta tocar el ojo, y dos arrugas verticales entre las cejas
        parte('cara', rampa(E.ojoBlanco || [244, 240, 230]), eli(ad(o, mu(aD, 0.18)), he, [0.75 * og, 0.5 * og, 0.85 * og]), { plano: true });
        parte('cara', rampa(negro), esf(ad(o, ad(ad(mu(aF, 0.42 + (og - 1) * 0.75), mu(aD, 0.15)), mu(Sh, l * 0.1))), 0.45), { plano: true });
        const cn = E.ceja ? ceja : mix(ceja, negro, 0.55);
        // (las puntas van bien adelante: si no, quedan dentro del cráneo y solo se ve la mitad)
        parte('cara', rampa(cn), cap(hf(4.95, -1.0, l * 0.4), hf(4.75, -2.45, l * 2.75), 0.62), { plano: true });
        parte('cara', rampa(cn), cap(hf(5, -1.5, l * 0.32), hf(4.9, -2.6, l * 0.45), 0.22), { plano: true });
      }
      else {
        parte('cara', rampa(E.ojoBlanco || [244, 240, 230]), eli(o, he, [0.75 * og, 0.75 * og, 0.85 * og]), { plano: true });
        parte('cara', rampa(negro), esf(ad(o, ad(mu(aF, 0.42 + (og - 1) * 0.75), mu(Sh, l * 0.1))), 0.52), { plano: true });
        const cj = P.ojos === 'tristes' ? [-2.3, -1.6] : [-1.95, -1.95];
        parte('cara', rampa(ceja), cap(hf(4.3, cj[0], l * 0.7), hf(4.1, cj[1], l * 2.6), 0.42), { plano: true });
      }
      if (P.ojos === 'cerrados') parte('cara', rampa(ceja), cap(hf(4.3, -1.9, l * 0.7), hf(4.1, -1.9, l * 2.6), 0.4), { plano: true });
      parte('cara', rampa(mix(hoc.base, negro, 0.7)), esf(hf(3.4 + hl * 1.5, 1.6, l * 0.55), 0.3), { plano: true });
    }
    const bc = hf(3.4 + hl * 1.2, 3.2 + abre * 0.5);
    if (P.boca === 'bostezo') { const bo = hf(3.4 + hl * 1.25, 3.1 + abre * 0.55);
      parte('cara', rampa([70, 14, 22]), eli(bo, he, [hl * 0.4, 0.55 + abre * 0.5, 0.95]), { plano: true });
      parte('cara', rampa([212, 104, 116]), eli(ad(bo, mu(aD, 0.3 + abre * 0.3)), he, [hl * 0.36, 0.45, 0.75]), { plano: true });
      for (const l of [-1, 1]) parte('cara', rampa([245, 240, 228]), esf(hf(3.5 + hl * 1.3, 3.2, l * 0.55), 0.3), { plano: true }); }
    else if (P.boca === 'grito') { parte('cara', rampa([74, 16, 22]), eli(bc, he, [hl * 0.5, abre * 0.62, 1.4]), { plano: true }); parte('cara', rampa([245, 240, 228]), cap(hf(3.4 + hl * 1.3, 3.2 - abre * 0.1, -1), hf(3.4 + hl * 1.3, 3.2 - abre * 0.1, 1), 0.3), { plano: true }); }
    else if (P.boca === 'lengua') { // desmayado: la boca abierta y la lengua afuera, hacia un costado
      parte('cara', rampa([74, 16, 22]), eli(bc, he, [hl * 0.35, 0.5, 0.9]), { plano: true });
      parte('cara', rampa([226, 104, 120]), cap(hf(3.45 + hl * 1.3, 3.5, 0.2), hf(3.2 + hl * 1.3, 4.6, 0.9), 0.42), { plano: true }); }
    else if (P.boca === 'abierta' || P.boca === 'mastica') parte('cara', rampa([74, 16, 22]), eli(bc, he, [hl * 0.35, P.boca === 'abierta' ? 0.55 : 0.3, 1]), { plano: true });
    else if (P.boca === 'dientes') parte('cara', rampa([245, 240, 228]), eli(bc, he, [hl * 0.35, 0.45, 1.3]), { plano: true });
    else if (E.sonrisaL) for (let n = 0; n < 6; n++) { const q = x => hf(3.4 + hl * (1.42 - x * x * 0.4), 3.5 - x * x * 1.1, x * 2); parte('cara', rampa(mix(hoc.base, negro, 0.7)), cap(q(n / 3 - 1), q((n + 1) / 3 - 1), 0.24), { plano: true }); } // la sonrisa ancha
    else parte('cara', rampa(mix(hoc.base, negro, 0.6)), cap(hf(3.4 + hl * 1.3, 3.3 + (P.boca === 'triste' ? 0.2 : 0), -1.2), hf(3.4 + hl * 1.3, 3.2, 1.2), 0.24), { plano: true });
    // ---- (2026-12-16) lo que distingue a los famosos nuevos ----
    const gr = E.grueso || 1, fr3 = (f, u, s2 = 0) => ad(ad(cue, ad(mu(F, f), mu(Y, u))), mu(S, s2));
    if (E.corbataSola) { // Donkey Kong: la corbata roja grande, suelta sobre el pelo, con sus iniciales en amarillo
      const cb = rampa(E.corbataSola);
      const cf = (u, z = 0) => fr3(5.5 + Math.min(0, u + 3) * -0.02, u, z);
      parte('corbata', cb, esf(cf(-0.6), 1.15)); parte('corbata', cb, cap(cf(-1.6), cf(-4.4), 1.1)); for (let n = 0; n < 7; n++) parte('corbata', cb, caja(cf(-1.6 - n), ejes, [0.75, 0.6, 1 + n * 0.3])); for (let n = 0; n < 4; n++) parte('corbata', cb, caja(cf(-8.4 - n * 0.7), ejes, [0.75, 0.45, 2.3 - n * 0.65])); // se ensancha y termina en punta
      const am = rampa('#f7d23a'), L = (a, b) => parte('corbata', am, cap(ad(cf(a[1], -a[0]), mu(F, 1.0)), ad(cf(b[1], -b[0]), mu(F, 1.0)), 0.3), { plano: true });
      L([-1.8, -5], [-1.8, -7.4]); L([-1.8, -5], [-0.7, -5.7]); L([-0.7, -5.7], [-0.7, -6.7]); L([-0.7, -6.7], [-1.8, -7.4]); // D
      L([0.5, -5], [0.5, -7.4]); L([1.7, -5], [0.5, -6.2]); L([0.5, -6.2], [1.7, -7.4]); // K
    }
    if (E.cordon) { // el fundador: moñito de cordón negro en el cuello de la camisa
      const cd = rampa(E.cordon, [10, 10, 10]);
      // (2026-12-17, pedido del usuario: «como el coronel») el moño de cordón más grande, con las dos puntas largas
      for (const l of [-1, 1]) parte('cordon', cd, eli(fr3(3.75, -0.9, l * 0.85), ejes, [0.4, 0.55, 0.8]), { plano: true });
      parte('cordon', cd, esf(fr3(3.8, -0.9), 0.4), { plano: true });
      for (const l of [-1, 1]) parte('cordon', cd, cap(fr3(3.8, -0.9, l * 0.2), fr3(3.95, -4.2, l * 0.55), 0.22), { plano: true });
    }
    if (E.hombreras) for (const l of [-1, 1]) { // Mojo Jojo: hombreras grandes en punta (2026-12-17: que se entiendan, no
      // palitos): una pieza ancha y chata sobre el hombro que se afina hacia afuera hasta la punta, un poco hacia arriba
      const hb = ad(cue, ad(mu(S, l * 2.6 * gr), mu(Y, -1.2))), hc = rampa(E.traje, [8, 8, 20]), out = mu(S, l);
      parte('hombrera', hc, eli(hb, ejes, [2.9, 1.25, 2.6]));
      for (let k = 0; k < 5; k++) { const u = k / 4, c = ad(hb, ad(mu(out, 1.2 + u * 4.2), mu(Y, 0.2 + u * u * 1.8)));
        parte('hombrera', hc, eli(c, ejes, [2.6 * (1 - u * 0.8), 1.0 * (1 - u * 0.55), 1.2])); }
    }
    if (E.capa) { // Mojo Jojo: la capa (2026-12-17, pedido del usuario: «que flamee», no un óvalo). Una tela de parches
      // que cuelga de los hombros hasta los tobillos, se abre hacia abajo y ondea con el reloj (más cuanto más abajo)
      const cp = rampa(E.capa, [20, 8, 30]), T = P.tt || 0, N = 9, M = 7, largo = 17, w0 = 2.6 * gr, w1 = 6.4 * gr, atr = 3.5 * gr + 0.9; // atr: detrás del torso y de los brazos
      const pt = (j, k) => { const v = j / N, c = (k / (M - 1)) * 2 - 1, ond = Math.sin(T / 170 + c * 2.6 + j * 0.9) * v ** 1.4;
        return ad(cue, ad(ad(mu(S, c * (w0 + (w1 - w0) * v) + Math.sin(T / 260 + j * 0.5) * v * 1.4), mu(F, -atr - v * 3.4 - ond * 1.8 - (1 - c * c) * 0.6)), mu(Y, 0.6 - v * largo))); };
      for (let j = 0; j < N; j++) for (let k = 0; k < M - 1; k++) {
        const a = pt(j, k), b = pt(j, k + 1), c = pt(j + 1, k), d = pt(j + 1, k + 1), cen = mu(ad(ad(a, b), ad(c, d)), 0.25);
        const ux = mu(ad(sb(b, a), sb(d, c)), 0.5), uy = mu(ad(sb(c, a), sb(d, b)), 0.5), nn = nz(cr(ux, uy));
        parte('capa', cp, eli(cen, [nz(ux), nz(uy), nn], [Math.hypot(...ux) * 0.9, Math.hypot(...uy) * 0.9, 0.45]));
      }
      for (const l of [-1, 1]) parte('capa', cp, cap(ad(cue, ad(mu(S, l * 2.4 * gr), mu(F, -atr + 0.4))), ad(cue, ad(ad(mu(S, l * 3.6 * gr), mu(F, -atr - 0.4)), mu(Y, 4.2))), 0.7)); // el cuello alto
    }
    if (E.platillos) for (const l of [-1, 1]) if (manos[l]) // los platillos dorados en cada mano
      parte('platillo', rampa('#e2b23c', [90, 60, 10]), eli(ad(manos[l], mu(S, l * 1.1)), ejes, [4.4, 4.4, 0.45])); // (2026-12-17) más grandes
    if (E.palo && manos[1]) { // (2026-12-17) Mono: su bastón de madera, en la mano de adelante. P.palo: { a: ángulo desde la
      // vertical hacia adelante, arriba/abajo: cuánto sale de la mano }; entre: de una mano a la otra (sobre la cabeza)
      const q = P.palo || {}, md = rampa(E.palo, [30, 15, 5]), pu = rampa('#4a2e16');
      let T, B;
      if (q.entre && manos[-1]) { const d = nz(sb(manos[1], manos[-1])); T = ad(manos[1], mu(d, 6)); B = ad(manos[-1], mu(d, -6)); }
      else { const a = q.a || 0, d = ad(mu(Y, Math.cos(a)), mu(F, Math.sin(a))); T = ad(manos[1], mu(d, (q.arriba ?? 9) * 1.4)); B = ad(manos[1], mu(d, -(q.abajo ?? 13) * 1.4)); } // (2026-12-17) más largo
      parte('vara', md, cap(T, B, 0.9));
      const u = nz(sb(T, B)); parte('vara', pu, cap(T, ad(T, mu(u, -1.7)), 1.02)); parte('vara', pu, cap(B, ad(B, mu(u, 1.7)), 1.02));
    }
    if (E.sombrero) { // (2026-12-17) Jorge: el sombrero amarillo grande de copa alta, con la cinta negra y el ala ancha
      const sb2 = rampa(E.sombrero, [90, 60, 10]);
      // (2026-12-25, pedido del usuario: «está medio raro») como el del dibujo: copa alta que se afina hasta una punta
      // redonda, un poco vencida hacia atrás, la cinta negra ancha y el ala grande que se levanta a los costados
      const hx0 = -1.7, y0 = -R * 0.8, alto = R * 1.5, N = 60, radio = u => R * (0.8 - 0.32 * u), eje = u => [hx0 - u * u * 1.8, y0 - alto * u];
      for (let n = 0; n < N; n++) { const u = n / N, v = (n + 1.15) / N; parte('sombrero', u < 0.25 ? rampa('#1b1b22') : sb2, cil(hp(...eje(u)), hp(...eje(v)), radio(u) + (u < 0.25 ? 0.12 : 0))); }
      parte('sombrero', sb2, eli(hp(...eje(1)), he, [radio(1), radio(1) * 0.8, radio(1)]));
      const ala = (r2, a) => hp(hx0 + Math.cos(a) * r2 * 1.02, y0 + 0.2 - (Math.sin(a) ** 2) * ((r2 / R) ** 2) * 0.8 - Math.cos(a) * (r2 / R) * 1.3, Math.sin(a) * r2);
      for (let q = 0; q < 11; q++) for (let n = 0; n < 40; n++) { const r2 = R * (0.7 + q * 0.065); parte('ala', sb2, cap(ala(r2, n / 40 * 6.2832), ala(r2, (n + 1) / 40 * 6.2832), 0.62)); }
    }
    if (E.metralleta && manos[1]) { // (2026-12-17) César: la metralleta en la mano de adelante. P.arma: { a: ángulo del caño
      // desde la vertical hacia adelante }; sin pose propia (caminando), apuntando abajo y adelante
      const h = manos[1], a = P.arma?.a ?? 2.3, d = ad(mu(Y, Math.cos(a)), mu(F, Math.sin(a))), up = nz(cr(S, d)), ej = [d, up, S];
      const k = 1.45, ac = rampa('#2b2d33', [30, 30, 40]), md = rampa('#6b4524', [30, 15, 5]), at = (x, y) => ad(h, ad(mu(d, x * k), mu(up, y * k)));
      const cj = (c, hh) => caja(c, ej, hh.map(v => v * k));
      // (2026-12-17, pedido del usuario: «una AK-47») lo que la hace reconocible: madera en la culata, la empuñadura y el
      // guardamanos, el tubo de gases arriba del caño, la mira adelante y el cargador curvo («banana»)
      const curvo = (x, y, ang, hh) => { const dd = ad(mu(d, Math.cos(ang)), mu(up, Math.sin(ang))), uu = nz(cr(S, dd)); return caja(at(x, y), [dd, uu, S], hh.map(v => v * k)); };
      parte('arma', ac, cj(at(0.9, 0.3), [2.4, 0.8, 0.5]));                 // el cajón de acero
      parte('arma', md, cj(at(4.4, 0.25), [1.4, 0.62, 0.52]));              // el guardamanos de madera
      parte('arma', ac, cap(at(3.2, 1.15), at(6.4, 1.15), 0.22 * k));       // el tubo de gases, arriba
      parte('arma', ac, cap(at(5.6, 0.35), at(9.2, 0.35), 0.22 * k));       // el caño
      parte('arma', ac, cj(at(8.6, 0.95), [0.14, 0.5, 0.14]));              // la mira de adelante
      parte('arma', ac, curvo(2.0, -1.3, -1.45, [0.95, 0.5, 0.38]));       // el cargador curvo: tres tramos que se van
      parte('arma', ac, curvo(2.35, -2.9, -1.2, [0.95, 0.5, 0.38]));       //   inclinando hacia adelante
      parte('arma', ac, curvo(2.95, -4.3, -0.95, [0.9, 0.5, 0.38]));
      parte('arma', md, cj(at(-0.5, -1.0), [0.42, 1.0, 0.36]));             // la empuñadura de madera
      parte('arma', md, curvo(-3.1, -0.3, 0.22, [1.7, 0.62, 0.42]));        // la culata de madera, que baja un poco
    }
    if (E.vara && manos[-1]) { // Rafiki: la vara larga en la mano de atrás, con dos calabazas colgando arriba
      const h = manos[-1], vr = rampa('#7a5230', [30, 15, 5]), cz = rampa('#e8862a', [90, 30, 5]);
      const nd = [[-0.3, 15], [0.9, 11], [-0.3, 6], [0.3, 0], [-0.2, -8], [0.2, -17.6]].map(([f2, u]) => ad(h, ad(mu(Y, u), mu(F, f2)))); // torcida, con nudos
      for (let n = 0; n < 5; n++) parte('vara', vr, cap(nd[n], nd[n + 1], n ? 0.72 : 0.95));
      for (const [f2, u, z, q] of [[1.9, 9.6, 0.4, 1.75], [-1.4, 8.6, 0.6, 1.6], [0.5, 7, 1.2, 1.4]]) parte('vara', cz, esf(ad(h, ad(ad(mu(F, f2), mu(Y, u)), mu(S, z))), q));
    }
    if (E.pintura) { // César: pintura de guerra blanca, una raya en la frente y dos en las mejillas
      const pn = rampa(E.pintura, [60, 60, 60]);
      parte('pintura', pn, cap(hf(4.35, -3.6), hf(4.55, -1.7), 0.3), { plano: true });
      for (const l of [-1, 1]) parte('pintura', pn, cap(hf(4.1, 0.2, l * 2.2), hf(3.9, 1.7, l * 2.5), 0.26), { plano: true });
    }
    if (E.pinturaR) parte('pintura', rampa(E.pinturaR, [40, 10, 10]), cap(hf(4.0, -4.6), hf(4.75, 1.3), 0.46), { plano: true }); // César: la raya roja
    if (E.barbaLarga) for (const [z, w, y] of [[0, 1.7, 9.6], [-1.7, 1.2, 8], [1.7, 1.2, 8]]) parte('barba', rampa(E.barbaLarga), cap(hf(1.7, 4.8 + abre, z), hf(1.5, y + abre, z * 0.5), w), { pelo: true });
    if (E.chiva) parte('barba', rampa(E.chiva), cap(hf(2.9 + hl * 0.5, 4.6 + abre * 0.8), hf(3 + hl * 0.5, 7 + abre * 0.8), 0.95)); // la chivita en punta
    if (E.bigote) for (const l of [-1, 1]) parte('cara', rampa(E.bigote, [60, 60, 60]), cap(hf(3.6 + hl * 1.25, 2.5, l * 0.3), hf(3 + hl * 1.1, 3, l * 2.4), 0.62), { plano: true }); // dos puntas que caen
    if (E.anteojos) { // el fundador: anteojos redondos de marco negro con vidrio celeste, el puente y las patillas
      const an = rampa('#1e1e24', [10, 10, 10]), n = 12;
      for (const l of [-1, 1]) { const c = a => hf(5.15 - Math.abs(Math.sin(a) * 1.3 + 1.75) * 0.1, -0.75 + Math.cos(a) * 1.45, l * (1.75 + Math.sin(a) * 1.3));
        for (let i = 0; i < n; i++) parte('anteojos', an, cap(c(i / n * 6.2832), c((i + 1) / n * 6.2832), 0.24), { plano: true });
        parte('anteojos', an, cap(hf(4.9, -0.9, l * 3), hf(0.4, -0.9, l * R * 0.98), 0.24), { plano: true }); }
      parte('anteojos', an, cap(hf(5.1, -0.9, -0.5), hf(5.1, -0.9, 0.5), 0.24), { plano: true });
    }
    if (E.bastonF && manos[-1]) { const h = manos[-1]; parte('vara', rampa(E.bastonF, [30, 15, 5]), cap(h, D2([P.manoA[0] + 1.5, 39.6], -4.6), 0.5)); parte('vara', rampa('#e2b843', [90, 60, 10]), esf(ad(h, mu(Y, 1.2)), 1.15)); }
    if (P.bola && manos[-1]) { // la bola de cristal del adivino, que brilla
      const b = ad(manos[-1], mu(Y, 3.2)); parte('bola', rampa('#7fe3f0', [40, 60, 160]), esf(b, 2.7)); parte('bola', rampa('#ffffff'), esf(ad(b, ad(mu(Fh, 2), mu(Y, 1.3))), 0.75), { plano: true });
      parte('bola', rampa('#e2b843', [90, 60, 10]), cil(ad(b, mu(Y, -3.1)), ad(b, mu(Y, -2.2)), 1.9)); }
    if (E.fez) { // el mono de juguete: el fez rojo con su borla negra
      const fz = rampa(E.fez, [20, 8, 10]);
      parte('fez', fz, cil(hp(-0.4, -4), hp(-0.4, -9), 2.9)); parte('fez', rampa('#f2cf3a', [90, 60, 10]), cil(hp(-0.4, -4), hp(-0.4, -5.1), 3.05));
      parte('fez', rampa('#1b1b22'), cap(hp(-0.4, -9.2), hp(-3.2, -9, 1.6), 0.4)); parte('fez', rampa('#1b1b22'), cap(hp(-3.2, -9, 1.6), hp(-3.6, -6.2, 1.8), 0.55));
    }
    if (E.casco) { // Mojo Jojo: el casco (2026-12-17, con la imagen de referencia): un tubo blanco liso y alto (cilindro de
      // verdad), la banda gris de abajo con los lunares violetas adelante y las rayas violetas en U (bajan adelante)
      const blanco = rampa('#f4f2ee', [40, 40, 50]), vio = rampa('#8d6cb8', [20, 10, 40]), rc = R * 0.84, a0 = -R * 0.72, a1 = -R * 2.15;
      parte('casco', rampa('#a9a8b6', [30, 30, 40]), cil(hp(-0.4, a0 + 0.4), hp(-0.45, a0 - 1.9), R * 0.94));
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; parte('casco', rampa('#a24f9c', [40, 10, 40]), esf(hp(-0.4 + Math.cos(a) * R * 0.94, a0 - 0.75, Math.sin(a) * R * 0.94), 0.75), { plano: true }); }
      parte('casco', blanco, cil(hp(-0.45, a0 - 1.8), hp(-0.6, a1), rc));
      parte('casco', blanco, eli(hp(-0.6, a1), he, [rc, rc * 0.62, rc])); // la punta redondeada
      // las rayas dan la vuelta entera (se ven igual al girar): bajan adelante y suben atrás, como aros inclinados
      // (2026-12-17, con la foto del casco) arcos anidados como un arco iris: altos en el medio de adelante (y de atrás) y
      // bajan hacia los costados; así se lee igual de frente y de espaldas, y de costado bajan hacia los dos lados
      for (const y0 of [a0 - 4.6, a0 - 6.9, a0 - 9.2]) for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2, b = ((i + 1) / 36) * Math.PI * 2, w = x => y0 + (1 - Math.abs(Math.cos(x))) ** 0.8 * 4.4, rr = rc + 0.06;
        parte('casco', vio, cap(hp(-0.5 + Math.cos(a) * rr, w(a), Math.sin(a) * rr), hp(-0.5 + Math.cos(b) * rr, w(b), Math.sin(b) * rr), 0.62), { plano: true });
      }
    }
    if (P.banana && manos[1]) {
      const B = P.banana, h = manos[1], amar = rampa('#f2cf3a', [90, 60, 10]), pulpa = rampa('#f3ead0', [70, 50, 20]), punta = rampa('#5a3a1c');
      const d = B.comiendo ? nz(sb(bc, h)) : nz(ad(Y, mu(F, 0.55))), lat = nz(cr(d, Y)[0] || cr(d, Y)[2] ? cr(d, Y) : F), lat2 = nz(cr(d, lat));
      const pt = x => ad(h, mu(d, x));
      parte('banana', punta, cap(pt(-1.4), pt(-0.9), 0.3));
      parte('banana', amar, cap(pt(-0.9), pt(1.4), 1.05));
      if (!B.pelada) { parte('banana', amar, cap(pt(1.4), pt(5), 1.0)); parte('banana', punta, esf(pt(5.3), 0.4)); }
      else {
        const L = B.comiendo ? Math.min(B.largo, Math.hypot(...sb(bc, h)) - 0.3) : 5;
        if (L > 1.2) parte('banana', pulpa, cap(pt(1.3), pt(L), 0.85));
        const rad = [lat, mu(lat, -1), lat2];
        for (let i = 0; i < 3; i++) {
          const r = rad[i], base = ad(pt(1.3), mu(r, 0.7));
          if (i < B.pelada && !(B.tirando && i === B.pelada - 1)) parte('cascara', amar, cap(base, ad(base, ad(mu(d, -2.2), mu(r, 1.2))), 0.5));
          else if (i < B.pelada) parte('cascara', amar, cap(base, ad(base, ad(mu(d, 1), mu(r, 2))), 0.5));      // la tira que está arrancando
          else parte('cascara', amar, cap(base, ad(pt(4.8), mu(r, 0.5)), 0.5));
        }
      }
    }
    if (P.lleva && manos[1]) { // algo en la mano o entre las dos manos: hoja doblada, cubo de Rubik, avión de papel, bollo
      const h = manos[1], ej = [F, Y, S];
      const en = P.llevaEn === 'mano' ? ad(h, mu(Y, 1.2)) : P.llevaEn === 'arriba' ? ad(h, mu(Y, 2.2)) : D2(P.objEn);
      if (P.lleva === 'hoja' || P.lleva === 'bollo') {
        const d = dimsHoja(P.lleva === 'bollo' ? 7 : P.hoja ?? 0), cc = ad(en, mu(Y, d.g / 2));
        parte('hoja', rampa(PAPEL, [60, 60, 80]), caja(cc, ej, [d.a / 2, Math.max(0.03, d.g / 2), d.b / 2]));
        if ((P.hoja ?? 7) >= 3) for (let i = 1; i < 4; i++) parte('hoja', rampa('#c9c8c0'), caja(ad(cc, mu(Y, d.g * (i / 4 - 0.5))), ej, [d.a / 2 + 0.03, 0.02, d.b / 2 + 0.03]), { plano: true }); // las capas
      }
      else if (P.lleva === 'rubik') cuboRubik(parte, P.llevaEn ? ad(en, mu(Y, 0.4)) : en, [nz(ad(F, mu(S, 0.35))), Y, nz(sb(S, mu(F, 0.35)))], 1.45, P.rubik || {});
      else if (P.lleva === 'avion') avionPapel(parte, en, ej, 0.75);
      else if (P.lleva === 'pollo') polloGoma(parte, ad(en, mu(Y, 1)), [nz(ad(F, mu(S, 0.8))), Y, nz(sb(S, mu(F, 0.8)))], 1.35, P.pollo);
    }
    if (P.escoba) { // escoba de paja: palo de madera hasta el cepillo, el atado rojo (dos vueltas) y la paja en abanico (con
      // un poco de grosor, así se lee de costado y de frente). barre: hacia dónde se dobla la paja al arrastrarla.
      const { arriba, abajo, s: ls = 2.2, barre = 0 } = P.escoba, T = D2(arriba, ls), B = D2(abajo, ls), d = nz(sb(B, T));
      const F2 = nz(ad(F, mu(S, 0.9))), w = nz(sb(F2, mu(d, dt(F2, d)))), Sx = nz(cr(w, d)), H = sb(B, mu(d, 5.4)); // w: ancho del abanico (en diagonal: se lee de costado y de frente)
      parte('escoba', rampa(PALO, [40, 20, 10]), cap(sb(T, mu(d, 0.8)), ad(H, mu(d, 0.6)), 0.52));
      parte('escoba', rampa('#6b3f1c'), esf(sb(T, mu(d, 0.9)), 0.62));
      parte('paja', rampa(PAJA2, [60, 40, 10]), eli(ad(H, mu(d, 0.9)), [w, d, Sx], [1.25, 1.2, 1.0])); // el cuello del cepillo
      for (const [u, r] of [[0.5, 1.32], [1.5, 1.42]]) parte('atado', rampa(ATADO), eli(ad(H, mu(d, u)), [w, d, Sx], [r, 0.32, 1.12]));
      const n = 9;
      for (const cap2 of [-0.55, 0.55]) for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, a = ad(ad(ad(H, mu(d, 1.8)), mu(w, k * 1.2)), mu(Sx, cap2 * 0.8)),
        b = ad(ad(ad(B, mu(w, k * 3.2 + barre * (1 - Math.abs(k)) * 0.6)), mu(Sx, cap2 * 1.2)), mu(d, -Math.abs(k) * 0.5));
        parte('paja', rampa((i + (cap2 > 0)) % 2 ? PAJA : PAJA2, [60, 40, 10]), cap(a, b, 0.6)); }
      parte('paja', rampa(PAJA, [60, 40, 10]), eli(ad(H, mu(d, 3.2)), [w, d, Sx], [2.2, 1.9, 0.9]));
    }
    // ---- F18b: lo que llevan los reclutadores ----
    if (P.alabarda) { // alabarda: asta larga de madera y arriba la moharra de acero (punta, hacha adelante y gancho atrás)
      const { arriba, abajo, s: ls = 3 } = P.alabarda, T = D2(arriba, ls), B = D2(abajo, ls), up = nz(sb(T, B)), ac = rampa('#c3cbd5', [110, 110, 130]);
      parte('alabarda', rampa('#6b4524', [30, 15, 5]), cap(T, B, 0.34));
      parte('alabarda', ac, cap(T, ad(T, mu(up, 3.4)), 0.32));
      parte('alabarda', ac, caja(ad(ad(T, mu(F, 1.5)), mu(up, -0.4)), [F, up, S], [1.5, 1.6, 0.14]));
      parte('alabarda', ac, cap(ad(T, mu(up, -0.2)), ad(ad(T, mu(F, -1.8)), mu(up, 0.6)), 0.24));
    }
    // ---- lo de los que no teclean (2026-12-13) ----
    if (P.monedas) { // dos pilas de maravedís sobre la mesa (donde iría el teclado) y el que tiene en la mano, de canto
      const oro = rampa('#e4b63c', [90, 60, 10]), oro2 = rampa('#c9962a', [80, 50, 10]);
      for (const [n, sl] of [[P.monedas.a, 3], [P.monedas.b, -3]]) for (let i = 0; i < n; i++)
        parte('monedas', i % 2 ? oro2 : oro, eli(W(15, 16.1 + 0.22 + i * 0.4, sl + (i % 3 - 1) * 0.12), ejes, [1.35, 0.2, 1.35]));
      if (P.monedas.mano && manos[1]) parte('monedas', oro, eli(ad(manos[1], ad(mu(Y, 1.1), mu(F, 0.5))), ejes, [1.25, 1.25, 0.22]));
    }
    if (P.cartel) { // el cartel con la frase: tabla blanca con marco de madera, de frente a la cámara (al costado del mono),
      // con la frase escrita en renglones: «EN UN» arriba (dos palabras) y «LUGAR» abajo, en tinta oscura (a este tamaño se
      // lee como un cartel escrito; antes era una «A» suelta que no se entendía: pedido del usuario, 2026-12-16)
      const c = D2(P.cartel.c), md = rampa('#8a5a2a', [30, 15, 5]), tinta = rampa('#2f3646', [10, 10, 20]), roja = rampa('#c8352d', [60, 10, 10]);
      parte('cartel', md, caja(ad(c, mu(S, -0.12)), ejes, [3.4, 2.6, 0.14]));
      parte('cartel', rampa(PAPEL), caja(c, ejes, [3.1, 2.3, 0.18]));
      const q = (f, y) => ad(c, ad(ad(mu(F, f), mu(Y, -y)), mu(S, 0.26)));
      for (const [a, b, col] of [[-2.2, -0.6, roja], [0.3, 2.2, tinta], [-2.2, 1.4, tinta]]) parte('cartel', col, cap(q(a, a === -2.2 && b === 1.4 ? 0.9 : -0.8), q(b, a === -2.2 && b === 1.4 ? 0.9 : -0.8), 0.42), { plano: true });
    }
    if (P.vaso) { // vaso de agua: en la mesa o en la mano (que lo inclina al tomar)
      const vid = rampa('#bfe2f0', [40, 70, 110]), agua = rampa('#3f97d0', [10, 30, 80]);
      const pie = P.vaso.mesa || !manos[1] ? W(15.6, 16.1, 3.4) : ad(ad(manos[1], mu(Y, -1.7)), mu(F, 0.9)), inc = P.vaso.inclina || 0;
      const ax = nz(ad(mu(Y, Math.cos(inc * 1.9)), mu(F, -Math.sin(inc * 1.9))));
      parte('vaso', vid, cap(pie, ad(pie, mu(ax, 3.4)), 1.2));
      parte('vaso', agua, cap(ad(pie, mu(ax, 0.3)), ad(pie, mu(ax, 2 - inc * 0.8)), 1.25));
    }
    if (P.libro) { // libro gordo abierto sobre la mesa (tapas rojas, hojas con renglones); la hoja que da vuelta gira sobre el lomo
      const c = P.libro.en ? D2(P.libro.en) : W(15.4, 16.1, 0.2), ej = [F, Y, S], h0 = ad(c, mu(Y, 0.95)); // en: en las manos (el jefe)
      parte('libro', rampa(P.libro.tapa || '#8a2a2a', [40, 10, 10]), caja(ad(c, mu(Y, 0.18)), ej, [2.5, 0.18, 4.1]));
      parte('libro', rampa(PAPEL), caja(ad(c, mu(Y, 0.6)), ej, [2.3, 0.32, 3.8]));
      parte('libro', rampa('#b9b5a6'), caja(h0, ej, [2.3, 0.04, 0.1]), { plano: true }); // el lomo
      for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) parte('libro', rampa('#8d8a80'), caja(ad(h0, ad(mu(F, -1.5 + i), mu(S, lado * 1.9))), ej, [0.08, 0.03, 1.4]), { plano: true }); // renglones
      if (P.libro.hoja != null) { const a = P.libro.hoja * Math.PI, d = ad(mu(S, Math.cos(a)), mu(Y, Math.sin(a)));
        parte('libro', rampa(PAPEL), caja(ad(h0, mu(d, 1.85)), [F, nz(cr(S, d)[1] < 0 ? mu(cr(F, d), -1) : cr(F, d)), d], [2.2, 0.06, 1.85])); }
    }
    if (P.vara) { // vara de mando del capataz: palo largo de madera, sin adornos (nada dorado)
      const { arriba, abajo, s: ls = 3 } = P.vara, T = D2(arriba, ls), B = D2(abajo, ls), md = rampa('#6b4524', [30, 15, 5]);
      parte('vara', md, cap(T, B, 0.4)); parte('vara', md, esf(T, 0.55));
    }
    if (P.baston) { // bastón de mando: madera oscura con el puño dorado y la contera
      const { arriba, abajo, s: ls = P.lat ? P.lat[1] : 3 } = P.baston, T = D2(arriba, ls), B = D2(abajo, ls), oro = rampa('#e4b63c', [90, 60, 10]);
      parte('baston', rampa(BASTON, [30, 15, 5]), cap(T, B, 0.42));
      parte('baston', oro, esf(ad(T, mu(nz(sb(T, B)), 0.5)), 0.82));
      parte('baston', oro, cap(B, ad(B, mu(nz(sb(T, B)), 0.9)), 0.48));
    }
    if (P.maletin && manos[-1]) { // maletín de cuero colgando de la mano de atrás, con manija y cierres dorados
      const h = manos[-1], cu = rampa(E.maletin || '#7a4c26'), c0 = ad(h, mu(Y, -3.4));
      parte('maletin', cu, caja(c0, ejes, [3, 2.1, 0.85]));
      parte('maletin', rampa('#4d2f16'), cap(ad(h, mu(F, -0.9)), ad(h, mu(F, 0.9)), 0.4));
      for (const k of [-1.6, 1.6]) parte('maletin', rampa('#d9b24a'), caja(ad(c0, ad(mu(F, k), mu(Y, 1.4))), ejes, [0.35, 0.35, 0.95]));
    }
    if (P.maletinPiso) { // F12: el maletín tirado en el piso (acostado), al lado del jefe: [adelante, costado]
      const [f, sd] = P.maletinPiso, c0 = W(f - 20, 0.9, sd), cu = rampa(E.maletin || '#7a4c26');
      parte('maletin', cu, caja(c0, ejes, [3, 0.85, 2.1]));
      for (const k of [-1.6, 1.6]) parte('maletin', rampa('#d9b24a'), caja(ad(c0, ad(mu(F, k), mu(Y, 0.9))), ejes, [0.35, 0.12, 0.35]));
    }
    if (P.burbuja) { // burbuja de dibujito: sale de la nariz y crece hacia adelante y abajo
      // (con la cara contra la mesa, sale hacia el costado que da a la cámara y un poco hacia arriba)
      const nar = hp(3.4 + hl * 1.4, 1.6, 0.6), b = P.burbuja;
      parte('burbuja', rampa('#bfe4fb', [60, 110, 160]), esf(ad(nar, ad(mu(Sh, b * 0.95), mu(Y, b * 0.5))), b));
    }
    if (P.estrellas) { // estrellas de 5 puntas de frente a la cámara, girando en un anillo sobre la cabeza
      const cam = camara(), oro = rampa('#ffe14d', [150, 70, 0]);
      for (let i = 0; i < 3; i++) {
        const a = t / 380 + i * 2.1, c0 = ad(C, [Math.cos(a) * 5, 8.6 + Math.sin(a * 2) * 0.3, Math.sin(a) * 2.6]), g0 = t / 250 + i;
        parte('estrella' + i, oro, esf(c0, 0.75));
        for (let k = 0; k < 5; k++) { const b = g0 + k * Math.PI * 2 / 5; parte('estrella' + i, oro, cap(c0, ad(c0, ad(mu(cam.R, Math.cos(b) * 1.5), mu(cam.U, Math.sin(b) * 1.5))), 0.42)); }
      }
    }
  }
  if (E.escala && !mesa) { // los grados de mando también se ven en la altura: todo crece desde el piso, bajo los pies
    const k = E.escala, o0 = [x, 0, z], es = q => ad(o0, mu(sb(q, o0), k));
    for (const { f } of L) {
      for (const n of ['a', 'b', 'c']) if (f[n]) f[n] = es(f[n]);
      if (typeof f.r === 'number') f.r *= k; else if (f.r) f.r = f.r.map(v => v * k);
      if (f.h) f.h = f.h.map(v => v * k);
    }
  }
  return L;
}

// ---- rasterizado ----
const ruido = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// partes: lista de puesto(); vista: { x0, y0, w, h } en unidades de pantalla; q = píxeles por unidad
// ocultar: grupos (p. ej. la mesa) que no se pintan: tapan al mono y quedan transparentes (la escena dibuja la misma mesa
// debajo, en perspectiva).
// separar(P): con esto devuelve dos capas, [arriba, abajo]: van a 'abajo' los píxeles cuyo punto P (en el mundo) cumple
// separar (lo que queda debajo de la tapa de la mesa). La sala dibuja abajo, después la mesa en su perspectiva y después
// arriba: así la mesa tapa las piernas justo por su borde, sin depender de la cámara del horneado.
export function rasterizar(partes, vista, q = 2, sombras = [], ocultar = null, separar = null) {
  const cam = camara(), W = Math.round(vista.w * q), H = Math.round(vista.h * q);
  const prof = new Float32Array(W * H).fill(Infinity), id = new Int32Array(W * H).fill(-1), nor = new Float32Array(W * H * 3);
  const oc = i => ocultar && ocultar.has(partes[i].g), detras = ocultar ? new Int32Array(W * H).fill(-1) : null, prof2 = ocultar ? new Float32Array(W * H).fill(Infinity) : null;
  const O0 = (sx, sy) => ad(ad(mu(cam.R, sx), mu(cam.U, -sy)), mu(cam.D, -500));
  for (let i = 0; i < partes.length; i++) {
    const f = partes[i].f, [a, b, c, d] = cajaPantalla(f, cam);
    const x0 = Math.max(0, Math.floor((a - vista.x0) * q)), x1 = Math.min(W - 1, Math.ceil((c - vista.x0) * q));
    const y0 = Math.max(0, Math.floor((b - vista.y0) * q)), y1 = Math.min(H - 1, Math.ceil((d - vista.y0) * q));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const h = choque(f, O0(vista.x0 + (x + 0.5) / q, vista.y0 + (y + 0.5) / q), cam.D);
      if (h && h.t < prof[y * W + x]) { const k = y * W + x; prof[k] = h.t; id[k] = i; nor[k * 3] = h.n[0]; nor[k * 3 + 1] = h.n[1]; nor[k * 3 + 2] = h.n[2]; }
      if (h && ocultar && !oc(i) && h.t < prof2[y * W + x]) { prof2[y * W + x] = h.t; detras[y * W + x] = i; }
    }
  }
  const d = new Uint8ClampedArray(W * H * 4), d2 = separar ? new Uint8ClampedArray(W * H * 4) : null;
  // sombras en el piso (elipses suaves debajo de cada puesto)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (id[y * W + x] >= 0) continue;
    const O = O0(vista.x0 + (x + 0.5) / q, vista.y0 + (y + 0.5) / q), t = -O[1] / cam.D[1], P = ad(O, mu(cam.D, t));
    let a = 0; for (const s of sombras) { const u = ((P[0] - s.x) / s.rx) ** 2 + ((P[2] - s.z) / s.rz) ** 2; if (u < 1) a = Math.max(a, (1 - u) * s.a); }
    if (a > 0.02) { const k = (y * W + x) * 4; d[k] = 28; d[k + 1] = 36; d[k + 2] = 54; d[k + 3] = Math.round(Math.min(1, a) * 255); }
  }
  const g = i => (i < 0 ? null : partes[i].g);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, i = id[k]; if (i < 0) continue;
    if (ocultar && oc(i)) continue; // la mesa: tapa al mono pero queda transparente (la escena dibuja la mesa de verdad
    // debajo, en perspectiva; pintarla plana dejaba manchones claros donde las dos no coinciden, cerca de las esquinas)
    const P = partes[i], c = P.c;
    if (P.fantasma) continue; // tapa lo que está detrás pero no se pinta (el rescate se hornea en dos capas que encajan)
    let borde = 0;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const xx = x + dx, yy = y + dy; let j = xx < 0 || yy < 0 || xx >= W || yy >= H ? -1 : id[yy * W + xx];
      if (j >= 0 && ocultar && oc(j) && detras[yy * W + xx] < 0) j = -1;
      if (j < 0) borde = 2; else if (g(j) !== P.g && prof[yy * W + xx] > prof[k] + 0.9 && borde < 1) borde = 1;
    }
    let col;
    if (P.plano) col = c.base;
    else if (borde) col = borde === 2 ? c.borde : mix(c.borde, c.osc, 0.4);
    else {
      const I = 0.3 + 0.7 * Math.max(0, nor[k * 3] * LUZ[0] + nor[k * 3 + 1] * LUZ[1] + nor[k * 3 + 2] * LUZ[2]);
      col = I < 0.5 ? c.osc : I < 0.82 ? c.base : c.luz;
      if (P.pelo && col !== c.luz && (x + 2 * y) % 5 === 0 && ruido(x, y) < 0.5) col = mix(col, c.osc, 0.7);
      if (P.rayas && x % 3 === 0) col = mix(col, [190, 196, 214], 0.18); // rayas finas del traje
    }
    const dd = separar && separar(ad(O0(vista.x0 + (x + 0.5) / q, vista.y0 + (y + 0.5) / q), mu(cam.D, prof[k])), P) ? d2 : d;
    const o = k * 4; dd[o] = col[0]; dd[o + 1] = col[1]; dd[o + 2] = col[2]; dd[o + 3] = 255;
  }
  return separar ? [new ImageData(d, W, H), new ImageData(d2, W, H)] : new ImageData(d, W, H);
}
// Proyección de un punto del mundo a la pantalla (en unidades), para encuadrar.
export function aPantalla(p) { const cam = camara(); return [dt(p, cam.R), -dt(p, cam.U)]; }
// Rectángulo de pantalla que ocupa una lista de partes (para encuadrar), con margen.
export function encuadre(partes, m = 1) {
  const cam = camara(); let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const P of partes) { const r = cajaPantalla(P.f, cam); a = Math.min(a, r[0]); b = Math.min(b, r[1]); c = Math.max(c, r[2]); d = Math.max(d, r[3]); }
  return { x0: a - m, y0: b - m, w: c - a + 2 * m, h: d - b + 2 * m };
}

// El jefe, de pie en (x, z). dir: 'frente' (camina hacia la cámara), 'espalda' (hacia el fondo), 'der' / 'izq' (de costado),
// o un ángulo en grados. De frente o de espaldas la cabeza mira hacia donde camina; de costado se gira un poco a la cámara.
export function jefe(nombre, t, o = {}) {
  const { dir = 'der', x = 0, z = 0 } = o, ang = typeof dir === 'number' ? dir : { frente: 90, espalda: -90, der: 0, izq: 180 }[dir];
  const cabeza = o.cabeza ?? (dir === 'frente' || dir === 'espalda' ? 0 : 0.45);
  return puesto('jefe', nombre, t, { ...o, ang, cabeza, x, z, mesa: false });
}

// ---- Rescate: dos médicos corriendo con una camilla por el pasillo (ancla: el medio de la camilla, en el piso) ----
// capa: 'vacia' / 'llena' (con el mono encima: acá es un hueco) / 'vaciaq' / 'llenaq' (parados, cargándolo) / 'cae' (se
// les cayó la camilla: uno en el piso mareado, el otro agarrándose la cabeza) / 'mono' (el mono acostado de la especie
// esp; los médicos y la camilla son un hueco donde lo tapan). Las dos capas dibujadas juntas dan el todo bien tapado.
// dir: 'frente' (hacia la cámara), 'espalda' o 'der'. Los pies van adelante, como se lleva una camilla.
// diag: de frente o de espaldas va un poco en diagonal (si no, el médico de adelante tapa la camilla y al mono)
export const CAMILLA = { d: 22, alto: 14, largo: 12, ancho: 4.6, diag: 32 };
export function rescate(capa, t, o = {}) {
  const { dir = 'frente', esp = 'chimpance' } = o, ang = { frente: 90 - CAMILLA.diag, espalda: -90 + CAMILLA.diag, der: 0 }[dir], g = ang * Math.PI / 180;
  const F = [Math.cos(g), 0, Math.sin(g)]; let S = nz(cr(F, Y)); if (S[2] < 0) S = mu(S, -1);
  const { d, alto, largo, ancho } = CAMILLA, cab = dir === 'der' ? 0.45 : 0, en = f => ({ x: F[0] * f, z: F[2] * f });
  const L = [], sumar = (lista, fantasma = false) => { for (const q of lista) L.push(fantasma ? { ...q, fantasma: true } : q); };
  const cae = capa === 'cae', quieto = capa.endsWith('q') || capa === 'mono', fx = capa === 'mono';
  // los médicos: el de adelante corre medio paso corrido respecto del de atrás
  if (cae) {
    sumar(puesto('medico', 'caido', t, { ang, ...en(d - 6), mesa: false, cabeza: cab }));
    sumar(puesto('medico', 'susto', t, { ang, ...en(-d), mesa: false, cabeza: cab }));
  } else {
    sumar(puesto('medico', 'camilla#' + (quieto ? 2 : 0), t + 210, { ang, ...en(d), mesa: false, cabeza: cab }), fx);
    sumar(puesto('medico', 'camilla#' + (quieto ? 3 : 1), t, { ang, ...en(-d), mesa: false, cabeza: cab }), fx);
  }
  // la camilla: lona clara con una cruz roja, dos varas y cuatro patitas. Caída: en el piso, torcida y corrida
  const gi = cae ? 0.35 : 0, Fc = cae ? nz(ad(mu(F, Math.cos(gi)), mu(S, Math.sin(gi)))) : F, Sc = cae ? nz(cr(Fc, Y)[2] < 0 ? mu(cr(Fc, Y), -1) : cr(Fc, Y)) : S;
  const h = cae ? 1.6 : alto, o0 = cae ? ad(mu(S, 5), mu(F, -2)) : [0, 0, 0], at = (f, u, s2 = 0) => ad(o0, ad(ad(mu(Fc, f), mu(Y, u)), mu(Sc, s2))), ej = [Fc, Y, Sc];
  const lona = [], vara = rampa('#8c96a3'), tela = rampa('#e9e4d4');
  const pc = (gr, c, f) => lona.push({ g: gr, c, f });
  pc('lona', tela, caja(at(0, h + 0.2), ej, [largo, 0.22, ancho - 0.5]));
  pc('cruz', rampa(CRUZ), caja(at(0, h + 0.45), ej, [2.2, 0.04, 0.6]));
  pc('cruz', rampa(CRUZ), caja(at(0, h + 0.45), ej, [0.6, 0.04, 2.2]));
  for (const sg of [-1, 1]) {
    pc('vara', vara, cap(at(-(largo + 3), h, sg * ancho), at(largo + 3, h, sg * ancho), 0.45));
    for (const f of [-largo + 1.5, largo - 1.5]) pc('pata', vara, cap(at(f, h, sg * (ancho - 0.6)), at(f, Math.max(0.3, h - 2.6), sg * (ancho - 0.6)), 0.3));
  }
  sumar(lona, fx);
  // el mono acostado (los pies adelante): en la capa 'llena' es un hueco con la forma del chimpancé
  if (capa === 'mono' || capa.startsWith('llena')) sumar(puesto(capa === 'mono' ? esp : 'chimpance', 'acostado', 0, { ang, ...en(-1), mesa: false, cabeza: 0 }), capa !== 'mono');
  return L;
}
