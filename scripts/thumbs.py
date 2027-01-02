# The small pictures in img/thumb: every cover and every album photograph in the catalog, at the size the home page shows them.
# Run it after the catalog gets a new cover: python3 scripts/thumbs.py (needs Pillow). It makes what is missing and removes what nobody uses.
import io, json, os, urllib.request
from PIL import Image

OUT, SIDE = 'img/thumb/', 300
# The painting at the top of the page is shown bigger than a cover, so its small copy is too.
HERO = '/img/art/player-one-signal.webp'
catalog = json.load(open('data/catalog.json'))
releases = catalog['worlds'] + catalog['singles']
wanted = {r.get(k) for r in releases + [t for w in catalog['worlds'] for t in w['tracks']] for k in ('cover', 'photo')} - {None} | {HERO}
name = lambda src: os.path.splitext(os.path.basename(src))[0] + '.webp'
os.makedirs(OUT, exist_ok=True)
for src in sorted(wanted):
    if os.path.exists(OUT + name(src)): continue
    raw = urllib.request.urlopen(src, timeout=20).read() if src.startswith('https://') else open(src.lstrip('/'), 'rb').read()
    picture = Image.open(io.BytesIO(raw)).convert('RGB')
    scale = (600 if src == HERO else SIDE) / min(picture.size)
    picture.resize((round(picture.width * scale), round(picture.height * scale)), Image.LANCZOS).save(OUT + name(src), quality=60, method=6)
    print('made', name(src))
for f in set(os.listdir(OUT)) - {name(s) for s in wanted}: os.remove(OUT + f); print('removed', f)
