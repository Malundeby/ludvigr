# Lager de nye kartene i 3 x 3: Nissens verksted (kart8) og de snødekte plassholderne
# Barnas gård (kart6), Julemarkedet (kart7) og OL-parken (kart9).
# Samme stil som de andre kartene: ujevne flekker, gresstuster, stier, stein, trær og hus sett ovenfra.
# Kjør fra mappen maihaugenspillet: python3 verktoy/lag-nye-kart.py
# Etterpå: python3 verktoy/lag-stier.py og sh verktoy/lag-kartbilder.sh
import math, os, random
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
W, H = 1600, 1100
STI, KANT = '#dcbd84', '#b8925a'


def blob(cx, cy, r, rnd, n=12, j=0.25):
    pts = []
    for i in range(n):
        a = i / n * 2 * math.pi
        rr = r * (1 + rnd.uniform(-j, j))
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr * rnd.uniform(.75, 1)))
    d = f'M{pts[0][0]:.0f} {pts[0][1]:.0f} '
    for i in range(n):
        p0, p1 = pts[i], pts[(i + 1) % n]
        mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
        d += f'Q{p0[0]:.0f} {p0[1]:.0f} {mx:.0f} {my:.0f} '
    return d + 'Z'


class Kart:
    def __init__(self, seed, snow):
        self.r = random.Random(seed); self.snow = snow; self.out = []; self.rects = []
        bg = '#eef3fb' if snow else '#86c45e'
        self.out.append(f'<rect width="{W}" height="{H}" fill="{bg}"/>')
        cols = ['#ffffff', '#e2eaf7', '#f6f9ff'] if snow else ['#93cc69', '#7cb955', '#8ac35f']
        for i in range(18):
            self.out.append(f'<ellipse cx="{self.r.uniform(0, W):.0f}" cy="{self.r.uniform(0, H):.0f}" rx="{self.r.uniform(80, 210):.0f}" ry="{self.r.uniform(50, 140):.0f}" fill="{self.r.choice(cols)}" opacity=".7"/>')
        tc = ['#c9d6ea', '#d7e1f0'] if snow else ['#4f8a33', '#5f9b3c', '#6fae47']
        for i in range(260):
            x, y = self.r.uniform(0, W), self.r.uniform(0, H)
            self.out.append(f'<path d="M{x:.0f} {y:.0f} L{x - 2:.0f} {y - 9:.0f} M{x + 5:.0f} {y:.0f} L{x + 5:.0f} {y - 12:.0f} M{x + 10:.0f} {y:.0f} L{x + 13:.0f} {y - 9:.0f}" stroke="{self.r.choice(tc)}" stroke-width="2.4" stroke-linecap="round"/>')

    def path(self, d, w=46):
        self.out.append(f'<path d="{d}" fill="none" stroke="{KANT}" stroke-width="{w + 6}" stroke-linecap="round" stroke-linejoin="round"/>')
        self.paths = getattr(self, 'paths', []) + [(d, w)]

    def plaza(self, cx, cy, r):
        self.out.append(f'<circle cx="{cx}" cy="{cy}" r="{r + 3}" fill="{KANT}"/>')
        self.plazas = getattr(self, 'plazas', []) + [(cx, cy, r)]

    def finish_paths(self):
        for d, w in getattr(self, 'paths', []):
            self.out.append(f'<path d="{d}" fill="none" stroke="{STI}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')
        for cx, cy, r in getattr(self, 'plazas', []):
            self.out.append(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{STI}"/>')
        # småstein i grusen
        for d, w in getattr(self, 'paths', []):
            pass
        if self.snow:
            # snø over stiene
            g = '<g opacity=".55">'
            for d, w in getattr(self, 'paths', []):
                g += f'<path d="{d}" fill="none" stroke="#ffffff" stroke-width="{w - 10}" stroke-linecap="round" stroke-linejoin="round"/>'
            for cx, cy, r in getattr(self, 'plazas', []):
                g += f'<circle cx="{cx}" cy="{cy}" r="{r - 8}" fill="#ffffff"/>'
            self.out.append(g + '</g>')

    def stone(self, x, y, s):
        d = blob(x, y, s, self.r, 10, .3)
        self.out.append(f'<path d="{blob(x + 4, y + 5, s, self.r, 10, .3)}" fill="#000" opacity=".15"/><path d="{d}" fill="#9aa1a8" stroke="#6d747b" stroke-width="2"/>')
        if self.snow:
            self.out.append(f'<ellipse cx="{x - s * .2:.0f}" cy="{y - s * .3:.0f}" rx="{s * .6:.0f}" ry="{s * .35:.0f}" fill="#fff"/>')

    def spruce(self, x, y, r, block=True):
        self.out.append(f'<circle cx="{x + 6}" cy="{y + 8}" r="{r}" fill="#000" opacity=".15"/>')
        for k, col in enumerate(['#2f6b3a', '#3f8a46'] if not self.snow else ['#2f5d46', '#3b7357']):
            rr = r * (1 - k * .38); pts = []
            for i in range(16):
                a = i / 16 * 2 * math.pi; q = rr if i % 2 == 0 else rr * .72
                pts.append(f'{x + math.cos(a) * q:.0f},{y + math.sin(a) * q:.0f}')
            self.out.append(f'<polygon points="{" ".join(pts)}" fill="{col}" stroke="#1f4a2a" stroke-width="1.5"/>')
        if self.snow:
            for i in range(5):
                a = self.r.uniform(0, 6.28); q = self.r.uniform(0, r * .7)
                self.out.append(f'<circle cx="{x + math.cos(a) * q:.0f}" cy="{y + math.sin(a) * q:.0f}" r="{self.r.uniform(r * .15, r * .28):.0f}" fill="#fff" opacity=".9"/>')
        if block:
            s = r * .55; self.rects.append([round(x - s), round(y - s), round(2 * s), round(2 * s)])

    def tree(self, x, y, r, block=True):
        self.out.append(f'<circle cx="{x + 6}" cy="{y + 8}" r="{r}" fill="#000" opacity=".16"/><circle cx="{x}" cy="{y}" r="{r}" fill="#3f8a3a"/><circle cx="{x - r * .3:.0f}" cy="{y - r * .3:.0f}" r="{r * .55:.0f}" fill="#56a24c"/>')
        if block:
            s = r * .55; self.rects.append([round(x - s), round(y - s), round(2 * s), round(2 * s)])

    def house(self, x, y, w, h, roof, wall, door='#4a2e1d', snowroof=False, windows=True, extra='', chimney=True, block=True):
        fw = round(h * .34); ry = h - fw
        roofT, roofB = roof
        if snowroof: roofT, roofB = '#ffffff', '#e3eaf6'
        s = f'<g transform="translate({x} {y})"><rect x="7" y="9" width="{w}" height="{h}" rx="4" fill="#000" opacity=".2"/>'
        s += f'<rect x="1" y="{ry}" width="{w - 2}" height="{fw}" fill="{wall}" stroke="#3e2c1c" stroke-width="2.5"/>'
        for xx in range(6, w - 4, 6):
            s += f'<line x1="{xx}" y1="{ry + 2}" x2="{xx}" y2="{h - 1}" stroke="#3e2c1c" stroke-width=".9" opacity=".25"/>'
        if windows:
            n = max(1, (w - 30) // 34)
            for i in range(n):
                wx = 12 + i * (w - 24) / n
                if abs(wx + 6 - w / 2) < 18: continue
                s += f'<rect x="{wx:.1f}" y="{ry + fw / 2 - 6:.1f}" width="12" height="11" rx="1.5" fill="#ffe38a" stroke="#7a5a34" stroke-width="2.2"/><line x1="{wx + 6:.1f}" y1="{ry + fw / 2 - 6:.1f}" x2="{wx + 6:.1f}" y2="{ry + fw / 2 + 5:.1f}" stroke="#7a5a34" stroke-width="1.6"/>'
        if door:
            s += f'<rect x="{w / 2 - 9:.1f}" y="{ry + 4}" width="18" height="{fw - 4}" rx="2" fill="{door}" stroke="#2a1a10" stroke-width="1.5"/><circle cx="{w / 2 + 5:.1f}" cy="{ry + fw / 2 + 2:.1f}" r="1.4" fill="#ffcf2e"/>'
        mid = ry / 2
        s += f'<rect x="-4" y="-3" width="{w + 8}" height="{mid + 3}" fill="{roofT}" stroke="#3a2a22" stroke-width="2"/><rect x="-4" y="{mid}" width="{w + 8}" height="{ry - mid + 1}" fill="{roofB}" stroke="#3a2a22" stroke-width="2"/>'
        for yy in range(int(-3 + 6), int(ry), 6):
            s += f'<line x1="-3" y1="{yy}" x2="{w + 3}" y2="{yy}" stroke="#000" stroke-width="1" opacity=".12"/>'
        s += f'<line x1="-4" y1="{mid}" x2="{w + 4}" y2="{mid}" stroke="#3a2a22" stroke-width="3.5"/>'
        if chimney:
            s += f'<rect x="{w * .7:.0f}" y="{mid - 14:.0f}" width="12" height="13" fill="#8a8a86" stroke="#4b4b49" stroke-width="1.8"/>'
        s += extra + '</g>'
        self.out.append(s)
        if block:
            self.rects.append([x, y, w, h])

    def sign(self, x, y, text, size=40):
        w = len(text) * size * .62 + 40
        self.out.append(f'<g transform="translate({x} {y})"><rect x="-6" y="40" width="12" height="60" fill="#6b4a2a"/><rect x="{-w / 2 + 6}" y="6" width="{w}" height="{size + 24}" rx="10" fill="#000" opacity=".2"/><rect x="{-w / 2}" y="0" width="{w}" height="{size + 24}" rx="10" fill="#7a4a2a" stroke="#4d2d18" stroke-width="5"/>'
                        f'<text x="0" y="{size * .8 + 12}" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="{size}" fill="#fff">{text}</text></g>')

    def svg(self):
        return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">\n' + '\n'.join(self.out) + '\n</svg>\n'


def scatter(k, n, avoid, trees=True):
    for i in range(n):
        for _ in range(40):
            x, y = k.r.uniform(40, W - 40), k.r.uniform(40, H - 40)
            if all(not (ax - 30 < x < ax + aw + 30 and ay - 30 < y < ay + ah + 30) for ax, ay, aw, ah in avoid):
                break
        else:
            continue
        if trees:
            (k.spruce if k.snow or k.r.random() < .65 else k.tree)(round(x), round(y), round(k.r.uniform(22, 36)))
        avoid.append([x - 30, y - 30, 60, 60])


def path_boxes(pts, w=60):
    # grove bokser langs en sti, så trær ikke havner på stien
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(math.hypot(x1 - x0, y1 - y0) / 30) + 1
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            out.append([x - w / 2, y - w / 2, w, w])
    return out


# ---------- Nissens verksted (kart8) ----------
k = Kart(8, False)
cx, cy = 800, 600
k.path(f'M-30 360 C200 365 420 420 560 470 C640 500 720 560 {cx} {cy}')
k.path(f'M1630 360 C1400 365 1180 420 1040 470 C960 500 880 560 {cx} {cy}')
k.path(f'M800 -30 C800 120 800 300 {cx} {cy}')
k.path(f'M{cx} {cy} C800 760 800 950 800 1130')
k.path('M510 400 C520 430 540 450 560 470')
k.path('M1100 380 C1080 420 1060 450 1040 470')
k.plaza(cx, cy, 120)
k.finish_paths()
avoid = path_boxes([(-30, 360), (560, 470), (800, 600), (1040, 470), (1630, 360)]) + path_boxes([(800, -30), (800, 1130)]) + [[640, 440, 320, 320]]
# Sledeverkstedet: stor rød bygning med store dører
slede = [330, 170, 360, 220]
k.house(330, 170, 360, 220, ('#5b5f68', '#43464d'), '#a8322a', door=None, chimney=True,
        extra='<rect x="140" y="146" width="80" height="72" rx="4" fill="#5a3418" stroke="#2a1a10" stroke-width="3"/><line x1="180" y1="146" x2="180" y2="218" stroke="#2a1a10" stroke-width="3"/>'
              '<path d="M140 146 L180 218 M220 146 L180 218" stroke="#8a5a2a" stroke-width="4"/>'
              '<rect x="96" y="96" width="168" height="40" rx="8" fill="#f4efe2" stroke="#3e2c1c" stroke-width="3"/><text x="180" y="124" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="22" fill="#a8322a">SLEDEVERKSTED</text>')
# Energisenteret: hus med lyn på taket og en energimåler på veggen
ener = [960, 170, 280, 200]
k.house(960, 170, 280, 200, ('#2f5d8a', '#24486b'), '#f2d16b', door='#3e2c1c', chimney=False,
        extra='<path d="M150 4 L104 70 L136 70 L118 124 L180 50 L148 50 L166 4 Z" fill="#ffcf2e" stroke="#7a5a10" stroke-width="4" stroke-linejoin="round"/>'
              '<rect x="196" y="140" width="64" height="44" rx="6" fill="#121736" stroke="#3e2c1c" stroke-width="3"/><rect x="204" y="166" width="10" height="12" fill="#7ee081"/><rect x="218" y="158" width="10" height="20" fill="#7ee081"/><rect x="232" y="150" width="10" height="28" fill="#ffcf2e"/><rect x="246" y="146" width="8" height="32" fill="#ff5a5a" opacity=".5"/>'
              '<rect x="20" y="140" width="80" height="40" rx="6" fill="#f4efe2" stroke="#3e2c1c" stroke-width="3"/><text x="60" y="167" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="18" fill="#121736">ENERGI</text>')
# små nissehus og stabbur
k.house(120, 640, 150, 100, ('#b4432f', '#8e2f20'), '#7a5a34')
k.house(1320, 650, 160, 104, ('#b4432f', '#8e2f20'), '#8b6a3e')
k.house(170, 880, 120, 90, ('#6d5136', '#55402a'), '#8b6a3e', chimney=False)
k.house(1340, 880, 130, 90, ('#4b5361', '#3a404b'), '#c0503a')
# juletre midt på plassen
k.out.append(f'<circle cx="{cx + 8}" cy="{cy + 10}" r="46" fill="#000" opacity=".2"/>')
k.spruce(cx, cy, 44, block=True)
for i in range(10):
    a = i / 10 * 6.28
    k.out.append(f'<circle cx="{cx + math.cos(a) * 30:.0f}" cy="{cy + math.sin(a) * 30:.0f}" r="5" fill="{["#ffcf2e", "#e0453a", "#8fd3ff"][i % 3]}" stroke="#fff" stroke-width="1"/>')
k.out.append(f'<polygon points="{cx},{cy - 14} {cx + 4},{cy - 4} {cx + 14},{cy - 4} {cx + 6},{cy + 3} {cx + 9},{cy + 13} {cx},{cy + 7} {cx - 9},{cy + 13} {cx - 6},{cy + 3} {cx - 14},{cy - 4} {cx - 4},{cy - 4}" fill="#ffe36b" stroke="#a07c1c" stroke-width="1.5"/>')
for s in [(250, 520, 16), (1150, 580, 14), (620, 860, 18), (980, 900, 15), (1480, 520, 13), (470, 1000, 12)]:
    k.stone(*s)
scatter(k, 34, avoid + [slede, ener, [100, 620, 190, 140], [1300, 630, 200, 144], [150, 860, 160, 130], [1320, 860, 170, 130]])
# Snøborgen (Snøballkrigen): mur av snøblokker, en haug med snøballer og tre blinker. Lagt til etter trærne,
# så trærne står der de alltid har stått. Egen liten sti bort til plassen.
fort = [340, 720, 210, 100]
k.out.append(f'<path d="M545 778 C600 772 650 735 702 682" fill="none" stroke="{KANT}" stroke-width="40" stroke-linecap="round"/>'
             f'<path d="M545 778 C600 772 650 735 702 682" fill="none" stroke="{STI}" stroke-width="34" stroke-linecap="round"/>')
g = '<g>'
g += '<ellipse cx="447" cy="778" rx="112" ry="52" fill="#000" opacity=".12"/>'
for bx, by, bw, bh in [(356, 734, 40, 24), (398, 728, 40, 24), (440, 726, 40, 24), (482, 728, 40, 24), (520, 734, 30, 24),
                       (352, 760, 24, 34), (528, 760, 24, 34), (352, 796, 24, 22), (528, 796, 24, 22)]:
    g += f'<rect x="{bx + 3}" y="{by + 4}" width="{bw}" height="{bh}" rx="7" fill="#9fb3cc" opacity=".6"/><rect x="{bx}" y="{by}" width="{bw}" height="{bh}" rx="7" fill="#fbfdff" stroke="#9db4d3" stroke-width="2.5"/>'
for i, (sx, sy) in enumerate([(430, 784), (446, 784), (462, 784), (438, 772), (454, 772), (446, 761)]):
    g += f'<circle cx="{sx + 1}" cy="{sy + 2}" r="8" fill="#8ea6c4" opacity=".5"/><circle cx="{sx}" cy="{sy}" r="8" fill="#fbfdff" stroke="#8ea6c4" stroke-width="1.8"/>'
for tx, ty in [(382, 694), (447, 684), (512, 694)]:
    g += f'<rect x="{tx - 3}" y="{ty}" width="6" height="22" fill="#6b4a2a"/><circle cx="{tx + 2}" cy="{ty + 3}" r="15" fill="#000" opacity=".15"/>'
    g += f'<circle cx="{tx}" cy="{ty}" r="15" fill="#e0453a" stroke="#6b2f22" stroke-width="2"/><circle cx="{tx}" cy="{ty}" r="10" fill="#fbfdff"/><circle cx="{tx}" cy="{ty}" r="5.5" fill="#e0453a"/>'
g += '<rect x="372" y="808" width="150" height="26" rx="6" fill="#f4efe2" stroke="#3e2c1c" stroke-width="2.5"/><text x="447" y="827" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="15" fill="#2f6fd6">SNØBALLKRIGEN</text>'
k.out.append(g + '</g>')
k.rects.append(fort)
open('kart8.svg', 'w').write(k.svg())
print('kart8', len(k.rects), 'hindringer')
R8 = k.rects


def placeholder(name, seed, paths, center, title, decor):
    k = Kart(seed, True)
    for d in paths:
        k.path(d)
    k.plaza(center[0], center[1], 90)
    k.finish_paths()
    decor(k)
    k.sign(center[0], center[1] - 230, title, 44)
    k.sign(center[0] + 260, center[1] + 110, 'ÅPNER SNART', 40)
    return k


def boxes_for(paths_pts):
    out = []
    for p in paths_pts: out += path_boxes(p)
    return out


# ---------- Barnas gård (kart6), plassholder ----------
def d6(k):
    k.house(240, 230, 220, 140, ('#8e2f20', '#6e2418'), '#b5523b', snowroof=True)
    for x in range(1020, 1400, 50):
        k.out.append(f'<rect x="{x}" y="760" width="8" height="40" fill="#8a5a2a"/>')
    k.out.append('<rect x="1020" y="770" width="390" height="6" fill="#a77a4a"/><rect x="1020" y="786" width="390" height="6" fill="#a77a4a"/>')
    k.rects.append([1016, 756, 400, 44])
    scatter(k, 30, boxes_for([[(-30, 560), (800, 560), (1630, 560)], [(800, 560), (800, 1130)]]) + [[220, 210, 260, 180], [1000, 740, 430, 80], [600, 260, 400, 140], [620, 640, 360, 200]])
k6 = placeholder('kart6', 6, ['M-30 560 C200 560 600 560 800 560', 'M800 560 C1000 560 1400 560 1630 560', 'M800 560 C800 760 800 950 800 1130'], (800, 560), 'BARNAS GÅRD', d6)
open('kart6.svg', 'w').write(k6.svg()); R6 = k6.rects


# ---------- Julemarkedet (kart7), plassholder ----------
def d7(k):
    for i, x in enumerate(range(380, 1200, 170)):
        k.house(x, 820, 120, 80, (['#e0453a', '#2f6b3a', '#e0453a', '#2f5d8a', '#e0453a'][i % 5], '#a8322a'), '#f4efe2', snowroof=True, chimney=False)
    scatter(k, 26, boxes_for([[(-30, 560), (900, 560)], [(900, 560), (900, 1130)]]) + [[360, 800, 900, 120], [700, 260, 400, 140], [720, 640, 360, 200]])
k7 = placeholder('kart7', 7, ['M-30 560 C200 560 600 560 900 560', 'M900 560 C900 760 900 950 900 1130'], (900, 560), 'JULEMARKEDET', d7)
open('kart7.svg', 'w').write(k7.svg()); R7 = k7.rects


# ---------- OL-parken (kart9), plassholder ----------
def d9(k):
    # hoppbakken i bakgrunnen
    k.out.append('<path d="M1180 60 L1320 60 L1290 470 L1210 470 Z" fill="#ffffff" stroke="#c9d6ea" stroke-width="4"/><path d="M1230 60 L1270 60 L1262 470 L1238 470 Z" fill="#dfe8f6"/>')
    k.rects.append([1180, 60, 140, 400])
    scatter(k, 26, boxes_for([[(-30, 550), (800, 560), (1630, 560)], [(800, -30), (800, 560)]]) + [[1160, 40, 180, 450], [600, 260, 400, 140], [620, 640, 360, 200]])
k9 = placeholder('kart9', 9, ['M-30 550 C200 552 600 558 800 560', 'M800 560 C1000 560 1400 560 1630 560', 'M800 -30 C800 120 800 360 800 560'], (800, 560), 'OL-PARKEN', d9)
open('kart9.svg', 'w').write(k9.svg()); R9 = k9.rects

import json
open('nyekart.js', 'w').write('// Lages av verktoy/lag-nye-kart.py: hindringer (x, y, b, h) på de nye kartene.\nwindow.NYE_KART = ' + json.dumps({'kart6': R6, 'kart7': R7, 'kart8': R8, 'kart9': R9}) + ';\n')
print('ferdig')
