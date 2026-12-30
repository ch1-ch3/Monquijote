// La granja jugable (F17), extraída de juego.js en F18a para montarla también dentro de la sala (D65): la misma tienda,
// la misma partida guardada y la misma economía que mide el simulador. Todo número que se muestra sale del modelo
// (DISENO §1, regla 5). montarTienda(root, ganchos) arma el HTML dentro de root y busca todo dentro de root.
// ?vel=N acelera el tiempo N veces (para probar). ?nueva empieza sin cargar lo guardado.
import * as M from './modelo.js';
import { lienzoBanana } from '../banana_px.js';
import * as G from './granja.js';
import { randFloat } from '../rng.js';
import { CLAVE_BASE, mostrarCartel, yaVisto, abrirPergamino } from './cartel.js';
import { coma, fmtNum, fmtCorto, fmtLg, fmtT, fmtEsperaLg, fmtDur } from './formato.js';
import { botonAyuda, mostrarAyuda } from './ayudas.js';
import { efectoCompra, efectoTinta } from './compra.js';
import { LOGROS, revisarLogros, cuantosLogros, NIVELES } from './logros.js';
import { FAMOSOS, FAMOSO, cuantosFamosos, desdeCuando } from './famosos.js';
import { medir } from '../medir.js';
import { LIBRO, cargarLibro, renglon, capitulo } from './libro.js';
import { elegir } from './cabeza.js';
import { MARAVILLA } from './maravillas.js';
import { CARTA, estadoCarta } from './cartas.js';
import { dibujar as dibujarMaravilla } from '../maravillas_arte.js';

export const CLAVE = CLAVE_BASE;
export const HTML = `
<header id="cabecera">
  <h1>MONQUIJOTE <small>la granja</small></h1>
  <div id="caja">
    <div><span class="etq">Maravedís <button type="button" class="ayuda" data-ayuda="maravedis" aria-label="Qué son los maravedís">?</button></span> <b id="plata">0</b> <span id="ingreso" class="tenue"></span></div>
    <div id="tinta-caja"><span class="etq">Tinta <button type="button" class="ayuda" data-ayuda="tinta" aria-label="Qué es la tinta">?</button></span> <b id="tinta">0</b></div>
    <div id="jornal-fila" class="ancho"><span class="etq">Sueldos <button type="button" class="ayuda" data-ayuda="jornal" aria-label="Qué son los sueldos">?</button></span> <span id="jornal" class="tenue"></span><details id="sueldosBox"><summary>quién</summary><div id="sueldos" class="tenue"></div></details></div>
  </div>
</header>
<section id="hoja" aria-label="Mejor comienzo">
  <div class="etq">Mejor comienzo <button type="button" class="ayuda" data-ayuda="mejor" aria-label="Qué es el mejor comienzo">?</button></div>
  <div id="comienzo"></div>
  <div id="festejo" aria-live="polite"></div>
  <div id="libro">
    <div class="fila"><span><span id="libroEd"></span> <button type="button" class="ayuda" data-ayuda="ediciones" aria-label="Qué son las ediciones">?</button></span><button type="button" id="leer" hidden>Leer</button></div>
    <div class="barra"><div id="libroBarra"></div></div>
    <button type="button" id="publicar" hidden>Publicar la edición</button>
  </div>
</section>
<nav id="pestanas" role="tablist" aria-label="Secciones de la granja">
  <button type="button" role="tab" data-p="comprar">Comprar<i class="punto"></i></button>
  <button type="button" role="tab" data-p="borrador">Borrador<i class="punto"></i></button>
  <button type="button" role="tab" data-p="coleccion">Colección<i class="punto"></i></button>
  <button type="button" role="tab" data-p="diario">Diario<i class="punto"></i></button>
</nav>
<main>
  <section id="tienda" aria-label="Comprar" data-pestana="comprar">
    <h2>Comprar</h2>
    <div id="cabezaCaja" hidden><label><input type="checkbox" id="cabezaSi"> Que la cabeza encantada compre sola</label> <span id="cabezaUlt" class="tenue"></span></div>
    <div id="cartaCaja" hidden></div>
    <div id="compras"></div>
    <section id="reparto" aria-label="Reparto" hidden>
      <h2>Reparto <button type="button" class="ayuda" data-ayuda="reparto" aria-label="Qué es el Reparto">?</button></h2>
      <div class="resumen" id="repResumen"></div>
      <div id="repFilas"></div>
    </section>
  </section>
  <section id="derecha">
    <section id="ley" aria-label="La ley" data-pestana="borrador"><h2>Cuánto falta</h2><div id="leyTexto"></div></section>
    <section id="borrador" aria-label="Borrador" data-pestana="borrador">
      <h2>Borrador <button type="button" class="ayuda" data-ayuda="borrador" aria-label="Qué es el borrador">?</button></h2>
      <div id="carrera" hidden></div>
      <div id="borrTexto"></div>
      <div class="barra"><div id="borrBarra"></div></div>
      <button id="tirar" type="button">Tirar el borrador</button>
      <div id="mejorasTinta"></div>
    </section>
    <section id="maravillas" aria-label="Objetos del Quijote" data-pestana="coleccion">
      <h2>Objetos del Quijote <button type="button" class="ayuda" data-ayuda="maravillas" aria-label="Qué son los objetos del Quijote">?</button> <small id="maravillasRes" class="tenue"></small></h2>
      <div id="maravillasGrid"></div>
    </section>
    <section id="logros" aria-label="Logros" data-pestana="coleccion">
      <h2>Logros <button type="button" class="ayuda" data-ayuda="logros" aria-label="Qué son los logros">?</button> <small id="logrosRes" class="tenue"></small></h2>
      <div id="logrosGrid"></div>
    </section>
    <section id="famosos" aria-label="Famosos" data-pestana="coleccion">
      <h2>Famosos <button type="button" class="ayuda" data-ayuda="famosos" aria-label="Qué son los famosos">?</button> <small id="famososRes" class="tenue"></small></h2>
      <div id="famososGrid"></div>
    </section>
    <section id="album" aria-label="Álbum de palabras" data-pestana="coleccion">
      <h2>Álbum <button type="button" class="ayuda" data-ayuda="album" aria-label="Qué es el álbum">?</button> <small id="albumRes" class="tenue"></small></h2>
      <div id="albumLargos"></div>
      <div id="albumUlt" class="tenue"></div>
    </section>
    <section id="diario" aria-label="Diario" data-pestana="diario"><h2>Diario</h2><ol id="eventos"></ol></section>
  </section>
</main>
<footer>
  <button id="borrarPartida" type="button">Empezar de cero</button>
  <span class="tenue">Se guarda solo. La granja sigue trabajando aunque cierres la pestaña.</span>
</footer>`;

// Partida guardada (o null): la usan la tienda y la sala para saber si arrancar en modo granja.
export function leerGuardado(almacen = globalThis.localStorage) {
  try { const g = JSON.parse(almacen.getItem(CLAVE)); return g && g.p ? g : null; } catch { return null; }
}

// ganchos: alComprar(op, efecto) tras cada compra (efecto: compra.js), alTinta(cual, efecto), alTirar(), alBorrar()
// (si no está, recarga la página), alTic(nuevas) en cada tic de 100 ms. cobroSala(): lo que los monos de la sala
// cobraron por palabra desde el último tic y lo que esos mismos monos habrían cobrado en promedio (js/granja_sala.js):
// se suma lo uno y se descuenta lo otro (la economía, G.avanzar, sigue pagando el promedio de todos).
export function montarTienda(root, ganchos = {}) {
  const qs = new URLSearchParams(location.search);
  const VEL = Math.max(0, +qs.get('vel') || 1);
  if (!root.querySelector('#compras')) root.innerHTML = HTML; // juego.html ya lo trae escrito; la sala no
  const ids = new Map();
  const $ = id => { let e = ids.get(id); if (!e) { e = root.querySelector('#' + id); ids.set(id, e); } return e; };

  // ---------------- Pestañas (2026-12-16, pedido del usuario: la granja quedaba muy larga) ----------------
  // Comprar / Borrador (y la ley) / Colección (logros, famosos, álbum) / Diario. La que estaba abierta se recuerda.
  // Un puntito en la pestaña avisa que adentro pasó algo (logro, famoso, se puede tirar el borrador).
  const CLAVE_PEST = CLAVE + '.pestana';
  let pestanaAct = null;
  function pestana(id) {
    if (!root.querySelector(`#pestanas [data-p="${id}"]`)) id = 'comprar';
    pestanaAct = id;
    for (const s of root.querySelectorAll('[data-pestana]')) s.hidden = s.dataset.pestana !== id;
    for (const b of root.querySelectorAll('#pestanas [data-p]')) {
      const si = b.dataset.p === id; b.setAttribute('aria-selected', si); b.classList.toggle('activa', si); if (si) b.classList.remove('nuevo');
    }
    try { localStorage.setItem(CLAVE_PEST, id); } catch {}
  }
  const avisarPestana = id => { if (id !== pestanaAct) root.querySelector(`#pestanas [data-p="${id}"]`)?.classList.add('nuevo'); };
  root.querySelector('#pestanas')?.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) pestana(b.dataset.p); });
  { let g = null; try { g = localStorage.getItem(CLAVE_PEST); } catch {} pestana(g || 'comprar'); }
  // las pestañas quedan pegadas abajo de la cabecera (que también queda fija al bajar)
  { const cab = root.querySelector('#cabecera'); if (cab && globalThis.ResizeObserver) new ResizeObserver(() => root.style.setProperty('--alto-cab', cab.offsetHeight + 'px')).observe(cab); }

  // ---------------- Estado y guardado ----------------
  let p, diario = [], gags = {};
  function cargar() {
    if (qs.has('nueva')) return false;
    const g = leerGuardado(); if (!g) return false;
    try { p = G.prepararPartida(g.p); diario = g.diario || []; gags = g.gags || {}; return g.guardado; } catch { return false; }
  }
  let sinLibro = 0; // el libro no bajó todavía: la hora del guardado (la granja espera, y después se pone al día desde ahí)
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify({ p, diario: diario.slice(-80), gags, guardado: sinLibro || Date.now() })); } catch {}
  }
  function anotar(texto, clase = '') {
    diario.push({ t: p.t, texto, clase });
    if (diario.length > 120) diario.splice(0, diario.length - 120);
    dibujarDiario();
  }
  const gagUnaVez = (k, texto) => { if (gags[k]) return; gags[k] = true; anotar(texto, 'gag'); };

  // ---------------- El tiempo ----------------
  // Avanza s segundos en pasos de hasta `paso` s (el sorteo de los hitos es exacto con λ fija en cada paso).
  function correrTiempo(s, paso = 1) {
    let nuevas = 0;
    while (s > 1e-9) { const dt = Math.min(s, paso); nuevas += G.avanzar(p, dt, randFloat); s -= dt; }
    contarRenuncias();
    return nuevas;
  }
  // Los que renunciaron por falta de paga (G.avanzar): a la bitácora, juntos.
  const QUIEN = { chimpance: ['chimpancé', 'chimpancés'], mandril: ['mandril', 'mandriles'], capuchino: ['capuchino', 'capuchinos'],
    macaco: ['macaco', 'macacos'], aullador: ['aullador', 'aulladores'], orangutan: ['orangután', 'orangutanes'],
    capataz: ['capataz', 'capataces'], capatazP: ['capataz de aulladores', 'capataces de aulladores'],
    gerente: ['mayordomo', 'mayordomos'], virrey: ['virrey', 'virreyes'] };
  const nombreDe = (q, k) => (QUIEN[q] ?? [q, q])[k >= 2 ? 1 : 0];
  function contarRenuncias() {
    if (!p.renuncias?.length) return;
    const n = {}; for (const r of p.renuncias) { const [q, k] = Array.isArray(r) ? r : [r, 1]; n[q] = (n[q] || 0) + k; } p.renuncias = [];
    const lista = Object.entries(n).map(([q, k]) => `${fmtCorto(k)} ${(QUIEN[q] ?? [q, q])[k > 1 ? 1 : 0]}`).join(', ');
    const tot = Object.values(n).reduce((a, b) => a + b, 0);
    anotar(`Huelga: no alcanzaba para los sueldos y ${tot > 1 ? 'renunciaron' : 'renunció'} ${lista}. ¡Uh-uh-uh!`, 'gag');
  }
  // Progreso sin conexión (regla 4): la granja siguió trabajando con lo que tenía; no compra sola.
  // Un rato largo sin mirar (juego cerrado, compu dormida, pestaña frenada): con el molino o la cabeza va por tandas, así
  // atajan y compran también en ese rato. Devuelve cuánto compró la cabeza y cuántas letras o palabras salieron.
  function pasarRato(fuera, paso) {
    const cab = compraSola(), mol = G.tieneMaravilla(p, 'molino'), cada = G.CONF.maravillas.molino.cadaS;
    const tanda = cab || mol ? Math.max(cab ? 240 : cada, fuera / 600) : fuera; let compras = 0, nuevas = 0;
    for (let s = fuera; s > 1e-6; s -= tanda) {
      const dt = Math.min(s, tanda); tMolino += dt;
      if (mol) for (; tMolino >= cada; tMolino -= cada) G.tomarDorada(p, true);
      nuevas += correrTiempo(dt, Math.min(dt, paso));
      if (cab) for (let i = 0, op; i < 20 && (op = elegir(p)) && G.comprar(p, op); i++) compras++;
    }
    return { compras, nuevas };
  }
  let tMolino = 0;
  function ponerseAlDia(desde) {
    if (p.renglon > 0 && !LIBRO.listo) { sinLibro = desde; anotar('No se pudo cargar el libro. La granja te espera y lo vuelve a intentar.'); return; }
    const fuera = (Date.now() - desde) / 1000;
    if (!(fuera > 5)) return;
    const antes = { plata: p.plata, mejor: p.mejor, renglon: p.renglon, atajadas: p.atajadas || 0 };
    const { compras } = pasarRato(fuera, Math.max(1, fuera / 10000));
    let txt = `Mientras no estabas (${fmtDur(fuera)}): ${p.plata >= antes.plata ? '+' : ''}${fmtCorto(p.plata - antes.plata)} maravedís`;
    const ren = p.renglon - antes.renglon, bananas = (p.atajadas || 0) - antes.atajadas; p.impresos = 0;
    if (ren) txt += ren === 1 ? ' y un renglón nuevo del libro' : ` y ${fmtNum(ren)} renglones nuevos del libro`;
    else if (p.mejor > antes.mejor) txt += ` y el comienzo llegó a «${G.frase(p).slice(0, p.mejor)}»`;
    if (compras) txt += `. La cabeza encantada compró ${fmtNum(compras)} ${compras === 1 ? 'cosa' : 'cosas'}`;
    if (bananas) txt += `. El molino agarró ${fmtNum(bananas)} ${bananas === 1 ? 'banana' : 'bananas'}`;
    anotar(txt + '.');
  }

  // ---------------- Gags y festejos ----------------
  const HITOS = {
    2: 'Primera palabra: «EN». Cervantes tenía 57 años cuando publicó esta.',
    5: '«EN UN». Ya va un artículo indefinido. Muy indefinido.',
    11: '«EN UN LUGAR». ¿Cuál? No quiere acordarse.',
    14: '«EN UN LUGAR DE». Falta saber de dónde.',
    17: '«…DE LA». Media Mancha.',
  };
  let ultimaNueva = null;
  function festejar(nuevas) {
    if (G.porPalabras(p)) { // de a palabras: al diario, solo si el renglón tarda (si no, no se lee nada)
      ultimaNueva = { k: p.mejor, desde: p.mejor - nuevas, t: performance.now() }; $('festejo').textContent = '¡Una palabra más!';
      if (G.lgTasa(p, G.largo(p)) < -3.3) anotar(`Palabra nueva: «${G.frase(p).slice(0, p.mejor)}».`, 'bien');
      return;
    }
    const k = p.mejor, txt = `«${M.LINEA.slice(0, k)}» después de ${fmtDur(p.t)} de partida.`;
    anotar(nuevas > 1 ? `¡${nuevas} letras de golpe! ${txt}` : `Letra nueva: ${txt}`, 'bien');
    if (HITOS[k]) anotar(HITOS[k], 'gag');
    if (k === G.L) anotar('¡LA LÍNEA ENTERA! «EN UN LUGAR DE LA MANCHA». Escrita por monos, al azar, sin trampa. Lo que sigue: «de cuyo nombre no quiero acordarme».', 'gag');
    $('festejo').textContent = nuevas > 1 ? `¡${nuevas} letras de golpe!` : '¡Letra nueva!';
    ultimaNueva = { k, desde: k - nuevas, t: performance.now() };
  }
  // Salieron renglones: el papel sale de la prensa y, si se terminó un capítulo o la meta, se festeja.
  let capV = null, renV = 0, tRenglon = 0;
  function festejarRenglones(n) {
    const i = p.renglon - 1, r = renglon(i), txt = r?.txt ?? 'En un lugar de la Mancha,', c = LIBRO.listo ? capitulo(i) : null;
    ultimaNueva = null; tRenglon = performance.now(); $('festejo').textContent = n > 1 ? `¡${fmtNum(n)} renglones nuevos!` : '¡Renglón nuevo!';
    if (p.t - renV > 600 || p.lista) { anotar(p.renglon - (p.renAnt || 0) > 1 ? `Van ${fmtNum(p.renglon)} renglones impresos. El último: «${txt}»` : `Renglón impreso: «${txt}»`, 'bien'); renV = p.t; p.renAnt = p.renglon; }
    if (c && capV != null && c.k > capV) { const a = LIBRO.caps[c.k - 1]; anotar(`Terminado: ${nombreCap(a)}.`, 'bien'); ganchos.alCapitulo?.(nombreCap(a), p.renglon); }
    if (c) capV = c.k;
    ganchos.alRenglon?.(n, txt);
    if (p.lista) metaLista();
  }
  const nombreCap = ([, parte, nombre]) => `${nombre} de la ${parte === 1 ? 'Primera' : 'Segunda'} Parte`;
  function metaLista() {
    anotar(`Los monos terminaron la ${G.ORDINAL[p.edicion - 1]} edición. Ya la podés publicar.`, 'gag'); ganchos.alMeta?.(p.edicion);
    setTimeout(cartelEdicion, 6500); guardar();
  }
  // El pergamino que explica qué es publicar (una sola vez: lo recuerda cartel.js). Si hay otra cosa a la vista, espera.
  function cartelEdicion() {
    if (!p.lista || p.completo) return;
    if (document.visibilityState !== 'visible' || document.querySelector('.cartel-fondo, .ceremonia, .vuelo')) { setTimeout(cartelEdicion, 2000); return; }
    mostrarCartel('edicion');
  }

  // ---------------- Las ediciones ----------------
  function dibujarLibro() {
    const e = p.edicion, meta = G.metaDe(e), desde = G.desdeDe(e), hecho = p.renglon - desde, tot = meta - desde;
    const set = (el, t) => { if (el.textContent !== t) el.textContent = t; };
    const cual = G.ORDINAL[e - 1][0].toUpperCase() + G.ORDINAL[e - 1].slice(1); // «primera», no «1.ª»: la letra del juego no tiene la ª
    set($('libroEd'), p.completo ? `Quijote entero: ${fmtNum(p.renglon)} renglones` : e === 1 || !LIBRO.listo ? `${cual} edición: ${G.NOMBRE_EDICION[e - 1].replace(/^(La|El)/, x => x.toLowerCase())}`
      : `${cual} edición: ${G.NOMBRE_EDICION[e - 1].replace(/^(La|El)/, x => x.toLowerCase())} · ${fmtNum(hecho)} de ${fmtNum(tot)}`);
    const f = p.lista ? 1 : e === 1 ? p.mejor / G.L : LIBRO.listo ? hecho / tot : 0;
    $('libroBarra').style.width = `${(100 * f).toFixed(1)}%`;
    const b = $('publicar'), ok = G.puedePublicar(p); b.hidden = !ok; $('leer').hidden = !(p.renglon > 0 && LIBRO.listo);
    if (ok) set(b, G.ultimaEdicion(p) ? 'Publicar el Quijote entero' : `Publicar la ${G.ORDINAL[e - 1]} edición`);
    const cab = G.tieneMaravilla(p, 'cabeza'); if ($('cabezaCaja').hidden === cab) $('cabezaCaja').hidden = !cab;
    if (cab && $('cabezaSi').checked !== !p.cabezaOff) $('cabezaSi').checked = !p.cabezaOff;
  }
  const carta = id => `<button type="button" class="mv-carta" data-m="${id}"><canvas data-mv="${id}"></canvas><span><b>${MARAVILLA[id].nombre}</b>${MARAVILLA[id].corto}</span></button>`;
  const pintarCartas = r => { for (const cv of r.querySelectorAll('canvas[data-mv]')) dibujarMaravilla(cv, cv.dataset.mv, 0.4); };
  function abrirPublicar() {
    if (!G.puedePublicar(p)) return;
    const libres = G.maravillasLibres(p), fin = G.ultimaEdicion(p); let elegida = libres.length === 1 ? libres[0] : null;
    if (fin) { publicarYa(null); return; }
    const C = G.CONF.ediciones;
    const f = abrirPergamino({ titulo: `Publicar la ${G.ORDINAL[p.edicion - 1]} edición`, epoca: G.NOMBRE_EDICION[p.edicion - 1], globo: '¡UH UH!', boton: elegida ? '¡Publicar!' : 'Todavía no', clase: 'publicar', demora: 450,
      mono: { esp: 'chimpance', anim: 'aplaudir#0', variar: true },
      html: `<p class="corto">Empezás la granja de cero, pero desde ahora los monos teclean <b>×${C.ritmo}</b> y las palabras pagan <b>×${C.plata}</b>. Además te llevás uno de estos objetos, que queda en la sala para siempre.</p>
        <p class="pide">${libres.length > 1 ? 'Elegí uno. Los demás los vas a poder elegir en las próximas ediciones.' : 'Te toca el último que falta:'}</p><div class="mv-cartas">${libres.map(carta).join('')}</div>` });
    if (!f) return;
    pintarCartas(f); const btn = f.querySelector('.entendido');
    const marcar = () => { for (const b of f.querySelectorAll('.mv-carta')) { b.classList.toggle('elegida', b.dataset.m === elegida); b.setAttribute('aria-pressed', b.dataset.m === elegida); } btn.textContent = elegida ? '¡Publicar!' : 'Todavía no'; btn.classList.toggle('final', !!elegida); };
    marcar();
    f.querySelector('.mv-cartas').addEventListener('click', e => { const b = e.target.closest('.mv-carta'); if (!b) return; elegida = b.dataset.m; marcar(); ganchos.alElegir?.(); });
    btn.addEventListener('click', () => { if (elegida) publicarYa(elegida); });
  }
  function publicarYa(id) {
    const n = p.edicion, txt = G.fraseImpresa(p), antes = FAMOSOS.filter(f => G.famosoAbierto(p, f.id)).length;
    if (!G.publicar(p, id)) return;
    ganchos.cobroSala?.(); // lo que la sala tenía sin cobrar es de la granja anterior
    const x = p.ediciones[p.ediciones.length - 1], final = !!p.completo, mas = FAMOSOS.filter(f => G.famosoAbierto(p, f.id)).length - antes;
    medir('edicion_' + n); efectoVivo(); $('festejo').textContent = ''; capV = null; ultimaNueva = null; renV = p.t; p.renAnt = p.renglon; p.impresos = 0;
    const nuevos = [n + 1 === 2 ? 'Ahora los renglones se arman de a palabras.' : '', !final && n + 1 === G.CONF.ediciones.orangutan ? 'Ya podés comprar orangutanes.' : '', mas > 0 ? `${mas === 1 ? 'Puede aparecer un famoso más' : `Pueden aparecer ${mas} famosos más`}.` : ''].filter(Boolean).join(' ');
    anotar(final ? `¡Terminaron el Quijote! Son ${fmtNum(p.renglon)} renglones y tardaron ${fmtDur(p.t)}. La última palabra del libro es «Vale».`
      : `Publicaste la ${G.ORDINAL[n - 1]} edición en ${fmtDur(x.durac)}. Te llevaste: ${MARAVILLA[id].nombre}.`, 'gag');
    if (!final) anotar(MARAVILLA[id].gag, 'gag');
    { const ant = p.ediciones[p.ediciones.length - 2], d = ant && ant.durac - x.durac; if (d && Math.abs(d) >= 60) anotar(`Tardaste ${fmtDur(Math.abs(d))} ${d > 0 ? 'menos' : 'más'} que en la ${G.ORDINAL[ant.n - 1]}.`, d > 0 ? 'bien' : ''); }
    pestana(final ? 'diario' : 'comprar'); dibujarMaravillas(); dibujar(); guardar();
    ganchos.alPublicar?.({ n, id, final, frase: txt, renglones: final ? p.renglon : x.renglones, durac: x.durac, total: p.t, borradores: final ? p.ediciones.reduce((a, e) => a + e.borradores, 0) : x.borradores, nuevos });
  }
  function leer() {
    if (!(p.renglon > 0) || !LIBRO.listo) return;
    const POR = 26, hojas = [], ult = Math.floor((p.renglon - 1) / POR), prim = Math.max(0, ult - 11); // las últimas 12 páginas
    for (let h = prim; h <= ult; h++) {
      const a = h * POR, c = capitulo(a), txt = LIBRO.texto.slice(a, Math.min(p.renglon, a + POR)).join(' ');
      hojas.push({ titulo: c.nombre, epoca: `${c.parte === 1 ? 'Primera' : 'Segunda'} Parte · página ${fmtNum(h + 1)}`, html: `<p class="libro-pag">${txt}</p>` });
    }
    abrirPergamino({ paginas: hojas, empezar: hojas.length - 1, globo: null, boton: 'Cerrar', clase: 'panfleto leer', demora: 450, mono: { esp: 'macaco', anim: 'pantalla#0', variar: true } });
  }
  $('publicar').addEventListener('click', abrirPublicar);
  $('leer').addEventListener('click', leer);
  $('cabezaSi').addEventListener('change', e => { p.cabezaOff = !e.target.checked; guardar(); });
  function volar() {
    const antes = G.volar(p, randFloat); if (!antes) return;
    const ren = p.renglon - antes.renglon, plata = p.plata - antes.plata; contarRenuncias(); p.impresos = 0; efectoVivo();
    const que = ren ? `${fmtNum(ren)} ${ren === 1 ? 'renglón' : 'renglones'}` : p.mejor > antes.mejor ? `«${G.frase(p).slice(0, p.mejor)}»` : 'Clavileño';
    const mas = `${plata >= 0 ? '+' : '−'}${fmtCorto(Math.abs(plata))} maravedís`;
    anotar(`Usaste a Clavileño y la granja adelantó una hora. ${mas}${ren || p.mejor > antes.mejor ? ` y ${que}` : ''}.`, 'bien');
    dibujar(); guardar(); ganchos.alVolar?.({ num: que, txt: mas }); if (ren && p.lista) metaLista();
  }
  function dibujarMaravillas() {
    const g = $('maravillasGrid'), n = G.MARAVILLAS.filter(id => G.tieneMaravilla(p, id)).length, k = G.MARAVILLAS.map(id => +G.tieneMaravilla(p, id)).join('');
    $('maravillasRes').textContent = `${n} de ${G.MARAVILLAS.length}`;
    if (g._k === k) return; g._k = k;
    g.innerHTML = G.MARAVILLAS.map(id => { const ok = G.tieneMaravilla(p, id); return `<button type="button" class="mv-ficha${ok ? ' ok' : ''}" data-mv="${id}"><canvas data-mv="${id}"></canvas><span><b>${MARAVILLA[id].nombre}</b>${MARAVILLA[id].corto}</span></button>`; }).join('');
    pintarCartas(g);
  }
  $('maravillasGrid').addEventListener('click', e => { const b = e.target.closest('.mv-ficha'); if (b) mostrarAyuda('m_' + b.dataset.mv, p); });
  // La cabeza encantada: de a una compra, cada CONF.maravillas.cabeza.cadaMs.
  function compraSola() { return G.tieneMaravilla(p, 'cabeza') && !p.cabezaOff; }
  let tCabeza = 0;
  function tocaCabeza(ahora) {
    if (!compraSola() || ahora - tCabeza < G.CONF.maravillas.cabeza.cadaMs) return;
    tCabeza = ahora; const op = elegir(p); if (!op || !G.comprar(p, op)) return;
    efectoVivo(); $('cabezaUlt').textContent = `Recién compró: ${op.nombre.toLowerCase()}`; ganchos.alComprarSola?.(op);
  }
  function gagsDePlata() {
    if (p.ganado >= 34) gagUnaVez('real', 'Tu granja juntó un real (34 maravedís). Con medio real se compraban los cuadernos de Cide Hamete en Toledo.');
    if (p.plata >= 375) gagUnaVez('ducado', '¡Tu granja ya vale un ducado! (375 maravedís)');
    if (p.plata >= 290.5 && gags.ducado) gagUnaVez('tasa', 'La primera edición del Quijote se tasó en 290 maravedís y medio (83 pliegos a 3 y medio cada uno). Ya podés comprarte uno. No lo vas a leer: tenés monos que lo escriben.');
    if (p.plata < 1 && G.ingreso(p) <= 0) p.sinBlanca = 1;
    if (p.plata < 1 && G.ingreso(p) <= 0) gagUnaVez('blanca' + p.borradores.length, 'Estás sin blanca: la blanca era medio maravedí, y no tenés ni eso.');
  }

  // ---------------- Tienda ----------------
  // (2026-12-25, pedido del usuario: «hay mucho texto y no lo entiendo rápido») cada tarjeta: UNA frase de qué hace y qué
  // gana si lo comprás. Los números finos, el sueldo y el antes → después completo están en su «?».
  const DESC_DECO = id => { const piso = x => `Ánimo mínimo +${Math.round(x * 100)} %.`;
    if (id === 'gabinete') return `Más casilleros. ${piso(G.CONF.gabinetes.piso)}`;
    if (id === 'nft') return 'Es un JPG carísimo. No sirve para nada, pero es tuyo.';
    const d = G.CONF.deco.find(x => x.id === id);
    return id === 'cuadro' ? `${piso(d.piso)} Dicen que a veces el marco queda vacío…` : `Monos más contentos. ${piso(d.piso)}`; };
  const DESC = {
    chimpance: () => 'Teclea letras al azar.',
    mandril: () => `Teclea ×${M.TIPOS.mandril.ritmo}${G.CONF.jefeFila ? ' y apura a su sector' : ''}.`,
    capuchino: () => 'Su sector gana más plata.',
    macaco: op => (op.sec === 'palabras' ? 'Les muestra la frase a los aulladores.' : 'Les muestra la primera línea a los que teclean.'),
    aullador: () => 'Grita palabras enteras.',
    orangutan: () => 'Se acuerda de lo que escribió, así que acierta más letras.',
    memoria: () => 'Tus orangutanes se acuerdan de una letra más.',
    capataz: () => (G.CONF.reparto ? 'Te trae monos solo. Vos elegís cuáles.' : 'Te trae chimpancés solo.'),
    capatazP: () => 'Te trae aulladores solo.',
    gerente: () => 'Te trae capataces solo.',
    virrey: () => 'Te trae mayordomos solo.',
    banana: () => `Todos teclean ×${coma(String(G.CONF.banana.efecto))}.`,
  };
  function cuantos(op) {
    if (op.tipo) return p.sec[op.sec].monos[op.tipo] || 0;
    return { banana: p.bananas, capataz: p.capataz, capatazP: p.capP, memoria: p.sec.biblioteca.memoria, gerente: p.gerente, virrey: p.virrey }[op.id] ?? 0;
  }
  // F18a (D70): el número que salta. Reinicia la animación CSS aunque se compre dos veces seguidas.
  function saltar(el) { if (!el) return; el.classList.remove('salta'); void el.offsetWidth; el.classList.add('salta'); }
  // El efecto de comprar el próximo, ANTES de comprarlo (compra.js: la misma cuenta que el papelito de después). Cada
  // tarjeta copia la partida: se recalcula a lo sumo una vez por segundo y apenas se compra algo.
  let efectos = { t: -1e9, v: new Map() };
  const efectoVivo = () => { efectos.t = -1e9; };
  function vistaPrevia(op) {
    const ahora = performance.now();
    if (ahora - efectos.t > 1000) efectos = { t: ahora, v: new Map() };
    let h = efectos.v.get(op.id);
    if (h == null) efectos.v.set(op.id, h = resumen(efectoCompra(p, op).cambios));
    return h;
  }
  // Lo que ganás, en criollo: la plata por segundo y cuánto más rápido sale la próxima letra (con la línea entera
  // escrita hasta la última letra, la línea). Mismos números que la ley, sin el antes → después.
  function resumen(cambios) {
    const de = k => cambios.find(c => c.clave === k), out = [];
    const chip = (bien, txt) => out.push(`<span class="${bien ? 'mejora' : 'peor'}">${txt}</span>`);
    const $$ = de('ingreso'), fr = de('proximo') ?? de('linea');
    if ($$) { const d = $$.despues - $$.antes; chip(d > 0, `Plata ${d > 0 ? '+' : '−'}${fmtCorto(Math.abs(d))}/s`); }
    if (fr && isFinite(fr.antes) && isFinite(fr.despues)) {
      const x = Math.pow(10, fr.despues - fr.antes), pct = (x - 1) * 100, que = fr.clave === 'proximo' ? (G.porPalabras(p) ? 'Próxima palabra' : 'Próxima letra') : G.porPalabras(p) ? 'Renglón' : 'Frase';
      const o = que === 'Renglón' ? 'o' : 'a'; if (x >= 2) chip(true, `${que} ×${fmtCorto(x)} más rápid${o}`);
      else if (Math.abs(pct) >= 0.1) chip(pct > 0, `${que} ${coma(String(+Math.abs(pct).toPrecision(2)))} % más ${pct > 0 ? 'rápid' : 'lent'}${o}`);
    }
    for (const c of cambios) if (['capataces', 'mayordomos'].includes(c.clave)) chip(c.mejora, `${c.etq[0].toUpperCase()}${c.etq.slice(1)}: ${c.txt.split(' → ').pop()}`);
    const ct = de('contratos'); if (ct) chip(ct.mejora, ct.antes > 0 ? `Llegan ${Math.round(Math.abs(ct.despues / ct.antes - 1) * 100)} % ${ct.mejora ? 'más' : 'menos'} monos` : 'Empiezan a llegar monos');
    return out.join('');
  }
  // El antes → después completo, para el «?» de la tarjeta.
  const detalle = op => efectoCompra(p, op).cambios.map(c => `<li class="${c.antes === c.despues ? 'igual' : c.mejora ? 'mejora' : 'peor'}">${c.txt}</li>`).join('');
  // Las tarjetas van por sector (la hoja donde trabaja lo que se compra); lo que sirve a los dos, aparte. Con el Reparto
  // el capataz trae monos de letras y aulladores: es de toda la granja.
  // (2026-12-16, pedido del usuario: «me pierdo»): cada sector con su color, su dibujito en pixel art y una línea que
  // dice para qué es. El color pinta el título y el borde de las tarjetas de ese sector.
  const GRUPOS = {
    letras: ['Letras', 'secPlata', 'Escriben letra por letra.'],
    palabras: ['Palabras', 'secPalabras', 'Gritan palabras enteras.'],
    granja: ['Toda la granja', null, 'Ayuda a letras y a palabras.'],
    oficina: ['La oficina', 'deco', 'Con más ánimo, teclean más rápido.'],
  };
  const grupoDe = op => op.deco ? 'oficina' : op.sec ? (op.sec === 'palabras' ? 'palabras' : 'letras')
    : op.id === 'memoria' ? 'letras' : op.id === 'capatazP' ? 'palabras' : op.id === 'capataz' && !G.CONF.reparto ? 'letras' : 'granja';
  const cajas = new Map();
  function armarGrupos() {
    for (const [k, [titulo, ayuda, sub]] of Object.entries(GRUPOS)) {
      const g = document.createElement('div'); g.className = 'grupo'; g.dataset.grupo = k;
      g.innerHTML = `<h3><img class="ico-grupo" alt="" src="${iconoGrupo(k)}">${titulo}${ayuda ? botonAyuda(ayuda, titulo) : ''}</h3><p class="sub-grupo">${sub}</p>`;
      $('compras').appendChild(g); cajas.set(k, g);
    }
  }
  const botones = new Map();
  function dibujarTienda() {
    const ops = G.opciones(p);
    if (!cajas.size) armarGrupos();
    for (const op of ops) {
      let b = botones.get(op.id);
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'compra';
        b.innerHTML = '<span class="nom"></span><span class="precio"></span><span class="desc"></span><span class="hito"></span><span class="efecto"></span>';
        if (op.id === 'banana') { b.classList.add('con-ico'); b.style.setProperty('--ico', `url(${lienzoBanana(16, 12).toDataURL()})`); }
        // el «?» va al costado (un botón no puede ir dentro de otro): la fila lleva los dos
        const fila = document.createElement('div'); fila.className = 'compraFila'; fila.dataset.op = op.id;
        fila.innerHTML = botonAyuda(op.tipo === 'macaco' && op.sec === 'palabras' ? 'macacoPalabras' : op.deco ? 'deco' : op.tipo || op.id, op.nombre); fila.prepend(b); b.fila = fila;
        b.addEventListener('click', () => {
          const o = G.opciones(p).find(x => x.id === op.id);
          if (!o || o.precio > p.plata) return;
          const efecto = efectoCompra(p, o); // antes de comprar: la copia lleva la compra, p todavía no
          if (G.comprar(p, o)) {
            efectoVivo(); dibujar(); saltar(b.querySelector('.nom')); saltar($('plata')); medir('compra_' + o.id);
            ganchos.alComprar?.(o, efecto, b);
            if (o.deco === 'nft') anotar('Compraste el mono NFT. Ya vale la mitad.', 'gag');
            if (o.deco === 'cuadro') anotar('Colgaron el retrato del fundador. Te mira. Te sigue con los ojos.', 'gag');
          }
        });
        cajas.get(grupoDe(op)).appendChild(fila); botones.set(op.id, b);
      }
      b.fila.hidden = false;
      b.querySelector('.nom').textContent = op.deco ? op.nombre : `${op.tipo === 'macaco' ? 'Macaco' : op.nombre} · ${fmtCorto(cuantos(op))}`;
      b.querySelector('.precio').textContent = fmtCorto(op.precio);
      const d = op.deco ? DESC_DECO(op.deco) : DESC[op.tipo || op.id]?.(op) ?? '';
      const desc = b.querySelector('.desc'); if (desc.textContent !== d) desc.textContent = d;
      // Hitos (2026-12-12): la barrita hasta el próximo umbral de la especie y lo que ya da
      const hi = b.querySelector('.hito');
      if (op.tipo && G.CONF.hitos.efecto !== 1 && G.CONF.hitos.especies.includes(op.tipo)) {
        const n = G.cuantosEsp(p, op.tipo), i = G.hitosDe(p, op.tipo), sig = G.umbralHito(i), ant = i ? G.umbralHito(i - 1) : 0;
        const pct = Math.max(0, Math.min(100, (n - ant) / (sig - ant) * 100)).toFixed(1);
        const hh = `<i style="width:${pct}%"></i><span>${fmtCorto(Math.floor(n))} de ${fmtCorto(sig)} → ×${coma(String(G.efectoHito(p)))}</span>`;
        if (hi._h !== hh) { hi.innerHTML = hh; hi._h = hh; }
      } else if (hi._h) { hi.innerHTML = ''; hi._h = ''; }
      const ef = b.querySelector('.efecto'), h = vistaPrevia(op);
      if (ef._h !== h) { ef.innerHTML = h; ef._h = h; }
      b.disabled = op.precio > p.plata;
    }
    const vivos = new Set(ops.map(o => o.id));
    for (const [id, b] of botones) if (!vivos.has(id)) b.fila.hidden = true;
  }
  // ---------------- Reparto (D66) ----------------
  // Aparece con el primer capataz (o si ya se vio su cartel). Los pesos van de 0 a 10; lo que trae cada especie sale de
  // G.traePorSeg, la misma cuenta que usa G.avanzar.
  const verReparto = () => G.CONF.reparto && (p.capataz > 0 || yaVisto(localStorage, 'reparto'));
  function armarReparto() {
    $('repFilas').innerHTML = G.REPARTIBLES.map(t => `<div class="rep" data-t="${t}">
      <label for="rep-${t}">${M.TIPOS[t].nombre}</label><input id="rep-${t}" type="range" min="0" max="10" step="1">
      <span class="peso"></span><span class="trae"></span></div>`).join('');
    $('repFilas').addEventListener('input', e => {
      const fila = e.target.closest('[data-t]'); if (!fila) return;
      p.rep[fila.dataset.t] = +e.target.value; dibujarReparto(); guardar();
    });
  }
  function dibujarReparto() {
    const caja = $('reparto'), ver = verReparto();
    caja.hidden = !ver; if (!ver) return;
    if (!$('repFilas').firstChild) armarReparto();
    const trae = G.traePorSeg(p), tot = G.REPARTIBLES.reduce((a, t) => a + (p.rep[t] || 0), 0);
    $('repResumen').innerHTML = (p.capataz === 1 ? 'Elegí qué monos trae tu capataz.' : `Elegí qué monos traen tus ${fmtCorto(p.capataz)} capataces.`) +
      (tot ? '' : ' <span class="aviso">Con todo en cero, no traen a nadie.</span>');
    for (const fila of $('repFilas').children) {
      const t = fila.dataset.t, w = p.rep[t] || 0, r = trae[t] || 0, inp = fila.querySelector('input');
      if (document.activeElement !== inp) inp.value = w;
      fila.querySelector('.peso').textContent = w;
      const falta = r > 0 ? (1 - ((p.repFrac || {})[t] || 0)) / r : Infinity;
      fila.querySelector('.trae').textContent = r <= 0 ? 'no trae ninguno' :
        `${r * 3600 >= 1 ? fmtCorto(r * 3600) + ' por hora' : 'uno cada ' + fmtT(1 / r)} · próximo en ${fmtT(falta)}`;
    }
    if (!gags.cartelReparto) { gags.cartelReparto = true; mostrarCartel('reparto'); }
  }
  // ---------------- La ley ----------------
  let leyAbierta = false;
  $('leyTexto').addEventListener('toggle', e => { if (e.target.matches('details.law-mate')) leyAbierta = e.target.open; }, true);
  function dibujarLey() {
    const pal = G.porPalabras(p), k = G.proximo(p), tot = G.largo(p), lgK = G.lgTasa(p, k), lgL = G.lgTasa(p, tot);
    let R = 0, Rw = 0; for (const h of G.hojas(p)) { R += h.R; Rw += h.Rw; }
    const f = (a, b) => `<div class="fila"><span>${a}</span><b>${b}</b></div>`;
    const ic = G.indiceCervantes(p);
    const html =
      (p.mejor < tot ? f(`${pal ? 'Próxima palabra' : 'Próxima letra'}${botonAyuda('espera', 'se espera en')}`, `en ${fmtEsperaLg(lgK)}`) +
        f(pal ? 'El renglón entero' : 'La frase entera', `en ${fmtEsperaLg(lgL)}`) : f(pal ? 'El renglón' : 'La línea', '¡escrita!')) +
      // las tasas y los índices, plegados (como «Para matemáticos» en la pizarra); abierto o cerrado se conserva al redibujar
      `<details class="law-mate"${leyAbierta ? ' open' : ''}><summary>Para matemáticos</summary>` +
      (p.mejor < tot ? f(`Próximo comienzo: tasa λ${botonAyuda('lambda', 'la tasa λ')}`, `${fmtLg(lgK)} por segundo`) : '') +
      f(`${pal ? 'El renglón entero' : 'La línea entera'}: tasa λ${botonAyuda('lambda', 'la tasa λ')}`, `${fmtLg(lgL)} por segundo`) +
      f(`Letras por segundo${botonAyuda('letras', 'letras por segundo')}`, fmtNum(R)) +
      (Rw > 0 ? f(`Palabras gritadas por segundo${botonAyuda('palabrasSeg', 'palabras gritadas')}`, fmtNum(Rw)) : '') +
      f(`Índice Cervantes${botonAyuda('cervantes', 'el Índice Cervantes')}`, isFinite(ic) ? coma(ic.toFixed(2)) : '—') +
      `<div class="tenue">El tiempo esperado es 1/λ. Ninguna letra está fija: cada compra cambia el ritmo o el azar, y esto lo calcula con la fórmula exacta.</div></details>`;
    // solo si cambió: si se redibuja en cada cuadro, un clic en un «?» cae entre dos botones y se pierde
    if ($('leyTexto').dataset.html !== html) { $('leyTexto').innerHTML = html; $('leyTexto').dataset.html = html; }
  }

  // ---------------- Borrador ----------------
  // Las cartas (2026-12-30): al tirar el borrador salen tres; la elegida dura hasta el próximo. Arriba de Comprar se ve cuál
  // está en juego o, si todavía no elegiste, el botón para elegir.
  function dibujarCarta() {
    const caja = $('cartaCaja'), c = CARTA[p.carta], e = c && estadoCarta(p);
    const h = p.oferta ? '<button type="button" class="elegir-carta">Elegí tu carta</button>'
      : c ? `<div class="fila"><b>${c.nombre}</b><span>${e ? `<span class="tenue">${e}</span> ` : ''}${botonAyuda('carta', 'la carta')}</span></div><div><span class="bien">${c.bien()}</span> <span class="mal">${c.mal()}</span></div>` : '';
    if (caja._h !== h) { caja._h = h; caja.innerHTML = h; caja.hidden = !h; }
  }
  $('cartaCaja').addEventListener('click', e => { if (e.target.closest('.elegir-carta')) abrirCartas(); });
  function abrirCartas() {
    if (!p.oferta) return false;
    let elegida = null; const de = p;
    const f = abrirPergamino({ titulo: 'Elegí una carta', epoca: 'Dura hasta que tires el próximo borrador.', globo: null, boton: 'Todavía no', clase: 'publicar cartas', demora: 450, mono: { esp: 'chimpance', anim: 'atento', variar: true },
      html: `<p class="pide">Las otras dos se van.</p><div class="mv-cartas">${p.oferta.map(id => `<button type="button" class="mv-carta" data-m="${id}"><canvas></canvas><span><b>${CARTA[id].nombre}</b><span class="bien">${CARTA[id].bien()}</span><span class="mal">${CARTA[id].mal()}</span></span></button>`).join('')}</div>` });
    if (!f) return false;
    const btn = f.querySelector('.entendido'), bs = [...f.querySelectorAll('.mv-carta')];
    import('./retrato.js').then(r => { for (const b of bs) r.retrato(b.querySelector('canvas'), CARTA[b.dataset.m].mono); }).catch(() => {});
    f.querySelector('.mv-cartas').addEventListener('click', e => {
      const b = e.target.closest('.mv-carta'); if (!b) return; elegida = b.dataset.m; ganchos.alElegir?.();
      for (const x of bs) { x.classList.toggle('elegida', x === b); x.setAttribute('aria-pressed', x === b); }
      btn.textContent = '¡Esta!'; btn.classList.add('final');
    });
    btn.addEventListener('click', () => {
      if (!elegida || de !== p || !G.elegirCarta(p, elegida)) return;
      medir('carta_' + elegida); efectoVivo(); anotar(`Elegiste la carta «${CARTA[elegida].nombre}». ${CARTA[elegida].bien()} ${CARTA[elegida].mal()}`, 'bien');
      pestana('comprar'); dibujar(); guardar(); ganchos.alCarta?.(elegida);
    });
    return true;
  }
  // Se abre sola después de tirar (cuando los monos ya se están yendo) o al volver al juego con la elección pendiente.
  function cartasLuego(ms) {
    const de = p; setTimeout(() => {
      if (de !== p || !p.oferta) return;
      if (document.visibilityState !== 'visible' || document.querySelector('.cartel-fondo, .ceremonia, .vuelo, .granja-premio') || !abrirCartas()) cartasLuego(1500);
    }, ms);
  }
  // La carrera contra la edición anterior: dos monos en una pista con una marca por borrador; el de atrás del tiempo, transparente.
  function dibujarCarrera() {
    const caja = $('carrera'), c = G.carrera(p); let h = '';
    if (c) {
      const quien = `tu ${G.ORDINAL[c.n - 1]} edición`, tot = Math.max(c.borradores, c.k) + 1, x = i => (100 * Math.min(i, tot) / tot).toFixed(1), min = Math.abs(c.dif ?? 0) >= 60;
      const txt = c.dif == null ? '' : !min ? `Vas igual que ${quien}.` : c.dif > 0 ? `<b class="bien">Vas ${fmtDur(c.dif)} adelante</b> de ${quien}.` : `<b class="mal">Vas ${fmtDur(-c.dif)} atrás</b> de ${quien}.`;
      const el = c.borradores ? 'El mono transparente es esa edición' : 'Esa edición';
      const sig = c.falta <= 0 ? 'A esta altura, esa edición ya estaba publicada.' : c.prox > 0 ? `${el}: tira su borrador ${c.k + 1} dentro de ${fmtDur(c.prox)}.` : `${el}: se publica dentro de ${fmtDur(c.falta)}.`;
      h = `<div>${txt || `Corrés contra ${quien}.`} <span class="tenue">${sig}</span></div>` + (c.borradores ? `<div class="pista">${Array.from({ length: tot + 1 }, (_, i) => `<i style="left:${x(i)}%"></i>`).join('')}<img class="fantasma" alt="" src="${iconoGrupo('mono')}" style="left:${x(c.fantasma)}%"><img alt="" src="${iconoGrupo('mono')}" style="left:${x(c.k)}%"></div>` : '');
    }
    if (caja._h !== h) { caja._h = h; caja.innerHTML = h; caja.hidden = !h; }
  }
  function dibujarBorrador() {
    const req = G.requisito(p), lg = p.ganado > 0 ? Math.log10(p.ganado) : 0;
    // (2026-12-25) tres renglones y la barra; el porqué y el cuándo, en su «?».
    // lo que suma ESTE borrador (desde la segunda edición la primera línea ya está releída entera: no se promete otra vez)
    const suma = Math.pow(G.releerDe(p), Math.max(0, Math.min(G.L, p.mejor) - (p.releidas || 0)));
    const txt = `<div>Empezás de nuevo, pero más fuerte.</div>` +
      `<div class="borr-r"><span class="mal">Perdés</span><span>la plata, los monos y las bananas</span></div>` +
      `<div class="borr-r"><span class="bien">Ganás</span><span><b>1 de tinta</b>, <b>una carta</b>${suma > 1.001 ? ` y los monos teclean <b>×${coma(suma.toFixed(2))}</b>` : ''}</span></div>` +
      `<div class="fila"><span>Ganado</span><b>${fmtCorto(p.ganado)} de ${fmtCorto(Math.pow(10, req))}</b></div>`;
    if ($('borrTexto').dataset.html !== txt) { $('borrTexto').innerHTML = txt; $('borrTexto').dataset.html = txt; }
    $('borrBarra').style.width = `${Math.min(100, 100 * Math.pow(10, lg - req))}%`;
    { const ok = G.puedeTirar(p); $('tirar').disabled = !ok; if (ok && !$('tirar')._ok) avisarPestana('borrador'); $('tirar')._ok = ok;
      if (ok && !gags.cartelBorrador) { gags.cartelBorrador = true; mostrarCartel('borrador'); } }
    const mt = $('mejorasTinta');
    const html = Object.entries(G.MEJORAS_TINTA).map(([k, m]) =>
      `<button type="button" class="compra" data-mejora="${k}" ${p.tinta < 1 ? 'disabled' : ''}><span class="nom">${m.nombre} · nivel ${p[k]}</span><span class="precio">1 tinta</span><span class="desc">${m.desc()}</span></button>`).join('');
    const hay = p.tinta >= 1 || p.pluma + p.imprenta + p.silbato > 0;
    if (!hay) { mt.innerHTML = ''; mt.dataset.html = ''; return; }
    if (mt.dataset.html !== html) { mt.innerHTML = html; mt.dataset.html = html; }
  }
  // Los «?» (panfletos de ayuda, js/incremental/ayudas.js): uno solo escucha todos, aunque se redibujen. Con la tienda
  // en la sala escucha el documento entero: la sala también tiene sus «?» (la granja de afuera).
  document.addEventListener('click', e => {
    const b = e.target.closest('.ayuda[data-ayuda]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); // el «?» de una tarjeta suma qué cambia con esa compra, con todos los números
    const id = b.closest('.compraFila')?.dataset.op, op = id && G.opciones(p).find(x => x.id === id), li = op && detalle(op);
    mostrarAyuda(b.dataset.ayuda, p, li ? `<div class="ahora"><b>Si comprás uno</b><ul class="cambios">${li}</ul></div>` : '');
  });
  $('tirar').addEventListener('click', () => {
    if (!G.puedeTirar(p)) return;
    if (!gags.tiroAntes && !confirm('Tirar el borrador: perdés la plata, los monos, las bananas y los capataces. Te quedan lo que ya escribieron, 1 de tinta y una carta a elección. ¿Seguro?')) return;
    gags.tiroAntes = true;
    G.tirarBorrador(p, randFloat); ganchos.cobroSala?.(); medir('borrador_tirado_' + p.borradores.length);
    anotar(`Borrador tirado (van ${p.borradores.length}). Una gota de tinta para la próxima versión.`, 'bien');
    if (p.borradores.length === 1) anotar('Cervantes también tachaba. Y escribía con la derecha: la izquierda le quedó inútil en Lepanto.', 'gag');
    { const c = G.carrera(p); if (c?.dif != null && Math.abs(c.dif) >= 60 && c.k <= c.borradores) anotar(`Borrador ${c.k}: vas ${fmtDur(Math.abs(c.dif))} ${c.dif > 0 ? 'adelante' : 'atrás'} de tu ${G.ORDINAL[c.n - 1]} edición.`, c.dif > 0 ? 'bien' : ''); }
    dibujar(); guardar();
    ganchos.alTirar?.(); cartasLuego(1800);
  });
  $('mejorasTinta').addEventListener('click', e => {
    const b = e.target.closest('[data-mejora]'); if (!b) return;
    const k = b.dataset.mejora;
    if (p.tinta < 1) return;
    const efecto = efectoTinta(p, k);
    if (!G.gastarTinta(p, k)) return;
    medir('tinta_' + k);
    if (k === 'imprenta') gagUnaVez('cuesta', 'Juan de la Cuesta, impresor, a su servicio. (Imprimió la primera edición del Quijote en Madrid, 1605.)');
    if (k === 'pluma') gagUnaVez('pluma', 'Pluma de ganso nueva. Los monos no saben escribir, pero ahora no saben escribir más rápido.');
    if (k === 'silbato') gagUnaVez('silbato', 'El silbato del capataz se oye hasta en el Toboso.');
    dibujar(); guardar();
    ganchos.alTinta?.(k, efecto);
  });
  $('borrarPartida').addEventListener('click', () => {
    if (!confirm('Borrar la partida guardada y empezar de cero. Esto no se puede deshacer. ¿Seguro?')) return;
    localStorage.removeItem(CLAVE); medir('partida_borrada');
    if (ganchos.alBorrar) { arrancar(true); ganchos.cobroSala?.(); capV = null; dibujarLogros(); dibujarMaravillas(); dibujarAlbum(); pestana('comprar'); ganchos.alBorrar(); } else location.replace(location.pathname);
  });

  // ---------------- Dibujo ----------------
  function dibujarComienzo() {
    const L = G.frase(p), k = Math.min(p.mejor, L.length);
    const nueva = ultimaNueva && performance.now() - ultimaNueva.t < 1500 ? ultimaNueva : null;
    const ya = nueva ? L.slice(0, nueva.desde) : L.slice(0, k);
    const html = `<span class="ya">${ya}</span>` + (nueva ? `<span class="nueva">${L.slice(nueva.desde, k)}</span>` : '') +
      `<span class="falta">${L.slice(k).replace(/ /g, '·')}</span>`;
    $('comienzo').classList.toggle('renglon', G.porPalabras(p));
    if ($('comienzo')._h !== html) { $('comienzo').innerHTML = html; $('comienzo')._h = html; }
    if (tRenglon && !ultimaNueva && performance.now() - tRenglon > 2500) { $('festejo').textContent = ''; tRenglon = 0; }
    if (!nueva && ultimaNueva) { $('festejo').textContent = ''; ultimaNueva = null; }
  }
  function dibujarDiario() {
    const html = diario.slice().reverse().map(d => `<li class="${d.clase}"><span class="cuando">${fmtDur(d.t)}</span>${d.texto}</li>`).join('');
    $('eventos').innerHTML = html;
  }
  function dibujar() {
    $('plata').textContent = fmtCorto(p.plata);
    const ing = G.ingreso(p);
    $('ingreso').textContent = `${ing >= 0 ? '+' : ''}${fmtCorto(ing)}/s`; $('ingreso').title = 'En promedio: ya están descontados los sueldos';
    $('ingreso').className = ing >= 0 ? 'tenue' : 'mal';
    $('tinta').textContent = fmtCorto(p.tinta); $('tinta-caja').hidden = !(p.tinta > 0 || p.borradores.length); // antes del primer borrador no dice nada
    const j = $('jornal');
    if (j) { // «14 en 3:42» (en rojo si hoy no alcanzaría) y quién cobra cuánto
      const f = Math.ceil(G.jornalFalta(p)), monto = G.jornalProx(p);
      j.textContent = `${fmtCorto(monto)} en ${Math.floor(f / 60)}:${String(f % 60).padStart(2, '0')}`;
      j.className = p.plata < monto ? 'mal' : 'tenue';
      const txt = `Cada ${G.CONF.jornal / 60} minutos: ` + G.sueldosDetalle(p).map(x => `${fmtCorto(Math.floor(x.n))} ${nombreDe(x.quien, x.n)} ${fmtCorto(x.jornal)}`).join(' · ');
      if ($('sueldos').textContent !== txt) $('sueldos').textContent = txt;
    }
    dibujarComienzo(); dibujarLibro(); dibujarTienda(); dibujarCarta(); dibujarReparto(); dibujarLey(); dibujarCarrera(); dibujarBorrador();
  }

  // ---------------- Arranque ----------------
  function arrancar(deCero = false) {
    const guardado = !deCero && cargar();
    if (!guardado) {
      sinLibro = 0; p = G.primeraPartida(); diario = []; gags = {}; medir('partida_iniciada');
      anotar(`Una sala vacía, una máquina de escribir y ${fmtCorto(p.plata)} maravedís. Comprá el primer chimpancé: la meta es el Quijote entero. Empezamos por la primera línea.`);
      // la bienvenida: siempre que se empieza de cero a mano; la primera vez, si nunca se vio (después de que la
      // pantalla se reinicia y los monos se van: ~1,6 s)
      if (deCero || (!qs.has('nueva') && !yaVisto(globalThis.localStorage, 'bienvenida'))) setTimeout(() => mostrarCartel('bienvenida', { forzar: true }), deCero ? 1600 : 900);
    } else ponerseAlDia(guardado);
    dibujarDiario(); dibujar(); if (p.oferta) cartasLuego(3000);
  }
  arrancar();
  // la edición quedó lista con el juego cerrado (o la partida es vieja y ya tenía la línea): se avisa al entrar
  if (p.lista && !p.completo) setTimeout(() => { if (p.lista) ganchos.alMeta?.(p.edicion); setTimeout(cartelEdicion, 5000); }, 2500);

  // ---------------- Logros (2026-12-12) ----------------
  // Al arrancar se marcan sin festejo los que la partida ya cumplía; después, cada uno sale con su aviso y queda en la grilla.
  let tLogros = 0;
  revisarLogros(p); dibujarLogros(); dibujarMaravillas();
  partidaDe = () => p;
  function logro(l) {
    anotar(`🏅 Logro${l.nivel === 'platino' ? ' de PLATINO' : ` de ${l.nivel}`}: «${l.nombre}». Maravedís ×${coma(String(G.CONF.logro))} (van ×${coma(multLogros(p).toFixed(2))}).`, 'gag');
    dibujarLogros(l.id);
    avisarPestana('coleccion');
    if (ganchos.alLogro) ganchos.alLogro(l, cuantosLogros(p)); else avisoLogro(document.body, l);
    guardar();
  }
  // Álbum (2026-12-12): cuántas palabras de cada largo ya salieron (del diccionario de la sala) y las últimas.
  const POR_LARGO = {}; for (const w of M.DICC) POR_LARGO[w.length] = (POR_LARGO[w.length] || 0) + 1;
  function dibujarAlbum() {
    const box = $('albumLargos'); if (!box) return;
    const n = p.albumN || 0, por = {}; for (const w in p.album || {}) por[w.length] = (por[w.length] || 0) + 1;
    const res = `${fmtCorto(n)} de ${fmtCorto(M.DICC.length)} · ${G.paginasAlbum(p)} ${G.paginasAlbum(p) === 1 ? 'página' : 'páginas'} · maravedís ×${coma(Math.pow(G.CONF.album.efecto, G.paginasAlbum(p)).toFixed(2))}`;
    if ($('albumRes').textContent !== res) $('albumRes').textContent = res;
    const html = Object.keys(POR_LARGO).map(Number).filter(l => l <= 9).map(l => { const a = por[l] || 0, t = POR_LARGO[l];
      return `<div class="alb"><span>${l} letras</span><span class="bar"><i style="width:${(a / t * 100).toFixed(1)}%"></i></span><span>${a}/${t}</span></div>`; }).join('');
    if (box._h !== html) { box.innerHTML = html; box._h = html; }
    const ult = Object.entries(p.album || {}).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w]) => w).join(' · ');
    if ($('albumUlt').textContent !== ult) $('albumUlt').textContent = ult ? 'Últimas: ' + ult : 'Todavía ninguna: las palabras que escriben los monos de la sala se pegan acá.';
  }
  // (2026-12-16, pedido del usuario: «no puedo rever qué logro acabo de ganar») cada medalla es un botón que abre su
  // ficha; arriba, cuántos de cada nivel y el último que salió (también se abre). Los ocultos sin conseguir: «???».
  function dibujarLogros(nuevo) {
    const g = $('logrosGrid'); if (!g) return;
    const por = { bronce: 0, plata: 0, oro: 0, platino: 0 }; for (const l of LOGROS) if (p.logros?.[l.id]) por[l.nivel]++;
    const ultimo = LOGROS.filter(l => p.logros?.[l.id]).sort((a, b) => p.logros[b.id] - p.logros[a.id])[0];
    $('logrosRes').innerHTML = `${cuantosLogros(p)} de ${LOGROS.length} · ${Object.entries(por).map(([k, n]) => `<span class="niv ${k}">${n} ${k}</span>`).join(' ')} · maravedís ×${coma(multLogros(p).toFixed(2))}`
      + (ultimo ? ` <button type="button" class="ultimo-logro" data-logro="${ultimo.id}">último: «${ultimo.nombre}»</button>` : '');
    g.innerHTML = LOGROS.map(l => { const ok = !!p.logros?.[l.id], ve = ok || !l.oculto;
      return `<button type="button" class="medalla ${l.nivel}${ok ? ' ok' : ''}${l.id === nuevo ? ' nueva' : ''}" data-logro="${l.id}" style="--med:url(${medallaURL(ok, l.nivel)})" aria-label="${ve ? l.nombre : 'Logro oculto'}"></button>`; }).join('');
  }
  root.querySelector('#logros')?.addEventListener('click', e => { const b = e.target.closest('[data-logro]'); if (b) mostrarLogro(LOGROS.find(l => l.id === b.dataset.logro), p); });
  root.querySelector('#famososGrid')?.addEventListener('click', e => { const b = e.target.closest('[data-famoso]'); if (b) mostrarFamoso(FAMOSO[b.dataset.famoso], p); });

  // Los famosos (2026-12-16): una ficha por cada uno; sin conseguir, la silueta «???» con su pista. El retrato es el
  // mismo títere de la sala (retrato.js), en su pose.
  function dibujarFamosos() {
    const g = $('famososGrid'); if (!g) return;
    const n = cuantosFamosos(p), k = FAMOSOS.map(f => (G.tieneFamoso(p, f.id) ? 1 : G.famosoAbierto(p, f.id) ? 0 : 'x')).join('');
    $('famososRes').textContent = `${n} de ${FAMOSOS.length}`;
    if (g._k !== k) { if (g._k != null && n > (g._n || 0)) avisarPestana('coleccion'); g._k = k; g._n = n;
      g.innerHTML = FAMOSOS.map(f => { const ok = G.tieneFamoso(p, f.id);
        return `<button type="button" class="famoso${ok ? ' ok' : ''}" data-famoso="${f.id}"><canvas data-f="${f.id}"></canvas><div><b>${ok ? f.nombre : '???'}</b><span>${ok ? f.poder() : `${desdeCuando(p, f)} ${f.pista}`}</span></div></button>`; }).join(''); }
    // el retrato se arma cuando la ficha se ve (con el panel cerrado el canvas mide 0)
    const faltan = [...g.querySelectorAll('canvas:not(.listo)')].filter(cv => cv.clientWidth > 0);
    if (faltan.length) { for (const cv of faltan) cv.classList.add('listo'); import('./retrato.js').then(r => { for (const cv of faltan) r.retrato(cv, { esp: cv.dataset.f, anim: 'parado' }).then(ok => ok || cv.classList.remove('listo')); }); }
  }

  if (LIBRO.listo && p.renglon > 0) capV = capitulo(p.renglon - 1).k;
  let ult = performance.now(), tLibro = ult + 1500; // el libro (0,8 MB) se baja en un rato libre; con el libro ya empezado, la página lo espera
  setInterval(() => {
    const ahora = performance.now(), dt = (ahora - ult) / 1000 * VEL; ult = ahora;
    if (sinLibro) { // falta el libro: no corre el tiempo (se perdería lo escrito); se reintenta y se pone al día de una
      if (ahora > tLibro) { tLibro = ahora + 5000; cargarLibro().then(ok => { if (!ok || !sinLibro) return; const d = sinLibro; sinLibro = 0; capV = capitulo(p.renglon - 1).k; ult = performance.now(); ponerseAlDia(d); dibujar(); guardar(); }); }
      ganchos.cobroSala?.(); return;
    }
    // si la compu durmió, se pone al día igual (como sin conexión), en a lo sumo 10.000 pasos
    const nuevas = dt > 20 ? pasarRato(dt, Math.max(1, dt / 10000)).nuevas : correrTiempo(dt, Math.max(0.1, dt / 20));
    const c = ganchos.cobroSala?.();
    if (c && (c.pagado || c.esperado)) { const d = c.pagado - c.esperado; p.plata = Math.max(0, p.plata + d); p.ganado = Math.max(0, p.ganado + d); }
    if (dt <= 20 && document.visibilityState === 'hidden' && G.tieneMaravilla(p, 'molino')) { tMolino += dt; if (tMolino >= G.CONF.maravillas.molino.cadaS) { tMolino = 0; G.tomarDorada(p, true); } }
    tocaCabeza(ahora);
    const imp = p.impresos || 0; p.impresos = 0;
    if (nuevas > 0 && G.indice(p) === 0) festejar(nuevas);
    if (imp > 0) festejarRenglones(imp); else if (nuevas > 0 && G.indice(p) > 0) festejar(nuevas);
    if (!LIBRO.listo && ahora > tLibro) { tLibro = ahora + 20000; cargarLibro().then(ok => { if (ok) { capV = null; dibujar(); } }); }
    gagsDePlata();
    if (ahora - (tLogros || 0) > 1000) { tLogros = ahora; for (const l of revisarLogros(p)) logro(l); dibujarAlbum(); dibujarFamosos(); }
    dibujar();
    ganchos.alTic?.(nuevas);
  }, 100);
  setInterval(guardar, 5000);
  // El títere de los pergaminos se carga en un rato libre, antes del primer «?» (si no, esa primera apertura se traba).
  (globalThis.requestIdleCallback ?? (f => setTimeout(f, 1500)))(() => import('./retrato.js').then(r => r.precargar()), { timeout: 4000 });
  addEventListener('pagehide', guardar);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardar(); });

  // Para la sala, los tests y la consola. cargarPartida: pone una partida (estado de prueba) y la guarda.
  return {
    get p() { return p; }, G, guardar, dibujar, anotar, pestana, leer, volar, abrirPublicar, abrirCartas,
    cargarPartida(q) { p = G.prepararPartida(q); capV = LIBRO.listo && p.renglon > 0 ? capitulo(p.renglon - 1).k : null; ultimaNueva = null; dibujarMaravillas(); dibujar(); guardar(); },
  };
}

// Los dibujitos de los sectores de la tienda, 12×12 en pixel art (mismo borde oscuro que las medallas y las bananas):
// una tecla (letras), un globo con renglones (palabras), un granero (toda la granja) y una maceta (la oficina).
const ICO_PAL = { '#': '#2a2433', w: '#f4efe2', g: '#9aa3b0', k: '#2f3646', r: '#c0392b', R: '#8e2a20', v: '#5fbf4a', V: '#2f7a2c', o: '#c8703a', O: '#8a4a22', c: '#5ad8ff', n: '#ff9f43' };
const ICO = {
  letras: ['............', '.##########.', '.#wwwwwwww#.', '.#wwwkkwww#.', '.#wwkwwkww#.', '.#wwkkkkww#.', '.#wwkwwkww#.', '.#wwkwwkww#.', '.#wwwwwwww#.', '.#gggggggg#.', '.##########.', '............'],
  palabras: ['..########..', '.#wwwwwwww#.', '#wwwwwwwwww#', '#wnnnnnnnww#', '#wwwwwwwwww#', '#wnnnnnwwww#', '#wwwwwwwwww#', '.#wwwwwwww#.', '..###ww###..', '....#w#.....', '....##......', '............'],
  granja: ['.....##.....', '....#rr#....', '...#rrrr#...', '..#rrRrrr#..', '.#rrrrrrRr#.', '#rrRrrrrrrr#', '.#rwwwwwwr#.', '.#rwkwwkwr#.', '.#rwwkkwwr#.', '.#rwkwwkwr#.', '.#rwwwwwwr#.', '.##########.'],
  mono: ['............', '...######...', '..#oooooo#..', '.##occcco##.'.replace(/c/g, 'n'), '#o#n#nn#n#o#', '#o#n#nn#n#o#', '.##nnnnnn##.', '..#n####n#..', '..#nnnnnn#..', '...######...', '............', '............'],
  oficina: ['...vv..vv...', '..vVvv.vVv..', '...vVvvVv...', '....vVVv....', '.vv..vV..vv.', '.vVv.vV.vVv.', '..vvvvVvvv..', '..########..', '...#oooO#...', '...#oooO#...', '....#oO#....', '....####....'],
};
const ICOS = {};
export function iconoGrupo(k) {
  if (ICOS[k]) return ICOS[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = 12; const c = cv.getContext('2d');
  ICO[k].forEach((fila, y) => [...fila].forEach((ch, x) => { if (ICO_PAL[ch]) { c.fillStyle = ICO_PAL[ch]; c.fillRect(x, y, 1, 1); } }));
  return (ICOS[k] = cv.toDataURL());
}

// Lo que multiplican los logros juntos (el platino, además, ×CONF.platino): lo mismo que G.multPlata.
const multLogros = p => Math.pow(G.CONF.logro, cuantosLogros(p)) * (p.logros?.platino ? G.CONF.platino : 1);
// La partida que se está jugando (para abrir la ficha de un logro desde su aviso).
let partidaDe = () => null;
const NOM_NIVEL = { bronce: 'Logro de bronce', plata: 'Logro de plata', oro: 'Logro de oro', platino: '¡Logro de PLATINO!' };
// La ficha de un logro, en un pergamino (como los «?»): la medalla grande, qué pide, cuándo salió y qué da.
export function mostrarLogro(l, p = partidaDe()) {
  if (!l) return false;
  const t = p?.logros?.[l.id], ok = !!t, ve = ok || !l.oculto;
  const puntos = ok ? [`Lo ganaste a ${fmtDur(t)} de partida.`, `Da maravedís ×${coma(String(G.CONF.logro))}${l.nivel === 'platino' ? ` y ×${coma(String(G.CONF.platino))} más` : ''}. Todos juntos: ×${coma(multLogros(p).toFixed(2))}.`]
    : [ve ? 'Todavía no lo tenés.' : 'Es un logro oculto: no dice qué pide. Se descubre jugando.'];
  const html = `<p class="numero"><img class="medalla-grande" alt="" src="${medallaURL(ok, l.nivel)}"></p><p class="corto">${ve ? l.desc : '???'}</p><ul class="puntos">${puntos.map(x => `<li>${x}</li>`).join('')}</ul>`;
  return !!abrirPergamino({ titulo: ve ? l.nombre : 'Logro oculto', epoca: NOM_NIVEL[l.nivel] + (l.oculto ? ' · oculto' : ''), html, globo: ok ? '¡UH UH!' : null, boton: 'Cerrar', clase: 'panfleto logro-ficha ' + l.nivel, demora: 450,
    mono: ok ? { esp: 'capuchino', anim: 'aplaudir#1', variar: true } : { esp: 'chimpance', anim: 'atento', variar: true } });
}
// La ficha de un famoso: sin conseguir, solo la pista (y un chimpancé común abajo: no se revela el dibujo).
export function mostrarFamoso(f, p = partidaDe()) {
  if (!f) return false;
  const ok = G.tieneFamoso(p, f.id);
  const html = ok ? `<p class="corto">${f.poder()}</p><ul class="puntos"><li>${f.como()}</li>${f.gag ? `<li><i>${f.gag}</i></li>` : ''}</ul>`
    : `<p class="corto"><i>${f.pista}</i></p><ul class="puntos"><li>Todavía no llegó. Cuando llegue, se queda para siempre.</li></ul>`;
  return !!abrirPergamino({ titulo: ok ? f.nombre : '???', epoca: ok ? 'Famoso' : 'Famoso escondido', html, globo: null, boton: 'Cerrar', clase: 'panfleto', demora: 450,
    mono: ok ? { esp: f.id, anim: 'parado' } : { esp: 'chimpance', anim: 'atento', variar: true } });
}

// El aviso de un logro: medalla que entra por la derecha con el nombre (en la sala lo pone js/granja_sala.js en el escenario).
// Medalla en pixel art 16×20 (como las bananas y la bola): cinta de tela con raya, la moneda con borde, brillo arriba a
// la izquierda y una pluma grabada. Bloqueada: la misma silueta en gris con un «?».
const MED = {};
// (2026-12-16) un color por nivel: cinta y moneda de bronce, plata, oro o platino (blanco azulado, con más brillo).
const MED_PAL = {
  bronce: ['#7a4a9a', '#e8d6f4', '#ffd9b0', '#e09a5a', '#b86a32', '#6a3a14'],
  plata: ['#2f62b4', '#d8e6fa', '#ffffff', '#dfe6ef', '#a9b4c4', '#5a6474'],
  oro: ['#c0392b', '#f4e4bc', '#fff6b0', '#ffd23a', '#e0a020', '#8a5a12'],
  platino: ['#1a1a2a', '#9fe8ff', '#ffffff', '#e2f6ff', '#9fd8f0', '#3f6f8a'],
};
export function medallaURL(ok, nivel = 'oro') {
  const k = ok + nivel; if (MED[k]) return MED[k];
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 20; const c = cv.getContext('2d');
  const R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); }, B = '#2a2433';
  const [cin1, cin2, o1, o2, o3, o4] = ok ? MED_PAL[nivel] || MED_PAL.oro : ['#4a5368', '#6f7b95', '#8a90a2', '#5e6478', '#4a4f60', '#2e3240'];
  // cinta en V
  R(3, 0, 4, 8, B); R(9, 0, 4, 8, B); R(4, 0, 2, 7, cin1); R(10, 0, 2, 7, cin1); R(5, 0, 1, 7, cin2); R(10, 0, 1, 7, cin2);
  // moneda: círculo de radio 6 centrado en (8,13)
  for (let y = 0; y < 20; y++) for (let x = 0; x < 16; x++) {
    const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 13);
    if (d > 6.6) continue;
    const col = d > 5.6 ? B : d > 4.6 ? o4 : (x + y < 18 ? o1 : x + y < 21 ? o2 : o3);
    R(x, y, 1, 1, col);
  }
  if (ok) { R(6, 10, 1, 1, '#fff'); R(5, 11, 1, 1, '#fff');                                     // brillo
    R(9, 10, 1, 1, o4); R(8, 11, 1, 1, o4); R(8, 12, 1, 1, o4); R(7, 13, 1, 1, o4); R(7, 14, 1, 1, o4); R(6, 15, 1, 1, o4); R(10, 10, 1, 2, o3); // pluma
    if (nivel === 'platino') { R(11, 9, 1, 1, '#fff'); R(12, 8, 1, 1, '#9fe8ff'); R(3, 16, 1, 1, '#fff'); R(13, 15, 1, 1, '#9fe8ff'); } } // destellos
  else { R(7, 10, 2, 1, o4); R(9, 11, 1, 1, o4); R(8, 12, 1, 1, o4); R(8, 13, 1, 1, o4); R(8, 15, 1, 1, o4); }                     // «?»
  return (MED[k] = cv.toDataURL());
}
// Los avisos salen de a uno (2026-12-16, pedido del usuario: nada encima de otra cosa): si llegan varios juntos esperan
// en fila, cada uno a la vista 3 s; con muchos en fila van más rápido (hasta 1,4 s cada uno).
const COLAS = new WeakMap();
// (2026-12-25) mientras pasea un famoso, los logros esperan en la fila; el aviso de que llegó el famoso sale igual.
let esperar = () => false;
export const logrosEsperan = fn => { esperar = fn; };
export function avisoLogro(donde, l, sonar) {
  const c = COLAS.get(donde) || { fila: [], activo: false }; COLAS.set(donde, c);
  if (sonar) c.sonar = sonar; // suena cuando el aviso sale, no cuando se gana
  c.fila.push(l); if (!c.activo) siguienteLogro(donde, c);
}
function siguienteLogro(donde, c) {
  if (!c.fila.length) { c.activo = false; return; }
  c.activo = true;
  if (donde.querySelector('.ceremonia, .vuelo')) { setTimeout(() => siguienteLogro(donde, c), 400); return; } // con la ceremonia, todos esperan
  const i = esperar() ? c.fila.findIndex(x => x.famoso) : 0;
  if (i < 0) { setTimeout(() => siguienteLogro(donde, c), 400); return; }
  const [l] = c.fila.splice(i, 1);
  const ms = Math.max(1400, 3000 - c.fila.length * 400);
  const d = document.createElement('div'); d.className = 'aviso-logro'; d.setAttribute('role', 'status');
  d.style.animationDuration = `.45s, .4s`; d.style.animationDelay = `0s, ${(ms - 400) / 1000}s`;
  if (l.famoso) d.classList.add('famoso'); else d.classList.add(l.nivel || 'oro');
  // (2026-12-16) el aviso se puede tocar: abre la ficha (con el mouse encima, espera)
  const titulo = l.famoso ? '¡Llegó un famoso!' : l.nivel === 'platino' ? '¡PLATINO!' : `¡Logro de ${l.nivel || 'oro'}!`;
  d.innerHTML = `<span class="medalla ok" style="--med:url(${medallaURL(true, l.nivel || 'oro')})"></span><span><small>${titulo}</small><b>${l.nombre}</b><em>${l.desc}</em><i class="toca">tocá para ver</i></span>`;
  d.addEventListener('click', e => { e.stopPropagation(); l.famoso ? mostrarFamoso(FAMOSO[l.id]) : mostrarLogro(l); });
  donde.append(d); if (!l.famoso) c.sonar?.();
  let fin = performance.now() + ms + 50;
  const mirar = () => { if (d.matches(':hover')) { fin = performance.now() + 900; d.style.animationPlayState = 'paused'; } else d.style.animationPlayState = '';
    if (performance.now() >= fin) { d.remove(); siguienteLogro(donde, c); } else setTimeout(mirar, 150); };
  setTimeout(mirar, 150);
}
