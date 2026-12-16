// Empezar de cero (2026-12-16): la tele se apaga y, mientras los monos se van, no sale ni una letra nueva hasta que
// se sienta el chimpancé de la partida nueva. Mide y saca capturas.   node tools/captura_reinicio.mjs [carpeta]
import { abrirChrome } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const dir = process.argv[2] || 'progreso', c = await abrirChrome({ port: 9472, w: 1366, h: 768 });
try {
  await c.ir((process.env.URL || 'http://localhost:8138/'), 3000);
  await c.eval(`(async () => { for (let i = 0; i < 100 && !window.RM?.granja?.sala?.p; i++) await new Promise(r => setTimeout(r, 100));
    const T = RM.granja.tienda, q = T.p; q.sec.plata.monos.chimpance = 60; q.sec.plata.monos.mandril = 10; q.sec.plata.monos.capuchino = 10; T.cargarPartida(q);
    for (let i = 0; i < 120 && RM.granja.sala.estado().sentados < 80; i++) await new Promise(r => setTimeout(r, 250));
    await new Promise(r => setTimeout(r, 3000)); return RM.granja.sala.estado(); })()`).then(e => console.log('antes', JSON.stringify(e)));
  writeFileSync(`${dir}/reinicio_0.png`, await c.captura());
  await c.eval(`(() => { window.confirm = () => true; window._t0 = performance.now(); window._c0 = RM.engine.count; window._fila = [];
    const S = RM.granja.sala, E = RM.engine;
    window._iv = setInterval(() => { const e = S.estado(), t = Math.round(performance.now() - _t0);
      const salenTecl = S.lug.filter((L, id) => L.estado === 'sale' && !E.monkeys[id].mods.some(x => x.rateMul === 0)).length;
      _fila.push({ t, sentados: e.sentados, saliendo: e.saliendo, caminando: e.caminando, salenTecl, letras: E.count - _c0, corte: RM.screen.corte }); }, 250);
    document.getElementById('borrarPartida').click(); return true; })()`);
  for (const [i, ms] of [[1, 250], [2, 700], [3, 1600], [4, 3000]]) { await c.sleep(ms); writeFileSync(`${dir}/reinicio_${i}.png`, await c.captura()); }
  await c.sleep(6000);
  const f = await c.eval(`(() => { clearInterval(_iv); return JSON.stringify(_fila.filter((x, i) => i % 4 === 0)); })()`);
  console.log(f.replace(/},/g, '},\n')); console.log('errores', c.errores.slice(0, 3));
} finally { await c.cerrar(); }
