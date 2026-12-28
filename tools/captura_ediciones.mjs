// Las ediciones (2026-12-28): saca capturas de publicar, de la ceremonia, del vuelo y del final, con «reducir movimiento».
//   node tools/captura_ediciones.mjs <publicar|final|vuelo|estante|juego> <carpeta> [ancho] [alto]     (con tools/serve.mjs andando)
import { abrirChrome } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const [caso = 'publicar', dir = 'progreso', w = 1366, h = 768] = process.argv.slice(2);
const c = await abrirChrome({ port: 9500 + Math.floor(Math.random() * 400), w: +w, h: +h });
const foto = async n => writeFileSync(`${dir}/${caso}_${w}_${n}.png`, await c.captura());
const URL0 = process.env.URL || 'http://localhost:8138/';
const ARMA = `const G = T.G, q = G.nuevaPartida(); Object.assign(q, { t: 9e5, plata: 1e7, mejor: 24, linea: 8e5, renglon: 1, lista: true, gabinetes: 4, deco: ['planta', 'radio'], borradores: Array(14).fill({}) });
  q.sec.plata.monos = { chimpance: 60, mandril: 20, macaco: 5, capuchino: 5 }; q.sec.palabras.monos = { aullador: 20, macaco: 3 };`;
try {
  await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await c.ir(URL0 + (caso === 'juego' ? 'juego.html' : ''), 3000);
  await c.eval(`localStorage.setItem('monkijote.incremental.v1.carteles', JSON.stringify({ bienvenida: 1, reparto: 1, fiesta: 1, borrador: 1, edicion: 1 }))`);
  const limpia = `document.querySelectorAll('.cartel-fondo').forEach(x => x.remove());`;
  if (caso === 'juego') { await foto(1); console.log(await c.eval(`document.body.innerText.slice(0, 700)`)); }
  else {
    await c.eval(`(async () => { const { cargarLibro } = await import('/js/incremental/libro.js'); await cargarLibro(); for (let i = 0; i < 80 && !RM.granja?.tienda; i++) await new Promise(r => setTimeout(r, 100)); ${limpia}
      const T = RM.granja.tienda; ${ARMA}
      if (${caso !== 'publicar'}) Object.assign(q, { edicion: ${caso === 'final' ? 6 : 3}, renglon: ${caso === 'final' ? 95110 : 30}, lista: ${caso === 'final'}, mejor: 0, maravillas: { cabeza: 1, molino: 1, clavileno: 1, balsamo: 1, retablo: 1 }, ediciones: [[1, 5200], [6, 21600], [36, 64000], [480, 180000], [45700, 590000]].slice(0, ${caso === 'final' ? 5 : 2}).map(([renglones, durac], i) => ({ n: i + 1, renglones, durac, borradores: 3 })) });
      T.cargarPartida(q); if (!RM.paneles.abierto) RM.paneles.open('granja'); })()`);
    await c.sleep(5000); await foto(0);
    if (caso === 'estante') { // una partida guardada con libros: se recarga la página, y se toca el estante
      await c.eval(`RM.granja.tienda.guardar()`); await c.ir(URL0, 6000); await c.eval(limpia); await foto(1);
      await c.eval(`{ const b = document.querySelector('.estante-libros'), r = b.getBoundingClientRect(); b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: r.left + r.width / 2, clientY: r.top + r.height / 4 })); }`); await c.sleep(900); await foto(2);
      console.log(await c.eval(`document.querySelector('.mis-libros')?.innerText + ' | ' + document.querySelector('.estante-libros').title`));
    } else if (caso === 'vuelo') {
      await c.eval(`${limpia} document.querySelector('.mv-clavileno').click()`); for (const [i, ms] of [[1, 900], [2, 900], [3, 900], [4, 1300]]) { await c.sleep(ms); await foto(i); }
      await c.eval(`${limpia} RM.granja.sala.maravillas.imprimir(31, 'cuando cayó, y así con el tiempo')`); await c.sleep(600); await foto(5);
      await c.eval(`${limpia} document.querySelector('.mv-clavileno').click()`); await c.sleep(900); await foto(6);
      console.log('fps', await c.eval(`(async () => { let n = 0; const t = performance.now(); while (performance.now() - t < 5000) { await new Promise(requestAnimationFrame); n++; } return n / 5; })()`));
    } else {
      await c.eval(`${limpia} RM.granja.tienda.abrirPublicar(); document.querySelector('[data-m=retablo]')?.click()`); await c.sleep(900); await foto(1);
      await c.eval(`document.querySelector('.cartel-fondo .entendido')?.click()`);
      for (const [i, ms] of [[2, 1500], [3, 2000], [4, 1500], [5, 3500]]) { await c.sleep(ms); await foto(i); }
      await c.eval(`document.querySelector('.ceremonia .seguir')?.click()`); await c.sleep(1500); await foto(6); await c.sleep(2500); await foto(7);
      await c.eval(`document.querySelector('.ceremonia .seguir')?.click()`); await c.sleep(2500); await foto(8);
      console.log(await c.eval(`JSON.stringify({ edicion: RM.granja.tienda.p.edicion, completo: RM.granja.tienda.p.completo, ceremonia: !!document.querySelector('.ceremonia'), clase: document.getElementById('stage').className, panel: RM.paneles.abierto })`));
      // el libro llega al estante y, en el final, el jefe lo hojea y deja las hojas
      if (caso === 'final') { const r = await c.eval(`(async () => { for (let i = 0; i < 600 && RM.granja.sala.jefe.visita?.kind !== 'libro'; i++) { document.querySelectorAll('.cartel-fondo').forEach(x => x.remove()); await new Promise(r => setTimeout(r, 100)); } return RM.granja.sala.jefe.visita?.kind; })()`); console.log('jefe', r);
        for (let i = 9; i < 24; i++) { await c.sleep(1000); await foto(i); } }
    }
  }
  console.log(caso, w, 'errores', JSON.stringify(c.errores.slice(0, 4)));
} finally { await c.cerrar(); }
