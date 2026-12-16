// La banana dorada nueva (2026-12-16) y las capas: con el panel de la granja abierto, la banana queda debajo.
//   node tools/captura_dorada.mjs carpeta
import { abrirChrome } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const dir = process.argv[2] || 'progreso', c = await abrirChrome({ port: 9473, w: 1366, h: 768 });
try {
  await c.ir((process.env.URL || 'http://localhost:8138/'), 3000);
  const r = await c.eval(`(async () => { for (let i = 0; i < 100 && !window.RM?.granja?.sala?.p; i++) await new Promise(r => setTimeout(r, 100));
    const s = RM.granja.sala; Object.assign(s.p.sec.plata.monos, { chimpance: 60 }); s.sincronizar(s.p, performance.now(), false);
    let id = null; for (let k = 0; k < 40 && id == null; k++) { s.dor?.el.remove(); s.dor = null;
      id = s.ponerDorada(); const b = s.dor?.el.getBoundingClientRect(); if (!b || b.right < 980) { id = null; } }
    return id; })()`);
  await c.sleep(1200); writeFileSync(`${dir}/dorada_abierto.png`, await c.captura());
  await c.eval(`document.querySelector('.panel-x')?.click()`); await c.sleep(800);
  writeFileSync(`${dir}/dorada_cerrado.png`, await c.captura());
  console.log('ok', r, c.errores.slice(0, 3));
} finally { await c.cerrar(); }
