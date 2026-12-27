#!/usr/bin/env python3
"""Builds the signed-in copies of the terminal pages.

The terminal pages are written once (authorized2026*.html, trends.html, pro-nav.js, pro-search.js).
This makes the copies members reach after signing in: /terminal, /terminal-list, /terminal-etf ...
Each copy is the same page with (1) the sign-in gate added to <head> and (2) links pointed at the
signed-in copies. Run it from the repo root after changing any terminal page:  python3 scripts/build-member-pages.py
"""
import glob, re, sys

GATE = ('<style id="proGate">html{visibility:hidden}</style>\n'
        '<script src="/supabase.js"></script>\n<script src="/pro-auth.js"></script>\n'
        '<script>setTimeout(function(){if(document.getElementById("proGate"))location.replace("/login?state=error&next="+encodeURIComponent(location.pathname+location.search));},10000);</script>\n')

def relink(t):
    t = t.replace('authorized2026-', 'terminal-').replace('authorized2026.html', 'terminal').replace('trends.html', 'terminal-trends')
    t = re.sub(r'terminal(-[a-z]+)\.html', r'terminal\1', t)
    return t.replace('pro-nav.js', 'app-nav.js').replace('pro-search.js', 'app-search.js')

def out_name(f):
    if f == 'authorized2026.html': return 'terminal.html'
    if f == 'trends.html': return 'terminal-trends.html'
    return f.replace('authorized2026-', 'terminal-')

pages = sorted(glob.glob('authorized2026*.html')) + ['trends.html']
for f in pages:
    t = relink(open(f, encoding='utf-8').read())
    t = re.sub(r'<!--old-only-->.*?<!--/old-only-->', '', t, flags=re.S)   # parts meant only for the old link page
    if 'id="proGate"' in t: sys.exit(f + ': already gated?')
    m = re.search(r'<head[^>]*>', t)
    if not m: sys.exit(f + ': no <head>')
    t = t[:m.end()] + '\n' + GATE + t[m.end():]
    if 'authorized2026' in t: sys.exit(f + ': an old link survived')
    open(out_name(f), 'w', encoding='utf-8').write(t)
    print(f, '->', out_name(f))
for src, dst in (('pro-nav.js', 'app-nav.js'), ('pro-search.js', 'app-search.js')):
    t = relink(open(src, encoding='utf-8').read())
    if 'authorized2026' in t: sys.exit(src + ': an old link survived')
    open(dst, 'w', encoding='utf-8').write(t)
    print(src, '->', dst)
