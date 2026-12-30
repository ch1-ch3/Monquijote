// F6: sonido con Web Audio. Todo pasa por un compresor maestro + limitador (D24: sin tope de voces y sin recorte).
// Camas en bucle: tecleo (volumen y velocidad siguen las letras/s reales del motor) y zumbido de la sala (se corta en el
// apagón). Clics sueltos de los monos de adelante. Los eventos suenan por el gancho cue(nombre, monoId) y las
// interacciones por onInteraccion. El paneo estéreo sigue la X del mono. Funciona igual con un OfflineAudioContext
// (para medir la envolvente y el pico de una gritadera; ver tools/render_audio.mjs).

import { walkerPos } from './eventos.js';

const KEY = 'randomMonkeys.audio';
export function loadAudioPrefs(storage = globalThis.localStorage) {
  const d = { v: 1, activado: false, mute: false, vol: 0.7 };
  try { const s = JSON.parse(storage.getItem(KEY)); if (s && s.v === 1) return { ...d, ...s }; } catch { /* sin acceso */ }
  return d;
}
export function saveAudioPrefs(p, storage = globalThis.localStorage) { try { storage.setItem(KEY, JSON.stringify(p)); } catch { /* sin acceso */ } }

// Créditos de los sonidos (los muestra el panel Créditos; el detalle está en assets/sonidos/CREDITOS.md).
export const CREDITOS = [
  // F7 (D29): gritos, "uh uh" y shhh elegidos por el usuario en Pixabay (autor = prefijo del nombre del archivo).
  ['Gritos de mono', 'monocantandomp3 (Pixabay)', 'u_06g1qv0os0', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/monocantandomp3-110986/'],
  ['Gritos y "uh uh"', 'kicks (Pixabay)', 'u_5cr518l76d', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/kicks-337331/'],
  ['Chillidos de mono', 'mono (Pixabay)', 'u_cs6o615ob2', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/mono-505080/'],
  ['Grito y "uh uh ah ah"', 'monkey noise sound effect (Pixabay)', 'ribhavagrawal', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/monkey-noise-sound-effect-no-copyright-390900/'],
  ['Gritos y parloteo de mono', 'monkey2 · 045210_littlemonkey.wav (Pixabay)', 'freesound_community', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/monkey2-75003/'],
  ['Shhh del jefe', 'male shh 1 (Pixabay)', 'u_xg7ssi08yr', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/male-shh-1-369627/'],
  ['Shhh de los monos', 'shh sound effect (Pixabay)', 'feedthestraycats', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/shh-sound-effect-354531/'],
  ['Shhh corto', 'ssssh short (Pixabay)', 'hjortronkakadua', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/ssssh-short-356690/'],
  ['Rugido del jefe', 'gorilla roar (Pixabay)', 'flutie8211', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/gorilla-roar-523007/'],
  ['Grito del jefe', 'gorillaschrei (Pixabay)', 'freesound_community', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/gorillaschrei-101222/'],
  ['"Uh uh" de mono', 'monkey sound (Pixabay)', 'homemade_sfx', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/monkey-sound-295406/'],
  ['"Hoo" de chimpancé (al despertar)', 'Chimpanzee Alarm Call Production…, pone.0076674 S4', 'Schel, Townsend, Machanda, Zuberbühler, Slocombe', 'CC BY 2.5', 'https://commons.wikimedia.org/wiki/File:Chimpanzee-Alarm-Call-Production-Meets-Key-Criteria-for-Intentionality-pone.0076674.s004.oga'],
  // F7b: bostezos, toses y el "ahem" del jefe, también elegidos por el usuario en Pixabay.
  ['Bostezos', 'yawning sound effect (Pixabay)', 'pwlpl', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/yawning-sound-effect-521103/'],
  ['Bostezos', 'male yawn · male yawn effect (Pixabay)', 'dragon-studio', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/male-yawn-376884/'],
  ['Bostezos', 'yawning · bocejo feminino (Pixabay)', 'freesound_community', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/yawning-6096/'],
  ['Tos', 'female cough (Pixabay)', 'lexieva', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/female-cough-149493/'],
  ['Tos, "ahem" del jefe', 'cough · ahem 1 (Pixabay)', 'freesound_community', 'Licencia de Pixabay', 'https://pixabay.com/sound-effects/cough-82181/'],
  ['Cama de tecleo', 'Keyboard noise', 'Yuyudevil', 'dominio público', 'https://commons.wikimedia.org/wiki/File:Keyboard_noise.ogg'],
  ['Teclas sueltas', 'IBM M2 sound', 'Anonimski', 'CC0', 'https://commons.wikimedia.org/wiki/File:IBM_M2_sound.ogg'],
  ['Ronquido', 'Snoring of old man', 'Saaabaaato', 'CC0', 'https://commons.wikimedia.org/wiki/File:Snoring_of_old_man.ogg'],
  ['Suspiro', 'Three sighs', 'ezwa (PDSounds)', 'dominio público', 'https://commons.wikimedia.org/wiki/File:Three_sighs.ogg'],
  ['Mordida, apagón, foco, caída, aplauso, papel, suspiro, zumbido', 'BigSoundBank', 'Joseph Sardin', 'CC0', 'https://bigsoundbank.com/'],
  ['Pasos del jefe', 'Man Footsteps on the Wooden Floor (BigSoundBank)', 'DavidGreck', 'CC0', 'https://bigsoundbank.com/man-footsteps-on-the-wooden-floor-s0165.html'],
  ['Golpes (piedra, plástico, pinchazo, teclado nuevo, bollo)', 'Impact Sounds', 'Kenney', 'CC0', 'https://kenney.nl/assets/impact-sounds'],
  ['Letra de los menús de la granja', 'Jersey 10', 'The Soft Type Project', 'SIL OFL 1.1', 'https://fonts.google.com/specimen/Jersey+10'],
];

// Volumen relativo de cada sonido (los archivos vienen normalizados a -16 dBFS de RMS; las camas a -20).
const NIVEL = {
  grito: 0.4, uhuh: 0.6, hoo: 0.75, shh: 1.1, teclas: 0.22, mordida: 0.9, piedra: 0.9, plastico: 0.7, pinchazo: 0.6,
  tecladoNuevo: 0.6, bolloPega: 0.7, apagon: 0.9, luzClac: 0.8, luzFoco: 0.6, caida: 0.9, aplauso: 0.6, papel: 0.7,
  ronquido: 0.35, suspiro: 0.2, bostezo: 0.2, pasos: 0.55, carraspeo: 0.6, tos: 0.45, chirrido: 0.35, rugido: 1.1,
};
// F7 (D29): variantes del usuario. Se reparten con una "bolsa" (todas salen una vez antes de repetir, y nunca la misma
// dos veces seguidas), así la gritadera no repite el mismo grito.
export const GRITOS = ['grito1', 'grito2', 'grito3', 'grito4', 'grito5', 'grito6', 'grito7', 'grito8', 'grito9', 'grito10'];
export const UHUH = ['uhuh1', 'uhuh2', 'uhuh3', 'uhuh4']; // uhuh4: el mono que sumó el usuario (2026-12-05)
export const SHH_MONO = ['shh2', 'shh3', 'shh4'];   // shh1 (voz de hombre) es el del jefe
export const BOSTEZOS = ['bostezo1', 'bostezo2', 'bostezo3', 'bostezo4', 'bostezo5']; // F7b
export const TOSES = ['tos1', 'tos2', 'tos3', 'tos4'];
export class Bolsa {
  constructor(items, rnd = Math.random) { this.items = items; this.rnd = rnd; this.resto = []; this.ult = null; }
  sacar() {
    if (!this.resto.length) {
      this.resto = [...this.items];
      for (let i = this.resto.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [this.resto[i], this.resto[j]] = [this.resto[j], this.resto[i]]; }
      if (this.resto.length > 1 && this.resto[this.resto.length - 1] === this.ult) [this.resto[0], this.resto[this.resto.length - 1]] = [this.resto[this.resto.length - 1], this.resto[0]];
    }
    return (this.ult = this.resto.pop());
  }
}
const W = 640;
// Cues que ya son la voz del mono (el globo que sale con ellos no suena dos veces).
const VOCES_CUE = new Set(['rugido', 'grito', 'shh', 'despertar', 'levantarse', 'bostezar', 'bostezo', 'tos', 'uhuh', 'suspiro', 'dormido']);
// Qué sonido de mono va con el texto de un globo (los monos no hablan: todos son sonidos). null: el evento ya suena solo.
export function tipoGlobo(text, kind) {
  const t = (text || '').toUpperCase();
  if (/SHH|ZZZ|COF|AAAHM|PLAF|^UF|CUIC|PRRRT|IÚ|FIII|PUM/.test(t)) return null;      // shhh, ronquido, tos, bostezo, piedra, suspiro: sonido propio
  if (/ÑAM/.test(t)) return 'nam';
  if (/BUU/.test(t)) return 'abucheo';
  if (/JI JI/.test(t)) return 'risa';
  if (/^UH\.\.\./.test(t)) return 'triste';
  if (/^¿/.test(t) || /\?$/.test(t)) return 'pregunta';
  if (kind === 'grito' || kind === 'golpe' || /GRR|AAA|III|UUU|OOOH/.test(t)) return 'grito';
  if (/UH UH|UH AH|AH AH|HUU/.test(t)) return 'uhuh';
  return 'hoo';
}

export class Audio {
  // ctx: AudioContext u OfflineAudioContext ya creado; base: URL de assets/sonidos/; scene: para la X de cada mono.
  constructor(ctx, { engine, eventos, scene, base = 'assets/sonidos/', rnd = Math.random, vol = 0.7 } = {}) {
    this.ctx = ctx; this.engine = engine; this.eventos = eventos; this.scene = scene; this.base = base; this.rnd = rnd;
    this.buf = {}; this.marcas = []; this.listo = false; this.registro = []; this.voces = 0; this.vocesMax = 0;
    this.tAudio = null;   // offline: tiempo del contexto fijado por la simulación
    // ---- salida: buses → maestro (volumen) → compresor → limitador → techo
    this.master = ctx.createGain(); this.master.gain.value = vol;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16; this.comp.knee.value = 10; this.comp.ratio.value = 3; this.comp.attack.value = 0.004; this.comp.release.value = 0.3;
    this.lim = ctx.createDynamicsCompressor();
    this.lim.threshold.value = -3; this.lim.knee.value = 0; this.lim.ratio.value = 20; this.lim.attack.value = 0.001; this.lim.release.value = 0.1;
    this.techo = ctx.createGain(); this.techo.gain.value = 0.8; // margen: el limitador de Web Audio no es de "pared"
    // ganancia de compensación después del compresor (+9 dB): sin esto el fondo quedaba en -29 dBFS, casi inaudible
    this.makeup = ctx.createGain(); this.makeup.gain.value = Number(globalThis.RM_MAKEUP ?? 2.8);
    this.master.connect(this.comp); this.comp.connect(this.makeup); this.makeup.connect(this.lim); this.lim.connect(this.techo); this.techo.connect(ctx.destination);
    this.salida = this.techo; // para medir (analizador)
    this.bus = {};
    for (const b of ['voces', 'efectos', 'camas']) { this.bus[b] = ctx.createGain(); this.bus[b].connect(this.master); }
    this.bus.camas.gain.value = 0.5;
    this.ronquidos = new Map(); this.pasosSrc = null; this.prevT = null; this.ultAuto = -1;
    this.duckHasta = -1; this.tecleoObj = 0; // ducking: el tecleo baja mientras suena un shhh o un "uh uh"
    this.bolsa = { grito: new Bolsa(GRITOS, rnd), uhuh: new Bolsa(UHUH, rnd), shh: new Bolsa(SHH_MONO, rnd), bostezo: new Bolsa(BOSTEZOS, rnd), tos: new Bolsa(TOSES, rnd) };
    this.tocados = null; // F7: archivos que tocó el último cue (para el registro)
    this.ultVoz = new Map(); // quién → instante (s) de la última voz que tocó un cue (así el globo no la repite)
  }
  get t() { return this.tAudio ?? this.ctx.currentTime; }

  async cargar(fetcher = fetch) {
    const man = await (await fetcher(this.base + 'sonidos.json')).json();
    await Promise.all(Object.entries(man).map(async ([n, m]) => {
      const ab = await (await fetcher(this.base + m.archivo)).arrayBuffer();
      this.buf[n] = await this.ctx.decodeAudioData(ab);
      if (m.marcas) this.marcas = m.marcas;
    }));
    this._camas();
    this.listo = true;
  }
  _camas() {
    const loop = (n, g) => {
      const s = this.ctx.createBufferSource(); s.buffer = this.buf[n]; s.loop = true;
      const gn = this.ctx.createGain(); gn.gain.value = g; s.connect(gn); gn.connect(this.bus.camas); s.start(this.t);
      return { s, g: gn };
    };
    this.tecleo = loop('tecleo', 0); this.zumbido = loop('zumbido', 0.35);
  }

  // ---- reproducción ----
  panX(x) { return Math.max(-1, Math.min(1, (x - W / 2) / (W / 2))) * 0.8; }
  xMono(id) { if (id == null || !this.scene) return W / 2; const c = this.scene.center ? this.scene.center(id) : null; return c ? c.x : W / 2; }
  // Toca un buffer con algo de variación (tono ±, volumen ±) y paneo. offset/dur para tocar un pedazo (clics).
  tocar(nombre, { id = null, x = null, gain = 1, rate = 1, varTono = 0.06, varVol = 0.15, cuando = 0, bus = 'efectos', offset = 0, dur, loop = false } = {}) {
    const b = this.buf[nombre]; if (!b) return null;
    if (this.tocados) this.tocados.push(nombre);
    const ctx = this.ctx, s = ctx.createBufferSource(); s.buffer = b; s.loop = loop;
    s.playbackRate.value = rate * (1 + (this.rnd() * 2 - 1) * varTono);
    const g = ctx.createGain(); g.gain.value = gain * (1 - this.rnd() * varVol);
    const p = ctx.createStereoPanner(); p.pan.value = this.panX(x ?? this.xMono(id));
    s.connect(g); g.connect(p); p.connect(this.bus[bus]);
    const t0 = this.t + cuando;
    if (dur != null) { g.gain.setValueAtTime(g.gain.value, t0 + dur - 0.01); g.gain.linearRampToValueAtTime(0, t0 + dur); s.start(t0, offset, dur); } else s.start(t0, offset);
    this.voces++; this.vocesMax = Math.max(this.vocesMax, this.voces);
    s.onended = () => { this.voces--; p.disconnect(); };
    return { s, g, p };
  }
  grito(id, gain = 1) { return this.tocar(this.bolsa.grito.sacar(), { id, gain: NIVEL.grito * gain, varTono: 0.12, varVol: 0.3, bus: 'voces' }); }
  chirrido(x) { // resbalón: barrido de tono corto, como una suela de goma
    const ctx = this.ctx, t0 = this.t, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner();
    o.type = 'triangle'; o.frequency.setValueAtTime(1900, t0); o.frequency.linearRampToValueAtTime(2700, t0 + 0.07); o.frequency.linearRampToValueAtTime(1500, t0 + 0.2);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(NIVEL.chirrido, t0 + 0.02); g.gain.setValueAtTime(NIVEL.chirrido, t0 + 0.15); g.gain.linearRampToValueAtTime(0, t0 + 0.22);
    p.pan.value = this.panX(x); o.connect(g); g.connect(p); p.connect(this.bus.efectos); o.start(t0); o.stop(t0 + 0.25);
  }
  // Tono sintetizado: f = [inicio, (medio), fin] en Hz; trino: vibrato rápido (Hz) que lo hace "brrr"; filtro: pasabajos.
  _tono({ id = null, x = null, tipo = 'square', f = [440, 440], dur = 0.2, cuando = 0, gain = 0.05, filtro = 0, trino = 0 }) {
    const ctx = this.ctx, t0 = this.t + cuando, o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner();
    o.type = tipo; o.frequency.setValueAtTime(f[0], t0);
    if (f.length > 2) o.frequency.linearRampToValueAtTime(f[1], t0 + dur * 0.35);
    o.frequency.linearRampToValueAtTime(f[f.length - 1], t0 + dur);
    let n = o;
    if (trino) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = trino; lg.gain.value = f[0] * 0.25; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    if (filtro) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = filtro; o.connect(b); n = b; }
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + 0.015); g.gain.setValueAtTime(gain, t0 + dur * 0.8); g.gain.linearRampToValueAtTime(0, t0 + dur);
    p.pan.value = this.panX(x ?? this.xMono(id)); n.connect(g); g.connect(p); p.connect(this.bus.efectos); o.start(t0); o.stop(t0 + dur + 0.05);
    this.tocados?.push('tono:' + tipo);
  }
  clic(id, gain = 1) {
    if (!this.marcas.length) return;
    const m = this.marcas[Math.floor(this.rnd() * this.marcas.length)];
    this.tocar('teclas', { id, offset: m, dur: 0.07, gain: NIVEL.teclas * gain, varTono: 0.1, varVol: 0.4 });
  }

  // ---- ganchos ----
  cue(nombre, id) {
    const reg = { t: +this.t.toFixed(3), nombre, id }; this.registro.push(reg); if (this.registro.length > 200) this.registro.shift();
    if (!this.listo) return;
    if (VOCES_CUE.has(nombre)) this.ultVoz.set(nombre === 'shh' && id === 'jefe' ? 'jefe' : id, this.t);
    this.tocados = reg.archivos = [];
    try { this._cue(nombre, id); } finally { this.tocados = null; }
  }
  // Cada globo que aparece (eventos.voz): un sonido de mono acorde a lo que dice. El del jefe, más corto y grave.
  // Si el evento ya tocó una voz para ese mono recién (grito, shhh, tos, bostezo...), no se repite.
  voz(b) {
    if (!this.listo || !b) return;
    const quien = b.who === 'jefe' ? 'jefe' : typeof b.who === 'object' ? b.who.walker?.id : b.who;
    const u = this.ultVoz.get(quien); if (u != null && this.t - u < 0.4) return;
    const tipo = tipoGlobo(b.text, b.kind); if (!tipo) return;
    const reg = { t: +this.t.toFixed(3), nombre: 'voz:' + tipo, id: quien }; this.registro.push(reg); if (this.registro.length > 200) this.registro.shift();
    this.tocados = reg.archivos = [];
    try {
      const jefe = quien === 'jefe', x = jefe ? (this.scene?.boss?.x ?? W / 2) : typeof b.who === 'object' ? this._xWalker(quien) : null, id = jefe || x != null ? null : quien;
      const o = { id, x, bus: 'voces', varTono: 0.1 };
      if (jefe && tipo === 'grito') { this._duck(this.tocar('rugido2', { ...o, gain: NIVEL.rugido * 0.85 })); return; } // el jefe reta: grito de gorila
      if (jefe) { o.rate = 0.78; o.dur = tipo === 'grito' ? 0.42 : 0.5; }            // el jefe: más grave y cortito
      if (tipo === 'grito') this.tocar(this.bolsa.grito.sacar(), { ...o, gain: NIVEL.grito * (jefe ? 1.2 : 0.8), rate: o.rate ?? 1.05, dur: o.dur ?? 0.45 });
      else if (tipo === 'uhuh') this._duck(this.tocar(this.bolsa.uhuh.sacar(), { ...o, gain: NIVEL.uhuh * 0.8, rate: o.rate ?? 1.05, dur: o.dur ?? 0.7 }));
      else if (tipo === 'hoo') this.tocar('hoo', { ...o, gain: NIVEL.hoo * 0.8, rate: o.rate ?? 1.3, dur: o.dur ?? 0.45 });          // ¡OOH! ¡UH!: corto y agudo
      else if (tipo === 'pregunta') this.tocar('hoo', { ...o, gain: NIVEL.hoo * 0.7, rate: 1.55, dur: 0.35 });                         // ¿UH?: más agudo, como preguntando
      else if (tipo === 'abucheo') this.tocar('hoo', { ...o, gain: NIVEL.hoo, rate: 0.75, dur: 0.6 });                                // ¡BUUU!: grave
      else if (tipo === 'risa') { for (let i = 0; i < 3; i++) this.tocar('hoo', { ...o, gain: NIVEL.hoo * 0.55, rate: 1.7 + i * 0.08, dur: 0.12, cuando: i * 0.13 }); }
      else if (tipo === 'triste') this.tocar('hoo', { ...o, gain: NIVEL.hoo * 0.5, rate: 0.85, dur: 0.4 });
      else if (tipo === 'nam') { this.tocar('mordida', { ...o, gain: NIVEL.mordida * 0.7 }); this.tocar('hoo', { ...o, gain: NIVEL.hoo * 0.5, rate: 1.4, dur: 0.25, cuando: 0.12 }); }
    } finally { this.tocados = null; }
  }
  _cue(nombre, id) {
    const x = id === 'jefe' ? (this.scene?.boss?.x ?? W / 2) : null;
    switch (nombre) {
      case 'grito': this.grito(id); break;
      // (2026-12-16) el mono de los platillos, a oscuras: cuatro chasquidos metálicos (ruido agudo cortito), uno por golpe
      case 'platillos': for (let i = 0; i < 4; i++) { // id: la x (lógica) donde está el juguete
        this._tono({ x: id, tipo: 'square', f: [5200, 3800], dur: 0.12, cuando: i * 0.32, gain: 0.03, filtro: 7000 });
        this._tono({ x: id, tipo: 'sawtooth', f: [7400, 6100], dur: 0.09, cuando: i * 0.32 + 0.01, gain: 0.02, filtro: 9000 }); } break;
      // el jefe reta a la sala (corta la guerra de aviones): rugido de gorila y todo lo demás baja mientras suena
      case 'rugido': { const v = this.tocar('rugido1', { x, gain: NIVEL.rugido, bus: 'voces' }); this._duck(v);
        if (v) { const d = v.s.buffer.duration; for (const b of ['efectos', 'camas']) { const g = this.bus[b].gain, v0 = g.value; g.setTargetAtTime(v0 * 0.25, this.t, 0.03); g.setTargetAtTime(v0, this.t + d, 0.4); } } break; }
      case 'shh': this._duck(this.tocar(id === 'jefe' ? 'shh1' : this.bolsa.shh.sacar(), { id: id === 'jefe' ? null : id, x, gain: NIVEL.shh, bus: 'voces' })); break;
      case 'dormido': this._roncar(id, true); break;
      case 'ey': this.tocar('carraspeo', { x: this.scene?.boss?.x ?? this.xMono(id), gain: NIVEL.carraspeo * 1.2, bus: 'voces' }); break; // F7: el jefe lo despierta
      case 'despertar': this._roncar(id, false); this._duck(this.tocar('hoo', { id, gain: NIVEL.hoo, rate: 1.25, bus: 'voces' })); break;
      // F11 (D37), con sonidos que ya están (D28): el "ahem" del jefe, pasos del mono nuevo y un clic al sentarse
      case 'ahem': this.tocar('carraspeo', { x: this.scene?.boss?.x ?? this.xMono(id), gain: NIVEL.carraspeo * 1.3, bus: 'voces' }); break;
      case 'entra': this.tocar('pasos', { x: W / 2, gain: NIVEL.pasos * 0.5, dur: 2.5 }); break;
      case 'sentarse': this.clic(id, 2); break;
      // F18a (D70): comprar en la granja: dos notas cortas que suben, como una moneda en la alcancía
      case 'compra': this._tono({ x: W / 2, tipo: 'square', f: [988, 988], dur: 0.07, gain: 0.035, filtro: 3000 }); this._tono({ x: W / 2, tipo: 'square', f: [1319, 1319], dur: 0.16, cuando: 0.07, gain: 0.035, filtro: 3000 }); break;
      case 'compraGrande': for (const [i, n] of [784, 988, 1175, 1568].entries()) this._tono({ x: W / 2, tipo: 'square', f: [n, n], dur: i === 3 ? 0.22 : 0.08, cuando: i * 0.07, gain: 0.035, filtro: 3200 }); break;
      // Banana dorada (2026-12-12): al aparecer, un destello (arpegio agudo que baja y sube); al tocarla, una fanfarria
      // de 8 notas que sube y termina en un acorde (más larga que la de la compra grande: es el premio más gordo)
      case 'dorada': for (const [i, n] of [2093, 2637, 3136, 2637, 3136, 4186].entries()) this._tono({ id, tipo: 'triangle', f: [n, n], dur: 0.06, cuando: i * 0.045, gain: 0.025, filtro: 6000 }); break;
      case 'frenesi': for (const [i, n] of [523, 659, 784, 1047, 784, 1047, 1319, 1568].entries()) this._tono({ x: W / 2, tipo: 'square', f: [n, n], dur: i === 7 ? 0.5 : 0.07, cuando: i * 0.065, gain: 0.035, filtro: 3400 });
        for (const n of [1047, 1319, 1568]) this._tono({ x: W / 2, tipo: 'triangle', f: [n, n], dur: 0.55, cuando: 0.52, gain: 0.025, filtro: 4000 }); break;
      // Fiesta (2026-12-12): la barra llena (dos campanitas que suben), la música (disco a 120 por minuto: bombo en cada
      // tiempo, platillo a contratiempo, bajo en octavas y acordes cortos; dura lo que la fiesta) y el premio (cascada de
      // monedas y la fanfarria del frenesí)
      // Hito (2026-12-12): arpegio mayor que sube dos octavas y un acorde largo
      case 'hito': for (const [i, n] of [523, 659, 784, 1047, 1319, 1568, 2093].entries()) this._tono({ x: W / 2, tipo: 'square', f: [n, n], dur: i === 6 ? 0.45 : 0.06, cuando: i * 0.05, gain: 0.03, filtro: 4200 });
        for (const n of [1047, 1319, 1568]) this._tono({ x: W / 2, tipo: 'triangle', f: [n, n], dur: 0.5, cuando: 0.32, gain: 0.02, filtro: 5000 }); break;
      // Famoso (2026-12-16): fanfarria más larga que el logro, que sube y cierra con un acorde
      case 'famoso': for (const [i, n] of [523, 784, 1047, 784, 1047, 1319, 1568].entries()) this._tono({ x: W / 2, tipo: 'square', f: [n, n], dur: i === 6 ? 0.5 : 0.09, cuando: i * 0.1, gain: 0.03, filtro: 4500 });
        for (const n of [1047, 1319, 1568, 2093]) this._tono({ x: W / 2, tipo: 'triangle', f: [n, n], dur: 0.7, cuando: 0.62, gain: 0.018, filtro: 6000 }); break;
      // Jorge el Curioso: tocar una cosa de la sala (nueva: «¿pling?» que sube; ya tocada: un toc sordo)
      case 'curioso': this._tono({ x: W / 2, tipo: 'triangle', f: [660, 1320], dur: 0.16, gain: 0.03, filtro: 6000 }); this._tono({ x: W / 2, tipo: 'triangle', f: [1320, 1760], dur: 0.1, cuando: 0.14, gain: 0.02, filtro: 6000 }); break;
      case 'curiosoYa': this._tono({ x: W / 2, tipo: 'square', f: [300, 220], dur: 0.06, gain: 0.025, filtro: 1500 }); break;
      // Logro: campanita de tres notas y un brillo agudo (más corta que el hito)
      case 'logro': for (const [i, n] of [1568, 2093, 2637].entries()) this._tono({ x: W - 100, tipo: 'triangle', f: [n, n], dur: i === 2 ? 0.35 : 0.08, cuando: i * 0.08, gain: 0.03, filtro: 7000 });
        this._tono({ x: W - 100, tipo: 'square', f: [4186, 4186], dur: 0.04, cuando: 0.3, gain: 0.012, filtro: 9000 }); break;
      // Casi-récord: cada letra que aparece, un golpe de tecla seco; la que falla, un error grave; al final, «wah-wah»
      case 'tecla': this._tono({ x: W / 2, tipo: 'square', f: [1800, 600], dur: 0.025, gain: 0.02, filtro: 3000 }); break;
      case 'casiMal': this._tono({ x: W / 2, tipo: 'square', f: [180, 120], dur: 0.18, gain: 0.04, filtro: 900 }); break;
      case 'casi': for (const [i, f] of [[392, 370], [370, 349], [349, 262]].entries()) this._tono({ x: W / 2, tipo: 'square', f, dur: i === 2 ? 0.5 : 0.22, cuando: i * 0.24, gain: 0.03, filtro: 1400, trino: i === 2 ? 6 : 0 }); break;
      // Palabra nueva para el álbum: arpegio de cajita de música (más brillante que la palabra grande)
      case 'palabraNueva': for (const [i, n] of [1319, 1568, 1976, 2637].entries()) this._tono({ id, tipo: 'triangle', f: [n, n], dur: i === 3 ? 0.25 : 0.06, cuando: i * 0.055, gain: 0.032, filtro: 7000 }); break;
      // Las ediciones (2026-12-28). Renglón impreso: golpecito de prensa y la campanita del carro de la máquina de escribir.
      case 'renglon': this._tono({ x: 60, tipo: 'sine', f: [150, 60], dur: 0.09, gain: 0.07 }); this.tocar('papel', { x: 60, gain: NIVEL.papel * 0.35, rate: 1.3, dur: 0.25, cuando: 0.05 });
        this._tono({ x: 60, tipo: 'triangle', f: [2637, 2637], dur: 0.3, cuando: 0.12, gain: 0.018, filtro: 8000 }); break;
      // Golpe de la prensa grande (id: 0, 1, 2; cada uno más agudo): el golpe, la madera y la hoja que sale
      case 'prensaGolpe': { const i = id || 0; this._tono({ x: W / 2, tipo: 'sine', f: [120 + i * 14, 34], dur: 0.34, gain: 0.2 }); this._tono({ x: W / 2, tipo: 'square', f: [210, 90], dur: 0.06, gain: 0.05, filtro: 700 });
        this.tocar('piedra', { x: W / 2, gain: NIVEL.piedra * 0.5, rate: 0.7 }); this.tocar('papel', { x: W / 2, gain: NIVEL.papel, rate: 1.1, cuando: 0.12 }); this._tono({ x: W / 2, tipo: 'triangle', f: [523 * 2 ** (i / 4), 523 * 2 ** (i / 4)], dur: 0.2, cuando: 0.05, gain: 0.03, filtro: 5000 }); break; }
      // Publicado: fanfarria de trompetas (dos voces) que sube y termina en un acorde largo con campanas
      case 'publicar': for (const [i, [n, t, d]] of [[523, 0, .12], [523, .15, .08], [523, .25, .08], [784, .35, .3], [659, .7, .12], [784, .85, .12], [1047, 1, .9]].entries()) {
          this._tono({ x: W / 2 - 60, tipo: 'square', f: [n, n], dur: d, cuando: t, gain: 0.04, filtro: 3000 }); this._tono({ x: W / 2 + 60, tipo: 'sawtooth', f: [n * (i === 6 ? .75 : .5), n * (i === 6 ? .75 : .5)], dur: d, cuando: t, gain: 0.025, filtro: 1800 }); }
        for (const [i, n] of [1047, 1319, 1568, 2093, 2637].entries()) this._tono({ x: 120 + i * 100, tipo: 'triangle', f: [n, n], dur: 0.9, cuando: 1.05 + i * 0.07, gain: 0.018, filtro: 7000 }); this.tocar('aplauso', { x: W / 2, gain: NIVEL.aplauso, cuando: 1 }); break;
      // La maravilla cae del cielo: silbido que baja y, al tocar el piso (0,62 s), un arpegio que brilla
      case 'maravilla': this._tono({ x: W / 2, tipo: 'sine', f: [2400, 420], dur: 0.6, gain: 0.03 });
        for (const [i, n] of [659, 988, 1319, 1661, 1976, 2637].entries()) this._tono({ x: W / 2, tipo: 'triangle', f: [n, n], dur: i === 5 ? 0.8 : 0.14, cuando: 0.66 + i * 0.07, gain: 0.03, filtro: 7000 }); break;
      // El Quijote entero: la fanfarria, y atrás otra más arriba
      case 'quijote': this._cue('publicar', null); for (const [i, n] of [1047, 1319, 1568, 2093, 1568, 2093, 2637, 3136].entries()) this._tono({ x: W / 2, tipo: 'square', f: [n, n], dur: i === 7 ? 1.4 : 0.14, cuando: 2 + i * 0.15, gain: 0.03, filtro: 4500 });
        for (const n of [523, 659, 784, 1047]) this._tono({ x: W / 2, tipo: 'triangle', f: [n, n], dur: 1.8, cuando: 3.05, gain: 0.025, filtro: 4000 }); break;
      // El estante de los libros: el libro que vuela, el golpe en la madera con dos campanitas y, en el final, la pila de hojas
      case 'libroVuela': this.tocar('papel', { x: W / 2, gain: NIVEL.papel * 0.7, rate: 0.8 }); this._tono({ x: W / 2, tipo: 'sine', f: [520, 1100, 380], dur: 0.95, gain: 0.025 }); break;
      case 'estante': this._tono({ x: 30, tipo: 'sine', f: [170, 70], dur: 0.14, gain: 0.14 }); this._tono({ x: 30, tipo: 'square', f: [260, 130], dur: 0.05, gain: 0.04, filtro: 900 });
        for (const [i, n] of [1319, 1976].entries()) this._tono({ x: 30, tipo: 'triangle', f: [n, n], dur: i ? 0.45 : 0.1, cuando: 0.1 + i * 0.09, gain: 0.03, filtro: 7000 }); break;
      case 'hoja': this.tocar('papel', { x: 60, gain: NIVEL.papel * 0.55, rate: 1.15 + this.rnd() * 0.3, dur: 0.22 }); break;
      case 'pilaHojas': this._tono({ x: 50, tipo: 'sine', f: [110, 32], dur: 0.4, gain: 0.22 }); this._tono({ x: 50, tipo: 'square', f: [180, 70], dur: 0.07, gain: 0.05, filtro: 600 });
        this.tocar('caida', { x: 50, gain: NIVEL.caida * 0.7, rate: 0.7 }); this.tocar('papel', { x: 50, gain: NIVEL.papel, rate: 0.7, cuando: 0.05 }); break;
      case 'vuelo': for (let i = 0; i < 8; i++) this._tono({ x: 140 + i * 40, tipo: 'square', f: [i % 2 ? 420 : 520, 200], dur: 0.05, cuando: i * 0.11, gain: 0.04, filtro: 900 }); // galope de madera y viento
        this._tono({ x: W / 2, tipo: 'sawtooth', f: [180, 620, 160], dur: 1.7, cuando: 0.8, gain: 0.03, filtro: 700, trino: 5 }); break;
      case 'molino': this._tono({ x: 90, tipo: 'sawtooth', f: [120, 340, 180], dur: 0.6, gain: 0.03, filtro: 600, trino: 9 }); this._cue('frenesi', null); break;
      case 'cabeza': this._tono({ x: 190, tipo: 'sine', f: [196, 247], dur: 0.16, gain: 0.02, trino: 14 }); this._tono({ x: 190, tipo: 'square', f: [1319, 1319], dur: 0.05, cuando: 0.14, gain: 0.012, filtro: 3000 }); break;
      case 'moneda': this._tono({ x: W / 2, tipo: 'triangle', f: [2200, 3100], dur: 0.12, gain: 0.04, filtro: 7000 }); for (let i = 0; i < 11; i++) this._tono({ x: W / 2, tipo: 'square', f: [i % 2 ? 2500 : 2900, i % 2 ? 2500 : 2900], dur: 0.03, cuando: 0.12 + i * 0.1 + i * i * 0.003, gain: 0.012, filtro: 6000 }); this._tono({ x: W / 2, tipo: 'sine', f: [300, 120], dur: 0.09, cuando: 1.5, gain: 0.08 }); break;
      case 'fiestaLista': for (const [i, n] of [1319, 1760, 2637].entries()) this._tono({ x: 60, tipo: 'triangle', f: [n, n], dur: i === 2 ? 0.3 : 0.09, cuando: i * 0.09, gain: 0.03, filtro: 6000 }); break;
      case 'fiestaMusica': {
        const beat = 0.5, n = Math.round((id || 20) / beat), BAJO = [110, 110, 131, 147, 98, 98, 123, 147], ACORDE = [[440, 523, 659], [392, 494, 587], [349, 440, 523], [392, 494, 587]];
        for (let b = 0; b < n; b++) {
          const t = b * beat, comp = Math.floor(b / 4) % 4;
          this._tono({ x: W / 2, tipo: 'sine', f: [160, 42], dur: 0.16, cuando: t, gain: 0.11 });                              // bombo
          this._tono({ x: W / 2 + 80, tipo: 'square', f: [7000, 7000], dur: 0.025, cuando: t + beat / 2, gain: 0.008, filtro: 9000 }); // platillo
          for (const h of [0, 1]) this._tono({ x: W / 2 - 60, tipo: 'square', f: [BAJO[(b * 2 + h) % 8] * (h + 1), BAJO[(b * 2 + h) % 8] * (h + 1)], dur: 0.2, cuando: t + h * beat / 2, gain: 0.03, filtro: 700 });
          if (b % 2 === 1) for (const f of ACORDE[comp]) this._tono({ x: W / 2, tipo: 'triangle', f: [f, f], dur: 0.12, cuando: t + beat / 2, gain: 0.014, filtro: 3000 });
        }
        break;
      }
      case 'fiestaPremio': for (let i = 0; i < 16; i++) this._tono({ x: 40 + (i * 37) % (W - 80), tipo: 'square', f: [i % 3 ? 2093 : 2637, i % 3 ? 2093 : 2637], dur: 0.05, cuando: i * 0.055, gain: 0.018, filtro: 6000 });
        this._cue('frenesi', null); break;
      // Cobro por palabra (2026-12-11): un tic de moneda chiquito, desde el mono que la escribió (3 letras); con 4 o más,
      // tres notas que suben (un premio, más corto y más bajo que el de comprar)
      // Jornal: el reloj de la pared suena (campanilla que alterna dos notas) y, si se pagó, la moneda de siempre
      case 'jornal': for (let i = 0; i < 10; i++) this._tono({ x: 40, tipo: 'triangle', f: [i % 2 ? 1760 : 1568, i % 2 ? 1760 : 1568], dur: 0.07, cuando: i * 0.08, gain: 0.03, filtro: 4000 }); this._cue('compra', null); break;
      case 'jornalSinPaga': for (let i = 0; i < 10; i++) this._tono({ x: 40, tipo: 'triangle', f: [i % 2 ? 1760 : 1568, i % 2 ? 1760 : 1568], dur: 0.07, cuando: i * 0.08, gain: 0.03, filtro: 4000 }); this._tono({ x: 40, tipo: 'square', f: [220, 140], dur: 0.5, cuando: 0.85, gain: 0.035, filtro: 900 }); break;
      case 'palabra': this._tono({ id, tipo: 'square', f: [1568, 1568], dur: 0.05, gain: 0.02, filtro: 3200 }); break;
      case 'palabraGrande': for (const [i, n] of [1047, 1319, 1760].entries()) this._tono({ id, tipo: 'square', f: [n, n], dur: i === 2 ? 0.18 : 0.06, cuando: i * 0.06, gain: 0.03, filtro: 3400 }); break;
      // impresora, casilleros, pollo de goma y almohadón pedorro: sintetizados (osciladores y ruido)
      case 'impresora': for (let i = 0; i < 4; i++) this._tono({ id, tipo: 'sawtooth', f: [180, 240], dur: 0.38, cuando: i * 0.62, gain: 0.05, filtro: 900, trino: 32 }); this.tocar('papel', { id, gain: NIVEL.papel * 0.5, rate: 0.8, cuando: 2.2 }); break;
      case 'atasco': for (let i = 0; i < 3; i++) this._tono({ id, tipo: 'square', f: [140, 90], dur: 0.12, cuando: i * 0.16, gain: 0.045, filtro: 700 }); this._tono({ id, tipo: 'square', f: [880, 880], dur: 0.09, cuando: 0.55, gain: 0.03 }); this._tono({ id, tipo: 'square', f: [880, 880], dur: 0.09, cuando: 0.75, gain: 0.03 }); break;
      case 'golpeImpresora': this.tocar('piedra', { id, gain: NIVEL.piedra * 0.6, rate: 1.4 }); this.tocar('plastico', { id, gain: NIVEL.plastico, rate: 0.8, cuando: 0.02 }); break;
      case 'casillero': this._tono({ id, tipo: 'square', f: [320, 250], dur: 0.07, gain: 0.04, filtro: 1500 }); this.tocar('plastico', { id, gain: NIVEL.plastico * 0.5, rate: 0.6, cuando: 0.03 }); break;
      case 'avalancha': for (let i = 0; i < 9; i++) this.tocar(i % 3 ? 'plastico' : 'caida', { id, gain: (i % 3 ? NIVEL.plastico * 0.45 : 0.35), rate: 0.7 + this.rnd() * 0.5, cuando: i * 0.07 }); break;
      case 'pollo': this._tono({ id, tipo: 'square', f: [1300, 2300, 1100], dur: 0.24, gain: 0.05, filtro: 3200, trino: 18 }); break;
      case 'pedo': this._tono({ id, tipo: 'sawtooth', f: [110, 70], dur: 0.75, gain: 0.12, filtro: 420, trino: 24 }); break;
      // desmayo y rescate: golpe de la cara contra el teclado y un tono que se cae; sirena de dos tonos ("IÚ IÚ"); silbato
      // del jefe (dos pitazos con trino); la camilla que se sube o se apoya; el choque contra una mesa
      case 'desmayo': this.tocar('caida', { id, gain: NIVEL.caida * 0.7, rate: 1.2 }); this.clic(id, 2.5);
        this._tono({ id, tipo: 'triangle', f: [620, 480, 160], dur: 0.7, cuando: 0.08, gain: 0.05, trino: 7 }); break;
      case 'sirena': for (let i = 0; i < 2; i++) { this._tono({ id, tipo: 'square', f: [960, 980], dur: 0.32, cuando: i * 0.7, gain: 0.03, filtro: 2400 });
        this._tono({ id, tipo: 'square', f: [760, 740], dur: 0.32, cuando: i * 0.7 + 0.35, gain: 0.03, filtro: 2400 }); } break;
      case 'silbato': for (let i = 0; i < 2; i++) this._tono({ x: this.scene?.boss?.x ?? W / 2, tipo: 'sine', f: [2900, 3100, 2800], dur: 0.28, cuando: i * 0.38, gain: 0.05, trino: 38 }); break;
      case 'barrer': { const xb = this._xWalker(id); this.tocar('papel', { x: xb, gain: NIVEL.papel * 0.45, rate: 0.55, dur: 0.3 }); this.tocar('papel', { x: xb, gain: NIVEL.papel * 0.35, rate: 0.62, dur: 0.25, cuando: 0.3 }); break; } // escobazos
      case 'camilla': this.tocar('plastico', { x: this._xWalker(id), gain: NIVEL.plastico * 0.6, rate: 0.7 }); break;
      case 'choque': this.tocar('caida', { x: this._xWalker(id), gain: NIVEL.caida }); this.tocar('plastico', { x: this._xWalker(id), gain: NIVEL.plastico * 0.7, rate: 0.6, cuando: 0.05 }); break;
      case 'apagon': this._apagon(true); break;
      case 'luz': this._apagon(false); break;
      case 'paignton': for (let i = 0; i < 5; i++) this.tocar('teclas', { id, offset: this.marcas[i % this.marcas.length] || 0, dur: 0.07, gain: NIVEL.teclas * 1.6, cuando: i * 0.11 }); break;
      case 'piedra': this.tocar('piedra', { id, gain: NIVEL.piedra }); this.tocar('plastico', { id, gain: NIVEL.plastico, cuando: 0.01 }); break;
      case 'teclado': this.tocar('tecladoNuevo', { id, gain: NIVEL.tecladoNuevo }); this.clic(id, 2); break;
      case 'levantarse': this._duck(this.tocar('hoo', { id, gain: NIVEL.hoo * 0.8, rate: 1.1, bus: 'voces' })); break;
      case 'resbalon': { const xw = id === 'jefe' ? x : this._xWalker(id); this.chirrido(xw); this.tocar('caida', { x: xw, gain: NIVEL.caida, cuando: 0.16 }); break; } // F12: también se resbala el jefe
      case 'aplauso': this.tocar('aplauso', { id, gain: NIVEL.aplauso }); break;
      case 'tirar': this.tocar('papel', { id, gain: NIVEL.papel }); break;
      case 'avionPega': this.tocar('papel', { id, gain: NIVEL.papel * 0.5, rate: 1.6, dur: 0.15 }); break;      // el avión le pega
      case 'avionSuper': this.tocar('papel', { id, gain: NIVEL.papel, rate: 0.7 }); // el súper sale: un fuuu que sube y baja, y otro en el primer loop
        this._tono({ id, tipo: 'sawtooth', f: [220, 520, 300], dur: 1.1, cuando: 0.05, gain: 0.03, filtro: 700, trino: 5 }); this._tono({ id, tipo: 'sawtooth', f: [260, 640, 240], dur: 1.0, cuando: 1.3, gain: 0.025, filtro: 800, trino: 5 }); break;
      case 'doblez': this.tocar('papel', { id, gain: NIVEL.papel * 0.6, rate: 1.25, dur: 0.3 }); break;         // un doblez más
      case 'giro': this.tocar('plastico', { id, gain: NIVEL.plastico * 0.35, rate: 1.7, dur: 0.09, varTono: 0.15 }); break; // clic del Rubik
      case 'rubikCae': this.tocar('plastico', { id, gain: NIVEL.plastico * 0.8, rate: 1.1 }); this.tocar('plastico', { id, gain: NIVEL.plastico * 0.4, rate: 1.4, cuando: 0.14 }); break;
      case 'bollo': this.tocar('bolloPega', { x: W / 2, gain: NIVEL.bolloPega }); break;
      case 'suspiro': this.tocar(this.rnd() < 0.5 ? 'suspiro1' : 'suspiro2', { id, gain: NIVEL.suspiro, bus: 'voces' }); break;
      case 'bostezo': this.tocar(this.bolsa.bostezo.sacar(), { id, gain: NIVEL.bostezo, bus: 'voces' }); break;
      // F7b: bostezo contagioso: los del usuario, en bolsa y con variación de tono (cada contagiado suena distinto)
      case 'bostezar': this.tocar(this.bolsa.bostezo.sacar(), { id, gain: NIVEL.bostezo * 2.2, rate: 0.85 + this.rnd() * 0.3, varTono: 0.08, bus: 'voces' }); break;
      case 'tos': this.tocar(this.bolsa.tos.sacar(), { id, gain: NIVEL.tos, varTono: 0.08, varVol: 0.2, bus: 'voces' }); break; // F7b
      case 'uhuh': { // en el descanso de la gritadera, más suave (la curva tiene que terminar en calma)
        const u = this.rnd() < 0.75, k = this.eventos?.activo('gritadera') ? 0.35 : 1;
        this._duck(this.tocar(u ? this.bolsa.uhuh.sacar() : 'hoo', { id, gain: (u ? NIVEL.uhuh : NIVEL.hoo) * k, rate: 0.95, bus: 'voces' })); break; }
      default: break; // gritadera_inicio/subida/pico/bajada/descanso y calma: la curva suena sola (paso)
    }
  }
  // Interacciones del usuario: banana, molestar, jefe.
  onInteraccion(tool, id) {
    const reg = { t: +this.t.toFixed(3), nombre: 'interaccion:' + tool, id }; this.registro.push(reg); if (!this.listo) return;
    this.tocados = reg.archivos = [];
    try { this._interaccion(tool, id); } finally { this.tocados = null; }
  }
  _interaccion(tool, id) {
    if (tool === 'banana') { this.tocar('mordida', { id, gain: NIVEL.mordida, cuando: 0.15 }); }
    else if (tool === 'molestar') { this.tocar('pinchazo', { id, gain: NIVEL.pinchazo }); this.tocar(this.bolsa.grito.sacar(), { id, gain: NIVEL.grito * 0.6, rate: 1.2, cuando: 0.1, bus: 'voces' }); }
    else if (tool === 'jefe') { this.tocar('carraspeo', { x: W / 2, gain: NIVEL.carraspeo, bus: 'voces' }); }
  }
  _xWalker(id) { const w = this.eventos?.walkers?.find(v => v.id === id); if (w?.barre || w?.recluta) return walkerPos(w, performance.now()).x; return w ? w.pts[w.pts.length - 1].x : this.xMono(id); } // el barrendero: donde está ahora
  _roncar(id, on) {
    const r = this.ronquidos.get(id);
    if (on && !r) this.ronquidos.set(id, this.tocar('ronquido', { id, gain: NIVEL.ronquido, loop: true, varTono: 0.08, bus: 'voces' }));
    if (!on && r) { r.g.gain.setTargetAtTime(0, this.t, 0.05); r.s.stop(this.t + 0.3); this.ronquidos.delete(id); }
  }
  _apagon(corte) {
    const z = this.zumbido, t = this.t;
    if (corte) {
      this.tocar('apagon', { x: 120, gain: NIVEL.apagon });
      z.s.playbackRate.setValueAtTime(1, t); z.s.playbackRate.linearRampToValueAtTime(0.35, t + 0.7);
      z.g.gain.setValueAtTime(z.g.gain.value, t); z.g.gain.linearRampToValueAtTime(0, t + 0.7);
    } else {
      this.tocar('luzClac', { x: 120, gain: NIVEL.luzClac }); this.tocar('luzFoco', { x: W / 2, gain: NIVEL.luzFoco, cuando: 0.08 });
      z.s.playbackRate.setValueAtTime(0.5, t); z.s.playbackRate.linearRampToValueAtTime(1, t + 0.9);
      z.g.gain.setValueAtTime(0, t); z.g.gain.linearRampToValueAtTime(0.35, t + 0.9);
    }
  }

  // Letras recién tecleadas (eventos del motor): clics sueltos de algunos monos de las filas de adelante.
  onLetras(evs) {
    if (!this.listo || !this.scene) return;
    let n = 0;
    for (const e of evs) {
      const s = this.scene.slots[e.monkeyId];
      if (e.forced) { this.clic(e.monkeyId, 1.4); continue; } // F11: el del Quijote se oye tecla por tecla
      if (s && s.k === 3 && this.rnd() < 0.3 && n < 3) { this.clic(e.monkeyId); n++; }
    }
  }

  // Cada cuadro (o paso de la simulación): camas que siguen al motor, gritones que siguen gritando, jefe caminando.
  paso(nowMs) {
    if (!this.listo) return;
    const dt = this.prevT == null ? 0 : Math.min(0.25, (nowMs - this.prevT) / 1000); this.prevT = nowMs;
    // tecleo: volumen ~ √(letras/s ÷ 100) y velocidad entre 0,8 y 1,25 (se actualiza 10 veces por segundo)
    if (nowMs - this.ultAuto >= 100) {
      this.ultAuto = nowMs;
      const r = this.engine.totalRate, k = Math.min(1.8, Math.sqrt(r / 100));
      this.tecleoObj = 0.9 * k;
      this.tecleo.g.gain.setTargetAtTime(this.tecleoObj * (this.t < this.duckHasta ? 0.3 : 1), this.t, 0.15);
      this.tecleo.s.playbackRate.setTargetAtTime(0.8 + 0.25 * Math.min(1.8, r / 100), this.t, 0.3);
      // ronquidos colgados (el mono ya no está dormido)
      for (const id of this.ronquidos.keys()) if (!this.eventos?.activos.some(i => i.name === 'dormido' && i.ids[0] === id)) this._roncar(id, false);
    }
    // gritadera: cada gritón vuelve a gritar ~0,7 veces por segundo → la cantidad de voces sigue a la curva, sin tope
    const g = this.eventos?.activo('gritadera');
    if (g && g.fase !== 'descanso') for (const id of g.set.keys()) if (this.rnd() < 0.7 * dt) this.grito(id, g.fase === 'pico' ? 1.1 : 1);
    // jefe: pasos en bucle mientras recorre el pasillo (más fuerte cuanto más cerca, k = 1..3)
    const boss = this.scene?.boss;
    if (boss && !this.pasosSrc) this.pasosSrc = this.tocar('pasos', { x: boss.x, gain: NIVEL.pasos * 0.5, loop: true, varVol: 0 });
    if (boss && this.pasosSrc) this.pasosSrc.g.gain.setTargetAtTime(NIVEL.pasos * boss.k / 3, this.t, 0.1);
    if (!boss && this.pasosSrc) { this.pasosSrc.g.gain.setTargetAtTime(0, this.t, 0.05); this.pasosSrc.s.stop(this.t + 0.3); this.pasosSrc = null; }
  }

  // Baja el tecleo (a 0,3, unos -10 dB) mientras dura la voz v, para que se entienda.
  _duck(v) {
    if (!v) return v;
    const d = v.s.buffer.duration / v.s.playbackRate.value;
    this.duckHasta = Math.max(this.duckHasta, this.t + d);
    this.tecleo.g.gain.setTargetAtTime(this.tecleoObj * 0.3, this.t, 0.04);
    return v;
  }

  setVol(v) { this.master.gain.setTargetAtTime(v, this.t, 0.03); }
}

// ---- Controles en la barra de abajo: activar sonido, silencio y volumen (se guardan en localStorage) ----
export class ControlesAudio {
  constructor(root, { onActivar, onMute, onVol, prefs }) {
    this.prefs = prefs;
    const box = document.createElement('div'); box.className = 'snd'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Sonido');
    this.bAct = document.createElement('button'); this.bAct.type = 'button'; this.bAct.className = 'snd-act';
    this.bMute = document.createElement('button'); this.bMute.type = 'button'; this.bMute.className = 'snd-mute';
    this.vol = document.createElement('input'); this.vol.type = 'range'; this.vol.min = 0; this.vol.max = 100; this.vol.step = 5;
    this.vol.className = 'snd-vol'; this.vol.setAttribute('aria-label', 'Volumen'); this.vol.value = Math.round(prefs.vol * 100);
    this.bAct.addEventListener('click', () => onActivar());
    this.bMute.addEventListener('click', () => { prefs.mute = !prefs.mute; saveAudioPrefs(prefs); onMute(prefs.mute); this.render(true); });
    this.vol.addEventListener('input', () => { prefs.vol = this.vol.value / 100; saveAudioPrefs(prefs); onVol(prefs.vol); });
    addEventListener('keydown', e => { if ((e.key === 'm' || e.key === 'M') && this.activo) this.bMute.click(); });
    box.append(this.bAct, this.bMute, this.vol); root.append(box);
    this.activo = false; this.render(false);
  }
  render(activo, cargando = false) {
    this.activo = activo;
    this.bAct.hidden = activo; this.bMute.hidden = !activo; this.vol.hidden = !activo;
    this.bAct.textContent = cargando ? 'Cargando sonido...' : '♪ Activar sonido';
    this.bMute.textContent = this.prefs.mute ? '♪ Sonido: no' : '♪ Sonido: sí';
    this.bMute.setAttribute('aria-pressed', String(!this.prefs.mute));
    this.bMute.title = 'Silenciar o volver a escuchar (tecla M)';
  }
}
