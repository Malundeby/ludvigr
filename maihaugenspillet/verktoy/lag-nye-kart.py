# Lager de nye kartene i 3 x 3: Nissens verksted (kart8) og vinterkartene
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
              '<rect x="96" y="96" width="168" height="40" rx="8" fill="#f4efe2" stroke="#3e2c1c" stroke-width="3"/><text x="180" y="124" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="17" fill="#a8322a">SLEDEVERKSTED</text>')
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
    return k


def boxes_for(paths_pts):
    out = []
    for p in paths_pts: out += path_boxes(p)
    return out


# ---------- pynt til vinterkartene ----------
def lys(k, x0, y0, x1, y1, n=9, sag=26):
    """lyslenke mellom to stolper"""
    d = f'M{x0} {y0} Q{(x0 + x1) / 2:.0f} {(y0 + y1) / 2 + sag * 2:.0f} {x1} {y1}'
    g = f'<path d="{d}" fill="none" stroke="#3a4a5c" stroke-width="2.5"/>'
    for i in range(1, n):
        t = i / n; mx, my = (x0 + x1) / 2, (y0 + y1) / 2 + sag * 2
        x = (1 - t) ** 2 * x0 + 2 * t * (1 - t) * mx + t * t * x1; y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * my + t * t * y1
        c = ['#ffcf2e', '#ff5a5a', '#7ee081', '#8fd3ff'][i % 4]
        g += f'<circle cx="{x:.0f}" cy="{y + 4:.0f}" r="11" fill="{c}" opacity=".25"/><circle cx="{x:.0f}" cy="{y + 4:.0f}" r="5" fill="{c}" stroke="#fff" stroke-width="1.2"/>'
    k.out.append(g)


def snomann(k, x, y, s=1.0, hatt='#e0453a'):
    k.out.append(f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="4" cy="4" rx="30" ry="9" fill="#7f97b8" opacity=".35"/><circle cy="-18" r="24" fill="#fbfdff" stroke="#a9bcd8" stroke-width="2.5"/><circle cy="-50" r="17" fill="#fbfdff" stroke="#a9bcd8" stroke-width="2.5"/>'
                 f'<circle cx="-6" cy="-54" r="2.4" fill="#1b1b2f"/><circle cx="6" cy="-54" r="2.4" fill="#1b1b2f"/><path d="M0 -49 L16 -45 L0 -44 Z" fill="#ff8a1e"/><path d="M-16 -38 Q0 -30 16 -38 L16 -32 Q0 -24 -16 -32 Z" fill="{hatt}"/><circle cy="-22" r="2.6" fill="#1b1b2f"/><circle cy="-12" r="2.6" fill="#1b1b2f"/>'
                 f'<rect x="-17" y="-69" width="34" height="6" rx="3" fill="#1b1b2f"/><rect x="-11" y="-87" width="22" height="20" rx="3" fill="#1b1b2f"/><path d="M-22 -26 L-42 -42 M22 -26 L42 -42" stroke="#6b4a2a" stroke-width="3.5" stroke-linecap="round"/></g>')
    k.rects.append([round(x - 18 * s), round(y - 26 * s), round(36 * s), round(26 * s)])


def juletre(k, x, y, s=1.0):
    g = f'<g transform="translate({x} {y}) scale({s})"><ellipse cx="10" cy="6" rx="74" ry="18" fill="#000" opacity=".18"/><rect x="-9" y="-14" width="18" height="22" fill="#6b4226"/>'
    for i in range(5):
        yy = -26 - i * 34; w = 78 - i * 14
        g += f'<path d="M0 {yy - 52} L{-w} {yy} Q{-w / 2} {yy + 14} 0 {yy + 8} Q{w / 2} {yy + 14} {w} {yy} Z" fill="{"#2c6146" if i % 2 else "#24503a"}" stroke="#17382a" stroke-width="2"/><path d="M{-w} {yy} Q{-w / 2} {yy + 14} 0 {yy + 8} Q{w / 2} {yy + 14} {w} {yy} Q{w / 2} {yy + 3} 0 {yy - 2} Q{-w / 2} {yy + 3} {-w} {yy} Z" fill="#fff"/>'
        for j in range(5 - i):
            cx = (j - (4 - i) / 2) * 30; c = ['#ffcf2e', '#ff5a5a', '#8fd3ff', '#ff9ad0'][(i + j) % 4]
            g += f'<circle cx="{cx:.0f}" cy="{yy - 12}" r="6" fill="{c}" stroke="#fff" stroke-width="1.2"/>'
    g += '<polygon points="0,-244 7,-224 28,-224 11,-211 17,-190 0,-203 -17,-190 -11,-211 -28,-224 -7,-224" fill="#ffe36b" stroke="#a07c1c" stroke-width="2.5"/></g>'
    k.out.append(g); k.rects.append([round(x - 34 * s), round(y - 34 * s), round(68 * s), round(40 * s)])


def bod(k, x, y, w, h, farge, varer, skilt=None):
    """markedsbod med stripet tak og varer på disken"""
    g = f'<g transform="translate({x} {y})"><rect x="7" y="9" width="{w}" height="{h}" rx="5" fill="#000" opacity=".2"/><rect x="2" y="{h * .42:.0f}" width="{w - 4}" height="{h * .58:.0f}" fill="#8a5a30" stroke="#3e2c1c" stroke-width="3"/><rect x="10" y="{h * .46:.0f}" width="{w - 20}" height="{h * .24:.0f}" fill="#ffe7a8"/>'
    for i, c in enumerate(varer):
        cx = 24 + i * (w - 48) / max(1, len(varer) - 1)
        g += f'<circle cx="{cx:.0f}" cy="{h * .6:.0f}" r="9" fill="{c}" stroke="#3e2c1c" stroke-width="2"/>'
    g += f'<rect x="-4" y="{h * .68:.0f}" width="{w + 8}" height="{h * .12:.0f}" rx="3" fill="#c9965a" stroke="#3e2c1c" stroke-width="2.5"/>'
    n = max(5, w // 24) | 1
    for i in range(n):
        x0 = -8 + i * (w + 16) / n; ww = (w + 16) / n; c = farge if i % 2 == 0 else '#fff'
        g += f'<path d="M{x0:.1f} 0 H{x0 + ww:.1f} V{h * .4:.0f} a{ww / 2:.1f} {ww / 2:.1f} 0 0 1 {-ww:.1f} 0 Z" fill="{c}" stroke="#3e2c1c" stroke-width="1.6"/>'
    g += f'<path d="M-12 2 Q{w * .2:.0f} -16 {w / 2:.0f} -9 Q{w * .8:.0f} -18 {w + 12} 2 Q{w + 10} 14 {w * .85:.0f} 11 Q{w * .6:.0f} 18 {w * .4:.0f} 10 Q{w * .2:.0f} 18 -4 11 Z" fill="#fff" stroke="#c9d6ea" stroke-width="2"/>'
    if skilt: g += f'<rect x="{w * .12:.0f}" y="{h * .82:.0f}" width="{w * .76:.0f}" height="{h * .16:.0f}" rx="4" fill="#f4efe2" stroke="#3e2c1c" stroke-width="2"/><text x="{w / 2}" y="{h * .94:.0f}" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="{h * .12:.0f}" fill="#a8322a">{skilt}</text>'
    k.out.append(g + '</g>'); k.rects.append([x, y, w, h])


def struts(k, x, y, s=1.0, snu=1):
    k.out.append(f'<g transform="translate({x} {y}) scale({s * snu} {s})" stroke-linecap="round"><ellipse cx="2" cy="2" rx="26" ry="6" fill="#7f97b8" opacity=".35"/><path d="M-5 -22 L-7 0 M7 -22 L9 0" stroke="#e0a58c" stroke-width="4"/><path d="M14 -36 Q26 -56 22 -72" stroke="#1b1b2f" stroke-width="9" fill="none"/><path d="M14 -36 Q26 -56 22 -72" stroke="#f0b7a0" stroke-width="5.5" fill="none"/><ellipse cx="-2" cy="-34" rx="25" ry="17" fill="#3f3a4a" stroke="#1b1b2f" stroke-width="2.5"/><ellipse cx="-24" cy="-40" rx="10" ry="7" fill="#fff" stroke="#1b1b2f" stroke-width="2"/><circle cx="23" cy="-76" r="8" fill="#f0b7a0" stroke="#1b1b2f" stroke-width="2.5"/><path d="M29 -78 L41 -74 L29 -71 Z" fill="#ff9a3a" stroke="#1b1b2f" stroke-width="1.5"/><circle cx="25" cy="-78" r="3" fill="#fff"/><circle cx="26" cy="-78" r="1.6" fill="#1b1b2f"/></g>')


def sau(k, x, y, s=1.0, snu=1):
    k.out.append(f'<g transform="translate({x} {y}) scale({s * snu} {s})"><ellipse cx="2" cy="2" rx="26" ry="6" fill="#7f97b8" opacity=".35"/><path d="M-12 -12 V0 M-3 -12 V0 M7 -12 V0 M14 -12 V0" stroke="#3a2a22" stroke-width="4"/><g fill="#f7f3ea" stroke="#8d8674" stroke-width="2.5"><circle cx="-14" cy="-22" r="12"/><circle cx="0" cy="-28" r="13"/><circle cx="13" cy="-22" r="12"/><circle cx="0" cy="-16" r="12"/></g><ellipse cx="25" cy="-28" rx="9" ry="7.5" fill="#4a3a32" stroke="#1b1b2f" stroke-width="2"/><circle cx="27" cy="-30" r="1.8" fill="#fff"/></g>')


def gjerde(k, x, y, w, h):
    g = ''
    for yy in (y, y + h):
        for dy in (0, 14): g += f'<rect x="{x}" y="{yy - 24 + dy}" width="{w}" height="6" fill="#a77a4a" stroke="#5a3a1c" stroke-width="1.2"/>'
        for xx in range(x, x + w + 1, 48): g += f'<rect x="{xx - 4}" y="{yy - 32}" width="9" height="36" fill="#8a5a2a" stroke="#4d2d18" stroke-width="1.5"/><ellipse cx="{xx}" cy="{yy - 33}" rx="7" ry="4" fill="#fff"/>'
    for xx in (x, x + w): g += f'<rect x="{xx - 3}" y="{y - 20}" width="6" height="{h}" fill="#a77a4a" stroke="#5a3a1c" stroke-width="1.2"/>'
    return g


# ---------- Barnas gård (kart6): strutser, sauer, låve og traktor ----------
def d6(k):
    k.house(240, 230, 220, 140, ('#8e2f20', '#6e2418'), '#b5523b', snowroof=True)
    k.out.append('<path d="M310 322 h80 v46 h-80 Z" fill="#7a241c" stroke="#fff" stroke-width="5"/><path d="M310 322 L390 368 M390 322 L310 368" stroke="#fff" stroke-width="4"/>')
    k.out.append('<path d="M1030 740 h380 v185 h-380 Z" fill="#f7faff"/>')
    k.out.append(gjerde(k, 1030, 752, 380, 172))
    for x, y, s, f in [(1100, 820, .95, 1), (1200, 870, 1.05, -1), (1290, 815, .9, 1), (1360, 880, 1.0, -1)]: struts(k, x, y, s, f)
    k.out.append('<rect x="1150" y="896" width="120" height="30" rx="6" fill="#f4efe2" stroke="#3e2c1c" stroke-width="2.5"/><text x="1210" y="917" text-anchor="middle" font-family="Trebuchet MS, sans-serif" font-weight="900" font-size="17" fill="#a8322a">STRUTSER</text>')
    k.rects.append([1026, 736, 388, 192])
    k.house(210, 810, 150, 100, ('#6d5136', '#55402a'), '#8b6a3e', snowroof=True, chimney=False)
    for x, y, f in [(430, 880, 1), (490, 830, -1), (400, 960, 1), (560, 910, 1)]: sau(k, x, y, 1, f)
    # høyballer og traktor
    for x, y in [(520, 330), (566, 336), (543, 304)]:
        k.out.append(f'<ellipse cx="{x + 4}" cy="{y + 20}" rx="24" ry="7" fill="#000" opacity=".15"/><circle cx="{x}" cy="{y}" r="21" fill="#e3bf5c" stroke="#8a6a1c" stroke-width="2.5"/><circle cx="{x}" cy="{y}" r="13" fill="none" stroke="#b48e34" stroke-width="2"/><circle cx="{x}" cy="{y}" r="6" fill="none" stroke="#b48e34" stroke-width="2"/><path d="M{x - 19} {y - 9} Q{x} {y - 30} {x + 19} {y - 9} Q{x} {y - 15} {x - 19} {y - 9} Z" fill="#fff"/>')
    k.rects.append([500, 296, 88, 60])
    k.out.append('<g transform="translate(1180 330)"><ellipse cx="62" cy="76" rx="76" ry="10" fill="#000" opacity=".18"/><rect x="56" y="22" width="70" height="30" rx="6" fill="#d8322c" stroke="#1b1b2f" stroke-width="3"/><path d="M8 22 V-18 H54 V22 Z" fill="#bfe3f5" stroke="#1b1b2f" stroke-width="4"/><rect x="2" y="18" width="62" height="36" rx="5" fill="#d8322c" stroke="#1b1b2f" stroke-width="3"/><path d="M0 -20 Q30 -34 62 -20 L60 -12 H2 Z" fill="#fff" stroke="#a9bcd8" stroke-width="2"/><rect x="100" y="-4" width="7" height="27" fill="#4b4b49" stroke="#1b1b2f" stroke-width="2"/><circle cx="26" cy="50" r="27" fill="#2a2a35" stroke="#1b1b2f" stroke-width="3"/><circle cx="26" cy="50" r="12" fill="#ffcf2e" stroke="#1b1b2f" stroke-width="2.5"/><circle cx="108" cy="58" r="18" fill="#2a2a35" stroke="#1b1b2f" stroke-width="3"/><circle cx="108" cy="58" r="8" fill="#ffcf2e" stroke="#1b1b2f" stroke-width="2"/></g>')
    k.rects.append([1184, 330, 124, 76])
    snomann(k, 640, 440, 1.1, '#2f6fd6')
    scatter(k, 24, boxes_for([[(-30, 560), (800, 560), (1630, 560)], [(800, 560), (800, 1130)]]) + [[200, 190, 420, 210], [1000, 640, 440, 310], [600, 260, 400, 220], [180, 780, 440, 200], [1160, 280, 170, 150]])
k6 = placeholder('kart6', 6, ['M-30 560 C200 560 600 560 800 560', 'M800 560 C1000 560 1400 560 1630 560', 'M800 560 C800 760 800 950 800 1130', 'M960 560 C1010 600 1150 620 1200 700'], (800, 560), 'BARNAS GÅRD', d6)
open('kart6.svg', 'w').write(k6.svg()); R6 = k6.rects


# ---------- Julemarkedet (kart7): boder, juletre og lyslenker ----------
def d7(k):
    bod(k, 440, 310, 210, 130, '#e0453a', ['#e0453a', '#2f6fd6', '#3e9a41', '#ffcf2e', '#8e4fd6'], 'GAVER')
    bod(k, 1180, 320, 170, 112, '#2f6b3a', ['#a5602c', '#a5602c', '#c98d45', '#a5602c'])
    bod(k, 390, 790, 160, 108, '#c98a3a', ['#a5602c', '#c98d45', '#a5602c', '#c98d45'])
    bod(k, 610, 800, 160, 108, '#2f6fd6', ['#e0457b', '#fff', '#e0457b', '#fff'])
    bod(k, 1060, 790, 160, 108, '#e0453a', ['#d8322c', '#d8322c', '#d8322c'])
    bod(k, 1280, 700, 160, 108, '#2f6b3a', ['#ffcf2e', '#ff8a1e', '#ffcf2e'])
    juletre(k, 1060, 430, 1.15)
    for a in [(650, 312, 760, 330), (1120, 250, 1180, 322), (550, 792, 610, 800), (770, 802, 850, 760), (960, 760, 1060, 792), (1220, 792, 1280, 702), (390, 790, 300, 690)]: lys(k, *a, n=7, sag=14)
    for x, y in [(760, 330), (850, 760), (960, 760), (300, 690)]:
        k.out.append(f'<rect x="{x - 4}" y="{y - 4}" width="8" height="64" fill="#5a3a1c" stroke="#2a1a10" stroke-width="1.5"/><ellipse cx="{x}" cy="{y - 5}" rx="8" ry="5" fill="#fff"/>'); k.rects.append([x - 6, y + 44, 12, 16])
    snomann(k, 720, 660, 1.15, '#3e9a41'); snomann(k, 1150, 650, .85, '#8e4fd6')
    # bålpanne
    k.out.append('<circle cx="560" cy="650" r="60" fill="#ffb34a" opacity=".2"/><ellipse cx="562" cy="668" rx="34" ry="9" fill="#000" opacity=".2"/><path d="M530 640 H590 L580 668 H540 Z" fill="#4b4b49" stroke="#1b1b2f" stroke-width="3"/><path d="M536 640 Q540 606 552 620 Q558 590 568 616 Q582 602 584 640 Z" fill="#ff7a1e"/><path d="M547 640 Q552 618 560 626 Q568 612 574 640 Z" fill="#ffe36b"/>'); k.rects.append([532, 636, 56, 34])
    scatter(k, 18, boxes_for([[(-30, 560), (900, 560)], [(900, 560), (900, 1130)]]) + [[340, 200, 1120, 740], [280, 660, 60, 100]])
k7 = placeholder('kart7', 7, ['M-30 560 C200 560 600 560 900 560', 'M900 560 C900 760 900 950 900 1130', 'M780 560 C700 540 600 520 545 470'], (900, 560), 'JULEMARKEDET', d7)
open('kart7.svg', 'w').write(k7.svg()); R7 = k7.rects


# ---------- OL-parken (kart9): hoppbakke, skøytebane og OL-ild ----------
def d9(k):
    g = '<path d="M1186 70 L1326 70 L1300 478 L1216 478 Z" fill="#7f97b8" opacity=".3"/><path d="M1180 60 L1320 60 L1290 470 L1210 470 Z" fill="#ffffff" stroke="#a9bcd8" stroke-width="4"/>'
    for i in range(6):
        y = 250 + i * 36; g += f'<path d="M{1192 + i * 3} {y} H{1308 - i * 3}" stroke="{["#3e9a41", "#3e9a41", "#2f6fd6", "#2f6fd6", "#e0453a", "#e0453a"][i]}" stroke-width="4"/>'
    g += '<path d="M1226 40 H1274 L1268 200 H1232 Z" fill="#c8302a" stroke="#1b1b2f" stroke-width="3"/><path d="M1234 44 H1266 L1262 196 H1238 Z" fill="#fff"/><path d="M1243 46 V196 M1257 46 V196" stroke="#c9d6ea" stroke-width="3"/><rect x="1206" y="14" width="88" height="40" rx="5" fill="#8a5a30" stroke="#1b1b2f" stroke-width="3"/><path d="M1200 18 Q1250 -8 1300 18 Z" fill="#fff" stroke="#a9bcd8" stroke-width="2.5"/><rect x="1226" y="25" width="16" height="14" fill="#ffe38a" stroke="#1b1b2f" stroke-width="2"/><rect x="1258" y="25" width="16" height="14" fill="#ffe38a" stroke="#1b1b2f" stroke-width="2"/>'
    k.out.append(g); k.rects.append([1180, 10, 140, 450])
    for i, x in enumerate([1140, 1360]):
        for j, y in enumerate([150, 260, 370]):
            c = ['#e0453a', '#2f6fd6', '#ffcf2e'][(i + j) % 3]; k.out.append(f'<rect x="{x - 2}" y="{y}" width="5" height="46" fill="#5a3a1c"/><path d="M{x + 3} {y} l30 9 l-30 11 Z" fill="{c}" stroke="#1b1b2f" stroke-width="2"/>')
    # skøytebane med is, striper og publikum av snøballer
    k.out.append('<ellipse cx="386" cy="796" rx="218" ry="112" fill="#fbfdff" stroke="#a9bcd8" stroke-width="4"/><ellipse cx="380" cy="790" rx="192" ry="92" fill="#bfe1f5" stroke="#8fc3e2" stroke-width="3"/><path d="M250 760 Q330 720 420 752 M300 830 Q400 860 500 800 M420 790 Q470 770 520 786" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/><ellipse cx="320" cy="756" rx="60" ry="14" fill="#fff" opacity=".35"/>')
    # OL-ilden
    k.out.append('<circle cx="300" cy="240" r="76" fill="#ffb34a" opacity=".2"/><ellipse cx="304" cy="338" rx="46" ry="11" fill="#000" opacity=".2"/><path d="M270 336 L282 262 H318 L330 336 Z" fill="#c9ced6" stroke="#1b1b2f" stroke-width="3"/><path d="M250 246 H350 L332 272 H268 Z" fill="#e0b03a" stroke="#1b1b2f" stroke-width="3"/><path d="M262 246 Q258 196 284 214 Q294 160 314 208 Q344 196 338 246 Z" fill="#ff6a1e"/><path d="M282 246 Q284 214 300 224 Q312 200 322 246 Z" fill="#ffe36b"/>'); k.rects.append([268, 270, 64, 68])
    # seierspall
    k.out.append('<g transform="translate(960 850)"><ellipse cx="66" cy="62" rx="84" ry="10" fill="#000" opacity=".18"/><rect x="0" y="24" width="44" height="36" fill="#c4ccd6" stroke="#1b1b2f" stroke-width="3"/><rect x="44" y="0" width="44" height="60" fill="#ffcf2e" stroke="#1b1b2f" stroke-width="3"/><rect x="88" y="34" width="44" height="26" fill="#d08a4a" stroke="#1b1b2f" stroke-width="3"/><g font-family="Trebuchet MS, sans-serif" font-weight="900" text-anchor="middle" fill="#1b1b2f"><text x="22" y="51" font-size="24">2</text><text x="66" y="42" font-size="30">1</text><text x="110" y="56" font-size="20">3</text></g></g>'); k.rects.append([960, 862, 132, 50])
    snomann(k, 1130, 700, 1.2, '#2f6fd6'); snomann(k, 560, 400, .95, '#e0453a')
    lys(k, 180, 700, 250, 690, 5, 8)
    scatter(k, 24, boxes_for([[(-30, 550), (800, 560), (1630, 560)], [(800, -30), (800, 560)]]) + [[1110, 0, 300, 560], [600, 260, 400, 140], [150, 660, 470, 260], [210, 150, 180, 220], [930, 820, 190, 110], [1080, 600, 100, 120], [510, 310, 100, 110]])
k9 = placeholder('kart9', 9, ['M-30 550 C200 552 600 558 800 560', 'M800 560 C1000 560 1400 560 1630 560', 'M800 -30 C800 120 800 360 800 560'], (800, 560), 'OL-PARKEN', d9)
open('kart9.svg', 'w').write(k9.svg()); R9 = k9.rects

import json
open('nyekart.js', 'w').write('// Lages av verktoy/lag-nye-kart.py: hindringer (x, y, b, h) på de nye kartene.\nwindow.NYE_KART = ' + json.dumps({'kart6': R6, 'kart7': R7, 'kart8': R8, 'kart9': R9}) + ';\n')
print('ferdig')
