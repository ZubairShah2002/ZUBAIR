"""Sheet 2: dimension schedule, manufacturing information, measurement checklist.
Sheet 3: 3D renders and photo reference comparison (PDF only)."""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "cad"))
import params as P  # noqa: E402
from sheet1 import frame  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), "..")

METHOD = {
    "A": "Micrometer, 3 positions",
    "B": "Height gauge or caliper depth",
    "C": "Caliper / micrometer",
    "D": "Height gauge, body face→shoulder face",
    "E": "Micrometer (clean deposits first)",
    "F": "Height gauge, shoulder→flange face",
    "G": "Caliper / micrometer",
    "H": "Caliper / micrometer",
    "J": "Micrometer on crests + pitch gauge",
    "K": "Caliper, body face→stud tip",
}


def table(cv, x, y, cols, rows, size=2.0, rh=5.2, head_size=2.0):
    """cols: [(title, width)], rows: list of lists of strings. y = top edge."""
    tw = sum(w for _, w in cols)
    cv.rect(x, y - rh, tw, rh, "TITLE", fill="#e8e8e8")
    cx = x
    for t, w in cols:
        cv.text((cx + 1, y - rh + 1.6), t, head_size, bold=True)
        cx += w
    for i, r in enumerate(rows):
        yy = y - rh * (i + 2)
        cv.rect(x, yy, tw, rh, "THIN")
        cx = x
        for (t, w), val in zip(cols, r):
            cv.text((cx + 1, yy + 1.6), val, size)
            cx += w
    cx = x
    for _, w in cols[:-1]:
        cx += w
        cv.line((cx, y), (cx, y - rh * (len(rows) + 1)), "THIN")
    return y - rh * (len(rows) + 1)


def sheet2(cv):
    frame(cv, 2, 3)
    cv.text((15, 278), "SHEET 2 – DIMENSION SCHEDULE, MANUFACTURING INFORMATION AND MEASUREMENT CHECKLIST", 3.2, bold=True)
    cv.text((15, 272.5), "STATUS LEGEND:  EST = estimated from photographs (not verified)   |   TBC = to be confirmed by measurement / customer   |"
            "   VERIFIED = measured on physical sample (none yet)", 2.0)

    cols = [("CODE", 11), ("FEATURE", 58), ("RATIO/ØA", 17), ("EST. mm", 16), ("STATUS", 17),
            ("MEASURED", 20), ("TOL.", 10), ("METHOD", 59)]
    rows = []
    for k, (code, desc, ratio, val, st) in P.DIMS.items():
        rows.append([code, ("Ø " if k in "ACEGJ" else "") + desc, f"{ratio:.2f}", f"({val:g})",
                     f"{st} / TBC", "________", "TBC", METHOD[k]])
    rows.append(["OA", "Overall length (stud tip to flange face)", f"{P.overall_height() / P.v('A'):.2f}",
                 f"({P.overall_height():g})", "EST / TBC", "________", "TBC", "Caliper, stud tip→flange face"])
    cv.text((15, 265), "1. DIMENSION SCHEDULE (codes as used on sheet 1)", 2.6, bold=True)
    yb = table(cv, 15, 262, cols, rows)

    cv.text((15, yb - 6), "2. EDGE BREAKS / CHAMFERS (estimated, 45°)", 2.6, bold=True)
    ch = P.CHAMFERS
    crow = [
        ["Main body – stud-side outer edge", f"C{ch['c_body_stud_side']:g}", "EST / TBC", "bevel ring visible (IMG_0206, IMG_0205)"],
        ["Main body – shoulder-side outer edge", f"C{ch['c_body_shoulder_side']:g}", "EST / TBC", "burr / thin lip seen (IMG_0207) – deburr"],
        ["Shoulder – outer edge to neck side", f"C{ch['c_shoulder']:g}", "EST / TBC", "small edge break visible"],
        ["Flange – end-face outer edge", f"C{ch['c_flange_top']:g}", "EST / TBC", "chamfer ring visible (IMG_0203)"],
        ["Flange – neck-side outer edge", f"C{ch['c_flange_bottom']:g}", "EST / TBC", "small edge break visible"],
        ["Stud – lead-in chamfer", f"C{ch['c_stud_tip']:g}", "EST / TBC", "chamfered start of thread visible"],
        ["Inside corners neck/flange, neck/shoulder", "R TBC", "TBC", "deposits obscure the corners – inspect"],
    ]
    yb2 = table(cv, 15, yb - 9, [("EDGE", 72), ("SIZE", 18), ("STATUS", 18), ("PHOTO EVIDENCE", 72)], crow)

    cv.text((15, yb2 - 6), "3. THREAD (stud ØJ) – NOT ASSIGNED", 2.6, bold=True)
    trow = [
        ["Thread standard / designation", "TBC", "measure major Ø; metric + unified pitch gauges"],
        ["Pitch", "TBC", "thread pitch gauge; coarse appearance in photos only"],
        ["Tolerance class", "TBC", "customer to specify / check with ring gauge"],
        ["Hand", "TBC (presumed right-hand)", "verify by inspection"],
        ["Full-thread length / run-out", "TBC", "plain portion near body face visible (IMG_0204)"],
        ["Stud attachment to body", "TBC", "integral, screwed-in or welded? ring visible at root"],
    ]
    table(cv, 15, yb2 - 9, [("ITEM", 58), ("VALUE", 42), ("HOW TO CONFIRM", 80)], trow)

    # right column: manufacturing info
    x = 232
    lines = [
        ("4. COMPONENT DESCRIPTION", True),
        ("Solid-of-revolution metal component, all sections concentric on one axis:", False),
        ("  large cylindrical main body (ØA) – threaded male stud (ØJ) on one end face –", False),
        ("  stepped shoulder (ØC) on the other face – reduced neck / upper shaft (ØE) –", False),
        ("  end flange / cap (ØG). Machined (turned) metallic surfaces, silver finish.", False),
        ("", False),
        ("5. MATERIAL AND SURFACE", True),
        ("Material: TO BE CONFIRMED (appears metallic, silver; not identified from photos).", False),
        ("Surface treatment / coating: TO BE CONFIRMED.", False),
        ("Surface roughness (Ra): TO BE CONFIRMED. Sample shows turned / faced finish.", False),
        ("", False),
        ("6. MANUFACTURING FEASIBILITY CONSIDERATIONS (for supplier comment)", True),
        ("• All features are coaxial cylinders, faces and chamfers – the geometry is", False),
        ("  suitable for turning; supplier to propose route (process not assumed).", False),
        ("• The sample shows joint lines / deposits at neck–flange, neck–shoulder,", False),
        ("  shoulder–body and stud–body (possible weld or adhesive). Confirm whether", False),
        ("  a one-piece part or the same assembly construction is required.", False),
        ("• Flange is wider than the neck: the neck forms an undercut between shoulder", False),
        ("  and flange – consider tool access / grooving width F.", False),
        ("• Thread form and run-out at the stud root to be agreed once thread is known.", False),
        ("• Concentricity between ØA, ØC, ØE, ØG and ØJ is likely functional – TBC.", False),
        ("", False),
        ("7. CRITICAL ITEMS REQUIRING CONFIRMATION BEFORE QUOTATION", True),
        ("1) All dimensions A–K and overall length   2) Thread specification and length", False),
        ("3) Material   4) Surface finish / treatment   5) General tolerances", False),
        ("6) One-piece vs. assembled construction   7) Edge-break / chamfer sizes", False),
        ("8) Concentricity / runout requirement   9) Quantity and inspection report", False),
        ("", False),
        ("8. INSPECTION POINTS (dimensional verification)", True),
        ("IP1 ØA, ØC, ØE, ØG, ØJ – diameters, 2 orientations each, 90° apart", False),
        ("IP2 B, D, F, H, K and overall length – axial positions from datum face", False),
        ("IP3 Thread – go / no-go ring gauge per confirmed spec", False),
        ("IP4 Coaxiality / runout of ØC, ØE, ØG, ØJ relative to ØA – TBC values", False),
        ("IP5 Flatness / perpendicularity of body faces and flange end face – TBC", False),
        ("IP6 Chamfers / edge breaks present; no burrs (lip at body edge on sample)", False),
        ("IP7 Visual: surface finish, no cracks or porosity at joints (if assembled)", False),
    ]
    yy = 265
    for t, bold in lines:
        cv.text((x, yy), t, 2.6 if bold else 2.0, bold=bold)
        yy -= 4.6 if bold else 3.75
    cv.text((x, yy - 3), "Measurement checklist: docs/MEASUREMENT_CHECKLIST.md (fill in and return).", 2.0, bold=True)


def sheet3(cv):
    frame(cv, 3, 3)
    cv.text((15, 278), "SHEET 3 – 3D MODEL RENDERS AND COMPARISON WITH THE REFERENCE PHOTOGRAPHS", 3.2, bold=True)
    cv.text((15, 272.5), "Renders are generated from the same profile as the CAD model (cad/params.py). Thread in renders is a visual helix only – "
            "not a thread specification. Renders are for visual reference, not for measurement.", 2.0)
    rd = os.path.join(ROOT, "renders")
    rf = os.path.join(ROOT, "reference")

    def put(path, x, y, w, crop=None, label=""):
        im = Image.open(path).convert("RGB")
        if crop:
            im = im.crop(crop)
        h = w * im.height / im.width
        cv.image(im, x, y, w, h)
        cv.rect(x, y, w, h, "THIN")
        cv.text((x, y - 3.5), label, 2.0)
        return h

    # row 1: render vs photo pairs
    pairs = [
        ("render_front.png", (500, 150, 1900, 1700), "IMG_0207.jpg", (300, 500, 1250, 1550), "Front elevation, stud up"),
        ("render_iso_stud_up.png", (450, 150, 1950, 1650), "IMG_0205.jpg", (450, 150, 1650, 1350), "3/4 view from above, stud up"),
        ("render_side_flange_up.png", (500, 150, 1900, 1700), "IMG_0204.jpg", (500, 50, 1600, 1260), "Elevation, flange up"),
    ]
    x = 15
    for r, rc, p, pc, lab in pairs:
        put(os.path.join(rd, r), x, 192, 62, rc, "RENDER – " + lab)
        put(os.path.join(rf, p), x + 64, 192, 62, pc, "PHOTO " + p.replace(".jpg", ""))
        x += 133
    # row 2
    put(os.path.join(rd, "render_iso_flange_up.png"), 15, 98, 62, (500, 100, 1900, 1650), "RENDER – 3/4 view, flange up")
    put(os.path.join(rf, "IMG_0209.jpg"), 79, 98, 62, (750, 380, 1550, 1260), "PHOTO IMG_0209")
    put(os.path.join(rd, "render_stud_end.png"), 148, 98, 62, (450, 100, 1950, 1650), "RENDER – stud end, oblique")
    put(os.path.join(rf, "IMG_0206.jpg"), 212, 98, 62, (750, 450, 1600, 1330), "PHOTO IMG_0206")

    y = 88
    cv.text((15, y), "VISUAL QUALITY-CONTROL CHECK (model vs. photographs)", 2.6, bold=True)
    qc = [
        "✓ Section order matches: threaded stud – main body – shoulder – neck – end flange, all concentric.",
        "✓ Relative proportions taken from near-orthographic photos IMG_0207 and IMG_0210; ØC and ØG appear equal – CONFIRM.",
        "✓ Edge chamfers only where visible on the sample; no features added or removed.",
        "! Absolute size unknown (no scale in photos) – overall size could differ by about ±20 %.",
        "! Joint lines, deposits, burr and surface damage on the sample are NOT modelled (see sheet 1 note 6).",
        "! Thread shown cosmetically; designation and pitch are not derived from the photographs.",
    ]
    for i, t in enumerate(qc):
        cv.text((15, y - 5 - i * 3.9), t, 2.0)
    cv.text((15, 54), "DATA CONSISTENCY: the STEP/STL/BREP model, the DXF and this PDF are all generated from one parameter file;", 2.0)
    cv.text((15, 50), "the PDF and DXF views come from the same drawing code. Changing a measured value there regenerates every output.", 2.0)
    cv.text((15, 43), "This package is PRELIMINARY. It is not production-ready until all TBC items are confirmed.", 2.4, bold=True)
