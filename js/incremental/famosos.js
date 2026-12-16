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
];
export const FAMOSO = Object.fromEntries(FAMOSOS.map(f => [f.id, f]));
export const cuantosFamosos = p => FAMOSOS.filter(f => G.tieneFamoso(p, f.id)).length;

// Las cosas de la sala que Jorge quiere que toques (en el mundo de js/sala.js: X, altura, Z y un radio para el clic).
export const CURIOSAS = ['reloj', 'cuadro', 'matafuegoI', 'matafuegoD', 'fotocopiadoraI', 'fotocopiadoraD', 'tachoI', 'tachoD'];
