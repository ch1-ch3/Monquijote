// La granja jugable (F17) en su propia página (juego.html). Desde F18a la tienda vive en tienda.js: la misma que se
// monta dentro de la sala (pestaña «Granja», D65), con la misma partida guardada.
import { montarTienda, leerGuardado } from './tienda.js';
import { esperarLibro } from './libro.js';

if (leerGuardado()?.p?.renglon > 0) await esperarLibro(); // con el libro empezado, hace falta desde el primer tic
const t = montarTienda(document.body);
// Para los tests y la consola.
window.monkijote = t;
