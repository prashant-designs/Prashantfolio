"""Render portfolio thumbnails: real screenshots in browser frames, composed in
3D with soft shadows, exported as transparent PNG at 2x."""
import pathlib, sys
from playwright.sync_api import sync_playwright
PUB = pathlib.Path(__file__).resolve().parent.parent / 'public'
OUT = pathlib.Path(__file__).resolve().parent / 'thumbs-out'; OUT.mkdir(exist_ok=True)

def win(src, w, style, crop='top left', bar=True):
    return f'''<div class="win" style="width:{w}px;{style}">{'<div class="bar"><i></i><i></i><i></i></div>' if bar else ''}<img src="file://{PUB/src}" style="object-position:{crop}"></div>'''

CSS = '''
*{margin:0;box-sizing:border-box} html,body{background:transparent}
.stage{position:relative;width:100%;height:100%;perspective:2200px;overflow:hidden}
.win{position:absolute;background:#fff;border-radius:14px;overflow:hidden;transform-style:preserve-3d;
 box-shadow:0 1px 0 rgba(255,255,255,.6) inset,0 0 0 1px rgba(0,0,0,.06),0 30px 60px -20px rgba(0,0,0,.28),0 60px 120px -40px rgba(0,0,0,.30)}
.win .bar{height:30px;display:flex;gap:7px;align-items:center;padding:0 14px;background:#F5F5F7;border-bottom:1px solid #E8E8ED}
.win .bar i{width:10px;height:10px;border-radius:50%;background:#D2D2D7}
.win img{display:block;width:100%;height:auto}
.paper{position:absolute;background:#fff;border-radius:6px;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.05),0 24px 50px -18px rgba(0,0,0,.30),0 50px 100px -30px rgba(0,0,0,.25)}
.paper img{display:block;width:100%}
'''

SCENES = {
 # name: (w, h, html)
 'portal': (840, 400, f'''
   {win('dci-form-steps.png', 560, 'left:300px;top:40px;transform:rotateY(-18deg) rotateX(8deg) rotateZ(1deg);opacity:.98')}
   {win('services-overview.png', 640, 'left:40px;top:90px;transform:rotateY(-18deg) rotateX(8deg) rotateZ(1deg) translateZ(80px)')}
 '''),
 'invoice': (600, 400, f'''
   <div class="paper" style="width:330px;left:210px;top:30px;transform:rotateX(38deg) rotateZ(14deg)"><img src="file://{PUB}/invoice/page2.png"></div>
   <div class="paper" style="width:360px;left:80px;top:60px;transform:rotateX(38deg) rotateZ(-8deg) translateZ(30px)"><img src="file://{PUB}/invoice/new.png"></div>
 '''),
 'devportal': (480, 330, f'''
   {win('dp/dp-auth.jpg', 380, 'left:120px;top:30px;transform:rotateY(-16deg) rotateX(8deg)')}
   {win('dp/dp-welcome.jpg', 400, 'left:24px;top:96px;transform:rotateY(-16deg) rotateX(8deg) translateZ(70px)')}
 '''),
 'kb': (480, 330, f'''
   {win('kb/kb-article.jpg', 380, 'left:120px;top:30px;transform:rotateY(-16deg) rotateX(8deg)')}
   {win('kb/kb-home.jpg', 400, 'left:24px;top:96px;transform:rotateY(-16deg) rotateX(8deg) translateZ(70px)')}
 '''),
 'ai': (480, 330, f'''
   {win('gax/gax-narrow.jpg', 380, 'left:120px;top:30px;transform:rotateY(-16deg) rotateX(8deg)')}
   {win('gax/gax-answer.jpg', 400, 'left:24px;top:96px;transform:rotateY(-16deg) rotateX(8deg) translateZ(70px)')}
 '''),
 'mwd': (720, 330, f'''
   {win('mwd/mwd-learn.jpg', 470, 'left:230px;top:26px;transform:rotateY(-18deg) rotateX(8deg)')}
   {win('mwd/mwd-home.jpg', 470, 'left:30px;top:96px;transform:rotateY(-18deg) rotateX(8deg) translateZ(80px)')}
 '''),
}

only = sys.argv[1:] or list(SCENES)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name in only:
        w, h, body = SCENES[name]
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
        f = OUT / f'_{name}.html'
        f.write_text(f'<html><head><style>{CSS}</style></head><body><div class="stage" style="width:{w}px;height:{h}px">{body}</div></body></html>')
        pg.goto('file://' + str(f))
        pg.wait_for_timeout(400)
        pg.screenshot(path=str(OUT / f'{name}.png'), omit_background=True)
        pg.close()
        print('rendered', name)
    b.close()
