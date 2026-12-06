"""Copies the hand-drawn SVGs into js/drawings.js, so the drawings also show up when
index.html is opened straight from your computer (browsers won't let a page read its
own files that way). Run again after changing any of these SVGs:
    python3 tools/build-drawings.py
"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ['images/intro/medraw.svg', 'images/intro/millie.svg', 'images/intro/lets-go.svg',
         'images/intro/hi-content-cover.svg', 'images/intro/millie-walk.svg', 'images/outro/medraw2.svg', 'images/outro/byebye.svg',
         'images/text.svg', 'images/gobackagain.svg', 'images/makeamesss.svg']
out = {f: open(os.path.join(ROOT, f), encoding='utf-8').read() for f in FILES}
with open(os.path.join(ROOT, 'js/drawings.js'), 'w', encoding='utf-8') as fh:
    fh.write('/* Made by tools/build-drawings.py from the SVG files in images/. Don\'t edit by hand. */\n')
    fh.write('window.DRAWINGS = ' + json.dumps(out, indent=0) + ';\n')
print('wrote js/drawings.js')
