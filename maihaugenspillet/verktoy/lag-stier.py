# Lager stier.js: hvilke ruter (20 x 20 piksler) på hvert kart som ligger på en sti.
# Brukes når gutten går av seg selv fra det store kartet. Kjør fra mappen maihaugenspillet:
#   python3 verktoy/lag-stier.py      (trenger rsvg-convert og Pillow)
import re, subprocess, json, os
from PIL import Image
CELL, W, H, K = 20, 1600, 1100, 4
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
out = {}
for n in range(1, 10):
    k = f'kart{n}'
    src = open(k + '.svg', encoding='utf-8').read()
    roads = re.findall(r'<[a-z]+ [^>]*#dcbd84[^>]*/>', src)  # stier (strek) og plasser (fylt)
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}"><rect width="{W}" height="{H}" fill="#fff"/>'
    svg += ''.join(r.replace('#dcbd84', '#000') for r in roads) + '</svg>'
    open('/tmp/sti.svg', 'w').write(svg)
    subprocess.run(['rsvg-convert', '-w', str(W // K), '-h', str(H // K), '/tmp/sti.svg', '-o', '/tmp/sti.png'], check=True)
    im = Image.open('/tmp/sti.png').convert('L'); px = im.load(); s = CELL // K
    bits = []
    for cy in range(H // CELL):
        for cx in range(W // CELL):
            dark = sum(1 for y in range(cy * s, cy * s + s) for x in range(cx * s, cx * s + s) if px[x, y] < 128)
            bits.append('1' if dark >= s * s * 0.3 else '0')
    b = ''.join(bits)
    out[k] = ''.join('%x' % int(b[i:i + 4].ljust(4, '0'), 2) for i in range(0, len(b), 4))
    print(k, len(roads), 'stier,', b.count('1'), 'ruter på sti')
open('stier.js', 'w').write('// Lages av verktoy/lag-stier.py. Hver kart: heksadesimal, én bit per rute (80 x 55), 1 = sti.\nwindow.STIER = ' + json.dumps(out) + ';\n')
