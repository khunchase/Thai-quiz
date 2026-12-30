"""
Makes src/fonts/kanit-signs-*.woff2: Kanit with ข, ง, ท and ก drawn the way Thai signs often have them, as V, J, и and n.
Everything else is Kanit's own. Needs `pip install fonttools brotli`; run from the project's root.
"""
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

TOP = 540
KHO, NGO, THO, KO = 'uni0E02', 'uni0E07', 'uni0E17', 'uni0E01'


def polygon(*contours):
    pen = TTGlyphPen(None)
    for points in contours:
        pen.moveTo(points[0])
        for point in points[1:]:
            pen.qCurveTo(*point) if isinstance(point[0], tuple) else pen.lineTo(point)
        pen.closePath()
    return pen.glyph()


def shift_marks(font, name, dx):
    """Moves where tone marks and vowels sit on a letter."""
    for lookup in font['GPOS'].table.LookupList.Lookup:
        for sub in lookup.SubTable:
            sub = getattr(sub, 'ExtSubTable', sub)
            if sub.LookupType == 4 and name in sub.BaseCoverage.glyphs:
                for anchor in sub.BaseArray.BaseRecord[sub.BaseCoverage.glyphs.index(name)].BaseAnchor:
                    if anchor:
                        anchor.XCoordinate += dx


for weight in (300, 400, 500):
    font = TTFont(f'node_modules/@fontsource/kanit/files/kanit-thai-{weight}-normal.woff2')
    glyphs, widths = font['glyf'], font['hmtx']
    e = glyphs['uni0E40']
    e_points = e.getCoordinates(glyphs)[0]
    left = min(x for x, y in e_points if y == TOP)
    stem = max(x for x, y in e_points if y == TOP) - left

    # V: the arms are a little wider than a stem across, as they lean.
    old = glyphs[KHO]
    a, b = old.xMin - 20, old.xMax
    arm, middle = round(stem * 1.1), (old.xMin - 20 + old.xMax) // 2
    foot = round(arm * 0.62)
    glyphs[KHO] = polygon(
        [(a, TOP), (a + arm, TOP), (middle, round(stem * 1.15)), (b - arm, TOP), (b, TOP), (middle + foot, 0), (middle - foot, 0)]
    )
    widths[KHO] = (widths[KHO][0] - 10, a)

    # J: narrower than Kanit's, so the marks above move with its stem.
    old_right, right = glyphs[NGO].xMax, 270 + stem
    curve = round(stem * 1.25)
    glyphs[NGO] = polygon([
        (right - stem, TOP), (right, TOP), (right, curve), ((right, 0), (right - curve, 0)), (25, 0), (25, round(stem * 0.86)),
        (right - stem - 45, round(stem * 0.86)), ((right - stem, round(stem * 0.86)), (right - stem, round(stem * 0.86) + 45)),
    ])
    shift_marks(font, NGO, right - old_right)
    widths[NGO] = (right + left, 25)

    # и: two stems and a line rising between them.
    old = glyphs[THO]
    a, b = old.xMin, old.xMax
    glyphs[THO] = polygon([
        (a, 0), (a, TOP), (a + stem, TOP), (a + stem, round(stem * 1.75)), (b - stem - 20, TOP), (b, TOP),
        (b, 0), (b - stem, 0), (b - stem, TOP - round(stem * 1.75)), (a + stem + 20, 0),
    ])
    widths[THO] = (widths[THO][0], a)

    # n: one plain arch, without the beak. Round letters rise a little above the flat ones.
    old = glyphs[KO]
    a, b, top = old.xMin + 15, old.xMax, old.yMax
    middle, inner = (a + b) // 2, top - round(stem * 0.85)
    glyphs[KO] = polygon([
        (a, 0), (a, top - 220), ((a, top - 105), (a + 115, top), (middle, top)), ((b - 115, top), (b, top - 105), (b, top - 220)),
        (b, 0), (b - stem, 0), (b - stem, top - 225),
        ((b - stem, inner - 65), (b - stem - 65, inner), (middle, inner)), ((a + stem + 65, inner), (a + stem, inner - 65), (a + stem, top - 225)),
        (a + stem, 0),
    ])
    widths[KO] = (widths[KO][0], a)

    for record in font['name'].names:
        if record.nameID in (1, 4, 16):
            record.string = record.toUnicode().replace('Kanit', 'Kanit Signs')
        if record.nameID == 6:
            record.string = record.toUnicode().replace('Kanit', 'KanitSigns')
    font.flavor = 'woff2'
    font.save(f'src/fonts/kanit-signs-{weight}.woff2')
