// Las maravillas en la sala (2026-12-28): los objetos del piso de adelante (uno por edición publicada, más la prensa), el
// renglón que sale impreso, el vuelo de Clavileño y la ceremonia de publicar. Los textos: js/incremental/maravillas.js; el
// dibujo: js/maravillas_arte.js; los estilos: css/maravillas.css. La economía no se toca acá.
import { dibujar, dibujarLibro } from './maravillas_arte.js';
import { MARAVILLA } from './incremental/maravillas.js';
import * as G from './incremental/granja.js';
import { fmtNum, fmtDur, coma } from './incremental/formato.js';
import { mostrarAyuda } from './incremental/ayudas.js';

// Dónde se apoya cada una (x lógica del centro): adelante de las mesas, sin tapar monos, y a la vista con la tienda abierta.
const LUGAR = { prensa: 40, molino: 90, clavileno: 140, cabeza: 188, balsamo: 234, retablo: 282 }, PIE = 344;
const el = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
const esperaCorta = s => (s >= 3600 ? `${Math.ceil(s / 60 / 60 * 10) / 10}`.replace('.', ',') + ' h' : `${Math.ceil(s / 60)} min`);

export class Maravillas {
  constructor({ stage, sala, cue }) { Object.assign(this, { stage, sala, cue }); this.obj = new Map(); this.tDib = 0; this.tRen = -1e9; this.junta = 0; }

  sincronizar(p) {
    this.p = p;
    const van = [...(p.ediciones?.length ? ['prensa'] : []), ...G.MARAVILLAS.filter(id => G.tieneMaravilla(p, id))].filter(id => id !== this.falta);
    for (const id of van) if (!this.obj.has(id)) this._poner(id);
    for (const [id, o] of this.obj) if (!van.includes(id)) { o.b.remove(); this.obj.delete(id); }
    const c = this.obj.get('clavileno'), pr = this.obj.get('prensa');
    if (c) { const f = G.vueloFalta(p), t = f > 0 ? esperaCorta(f) : 'Listo'; c.b.classList.toggle('listo', !(f > 0)); if (c.placa.textContent !== t) { c.placa.textContent = t; c.b.setAttribute('aria-label', `Clavileño: ${f > 0 ? 'le falta ' + t : 'listo para usar'}`); } }
    if (pr) { const t = fmtNum(p.renglon); if (pr.placa.textContent !== t) { pr.placa.textContent = t; pr.b.setAttribute('aria-label', `Prensa: ${t} renglones impresos, tocala para leer`); } }
  }
  _poner(id) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'maravilla mv-' + id;
    b.setAttribute('aria-label', id === 'prensa' ? 'Prensa: leer lo impreso' : MARAVILLA[id].nombre);
    b.title = id === 'prensa' ? 'Prensa: tocala para leer lo que ya escribieron' : MARAVILLA[id].nombre;
    b.style.left = `calc(var(--k) * ${LUGAR[id]}px)`; b.style.top = `calc(var(--k) * ${PIE}px)`;
    const cv = document.createElement('canvas'), placa = document.createElement('span'); placa.className = 'placa';
    b.append(cv); if (id === 'prensa' || id === 'clavileno') b.append(placa);
    dibujar(cv, id);
    b.addEventListener('click', e => { e.stopPropagation(); this.tocar(id); });
    this.stage.append(b);
    const o = { b, cv, placa, e: 0, desde: 0 }; this.obj.set(id, o); return o;
  }
  tocar(id) {
    if (this.stage.querySelector('.ceremonia, .vuelo')) return; // recién caída, Clavileño se gastaba sin querer
    if (id === 'prensa') return this.alLeer?.();
    if (id === 'clavileno' && !(G.vueloFalta(this.p) > 0)) return this.alVolar?.();
    mostrarAyuda('m_' + id, this.p);
  }
  // Que se la vea trabajar: `ms` haciendo lo suyo.
  activar(id, ms = 900) { const o = this.obj.get(id); if (!o) return; o.desde = performance.now(); o.hasta = o.desde + ms; }

  cuadro(now) {
    if (!this.obj.size || now - this.tDib < 90) return; // 11 cuadros por segundo: pixel art, y no cuesta nada
    this.tDib = now;
    this.stage.classList.toggle('mv-oscuro', !!this.sala.eventos.activo('apagon'));
    for (const [id, o] of this.obj) {
      const act = now < (o.hasta || 0), u = act ? (now - o.desde) / (o.hasta - o.desde) : 0;
      let e = act ? (id === 'prensa' ? Math.sin(Math.PI * u) : 1) : 0;
      if (id === 'retablo' && this.sala.fiestaEn) e = 1;
      if (id === 'clavileno' && o.b.classList.contains('listo')) e = Math.max(e, 0.6);
      const quieto = !e && (id === 'prensa' || id === 'cabeza' || id === 'clavileno');
      if (quieto && o.quieto) continue;
      o.quieto = quieto; dibujar(o.cv, id, quieto ? 0 : now / 1000, e);
    }
  }

  // Salieron n renglones (el último: txt). Con muchos por minuto se juntan: a la vista (y con sonido), a lo sumo uno cada 9 s.
  imprimir(n, txt, now = performance.now()) {
    this.junta += n;
    if (now - this.tRen < 9000 || document.visibilityState !== 'visible' || this.stage.querySelector('.ceremonia')) return;
    const k = this.junta; this.junta = 0; this.tRen = now;
    this.activar('prensa', 500); this.cue('renglon', null);
    const d = el('renglon-sale'); if (this.obj.has('prensa')) d.style.left = `calc(var(--k) * ${LUGAR.prensa}px)`;
    const s = document.createElement('span'); s.textContent = txt; d.append(s);
    if (k > 1) { const b = document.createElement('b'); b.textContent = `+${fmtNum(k)} renglones`; d.append(b); }
    this.stage.append(d); setTimeout(() => d.remove(), 2500);
  }
  // Un cartel en el medio, de los de siempre (espera su turno: GranjaSala._cuandoLibre).
  // Con la pestaña oculta espera a que vuelvas (solo el último); primero: pasa adelante en la fila.
  cartel(tit, num, abajo, cue = 'hito', primero = false) {
    if (document.visibilityState !== 'visible') {
      if (!this.pend) document.addEventListener('visibilitychange', () => { const a = this.pend; this.pend = null; this.cartel(...a); }, { once: true });
      this.pend = [tit, num, abajo, cue, primero]; return;
    }
    const d = el('granja-hito libro', `<div class="t">${tit}</div><div class="n">${num}</div><div class="i">${abajo}</div>`); d.setAttribute('role', 'status');
    const ver = () => { this.stage.append(d); setTimeout(() => d.remove(), 3600); this.cue(cue, null); this.sala._festejo(10, performance.now()); };
    if (primero) (this.sala._carteles ||= []).unshift({ ver, p: this.sala.p }); else this.sala._cuandoLibre(ver);
  }

  // Clavileño: se venda los ojos la pantalla, pasa el viento y las estrellas, y aparece lo que pasó en esa hora.
  volar(que) {
    if (this.vuela) return; this.vuela = true;
    const c = this.obj.get('clavileno'); c?.b.classList.add('vuela'); this.activar('clavileno', 2600); this.cue('vuelo', null);
    const d = el('vuelo'); const cv = document.createElement('canvas'); dibujar(cv, 'clavileno', 0, 0);
    for (let i = 0; i < 34; i++) { const s = document.createElement('i'); s.style.top = `${Math.random() * 100}%`; s.style.animationDelay = `${(Math.random() * 1.6).toFixed(2)}s`; s.style.width = `${8 + Math.random() * 22}%`; d.append(s); }
    d.append(cv); this.stage.append(d);
    setTimeout(() => { d.classList.add('llega'); c?.b.classList.remove('vuela'); }, 2300);
    setTimeout(() => { d.remove(); this.vuela = false; this.cartel('PASÓ UNA HORA', que.num, que.txt, 'maravilla', true); }, 2800);
  }

  // ---------------- La ceremonia de publicar ----------------
  // d: { n (la edición que sale), id (la maravilla elegida o null), renglones, durac, borradores, frase, nuevos, final }.
  // Tres golpes de prensa → el libro → lo que ganaste → la maravilla cae en su lugar. Tocar saltea; termina con el botón.
  ceremonia(d, alTerminar) {
    this.stage.querySelector('.ceremonia')?.remove();
    this.falta = d.id; if (this.p) this.sincronizar(this.p);
    const c = el('ceremonia', '<div class="fondo"></div><div class="escena"></div>'); c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); const foco = document.activeElement; c.setAttribute('aria-label', 'Se publica la edición');
    this.stage.append(c); this.stage.classList.add('en-ceremonia');
    const esc = c.querySelector('.escena'), M = d.id && MARAVILLA[d.id]; let paso = 0, reloj = 0, fin = false;
    const luego = (ms, f) => { clearTimeout(reloj); reloj = setTimeout(f, ms); };
    const boton = (txt, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'seguir'; b.textContent = txt; b.addEventListener('click', e => { e.stopPropagation(); f(); }); b.disabled = true; esc.append(b); setTimeout(() => { b.disabled = false; b.focus({ preventScroll: true }); }, 1700); }; // recién cuando se ve
    // las teclas son de la ceremonia (si no, 1, 2 y 3 seguían eligiendo herramientas); Escape: como tocar
    const tecla = e => { if (e.key === 'Tab' || e.ctrlKey || e.metaKey) return; e.stopPropagation(); if (paso === 1 && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); c.click(); } else if (e.key === 'Escape') c.querySelector('.seguir')?.click(); };
    addEventListener('keydown', tecla, true);
    const terminar = () => { if (fin) return; fin = true; clearTimeout(reloj); removeEventListener('keydown', tecla, true); foco?.isConnected && foco.focus?.({ preventScroll: true }); this.falta = null; this.stage.querySelector('.maravilla.estrena')?.classList.remove('estrena'); if (this.p) this.sincronizar(this.p); c.classList.add('sale'); this.stage.classList.remove('en-ceremonia'); setTimeout(() => c.remove(), 500); alTerminar?.(); };
    const golpe = i => { // 1: la prensa
      if (paso !== 1) return; if (i >= 3) return libro();
      const cv = esc.querySelector('canvas'), t0 = performance.now(); let sono = false;
      const mueve = () => { if (paso !== 1) return; const u = Math.min(1, (performance.now() - t0) / 520); dibujar(cv, 'prensa', 0, Math.sin(Math.PI * Math.min(1, u * 1.15)));
        if (!sono && u > 0.42) { sono = true; this.cue('prensaGolpe', i); c.classList.remove('tiembla'); void c.offsetWidth; c.classList.add('tiembla');
          const h = el('hoja-sale'); h.style.setProperty('--x', [-150, 150, -40][i]); h.style.setProperty('--g', [-14, 12, 5][i]); h.textContent = d.frase; esc.append(h); }
        if (u < 1 && paso === 1) requestAnimationFrame(mueve); };
      mueve(); luego(720, () => golpe(i + 1));
    };
    const libro = () => { // 2: el libro terminado, y lo que se gana
      paso = 2; c.classList.add('flash'); this.cue(d.final ? 'quijote' : 'publicar', null); this.sala._festejo(24, performance.now());
      const nom = G.NOMBRE_EDICION[d.n - 1];
      esc.innerHTML = `<div class="rayos"></div><canvas class="tapa"></canvas><div class="datos"><div class="t">${d.final ? 'EL QUIJOTE ENTERO' : '¡PUBLICADO!'}</div><div class="s">${d.final ? 'Lo escribieron tus monos, tecleando al azar.' : `${G.ORDINAL[d.n - 1][0].toUpperCase() + G.ORDINAL[d.n - 1].slice(1)} edición: ${nom[0].toLowerCase() + nom.slice(1)}`}</div>
        <ul><li><b>${fmtNum(d.renglones)}</b> ${d.renglones === 1 ? 'renglón' : 'renglones'} en <b>${fmtDur(d.final ? d.total : d.durac)}</b></li>${d.borradores ? `<li><b>${fmtNum(d.borradores)}</b> ${d.borradores === 1 ? 'borrador tirado' : 'borradores tirados'}</li>` : ''}</ul>
        ${d.final ? `<div class="p">Entre la primera parte y la segunda, Cervantes tardó diez años. Tus monos no pararon ni a almorzar.</div>`
          : `<div class="p">Desde ahora los monos teclean <b>×${coma(String(G.CONF.ediciones.ritmo))}</b> y las palabras pagan <b>×${coma(String(G.CONF.ediciones.plata))}</b></div>`}</div>`;
      dibujarLibro(esc.querySelector('.tapa'), d.n);
      for (let i = 0; i < 46; i++) { const h = document.createElement('i'); h.className = 'papelito'; h.style.left = `${Math.random() * 100}%`; h.style.animationDelay = `${(Math.random() * 1.8).toFixed(2)}s`; h.style.setProperty('--d', (2.4 + Math.random() * 2).toFixed(2)); h.style.setProperty('--c', ['#f4efe2', '#ffd23a', '#f4efe2', '#e6dcc0', '#ff8f7a'][i % 5]); c.append(h); }
      boton(d.final ? 'Volver a la granja' : 'Seguir ►', M ? maravilla : terminar);
    };
    const maravilla = () => { // 3: cae en su lugar de la sala
      if (paso === 3) return; paso = 3; c.classList.add('sala'); for (const h of c.querySelectorAll('.papelito')) h.remove();
      esc.innerHTML = ''; this.falta = null; this.sincronizar(this.p);
      const o = this.obj.get(d.id), x = LUGAR[d.id]; o.b.classList.add('cae', 'estrena'); this.cue('maravilla', null);
      const luz = el('haz'); luz.style.left = `calc(var(--k) * ${x}px)`; c.append(luz);
      setTimeout(() => { this.cue('prensaGolpe', 1); this.stage.classList.add('mv-golpe'); this.activar(d.id, 2600); this.sala._festejo(16, performance.now()); setTimeout(() => this.stage.classList.remove('mv-golpe'), 400); }, 620);
      setTimeout(() => o.b.classList.remove('cae'), 1500);
      const f = el('ficha', `<div class="t">${M.nombre}</div><div class="s">${M.corto}</div><div class="p"><i>${M.gag}</i></div>${d.nuevos ? `<div class="p nuevo">${d.nuevos}</div>` : ''}`);
      esc.append(f); boton('Volver a la granja', terminar);
    };
    // 1
    paso = 1; esc.innerHTML = `<div class="titulo">${d.final ? 'Imprimiendo la última página…' : 'Imprimiendo…'}</div><canvas class="prensota"></canvas>`;
    dibujar(esc.querySelector('canvas'), 'prensa'); luego(700, () => golpe(0));
    c.addEventListener('click', () => { if (paso === 1) { clearTimeout(reloj); libro(); } });
  }
}
