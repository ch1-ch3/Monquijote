// Los famosos (2026-12-16, pedido del usuario: easter eggs con monos famosos que dan un poder, difíciles de conseguir y
// para siempre). Sin DOM: lo usan la sala (js/granja_sala.js: cuándo aparecen), la tienda (la galería) y los panfletos.
// Los números de los poderes salen de G.CONF.famosos; los poderes tocan solo ritmo o maravedís (regla 1).
import * as G from './granja.js';

const F = () => G.CONF.famosos;
const coma = x => String(x).replace('.', ',');

// pista: lo que dice la silueta «???» de la galería antes de tenerlo (una adivinanza, no la receta).
// como: cómo se consiguió (se lee después). poder: lo que hace, con los números de CONF.
export const FAMOSOS = [
  { id: 'adivino', nombre: 'El mono adivino de Maese Pedro',
    pista: 'Adivina el pasado y el presente. Llega cuando la frase empieza a tener sentido.',
    como: () => `Llegó cuando el mejor comienzo pasó las ${F().adivino.comienzo} letras («EN UN»). Es el mono de Maese Pedro, del Quijote (Segunda Parte, capítulo 25).`,
    poder: () => 'Adivino: en la pizarrita de la pared anota cuántos segundos faltan para la próxima banana dorada.' },
  { id: 'kong', nombre: 'King Kong',
    pista: 'Trepa cuando la sala está llena y todo es fiesta y frenesí a la vez. Hay que ser rápido.',
    como: () => 'Trepó la pantalla grande con la sala llena, en plena fiesta y con frenesí, y lo tocaste antes de que llegara arriba.',
    poder: () => `Cada ${F().kong.cadaS / 60} minutos se golpea el pecho: toda la granja teclea ×${F().kong.efecto} durante ${F().kong.dura} segundos.` },
  { id: 'cesar', nombre: 'César',
    pista: '«Juntos, fuertes»: viene cuando hay de todas las especies, y bastantes de cada una.',
    como: () => `Llegó cuando tuviste al menos ${F().cesar.minimo} monos de cada una de las seis especies.`,
    poder: () => `Juntos, fuertes: cada hito de especie da ritmo ×${coma(F().cesar.hito)} en vez de ×${coma(G.CONF.hitos.efecto)}.` },
  { id: 'mono', nombre: 'Mono',
    pista: 'El maestro de kung fu se fija en reflejos: la banana dorada, bien rápido, varias veces seguidas.',
    como: () => `Agarraste la banana dorada en menos de ${F().mono.rapidoMs / 1000} segundo, ${F().mono.seguidas} veces seguidas.`,
    poder: () => `El frenesí de la banana dorada pasa de ×${G.CONF.dorada.efecto} a ×${F().mono.frenesi}.` },
  { id: 'jorge', nombre: 'Jorge el Curioso',
    pista: 'Es muy curioso: toca todo lo que hay en la sala. ¿Y vos?',
    como: () => 'Tocaste todas las cosas de la sala: el reloj, el cuadro, los dos matafuegos, las dos fotocopiadoras y los dos tachos.',
    poder: () => `La primera vez que sale una palabra paga ×${F().jorge.album} en vez de ×${G.CONF.album.x}.` },
  // (2026-12-16, pedido del usuario) los nuevos. Cada uno con su chiste interno (en el diario: gag) y una pista que no
  // dice el nombre.
  { id: 'dk', nombre: 'Donkey Kong',
    pista: 'Junta bananas doradas como si fueran a cobrarse en un juego de 64 bits.',
    como: () => `Llegó cuando tocaste ${F().dk.doradas} bananas doradas. Viene con corbata: es el líder de la banda.`,
    gag: 'Se llama «Donkey» porque su creador buscó «terco» en un diccionario y salió «burro». Como tus monos, busca palabras al azar.',
    poder: () => `La banana dorada aparece más seguido: espera ×${coma(F().dk.espera)}.` },
  { id: 'rafiki', nombre: 'Rafiki',
    pista: 'Viejo y sabio: aparece cuando algo termina y vuelve a empezar. Es el ciclo.',
    como: () => 'Llegó cuando tiraste tu primer borrador: el ciclo de la vida.',
    gag: 'Levantó un borrador en alto, a la vista de toda la sala. Nadie entendió nada, pero todos aplaudieron.',
    poder: () => `Releer rinde más: cada letra del mejor comienzo da ritmo ×${coma(F().rafiki.releer)} en vez de ×${coma(G.CONF.releer)}.` },
  { id: 'harambe', nombre: 'Harambe',
    pista: 'Cuida a los suyos. Viene cuando a un mono lo molestan hasta que no da más.',
    como: () => 'Llegó cuando un mono se desmayó de tanto que lo molestaste. Vino a cuidarlos.',
    gag: 'Nadie lo llamó. Llegó, miró a todos y la sala se portó mejor.',
    poder: () => `Con él cerca están más tranquilos: el ánimo mínimo sube ${Math.round(F().harambe.piso * 100)} puntos.` },
  { id: 'mojo', nombre: 'Mojo Jojo',
    pista: 'Un genio malvado que aparece cuando la granja no puede pagar los sueldos.',
    como: () => 'Llegó en plena huelga, cuando renunciaron monos por falta de paga. Vio la oportunidad.',
    gag: 'Mojo Jojo llegó. Vino, apareció, se hizo presente, arribó. Tiene un plan para bajar los sueldos. Un plan malvado. Un plan.',
    poder: () => `Plan malvado: los sueldos cuestan ×${coma(F().mojo.sueldo)}.` },
  { id: 'platillos', nombre: 'Mono de los platillos',
    pista: 'Un juguete que nadie compró. Solo aparece cuando se corta la luz. Hay que encontrarlo a oscuras.',
    como: () => 'Lo tocaste a oscuras, en un corte de luz, mientras tocaba los platillos solo. Nadie le había dado cuerda.',
    gag: 'Lo tiraste a la basura dos veces. Las dos volvió a aparecer en una mesa. Ya no lo tires.',
    poder: () => `No deja dormir a nadie: el ánimo baja ${F().platillos.lento} veces más lento.` },
  { id: 'fundador', nombre: 'El fundador',
    pista: 'Lo que cuelga en la pared también puede bajar a dar una vuelta. Primero hay que colgarlo.',
    como: () => 'Compraste su retrato para la oficina, un día bajó del cuadro a recorrer la sala y lo tocaste antes de que volviera.',
    gag: 'La receta de la granja tiene once hierbas y especias. Las once son bananas.',
    poder: () => `Receta secreta: maravedís ×${coma(F().fundador.plata)}.` },
];
export const FAMOSO = Object.fromEntries(FAMOSOS.map(f => [f.id, f]));
export const cuantosFamosos = p => FAMOSOS.filter(f => G.tieneFamoso(p, f.id)).length;

// Las cosas de la sala que Jorge quiere que toques (en el mundo de js/sala.js: X, altura, Z y un radio para el clic).
export const CURIOSAS = ['reloj', 'cuadro', 'matafuegoI', 'matafuegoD', 'fotocopiadoraI', 'fotocopiadoraD', 'tachoI', 'tachoD'];
