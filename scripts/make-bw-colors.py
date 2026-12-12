"""Generate src/bw-colors.css: a black-and-white counterpart for every rule in
src/index.css that hard-codes a saturated colour (brand teals, pinks, chart
hues), plus calmer type: all-caps labels become sentence case, outlined and
gradient-filled headline words become solid grey. Each such declaration is re-emitted under `html.bw <selector>` with the
colour converted to grey, so the original file stays untouched and the
black-and-white theme can be switched off by removing the .bw class.

Run:  python3 scripts/make-bw-colors.py   (needs: pip install tinycss2)
"""
import re, colorsys, pathlib, tinycss2

SRC = pathlib.Path(__file__).resolve().parent.parent / 'src' / 'index.css'
OUT = SRC.parent / 'bw-colors.css'

HEX = re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b')
RGB = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)')

def saturated(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    return s > 0.18 and 0.06 < l < 0.97

def grey(r, g, b, text):
    y = round(0.2126 * r + 0.7152 * g + 0.0722 * b)
    if text:  # keep text readable on white
        y = min(y, 96)
    return y

def convert(value, text):
    changed = False
    def hx(m):
        nonlocal changed
        h = m.group(1)
        if len(h) == 3: h = ''.join(c * 2 for c in h)
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        if not saturated(r, g, b): return m.group(0)
        changed = True
        y = grey(r, g, b, text); return '#%02X%02X%02X' % (y, y, y)
    def rg(m):
        nonlocal changed
        r, g, b = (int(m.group(i)) for i in (1, 2, 3))
        if not saturated(r, g, b): return m.group(0)
        changed = True
        y = grey(r, g, b, text); a = m.group(4)
        return f'rgba({y}, {y}, {y}, {a})' if a is not None else f'rgb({y}, {y}, {y})'
    v = RGB.sub(rg, HEX.sub(hx, value))
    return v, changed

def rules_out(rules, indent=''):
    out = []
    for rule in rules:
        if rule.type == 'qualified-rule':
            sel = tinycss2.serialize(rule.prelude).strip()
            if not sel or re.match(r'^(from|to|\d+%)', sel): continue
            decls = tinycss2.parse_declaration_list(rule.content, skip_whitespace=True, skip_comments=True)
            body = []
            first_letter = []
            for d in decls:
                if d.type != 'declaration' or d.name.startswith('--doc-'): continue
                val = tinycss2.serialize(d.value).strip()
                new, ch = convert(val, text=d.name.startswith('--') or d.name in ('color', '-webkit-text-fill-color', 'caret-color'))
                # coloured glows (shadows with no offset) are dropped, not greyed
                if ch and d.name == 'box-shadow' and all(re.match(r'\s*(inset\s+)?0(px)?\s+0(px)?\s', part) for part in new.split('),') if part.strip()):
                    new = 'none'
                if ch:
                    body.append(f'{d.name}: {new}{" !important" if d.important else ""};')
                if ANIM and d.name in ('animation', 'animation-name') and ANIM.search(val):
                    body.append(f'{d.name}: {ANIM.sub(lambda m: m.group(1) + "-bw", val)}{" !important" if d.important else ""};')
                # calmer type: no all-caps tracked labels, no outlined or
                # gradient-filled headline words
                if d.name == 'text-transform' and val.lower() == 'uppercase':
                    body.append('text-transform: none; letter-spacing: 0;')
                    first_letter.append(sel)
                if d.name in ('-webkit-text-stroke', '-webkit-text-stroke-width') and not val.startswith('0'):
                    body.append('-webkit-text-stroke: 0; color: #AEAEB2; -webkit-text-fill-color: #AEAEB2;')
                if d.name in ('background-clip', '-webkit-background-clip') and val == 'text':
                    body.append('background: none; -webkit-background-clip: border-box; background-clip: border-box; color: #86868B; -webkit-text-fill-color: #86868B; animation: none;')
            if body:
                sels = ', '.join('html.bw ' + s.strip() for s in sel.split(',') if s.strip())
                out.append(f'{indent}{sels} {{ {" ".join(dict.fromkeys(body))} }}')
                if first_letter:
                    fl = ', '.join('html.bw ' + s.strip() + '::first-letter' for s in sel.split(',') if s.strip() and '::' not in s)
                    if fl: out.append(f'{indent}{fl} {{ text-transform: uppercase; }}')
        elif rule.type == 'at-rule' and rule.lower_at_keyword in ('media', 'supports') and rule.content:
            inner = rules_out(tinycss2.parse_rule_list(rule.content, skip_whitespace=True, skip_comments=True), indent + '  ')
            if inner:
                out.append(f'{indent}@{rule.at_keyword} {tinycss2.serialize(rule.prelude).strip()} {{')
                out.extend(inner); out.append(f'{indent}}}')
    return out

sheet = tinycss2.parse_stylesheet(SRC.read_text(), skip_whitespace=True, skip_comments=True)

# keyframes that animate a colour get a grey twin, <name>-bw
KF = {}
for r in sheet:
    if r.type == 'at-rule' and r.lower_at_keyword == 'keyframes' and r.content:
        body = tinycss2.serialize(r.content)
        new, ch = convert(body, text=False)
        if ch:
            name = tinycss2.serialize(r.prelude).strip()
            KF[name] = f'@keyframes {name}-bw {{{new}}}'
ANIM = re.compile(r'\b(' + '|'.join(map(re.escape, KF)) + r')\b') if KF else None

lines = rules_out(sheet)
lines += list(KF.values())
OUT.write_text('/* GENERATED by scripts/make-bw-colors.py - do not edit by hand.\n   Grey counterparts of the colours hard-coded in index.css, active under html.bw. */\n' + '\n'.join(lines) + '\n')
print(f'{len(lines)} rules -> {OUT}')
