# Lager vinterversjoner av kartene (vinter/kartN.svg): snø på bakken, på takene og i trærne,
# frosne kanter på vannet og julelys i vinduene. Stiene blir snødekte, men ligger på samme sted.
# Kjør fra mappen maihaugenspillet: python3 verktoy/lag-vinter.py   (og så sh verktoy/lag-kartbilder.sh)
import os, re
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
os.makedirs('vinter', exist_ok=True)

# bakke og gress blir snø
FILL = {
    '#86c45e': '#eef3fb', '#93cc69': '#ffffff', '#7cb955': '#e3eaf6', '#8ac35f': '#f6f9ff', '#a0d273': '#f2f6fd', '#88bc68': '#e8eef8',
    '#61993e': '#d9e3f1', '#58a646': '#dfe7f3', '#4e9a3a': '#2f5d46', '#6fae47': '#e3eaf6',
    # stiene blir snødekte (samme form)
    '#dcbd84': '#e7dccb', '#b8925a': '#c9b79c',
    # lys i vinduene
    '#bfe3f5': '#ffe38a',
    # strandkanten rundt vannet blir is
    '#c9b27a': '#dcebfa',
    # lyse blader i trærne blir snø, mørke blir vintergrønne
    '#56a24c': '#f4f7ff', '#3d8443': '#f1f5fc', '#3f8f45': '#eef3fb', '#58a24a': '#f4f7ff',
    '#3f8a3a': '#2f6146', '#2f6b34': '#24503a', '#2f7a3a': '#285a41', '#3f8a35': '#2f6146', '#3e7a3e': '#2c5a43', '#3f8a46': '#2f6146', '#2f6b3a': '#24503a',
}
STROKE = {'#c9b27a': '#dcebfa', '#2f73ad': '#f4f9ff', '#4d7931': '#c9d6ea', '#5f9b3c': '#d3deef', '#6fae47': '#dde6f4', '#4f8a33': '#c9d6ea', '#3d5f27': '#b9c8df', '#dcbd84': '#e7dccb', '#b8925a': '#c9b79c'}
FLOWER = {'#e0457b', '#b28dff', '#ffcf2e', '#ff7a3d', '#b48ee0', '#c99500', '#fff'}
WATER = {'#3a86c8', '#4f9fe0', '#a9d6ee', '#5fb7e6'}


def winter(src):
    # små blomster forsvinner under snøen
    src = re.sub(r'<circle cx="[\d.]+" cy="[\d.]+" r="(?:[0-3](?:\.\d+)?|4)" fill="(#[0-9a-fA-F]{3,6})"/>', lambda m: '' if m.group(1).lower() in FLOWER else m.group(0), src)
    # tak (de to takhalvdelene i husene starter på x=-4) blir hvite av snø
    def roof(m):
        tag = m.group(0)
        return re.sub(r'fill="#[0-9a-fA-F]{3,6}"', 'fill="#f4f7ff"' if ' y="-3"' in tag else 'fill="#dde6f4"', tag, count=1)
    src = re.sub(r'<rect x="-4" y="[-\d.]+" width="[\d.]+" height="[\d.]+" fill="#[0-9a-fA-F]{3,6}"[^>]*/>', roof, src)
    # valmtak (trekanter og trapeser) får også snø
    src = re.sub(r'<polygon points="[^"]+" fill="(#6b717d|#424955|#c16454|#9e3a29)"', lambda m: m.group(0).replace(m.group(1), '#f4f7ff' if m.group(1) in ('#6b717d', '#c16454') else '#dde6f4'), src)
    # frosne kanter på vannet (bare på de store vannflatene)
    def water(m):
        tag = m.group(0)
        if 'stroke=' in tag or len(tag) < 300: return tag
        return tag.replace('/>', ' stroke="#eef6ff" stroke-width="16" stroke-linejoin="round"/>')
    src = re.sub(r'<(?:path|polygon|ellipse)[^>]*fill="#3a86c8"[^>]*/>', water, src)
    src = re.sub(r'fill="(#[0-9a-fA-F]{6})"', lambda m: f'fill="{FILL.get(m.group(1).lower(), m.group(1))}"', src)
    src = re.sub(r'stroke="(#[0-9a-fA-F]{6})"', lambda m: f'stroke="{STROKE.get(m.group(1).lower(), m.group(1))}"', src)
    return src


for n in range(1, 10):
    k = f'kart{n}'
    s = open(k + '.svg', encoding='utf-8').read()
    out = s if n in (6, 7, 9) else winter(s)
    open(f'vinter/{k}.svg', 'w', encoding='utf-8').write(out)
    print(k, 'ferdig')
