"""Scramble the files on an assessment page so that they only open with a password.

Usage:  python3 tools/lock-assessment.py business/<page>.html "<title>" <shop page> < passwords.txt
        passwords.txt has one password on each line. Keep it out of this repository.

It scrambles every file that the page links to with <a ... download>, deletes the open copies,
and writes the lock settings into the page. Needs: pip install cryptography
"""
import sys, os, re, json, base64, mimetypes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

page, title, shop = sys.argv[1:4]
pws = [l.strip().upper() for l in sys.stdin if l.strip()]
assert pws and 'GSALECONOMICS' not in pws, 'Assessments must not open with the school password'
seal = lambda k, d: (lambda iv: iv + AESGCM(k).encrypt(iv, d, None))(os.urandom(12))
b64 = lambda b: base64.b64encode(b).decode()
key, salt, rounds = os.urandom(32), os.urandom(16), 300000
wrap = lambda p: b64(seal(PBKDF2HMAC(hashes.SHA256(), 32, salt, rounds).derive(p.encode()), key))
html, base = open(page, encoding='utf-8').read(), os.path.dirname(page)

def link(m):
    href = m[2]; src = os.path.join(base, href)
    open(src + '.locked', 'wb').write(seal(key, open(src, 'rb').read())); os.remove(src)
    return f'{m[1]}{href}.locked" data-locked="{os.path.basename(href)}" data-type="{mimetypes.guess_type(href)[0]}">'
html, n = re.subn(r'(<a [^>]*href=")([^"]+\.(?:docx|pdf|zip))" download>', link, html)
conf = json.dumps({'title': title, 'shop': shop, 'rounds': rounds, 'salt': b64(salt), 'keys': [wrap(p) for p in pws], 'test': b64(seal(key, b'ok'))})
tag = f'<script>window.BIZ_LOCK={conf};</script>\n<script src="/business/assessment-lock.js"></script>'
html, k = re.subn(r'<script>\n/\* BIZ-OMICS password lock\..*?</script>', lambda m: tag, html, count=1, flags=re.S)
if not k: html = html.replace('</head>', tag + '\n</head>', 1)
open(page, 'w', encoding='utf-8').write(html)
print(n, 'files locked,', len(pws), 'passwords')
