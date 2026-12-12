"""Write src/img-sizes.json: the pixel size of every image in public/.

Case-study images are plain <img> tags with no width/height, so until a file
arrives the browser gives it no height and it shows as a thin line, then
jumps the page when it lands. CaseStudyPage reads this map and gives each
waiting image its real shape (plus a shimmer) before the file arrives.
Re-run after adding or replacing images in public/."""
import json, pathlib
from PIL import Image
root = pathlib.Path(__file__).resolve().parent.parent
out = {}
for p in sorted((root / 'public').rglob('*')):
    if p.suffix.lower() not in {'.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif'} or 'design-system' in p.parts:
        continue
    try:
        with Image.open(p) as im:
            out['/' + p.relative_to(root / 'public').as_posix()] = list(im.size)
    except Exception:
        pass
(root / 'src' / 'img-sizes.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'images')
