// Las maravillas en la sala (2026-12-28): los objetos del piso de adelante (uno por edición publicada, más la prensa), el
// renglón que sale impreso, el vuelo de Clavileño y la ceremonia de publicar. Los textos: js/incremental/maravillas.js; el
// dibujo: js/maravillas_arte.js; los estilos: css/maravillas.css. La economía no se toca acá.
import { dibujar, dibujarLibro, dibujarEstante, ESTANTE } from './maravillas_arte.js';
import { MARAVILLA } from './incremental/maravillas.js';
import * as G from './incremental/granja.js';
import { fmtNum, fmtDur, coma } from './incremental/formato.js';
import { mostrarAyuda } from './incremental/ayudas.js';
import { abrirPergamino } from './incremental/cartel.js';
import { mundo } from './sala.js';

// Dónde se apoya cada una (x lógica del centro): adelante de las mesas, sin tapar monos, y a la vista con la tienda abierta.
const LUGAR = { prensa: 40, molino: 90, clavileno: 140, cabeza: 188, balsamo: 234, retablo: 282 }, PIE = 344;
// El estante de los libros publicados: en el piso libre de la izquierda (x, y lógicas de arriba a la izquierda; PX, cuánto
// mide cada píxel del dibujo). JEFE: dónde se para el jefe a hojear el último, en el final (y ahí al lado deja las hojas).
const EST = { x: 2, y: 154, PX: 0.72 }, JEFE = { x: 53, y: 214 };
const el = (cls, html = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return d; };
const esperaCorta = s => (s >= 3600 ? `${Math.ceil(s / 60 / 60 * 10) / 10}`.replace('.', ',') + ' h' : `${Math.ceil(s / 60)} min`);

export class Maravillas {
  constructor({ stage, sala, cue }) { Object.assign(this, { stage, sala, cue }); this.obj = new Map(); this.tDib = 0; this.tRen = -1e9; this.junta = 0; }

  sincronizar(p) {
    if (this.p !== p) Object.assign(this, { gag: null, sacado: null, sinPila: false }); // otra partida
    this.p = p; this._estante(p);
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
    this._final(now);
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

  // ---------------- El estante de los libros (2026-12-28) ----------------
  // Un lugar por edición; se dibuja en la escena (así los que pasan por adelante lo tapan) con un botón invisible encima.
  _estante(p) {
    const sc = this.sala.scene, eds = p.ediciones || []; if (!sc?.muebles) return;
    const hay = eds.map(e => e.n).filter(n => n !== this.faltaLibro), e = this.est;
    if (!hay.length && !this.naceEstante) { if (e) { e.b.remove(); this.est = null; } }
    else if (!e) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'estante-libros';
      Object.assign(b.style, { left: `calc(var(--k) * ${EST.x}px)`, top: `calc(var(--k) * ${EST.y}px)`, width: `calc(var(--k) * ${ESTANTE.w * EST.PX}px)`, height: `calc(var(--k) * ${ESTANTE.h * EST.PX}px)` });
      b.addEventListener('click', ev => { ev.stopPropagation(); const r = b.getBoundingClientRect(), col = Math.floor((ev.clientX - r.left) / r.width * 3), fila = ev.clientY - r.top > r.height * 0.53 ? 3 : 0; this.verLibros(ev.detail ? fila + Math.min(2, col) + 1 : 0); });
      this.stage.append(b);
      const est = this.est = { b, cv: document.createElement('canvas'), clave: '', y: EST.y + ESTANTE.h * EST.PX, nace: this.naceEstante ? performance.now() : 0, cae: 0, dibujar: (c, D, now) => this._dibEstante(est, c, D, now) };
      for (const [ev, v] of [['pointerenter', 1], ['pointerleave', 0], ['focus', 1], ['blur', 0]]) b.addEventListener(ev, () => { est.encima = v && (ev !== 'focus' || b.matches(':focus-visible')); this._estante(this.p); });
    }
    const est = this.est;
    if (est) { const ver = hay.filter(n => n !== this.sacado), clave = ver.join() + (est.encima ? '*' : '');
      if (est.clave !== clave) { est.clave = clave; dibujarEstante(est.cv, ver, est.encima ? '#ffd23a' : null); const t = `Tus libros: ${hay.length} de ${G.CONF.ediciones.total}`; est.b.title = `${t}. Tocá para verlos`; est.b.setAttribute('aria-label', t); } }
    this.pila ||= { y: JEFE.y + 3, dibujar: c => sc.pilaHojas(c, JEFE.x, JEFE.y) };
    sc.muebles = [...(est ? [est] : []), ...(p.completo && !this.sinPila ? [this.pila] : [])];
  }
  _dibEstante(e, c, D, now) {
    const w = ESTANTE.w * EST.PX, h = ESTANTE.h * EST.PX, u = Math.min(1, (now - e.nace) / 420), g = Math.min(1, (now - e.cae) / 420);
    const sale = u < 1 ? Math.max(0.02, 1 - Math.pow(1 - u, 3) + Math.sin(u * Math.PI) * 0.15) : 1, sy = sale * (g < 1 ? 1 - Math.sin(g * Math.PI * 2) * 0.09 * (1 - g) : 1), sx = 2 - sy > 1.12 ? 1 : 2 - sy;
    c.fillStyle = 'rgba(28,36,52,.3)'; c.beginPath(); c.ellipse(EST.x + w * 0.52, e.y - 1, w * 0.53, 3, 0, 0, Math.PI * 2); c.fill(); // la sombra
    c.imageSmoothingEnabled = EST.PX * D < 1.2; c.drawImage(e.cv, EST.x + w / 2 * (1 - sx), e.y - h * sy, w * sx, h * sy); c.imageSmoothingEnabled = false;
    const br = (now - e.cae) / 900; // el recién llegado brilla
    if (br < 1 && e.nuevo) { const [x, y] = ESTANTE.lugar(e.nuevo); c.fillStyle = `rgba(255,240,170,${(0.85 * (1 - br)).toFixed(2)})`; c.fillRect(EST.x + x * EST.PX, EST.y + y * EST.PX, ESTANTE.lw * EST.PX, ESTANTE.lh * EST.PX); }
  }
  // Al cerrar la ceremonia: el libro vuela del medio de la pantalla a su lugar del estante. alLlegar: cuando ya está.
  _guardarLibro(n, alLlegar) {
    const p = this.p, sigue = () => this.p === p && this.faltaLibro === n; if (!p) return;
    setTimeout(() => {
      if (!sigue()) return;
      const nuevo = !this.est; if (nuevo) { this.naceEstante = true; this._estante(p); this.cue('curioso', null); }
      setTimeout(() => {
        if (!sigue()) return;
        const [x, y] = ESTANTE.lugar(n), X = EST.x + (x + ESTANTE.lw / 2) * EST.PX, Y = EST.y + (y + ESTANTE.lh / 2) * EST.PX, d = el('libro-vuela'), cv = document.createElement('canvas');
        dibujarLibro(cv, n); d.append(cv); d.style.left = `calc(var(--k) * ${X}px)`; d.style.top = `calc(var(--k) * ${Y}px)`; d.style.setProperty('--x', 320 - X); d.style.setProperty('--y', 180 - Y);
        this.stage.append(d); this.cue('libroVuela', null);
        setTimeout(() => {
          d.remove(); if (!sigue()) return;
          this.faltaLibro = null; this.naceEstante = false; Object.assign(this.est, { nuevo: n, cae: performance.now() }); this._estante(p);
          this.cue('estante', null); this.sala._festejo(5, performance.now()); alLlegar?.();
        }, 1150);
      }, nuevo ? 550 : 0);
    }, 450);
  }
  // Tocar el estante: la colección entera, con lo que tardó y lo que tiene cada una; marcada, la que tocaste.
  verLibros(cual = 0) {
    if (this.stage.querySelector('.ceremonia, .vuelo') || !this.p) return;
    const p = this.p, eds = (p.ediciones || []).filter(e => e.n !== this.faltaLibro); if (!eds.length) return;
    const ren = n => `<b>${fmtNum(n)}</b> ${n === 1 ? 'renglón' : 'renglones'}`, may = t => t[0].toUpperCase() + t.slice(1);
    const f = abrirPergamino({ titulo: 'Tus libros', epoca: `${eds.length} de ${G.CONF.ediciones.total} ediciones`, globo: null, boton: 'Cerrar', clase: 'panfleto mis-libros', demora: 450, mono: { esp: 'orangutan', anim: 'leer', variar: true },
      html: `<div class="libros">${eds.map(e => `<div class="un-libro${e.n === cual ? ' tocado' : ''}"><canvas data-n="${e.n}"></canvas><div><b class="nom">${may(G.ORDINAL[e.n - 1])} edición</b><span>${G.NOMBRE_EDICION[e.n - 1]}</span>${e.renglones > 0 ? `<span>${ren(e.renglones)}</span>` : ''}${e.durac > 0 ? `<span>Tardaron <b>${fmtDur(e.durac)}</b></span>` : ''}</div></div>`).join('')}</div>`
        + (p.completo ? `<p class="corto">El Quijote entero: ${ren(p.renglon)} en <b>${fmtDur(p.completo)}</b>.</p>` : '') });
    if (!f) return;
    for (const cv of f.querySelectorAll('canvas[data-n]')) dibujarLibro(cv, +cv.dataset.n);
    f.querySelector('.tocado')?.scrollIntoView({ block: 'nearest' });
  }
  // El final: con el libro ya guardado, entra el jefe, lo hojea y les deja a los monos una pila de hojas en blanco. Espera a que
  // esté libre y a que no haya otra cosa grande en la sala. Sin palabras: gestos y sonidos.
  _final(now) {
    if (!this.gag || now < this.gag || document.visibilityState !== 'visible') return;
    const S = this.sala, ev = S.eventos, j = S.jefe, p = this.p;
    if (!j) { this.gag = null; this.sinPila = false; return this._estante(p); }
    if (j.active || j.visita || S.fiestaEn || S.hayCartel() || ['famoso', 'quijote', 'resbalonJefe', 'avion', 'robo', 'virrey', 'capataz', 'mayordomo', 'apagon', 'desmayo', 'paignton'].some(x => ev.activo(x))) return;
    const m = mundo(JEFE), vivo = () => this.p === p;
    const globo = (txt, ms, k = 'normal', t = performance.now()) => ev._bubble(null, 'jefe', txt, t, t + ms, k, true);
    const monos = (txt, n, cada, t) => { const s = S.lug.map((L, id) => (L.estado === 'sentado' && !ev.ocupado(id, t) && !(S.scene.slots[id].ay > 240 && S.scene.slots[id].ax < 90) ? id : -1)).filter(id => id >= 0).sort((a, b) => this._lejos(a) - this._lejos(b)).slice(0, n); s.forEach((id, i) => ev._bubble(null, id, txt[i % txt.length], t + i * cada, t + i * cada + 1500, 'normal', true)); };
    const paso = (que, t) => {
      if (!vivo()) return;
      if (que === 'agarra' || que === 'guarda') { this.sacado = que === 'agarra' ? G.CONF.ediciones.total : null; if (que === 'guarda') { Object.assign(this.est, { cae: t, nuevo: null }); this.cue('estante', null); } this._estante(p); }
      else if (que === 'lee') globo('HMMM...', 1500, 'normal', t);
      else if (que === 'hoja') this.cue('hoja', null);
      else if (que === 'gusta') { globo('¡AH AH!', 1200, 'normal', t); monos(['¡UH UH!', '¡AH AH!'], 6, 90, t + 350); }
      else if (que === 'fuerza') globo('¡GRRNF!', 1000, 'normal', t);
      else if (que === 'apoya') { this.sinPila = false; this._estante(p); this.cue('pilaHojas', null); this.stage.classList.add('mv-golpe'); setTimeout(() => this.stage.classList.remove('mv-golpe'), 400); monos(['¿UH?'], 5, 60, t + 250); }
      else if (que === 'senala') { globo('¡UH UH! ¡AH AH!', 1700, 'grito', t); monos(['UH...', '¡UUUH!', 'UH...'], 14, 110, t + 1300); }
    };
    if (j.hojear({ punto: { ...m, carril: -219 }, mira: 20, paso }, now)) this.gag = null;
  }
  // Mientras el jefe está con el libro, los carteles y los logros esperan; las palabras que cobran no pasan por encima de cajas().
  enFinal() { return this.sala.jefe?.visita?.kind === 'libro'; }
  cajas() {
    const o = this.est ? [{ x0: EST.x, x1: EST.x + ESTANTE.w * EST.PX, y0: EST.y, y1: this.est.y }] : [];
    if (this.enFinal()) o.unshift({ x0: EST.x, x1: 84, y0: 135, y1: JEFE.y + 4 }); return o;
  }
  _lejos(id) { const s = this.sala.scene.slots[id]; return Math.hypot(s.ax - JEFE.x, s.ay - JEFE.y); }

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
    this.falta = d.id; this.faltaLibro = d.n; if (d.final) this.sinPila = true; if (this.p) this.sincronizar(this.p);
    const c = el('ceremonia', '<div class="fondo"></div><div class="escena"></div>'); c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true'); const foco = document.activeElement; c.setAttribute('aria-label', 'Se publica la edición');
    this.stage.append(c); this.stage.classList.add('en-ceremonia');
    const esc = c.querySelector('.escena'), M = d.id && MARAVILLA[d.id]; let paso = 0, reloj = 0, fin = false;
    const luego = (ms, f) => { clearTimeout(reloj); reloj = setTimeout(f, ms); };
    const boton = (txt, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'seguir'; b.textContent = txt; b.addEventListener('click', e => { e.stopPropagation(); f(); }); b.disabled = true; esc.append(b); setTimeout(() => { b.disabled = false; b.focus({ preventScroll: true }); }, 1700); }; // recién cuando se ve
    // las teclas son de la ceremonia (si no, 1, 2 y 3 seguían eligiendo herramientas); Escape: como tocar
    const tecla = e => { if (e.key === 'Tab' || e.ctrlKey || e.metaKey) return; e.stopPropagation(); if (paso === 1 && ['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); c.click(); } else if (e.key === 'Escape') c.querySelector('.seguir')?.click(); };
    addEventListener('keydown', tecla, true);
    const terminar = () => { if (fin) return; fin = true; clearTimeout(reloj); removeEventListener('keydown', tecla, true); foco?.isConnected && foco.focus?.({ preventScroll: true }); this.falta = null; this.stage.querySelector('.maravilla.estrena')?.classList.remove('estrena'); if (this.p) this.sincronizar(this.p); c.classList.add('sale'); this.stage.classList.remove('en-ceremonia'); setTimeout(() => c.remove(), 500); alTerminar?.();
      this._guardarLibro(d.n, () => { if (d.final) this.gag = performance.now() + 700; }); };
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
