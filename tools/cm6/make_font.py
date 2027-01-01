#!/usr/bin/env python3
"""Build the one font the browser runner renders with (docs/parity/ferrum-view/plan.md "The browser", property 2),
and the table of its advances by code point.

  .scratch/pyenv/bin/python tools/cm6/make_font.py      (a venv with fonttools==4.55.3: python3 -m venv .scratch/pyenv
                                                          && .scratch/pyenv/bin/pip install fonttools==4.55.3)

Writes tools/cm6/browser/ferrum-test.ttf and tools/cm6/browser/font-classes.json. Every code point from U+0000 to
U+10FFFF but the surrogates maps (cmap format 13, many to one, under Unicode full repertoire and Windows UCS-4) to
one of three glyphs, by the Unicode data of the Python that runs this script (its version is recorded):
  zero   advance 0     general category Mn, Me or Cf (combining marks, variation selectors, ZWJ, ZWNJ, bidi controls),
                       and the Hangul vowel and final jamo (U+1160..11FF, U+D7B0..D7FF): HarfBuzz composes a leading
                       jamo (wide) and a vowel into their syllable (wide) when the font maps it, as this one maps
                       every code point, so the advances of a jamo sequence add up the same composed or not
  wide   advance 1000  East Asian Width W or F (CJK, Hangul syllables, fullwidth forms, emoji presentation)
  box    advance 500   every other code point, assigned or not
on 1000 units per em, ascender 900, descender 250 (a content area of 1.15 em, near DejaVu Sans Mono's 1.164: at 800
and 200, the case of mirrors/cm6/view/test/webtest-coords.ts:248 put a point 7 px below a line's text 0.2 px short
of the next line), no line gap, no kerning, no GPOS or GDEF, and a GSUB whose only lookup maps box to itself under
the Arabic features isol, init, medi, fina and rlig: a font without them gets HarfBuzz's Arabic fallback shaping,
whose lam-alef ligatures, built from the presentation forms the cmap maps all to box, joined every two letters of an
Arabic run (Common characters such as a space included) into one cluster of one advance ("بب" measured 8 and 0
pixels; with the GSUB, 8 and 8). At the runner's font size of 16px, an advance is 0, 8 or 16 pixels: what cm6
measures is a function of the text alone, and the crate's layout fake reads the same table. Run twice, it writes the
same bytes (the head's dates are fixed).
"""
import json, os, sys, unicodedata
if sys.argv[1:] and sys.argv[1] in ('-h', '--help'):  # before fontTools, which only the venv above has
    print(__doc__); sys.exit(0)
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'tools', 'cm6', 'browser')
ADV = {'box': 500, 'wide': 1000, 'zero': 0}


def cls(cp):
    c = chr(cp)
    if unicodedata.category(c) in ('Mn', 'Me', 'Cf') or 0x1160 <= cp <= 0x11FF or 0xD7B0 <= cp <= 0xD7FF:
        return 'zero'
    if unicodedata.east_asian_width(c) in ('W', 'F'):
        return 'wide'
    return 'box'


def runs():
    out, cur = [], None
    for cp in range(0x110000):
        if 0xD800 <= cp <= 0xDFFF:
            if cur: out.append(cur); cur = None
            continue
        k = cls(cp)
        if cur and cur[2] == k and cur[1] == cp - 1:
            cur[1] = cp
        else:
            if cur: out.append(cur)
            cur = [cp, cp, k]
    out.append(cur)
    return out


def rect(w):
    pen = TTGlyphPen(None)
    if w:
        pen.moveTo((50, 0)); pen.lineTo((50, 700)); pen.lineTo((w - 50, 700)); pen.lineTo((w - 50, 0)); pen.closePath()
    return pen.glyph()


def main():
    rs = runs()
    order = ['.notdef', 'box', 'wide', 'zero']
    fb = FontBuilder(1000, isTTF=True)
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({})
    fb.setupGlyf({'.notdef': rect(500), 'box': rect(500), 'wide': rect(1000), 'zero': rect(0)})
    fb.setupHorizontalMetrics({'.notdef': (500, 50), 'box': (500, 50), 'wide': (1000, 50), 'zero': (0, 0)})
    fb.setupHorizontalHeader(ascent=900, descent=-250, lineGap=0)
    fb.setupNameTable({'familyName': 'Ferrum Test', 'styleName': 'Regular', 'uniqueFontIdentifier': 'Ferrum Test Regular',
                       'fullName': 'Ferrum Test Regular', 'psName': 'FerrumTest-Regular', 'version': 'Version 1.000'})
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-250, sTypoLineGap=0, usWinAscent=900, usWinDescent=250, fsType=0,
                achVendID='NONE', ulUnicodeRange1=0xFFFFFFFF, ulUnicodeRange2=0xFFFFFFFF, ulUnicodeRange3=0xFFFFFFFF,
                ulUnicodeRange4=0x7FFFFFF, ulCodePageRange1=0xFFFFFFFF, ulCodePageRange2=0xFFFFFFFF)
    fb.setupPost(isFixedPitch=0)
    from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
    addOpenTypeFeaturesFromString(fb.font, "languagesystem DFLT dflt;\nlanguagesystem arab dflt;\nlookup same { sub box by box; } same;\n" +
                                  "".join(f"feature {t} {{ script arab; lookup same; }} {t};\n" for t in ("isol", "init", "medi", "fina", "rlig")))
    fb.font['head'].created = fb.font['head'].modified = 0x7C259DC0  # 2001-01-01, so that a rebuild writes the same bytes
    mapping = {}
    for a, b, k in rs:
        for cp in range(a, b + 1):
            mapping[cp] = k
    subs = []
    for pid, eid in ((0, 6), (3, 10)):
        t = CmapSubtable.newSubtable(13)
        t.platformID, t.platEncID, t.language, t.cmap = pid, eid, 0, mapping
        subs.append(t)
    fb.font['cmap'].tables = subs
    os.makedirs(OUT, exist_ok=True)
    fb.save(os.path.join(OUT, 'ferrum-test.ttf'))
    table = {'font': 'tools/cm6/browser/ferrum-test.ttf', 'unicode': unicodedata.unidata_version,
             'units_per_em': 1000, 'ascender': 900, 'descender': 250, 'advance': ADV,
             'default': 'box', 'ranges': [[a, b, k] for a, b, k in rs if k != 'box']}
    with open(os.path.join(OUT, 'font-classes.json'), 'w') as f:
        json.dump(table, f, separators=(',', ':'))
        f.write('\n')
    print(f'{len(rs)} runs; {sum(1 for r in rs if r[2] != "box")} not box; unicode {unicodedata.unidata_version}')


if __name__ == '__main__':
    main()
