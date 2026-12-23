#!/usr/bin/env python3
"""Lager filer.json: alle filene som service workeren laster ned for spill uten nett.
Kjør fra roten av ludvigr etter at nye filer er lagt til:  python3 verktoy/lag-filliste.py"""
import json, os
HOPP_MAPPER = {'.git', 'api', 'verktoy', 'node_modules'}
HOPP_FILER = {'sw.js', 'filer.json', 'middleware.js', 'package.json', 'vercel.json'}
HOPP_ENDELSER = ('.md', '.py', '.sh')
filer = []
for rot, mapper, navn in os.walk('.'):
    mapper[:] = sorted(m for m in mapper if m not in HOPP_MAPPER and not m.startswith('.'))
    for n in sorted(navn):
        if n in HOPP_FILER or n.endswith(HOPP_ENDELSER) or n.startswith('.'):
            continue
        p = os.path.join(rot, n)[1:]
        filer.append(p[:-len('index.html')] if n == 'index.html' else p)
# hentes fra et annet nettsted gjennom vercel.json, så den finnes ikke som fil her
filer.append('/noricum/')
# sidene først, så de er klare selv om nedlastingen avbrytes
filer.sort(key=lambda p: (not p.endswith('/'), p))
json.dump(filer, open('filer.json', 'w'), ensure_ascii=False, indent=0)
print(len(filer), 'filer')
