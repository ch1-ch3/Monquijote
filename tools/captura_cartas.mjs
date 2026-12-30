// Las cartas del borrador, la apuesta de la fiesta y la carrera (2026-12-30), jugando de verdad con «reducir movimiento».
//   node tools/captura_cartas.mjs <cartas|apuesta> <carpeta> [ancho] [alto]     (con tools/serve.mjs andando)
import { abrirChrome } from './cdp.mjs';
import { writeFileSync } from 'node:fs';
const [caso = 'cartas', dir = 'progreso', w = 1366, h = 768] = process.argv.slice(2);
const c = await abrirChrome({ port: 9500 + Math.floor(Math.random() * 400), w: +w, h: +h });
const foto = async n => writeFileSync(`${dir}/${caso}_${w}_${n}.png`, await c.captura());
const URL0 = process.env.URL || 'http://localhost:8138/', limpia = `document.querySelectorAll('.cartel-fondo').forEach(x => x.remove());`;
try {
  await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await c.ir(URL0, 3000);
  await c.eval(`localStorage.setItem('monkijote.incremental.v1.carteles', JSON.stringify({ bienvenida: 1, reparto: 1, fiesta: 1, borrador: 1, edicion: 1 }))`);
  await c.eval(`(async () => { const { cargarLibro } = await import('/js/incremental/libro.js'); await cargarLibro(); for (let i = 0; i < 80 && !RM.granja?.tienda; i++) await new Promise(r => setTimeout(r, 100)); ${limpia} window.confirm = () => true;
    const T = RM.granja.tienda, G = T.G, q = G.nuevaPartida(), dia = 86400; Object.assign(q, { t: 13 * dia, tEd: 9 * dia, tBorr: 12.4 * dia, edicion: 2, renglon: 4, plata: 4e13, ganado: 2e13, linea: 8 * dia, maravillas: { molino: 1 }, gabinetes: 4, deco: ['planta', 'radio'],
      borradores: [.2, .5, .9, 1.6].map(d => ({ t: (9 + d * 1) * dia })), ediciones: [{ n: 1, t: 9 * dia, durac: 9 * dia, borradores: 9, renglones: 1, marcas: [.3, .8, 1.3, 2, 3.5, 4.6, 5.8, 7, 8.2].map(d => d * dia) }] });
    q.sec.plata.monos = { chimpance: 60, mandril: 20, macaco: 5, capuchino: 5 }; q.sec.palabras.monos = { aullador: 20, macaco: 3 }; T.cargarPartida(q); if (!RM.paneles.abierto) RM.paneles.open('granja'); })()`);
  await c.sleep(3500);
  if (caso === 'cartas') {
    await c.eval(`RM.granja.tienda.pestana('borrador')`); await c.sleep(400); await foto(1);
    await c.eval(`document.querySelector('#tirar').click()`); await c.sleep(3500); await foto(2);
    const of = await c.eval(`RM.granja.tienda.p.oferta.join()`);
    await c.eval(`RM.granja.tienda.guardar()`); await c.ir(URL0, 7500); console.log('misma oferta al recargar', of === await c.eval(`RM.granja.tienda.p.oferta.join()`));
    await c.eval(`document.querySelector('.cartas .mv-carta:nth-child(2)').click()`); await c.sleep(500); await foto(3);
    await c.eval(`document.querySelector('.cartas .entendido').click()`); await c.sleep(1200); await foto(4);
    await c.eval(`(() => { const p = RM.granja.tienda.p; p.carta = null; p.oferta = ['equipo', 'coro', 'contratos']; RM.granja.tienda.abrirCartas(); })()`); await c.sleep(900); await foto(5);
    await c.eval(`document.querySelector('.cartas .entendido').click()`); await c.sleep(400); await foto(6);
    await c.eval(`RM.granja.tienda.pestana('borrador')`); await c.sleep(300); await foto(7);
    console.log(await c.eval(`JSON.stringify({ carta: RM.granja.tienda.p.carta, oferta: RM.granja.tienda.p.oferta, n: RM.granja.tienda.p.cartasN, carrera: document.querySelector('#carrera').innerText })`));
  } else {
    const premio = `(() => { const s = RM.granja.sala; s._premio(s.p.pozo ? s.p : (RM.granja.tienda.G.armarPozo(s.p), s.p)); return s.p.pozo.monto; })()`, toca = q => c.eval(`document.querySelector('.granja-premio ${q}').click()`), espera = () => c.eval(`(async () => { for (let i = 0; i < 300 && !document.querySelector('.granja-premio .doble'); i++) await new Promise(r => setTimeout(r, 100)); })()`), suerte = x => c.eval(`(() => { const G = RM.granja.tienda.G; G.CONF.fiesta.doble.chance = ${x}; })()`);
    await c.eval(`RM.granja.sala.armarFiesta(performance.now(), { forzar: true }); RM.granja.sala.fiestaEn.fin = performance.now() + 500;`); await espera(); await c.sleep(1800); await foto(1);
    await suerte(1); await toca('.doble'); await c.sleep(700); await foto(2); await c.sleep(1900); await foto(3);
    await toca('.planto'); await c.sleep(600); await foto(4); await c.sleep(2600);
    await suerte(0); const antes = await c.eval(`RM.granja.tienda.p.plata`); console.log('pozo', await c.eval(premio)); await c.sleep(1500); await toca('.doble'); await c.sleep(2100); await foto(5); console.log('perder no saca ahorros', await c.eval(`RM.granja.tienda.p.plata`) > antes * 0.98); await c.sleep(3500);
    await c.eval(premio); await c.sleep(13500); await foto(6); await c.sleep(2500);   // sin tocar nada, se planta solo
    console.log(await c.eval(`JSON.stringify({ pozo: RM.granja.tienda.p.pozo, queda: !!document.querySelector('.granja-premio'), diario: [...document.querySelectorAll('#eventos li')].slice(0, 4).map(x => x.textContent) })`));
  }
  console.log('fps', await c.eval(`(async () => { let n = 0; const t = performance.now(); while (performance.now() - t < 4000) { await new Promise(requestAnimationFrame); n++; } return n / 4; })()`));
  console.log(caso, w, 'errores', JSON.stringify(c.errores.slice(0, 4)));
} finally { await c.cerrar(); }
