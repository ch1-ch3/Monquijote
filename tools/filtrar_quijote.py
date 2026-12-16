# Las palabras del Quijote que se siguen usando hoy (2026-12-16, pedido del usuario: «hay palabras que no las conozco»).
# Lee el texto de Gutenberg (eBook #2000) y deja las que acepta el corrector de LibreOffice (RLA-ES, es_ES o es_AR;
# triple licencia GPL/LGPL/MPL, se usa solo como filtro: no se copia nada de él al juego).
#   pip install spylls
#   python tools/filtrar_quijote.py pg2000.txt carpeta_con_es_ES_y_es_AR salida.txt
# Una palabra queda si la acepta tal cual o sin tildes (el texto usa tildes de la época: «fué», «á»). Salen en mayúsculas
# y sin tildes (Ñ queda), como las usa el juego. Con ≥4 letras.
import re, sys, unicodedata
from spylls.hunspell import Dictionary

texto, carpeta, salida = sys.argv[1:4]
t = open(texto, encoding='utf-8').read()
t = t[t.index('\n', t.index('*** START OF')):t.index('*** END OF')]
def sin_tildes(s):
    s = s.replace('ñ', '\x01').replace('Ñ', '\x02')
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')
    return s.replace('\x01', 'ñ').replace('\x02', 'Ñ')
formas = {}
for w in re.findall(r'[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+', t):
    w2 = w.lower()              # en minúscula (los nombres propios no los acepta el corrector: quedan afuera)
    clave = sin_tildes(w2).upper()
    if len(clave) >= 4: formas.setdefault(clave, set()).add(w2)
dics = [Dictionary.from_files(f'{carpeta}/{n}') for n in ('es_ES', 'es_AR')]
ok = lambda w: any(d.lookup(w) for d in dics)
vivas = []
for i, (clave, fs) in enumerate(sorted(formas.items())):
    if any(ok(f) or ok(sin_tildes(f)) for f in fs): vivas.append(clave)
    if i % 2000 == 0: print(i, len(formas), len(vivas), flush=True)
open(salida, 'w', encoding='utf-8').write('\n'.join(vivas) + '\n')
print('quedan', len(vivas), 'de', len(formas))
