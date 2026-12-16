// Los que no teclean, en la sala (2026-12-13): 8 de cada especie sentados haciendo lo suyo.  node tools/captura_ociosos.mjs salida.png
import { abrirChrome } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const c = await abrirChrome({ port: 9472, w: 1366, h: 768 });
try {
  await c.ir((process.env.URL || 'http://localhost:8138/'), 3000);
  await c.eval(`(async () => { for (let i = 0; i < 100 && !window.RM?.granja?.sala?.p; i++) await new Promise(r => setTimeout(r, 100));
    document.querySelector('.panel-x')?.click(); const s = RM.granja.sala, p = s.p;
    Object.assign(p.sec.plata.monos, { chimpance: 20, capuchino: 8, macaco: 8 }); p.sec.palabras.monos.aullador = 8; p.sec.biblioteca.monos.orangutan = 8;
    s.sincronizar(p, performance.now(), false); RM.eventos.auto = false; return true; })()`);
  await c.sleep(14000);
  writeFileSync(process.argv[2], await c.captura());
  console.log('ok', c.errores.slice(0, 3));
} finally { await c.cerrar(); }
