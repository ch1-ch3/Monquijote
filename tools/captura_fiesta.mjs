// La pizarrita de efectos y el jefe bailando en la fiesta (2026-12-13).  node tools/captura_fiesta.mjs carpeta
import { abrirChrome } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const dir = process.argv[2] || 'progreso', c = await abrirChrome({ port: 9471, w: 1366, h: 768 });
try {
  await c.ir((process.env.URL || 'http://localhost:8138/'), 3000);
  await c.eval(`(async () => { for (let i = 0; i < 100 && !window.RM?.granja?.sala?.p; i++) await new Promise(r => setTimeout(r, 100));
    document.querySelector('.panel-x')?.click(); const s = RM.granja.sala; s.p.inspiraHasta = s.p.t + 70; s.p.frenesiHasta = s.p.t + 25;
    s.armarFiesta(performance.now(), { forzar: true }); return true; })()`);
  for (const [i, ms] of [[0, 5200], [1, 900], [2, 900], [3, 900]]) { await c.sleep(ms); writeFileSync(`${dir}/fiesta_${i}.png`, await c.captura()); }
  console.log('ok', c.errores.slice(0, 3));
} finally { await c.cerrar(); }
