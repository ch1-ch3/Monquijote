// La tienda de la Granja (lectura en frío)
// (copia de captura_ley.mjs): capturas de la pizarra sin granja (la sala de siempre) y con granja (una partida de prueba
// propia, en un Chrome sin ventana: no toca la partida guardada de nadie). Además comprueba que, con granja, la
// pizarra y la tienda dicen el mismo tiempo esperado, y saca el mono del camino a mitad de pasos tras una compra.
//   URL=http://localhost:8139/ node tools/captura_ley.mjs entregables
import { abrirChrome } from './cdp.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
const DIR = process.argv[2] || 'entregables', URL = process.env.URL || 'http://localhost:8138/';
mkdirSync(DIR, { recursive: true });
const c = await abrirChrome({ port: 9473, w: 1366, h: 768, dpr: 2 });
const guardar = (n, b) => { writeFileSync(path.join(DIR, n), b); console.log('  ', n); };
const panel = async () => c.eval(`(() => { const b = document.querySelector('#panel-ley').getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height, scale: 1 }; })()`);
const listo = `(async () => { for (let i = 0; i < 100 && !window.RM; i++) await new Promise(r => setTimeout(r, 100));
  RM.eventos.auto = false; const { TIT } = await import('./js/titere_arte.js'); await TIT.cargado; return true; })()`;
const textos = () => c.eval(`(() => { const t = s => document.querySelector(s)?.textContent.trim();
  return { sale: t('#panel-ley [data-f=sale]'), cuenta: t('#panel-ley .ley-cuenta'), tienda: [...document.querySelectorAll('#leyTexto .fila')].map(f => f.textContent).find(x => x.startsWith('La línea entera')) }; })()`);
try {
  // 2) Con granja: una partida de prueba a mitad de camino. Se guarda desde una página sin la tienda (si no, la tienda
  // guarda su partida al salir y pisa la de prueba).
  await c.ir(URL + 'manifest.json', 800);
  await c.eval(`(async () => {
    const G = await import('/js/incremental/granja.js'), p = G.nuevaPartida();
    Object.assign(p.sec.plata.monos, { chimpance: 60, mandril: 8, capuchino: 6, macaco: 5 });
    p.sec.palabras.monos.aullador = 3; p.compras = { chimpance: 59, mandril: 8, capuchino: 6, macaco: 5, aullador: 3 };
    Object.assign(p, { capataz: 2, capCompras: 2, plata: 5e6, mejor: 7, t: 5400 }); p.hitos = [0, 60, 400, 900, 1800, 2500, 3600, 5000];
    localStorage.setItem('monkijote.incremental.v1', JSON.stringify({ p, diario: [], gags: {}, guardado: Date.now() }));
    const K = await import('/js/incremental/cartel.js'); for (const id of Object.keys(K.CARTELES)) K.marcarVisto(localStorage, id);
    return true; })()`);
  await c.ir(URL, 3000); await c.eval(listo);
  await c.eval(`RM.paneles.open('granja')`); await c.sleep(1200);
  const pg = async () => c.eval(`(() => { const b = document.querySelector('#panel-granja').getBoundingClientRect(); return { x: b.left, y: b.top, width: b.width, height: b.height, scale: 1 }; })()`);
  guardar('TIENDA_arriba.png', await c.captura(await pg()));
  for (let i = 1; i <= 4; i++) {
    await c.eval(`(() => { const b = document.querySelector('#panel-granja .panel-body'); b.scrollTop = ${i} * b.clientHeight * 0.9; })()`); await c.sleep(500);
    guardar('TIENDA_' + i + '.png', await c.captura(await pg()));
  }
  console.log('errores:', c.errores.slice(0, 5));
} finally { await c.cerrar(); }
