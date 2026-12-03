"""Preload the wolf's walk-on atlas first: it is the first clip chapter 2 needs (walkOn waits only 600 ms for it).
Found on live GitHub Pages: entering the game 2.5 s after load skipped the walk-on while the two large house atlases
(1.36 MB) were still downloading ahead of it. Exact-match patch. Run: python3 -I tools/patch_v7_preload.py
"""
import sys
P = 'index.html'
s = open(P, encoding='utf-8').read()
old = "const order=['wolf-house-falls','wolf-house-stands','wolf-walk',mat+'-building',"
new = "const order=['wolf-walk','wolf-house-falls','wolf-house-stands',mat+'-building',"
if s.count(old) != 1:
    sys.exit('target not found exactly once; nothing written')
open(P, 'w', encoding='utf-8').write(s.replace(old, new).replace(
    "// Only preload the most likely first scene; other clips are fetched on demand.",
    "// Walk-on first (needed the moment chapter 2 opens), then the most likely first scene; others on demand."))
print('patched', P)
