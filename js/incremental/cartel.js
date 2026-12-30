// Carteles de primera vez (D66, D67): cada mecánica nueva abre un pergamino sellado la primera vez que aparece.
// Arriba un subtítulo corto y gracioso en castellano de hoy (nada de líneas «de época»: pedido del usuario, 2026-12-16); abajo, qué es, para qué sirve y qué hacer. Un mono
// escribano (el títere de la sala, js/incremental/retrato.js) pone el sello y grita «¡uh-uh!». Los monos no dicen palabras.
// Lo visto se guarda en localStorage con la clave base del juego + '.carteles', para que salga una sola vez.
// La parte sin DOM (vistos, yaVisto, marcarVisto) la usan los tests con un almacén falso.

import { LINEA } from './modelo.js';
import { CONF } from './granja.js';
import { N } from '../engine.js';

export const CLAVE_BASE = 'monkijote.incremental.v1';
// La chance de verdad (la bienvenida no miente, como la ley): una tecla al azar de N por letra, LINEA de corrido.
const puntitos = x => x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const CHANCE = (() => {
  const lg = LINEA.length * Math.log10(N), lgA = lg - Math.log10(365.25 * 86400), veces = Math.pow(10, lgA - Math.log10(1.38e10)); // a 1 tecla por segundo; el universo: 13.800 millones de años
  const nombres = [[1e24, 'cuatrillones'], [1e18, 'trillones'], [1e12, 'billones'], [1e6, 'millones']], [d, nom] = nombres.find(([d]) => veces >= d) || [1, ''];
  return { uno: puntitos(BigInt(N) ** BigInt(LINEA.length)), anios: `10<sup>${Math.round(lgA)}</sup> años`, universos: `${Math.round(veces / d)} ${nom} de veces` };
})();
const claveDe = base => `${base}.carteles`;

export function vistos(almacen, base = CLAVE_BASE) {
  try { return JSON.parse(almacen.getItem(claveDe(base))) || {}; } catch { return {}; }
}
export const yaVisto = (almacen, id, base = CLAVE_BASE) => !!vistos(almacen, base)[id];
export function marcarVisto(almacen, id, base = CLAVE_BASE) {
  const v = vistos(almacen, base); v[id] = Date.now();
  try { almacen.setItem(claveDe(base), JSON.stringify(v)); } catch {}
}

// Los textos de cada cartel. Para una mecánica nueva: agregar una entrada y llamar a mostrarCartel('id').
// Mismo formato que los panfletos de ayuda (ayudas.js): una frase corta y 2 a 4 puntos; epoca, la línea de bando.
export const CARTELES = {
  // La bienvenida (2026-12-16, pedido del usuario: un reto glorioso, con un chimpancé, un chiste sobre la
  // probabilidad y uno sobre el propio juego; los subtítulos en castellano de hoy, no de época). Sale al empezar una partida de cero. Cuatro páginas cortas.
  bienvenida: {
    clase: 'gloriosa', boton: '¡Acepto el desafío!', globo: '¡UH UH! ¡AH AH!',
    mono: { esp: 'chimpance', anim: 'gritar#0', variar: true },
    paginas: () => [
      { titulo: '¡Bienvenido a Monquijote!', epoca: 'El juego donde unos monos escriben el Quijote. O lo intentan.',
        corto: 'Un teorema dice que un mono tecleando al azar, con tiempo infinito, escribe el Quijote.',
        puntos: ['Vos no tenés tiempo infinito.', 'Tenés una granja, unos maravedís y 95.110 renglones por delante.', `Primera prueba: que escriban <b>${LINEA}</b>.`] },
      { titulo: 'Las cuentas', epoca: 'Spoiler: no dan.',
        corto: 'Que un mono la escriba de corrido, en un solo intento, tiene esta chance:', numero: `1 en ${CHANCE.uno}`,
        puntos: [`Tecleando sin parar: ${CHANCE.anios}, ${CHANCE.universos} la edad del universo.`, 'Que este juego saliera sin errores era igual de probable. Lo programó un mono.'] },
      { titulo: 'Cómo se le gana al azar', epoca: 'Con muchos monos.',
        corto: 'Teniendo muchos monos, y que tecleen rápido.',
        puntos: ['<b>Comprá monos</b>: cada uno es un intento más por segundo.', '<b>Bananas</b>: teclean más rápido. No preguntes cómo.', 'En el panel <b>La ley</b> ves cuánto falta para que salga la frase.'] },
      { titulo: '¿Aceptás el desafío?', epoca: 'Lo último, antes de soltar a los monos.',
        corto: 'Si no entendés algo, tocá el <b>?</b> que tiene al lado.',
        puntos: ['La <b>banana dorada</b>: tocala rápido y todos teclean más.', 'La <b>fiesta</b>: el botón «Fiesta» de abajo se llena solo con las palabras que cobran los monos de la sala. Cuando late, tocalo.', 'Hay <b>monos famosos</b> escondidos. No te decimos cuáles.'] },
    ],
  },
  // La fiesta (2026-12-16, pedido del usuario: «no se explica cómo se llega»): sale la primera vez que la barra se llena.
  fiesta: {
    titulo: '¡La fiesta está lista!', epoca: 'Los monos juntaron ganas de bailar.',
    mono: { esp: 'mandril', anim: 'aplaudir#3', variar: true },
    corto: 'El botón «Fiesta», abajo, late: tocalo y arranca la fiesta.',
    puntos: [
      '<b>Cómo se llena</b>: solo, con cada palabra que cobran los monos de esta sala. Las largas la hacen saltar. Un récord o un «casi» también la empujan.',
      '<b>Qué pasa</b>: bola de disco, luces y baile. Siguen tecleando, así que la ley no cambia.',
      '<b>El premio</b>: al terminar, un montón de maravedís de golpe (te los llevás o los jugás a doble o nada) y un rato de monos inspirados que teclean el doble.',
    ],
  },
  // El borrador (2026-12-16, pedido del usuario: que se entienda a largo plazo): sale la primera vez que se puede tirar.
  borrador: {
    titulo: 'Ya podés tirar el borrador', epoca: 'Cervantes también tachaba.',
    mono: { esp: 'chimpance', anim: 'tirar#bollo', variar: true },
    corto: 'Tirar el borrador es empezar la granja de nuevo, pero más fuerte que la vez anterior.',
    puntos: [
      '<b>Perdés</b> la plata, los monos, las bananas, los capataces, los mayordomos y los virreyes.',
      '<b>Te quedás</b>: el mejor comienzo, los logros, los famosos, los adornos y una gota de <b>tinta</b>. Además elegís una <b>carta</b> de tres.',
      'Con la tinta comprás mejoras que duran hasta que publicás. Además, por cada letra que ya salió, los monos nuevos teclean un poco más rápido.',
      '<b>Cuándo</b>: cuando la granja crece muy lento. Cada borrador pide 10 veces más que el anterior. Está en la pestaña «Borrador».',
    ],
  },
  // Las ediciones (2026-12-28): sale la primera vez que hay algo para publicar.
  edicion: {
    titulo: 'Ya podés publicar', epoca: 'Es un renglón solo, pero por algo se empieza.',
    mono: { esp: 'chimpance', anim: 'aplaudir#0', variar: true }, globo: '¡UH UH! ¡AH AH!',
    corto: 'Los monos terminaron la primera edición. Si la publicás, empezás la granja de nuevo, mucho más fuerte.',
    puntos: [
      '<b>Qué perdés</b>: la plata, los monos, los capataces, la tinta y lo que compraste con ella.',
      `<b>Qué ganás</b>: los monos teclean ×${CONF.ediciones.ritmo} y las palabras pagan ×${CONF.ediciones.plata}, para siempre. Y otra vez con cada edición.`,
      '<b>Además</b> elegís un objeto del Quijote. Queda en la sala y te ayuda con algo.',
      'Lo que ya escribieron no se borra. Siguen desde ahí.',
    ],
  },
  reparto: {
    titulo: 'Reparto',
    epoca: 'Ya tenés un capataz, que te trae monos solo.',
    corto: 'Vos elegís qué monos traen los capataces.',
    puntos: [
      'Mové las barras del Reparto, en la tienda.',
      'El <b>mandril</b> apura, el <b>capuchino</b> da plata, el <b>aullador</b> grita palabras y el <b>chimpancé</b> es barato.',
      'Mezclá: una especie sola anda mucho más lento.',
    ],
  },
};
const cuerpoCartel = c => `<p class="corto">${c.corto}</p>${c.numero ? `<p class="numero">${c.numero}</p>` : ''}<ul class="puntos">${c.puntos.map(x => `<li>${x}</li>`).join('')}</ul>`;

// El sello: tinta vieja sobre el papel (no un botón). Doble anillo, leyenda alrededor y la M; el filtro le come tinta
// en partes y le tiembla el borde, como un sello de madera gastado. Cada sello sale un poco distinto (semilla al azar).
let nSello = 0;
function sello() {
  const k = ++nSello, semilla = 1 + Math.floor(Math.random() * 90);
  return `<svg class="sello" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      <filter id="tinta${k}" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${semilla}" result="ondas"/>
        <feDisplacementMap in="SourceGraphic" in2="ondas" scale="2.6" result="temblor"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="${semilla + 7}" result="grano"/>
        <feColorMatrix in="grano" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.75" result="huecos"/>
        <feComposite in="temblor" in2="huecos" operator="in"/>
      </filter>
      <path id="giro${k}" d="M50,50 m-34,0 a34,34 0 1,1 68,0 a34,34 0 1,1 -68,0"/>
    </defs>
    <g filter="url(#tinta${k})" fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="45" stroke-width="4"/>
      <circle cx="50" cy="50" r="40" stroke-width="1.2"/>
      <circle cx="50" cy="50" r="26" stroke-width="1.2"/>
      <text font-size="10.5" letter-spacing="1.4" fill="currentColor" stroke="none" font-family="Georgia, 'Times New Roman', serif">
        <textPath href="#giro${k}">MONQUIJOTE · LA GRANJA · 1605 ·</textPath></text>
      <text x="50" y="61" text-anchor="middle" font-size="32" fill="currentColor" stroke="none" font-family="Georgia, 'Times New Roman', serif" font-weight="bold">M</text>
    </g>
  </svg>`;
}

// El pergamino en sí (lo usan los carteles de primera vez y los panfletos de ayuda de js/incremental/ayudas.js).
// Siempre del mismo tamaño: el texto arriba (con barra si no entra) y el pie abajo, con el mono, su globo, el sello y
// el botón siempre en el mismo lugar. html: el cuerpo ya armado. Devuelve el fondo, o null si ya hay uno abierto.
// mono: qué mono se ve abajo (ver retrato.js; sin mono, el escribano). globo: lo que grita (null: nada).
// paginas (2026-12-16, la bienvenida): [{ titulo, epoca, html }], de a una; el botón dice botonSig hasta la última (que
// dice boton) y el sello cae recién al llegar a la última (firmás). Con ◄ se vuelve.
const cabeza = (titulo, epoca, i) => `<h2${i ? '' : ' id="cartel-titulo"'}>${titulo}</h2>${epoca ? `<p class="epoca">${epoca}</p>` : ''}<hr>`;
export function abrirPergamino({ titulo, epoca = '', html, globo = '¡uh-uh!', boton = 'Entendido', clase = '', demora = 1400, alCerrar, mono, paginas = null, empezar = 0, botonSig = 'Siguiente ►' }) {
  if (document.querySelector('.cartel-fondo')) return null;
  const fondo = document.createElement('div');
  fondo.className = `cartel-fondo ${clase}`.trim();
  fondo.innerHTML = `
    <div class="pergamino" role="dialog" aria-modal="true" aria-labelledby="cartel-titulo">
      <div class="rollo arriba"></div>
      <div class="texto">${paginas ? paginas.map((pg, i) => `<div class="pagina"${i ? ' hidden' : ''}>${cabeza(pg.titulo, pg.epoca, i)}${pg.html}</div>`).join('') : cabeza(titulo, epoca, 0) + html}</div>
      <div class="pie">
        <div class="escribano" aria-hidden="true"><canvas></canvas>${globo ? `<span class="globo">${globo}</span>` : ''}</div>
        ${sello()}
        <button type="button" class="entendido">${paginas ? botonSig : boton}</button>
        ${paginas ? `<div class="hojas"><button type="button" class="ant" aria-label="Página anterior" hidden>◄</button><span class="n"></span></div>` : ''}
      </div>
      <div class="rollo abajo"></div>
    </div>`;
  document.body.appendChild(fondo);
  const btn = fondo.querySelector('.entendido');
  // el mono teclea, pone el sello y grita (todo con CSS: ver css/juego.css, «Cartel pergamino»)
  requestAnimationFrame(() => fondo.classList.add('abierto'));
  if (!paginas) setTimeout(() => fondo.classList.add('sellado'), demora);
  import('./retrato.js').then(r => r.retrato(fondo.querySelector('.escribano canvas'), mono ?? r.ESCRIBANO, fondo)).catch(() => {});
  const cerrar = () => { fondo.remove(); removeEventListener('keydown', tecla); alCerrar?.(); };
  // con páginas: el botón pasa de hoja y, en la última, cierra; el sello cae al llegar a la última
  let hoja = 0;
  const ir = i => {
    const hs = fondo.querySelectorAll('.pagina'); hoja = Math.max(0, Math.min(hs.length - 1, i));
    hs.forEach((h, j) => { h.hidden = j !== hoja; if (j === hoja) { h.classList.remove('entra'); void h.offsetWidth; h.classList.add('entra'); } });
    const ult = hoja === hs.length - 1;
    btn.textContent = ult ? boton : botonSig; btn.classList.toggle('final', ult);
    fondo.querySelector('.hojas .ant').hidden = hoja === 0;
    fondo.querySelector('.hojas .n').textContent = `${hoja + 1} / ${hs.length}`;
    fondo.querySelector('.texto').scrollTop = 0;
    if (ult && !fondo.classList.contains('sellado')) setTimeout(() => fondo.classList.add('sellado'), 350);
  };
  const avanzar = () => (paginas && hoja < paginas.length - 1 ? ir(hoja + 1) : cerrar());
  const tecla = e => {
    if (e.key === 'Escape') cerrar();
    else if (e.key === 'Enter' && e.target !== btn && e.target.closest?.('.cartel-fondo button')) return; // otro botón del pergamino: que haga lo suyo
    else if (e.key === 'Enter' || (paginas && e.key === 'ArrowRight')) { e.preventDefault(); btn.click(); }
    else if (paginas && e.key === 'ArrowLeft') ir(hoja - 1);
  };
  btn.addEventListener('click', avanzar);
  if (paginas) { fondo.querySelector('.hojas .ant').addEventListener('click', () => ir(hoja - 1)); ir(empezar); }
  fondo.addEventListener('click', e => { if (e.target === fondo) cerrar(); });
  addEventListener('keydown', tecla);
  btn.focus();
  return fondo;
}

// Muestra el cartel `id` si nunca se vio (o siempre, con forzar: el «?» lo vuelve a abrir). Devuelve true si lo mostró.
export function mostrarCartel(id, { almacen = globalThis.localStorage, base = CLAVE_BASE, alCerrar, forzar = false } = {}) {
  const c = CARTELES[id];
  if (!c || (!forzar && yaVisto(almacen, id, base))) return false;
  const pags = typeof c.paginas === 'function' ? c.paginas() : c.paginas;
  const f = abrirPergamino({ titulo: c.titulo ?? pags?.[0].titulo, epoca: c.epoca, html: pags ? '' : cuerpoCartel(c), alCerrar, mono: c.mono, clase: c.clase || '',
    paginas: pags ? pags.map(pg => ({ titulo: pg.titulo, epoca: pg.epoca, html: cuerpoCartel(pg) })) : null, ...(c.globo ? { globo: c.globo } : {}), ...(c.boton ? { boton: c.boton } : {}) });
  if (!f) return false;
  marcarVisto(almacen, id, base);
  return true;
}
