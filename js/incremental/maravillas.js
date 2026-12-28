// Los objetos del Quijote (2026-12-28, pedido del usuario: que cada vuelta deje algo permanente que HAGA algo, no solo
// números; en el código, «maravillas»). Cinco; al publicar una edición se elige uno y queda en la sala. Sin DOM: los textos.
// Los números salen de G.CONF; el dibujo, de js/maravillas_arte.js; lo que se ve en la sala, de js/maravillas_sala.js.
// Los textos (pedido del usuario): nombre sin artículo, y contado como para alguien que recién empieza a jugar.
import * as G from './granja.js';
const C = G.CONF.maravillas, D = G.CONF.dorada, horas = s => (s === 3600 ? 'una hora' : `${s / 3600} horas`), veces = x => (x === 2 ? 'el doble' : `×${x}`);

export const MARAVILLA = {
  cabeza: { nombre: 'Cabeza encantada', corto: 'Va comprando cosas de la tienda por su cuenta, así no tenés que estar atento.',
    puntos: () => ['Compra lo que más rápido devuelve la plata. Si no hay nada así, compra lo que ayuda a escribir el renglón.', 'Siempre deja guardado lo de los sueldos, para que no te renuncie nadie.', 'Sigue comprando con el juego cerrado. Si preferís comprar vos, la apagás en la tienda.'],
    gag: 'En el Quijote contestaba preguntas, pero era un tipo hablando desde el piso de abajo.', cap: 'Segunda Parte, capítulo 62' },
  molino: { nombre: 'Molino de viento', corto: 'Si se te pasa una banana dorada, la agarra el molino y todos teclean más rápido.',
    puntos: () => [`El frenesí es lo que pasa al agarrar una banana dorada: todos teclean mucho más rápido por ${D.dura} segundos.`, `Con el juego cerrado agarra una cada ${C.molino.cadaS / 60} minutos.`, 'Las que agarra el molino no cuentan para los logros de tocar bananas.'],
    gag: 'Don Quijote atacó uno porque pensó que era un gigante. Le fue mal.', cap: 'Primera Parte, capítulo 8' },
  clavileno: { nombre: 'Clavileño', corto: `Un caballo de madera. Lo tocás y la granja adelanta ${horas(C.clavileno.vuela)} de trabajo.`,
    puntos: () => ['Lo que los monos iban a ganar y escribir en ese rato, lo tenés ya.', 'Los sueldos de ese rato también se pagan.', `Después descansa ${horas(C.clavileno.descansa)}. Abajo tiene un cartelito con lo que le falta.`],
    gag: 'En el Quijote lo montan con los ojos vendados y creen que vuelan. Nunca se movió del piso.', cap: 'Segunda Parte, capítulo 41' },
  balsamo: { nombre: 'Bálsamo de Fierabrás', corto: 'Cada vez que empezás de nuevo, ya arrancás con algunos monos, capataces y bananas.',
    puntos: () => [`Te da ${C.balsamo.chimpances} chimpancés, ${C.balsamo.macacos} macacos para letras, ${C.balsamo.macacos} para palabras, ${C.balsamo.capuchinos} capuchinos, ${C.balsamo.capataces} capataces y ${C.balsamo.bananas} bananas.`, 'Sirve cuando tirás el borrador y también cuando publicás.'],
    gag: 'Don Quijote decía que curaba todo. Sancho lo probó y casi se muere.', cap: 'Primera Parte, capítulo 17' },
  retablo: { nombre: 'Retablo de Maese Pedro', corto: `Un teatrito de títeres: las fiestas arrancan solas y el premio es ${veces(C.retablo.premio)}.`,
    puntos: () => [`Cuando se llena la barra de la fiesta, si no la tocás, a los ${C.retablo.espera} segundos arranca igual.`, `El premio en maravedís es ${veces(C.retablo.premio)} siempre, también si la arrancás vos.`],
    gag: 'Don Quijote se metió tanto en la obra que rompió los títeres a espadazos.', cap: 'Segunda Parte, capítulo 26' },
};
