"""Extract only the plan layers used in the optional centreline test."""
import json
import pathlib
import sys

import pdfplumber

directory = pathlib.Path(sys.argv[1])
sheets = json.loads(sys.stdin.read())
for name, sheet in sheets.items():
    x0, y0 = sheet["crop"]
    with pdfplumber.open(directory / f"{name}-ref.pdf") as pdf:
        page = pdf.pages[0]
        scale = page.width / 1480
        regions = []
        for path in page.curves + page.rects:
            color = path["non_stroking_color"]
            if not path["fill"] or color not in ((0.13, 0, 0, 0), (0, 0, 0, 0.45)):
                continue
            x, z = path["x0"] / scale - x0, path["top"] / scale - y0
            w, h = path["width"] / scale, path["height"] / scale
            if w+h > 20 and x+w > 0 and x < 1180 and z+h > 0 and z < 920:
                pts = [[round(u/scale-x0, 1), round(v/scale-y0, 1)] for u, v in path["pts"]]
                regions.append([[x, z, w, h], color, pts])
        (directory / f"{name}-vector.json").write_text(json.dumps(regions))

