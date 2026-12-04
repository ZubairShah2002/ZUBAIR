"""
Sheet 1: orthographic views (first-angle), section A-A, isometric, title block, notes.
Drawn through the canvas abstraction so the PDF and the DXF carry identical geometry.
"""
import math
import os
import sys

import numpy as np
from scipy.spatial import ConvexHull

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "cad"))
import params as P  # noqa: E402

DATE = "2026-12-04"
W, H = 420, 297


def fmt(x):
    return f"{x:g}"


def dtext(code, dia=False):
    return f"{'Ø' if dia else ''}{code} ({fmt(P.v(code))})"


# ---------------------------------------------------------------------------- frame / title
def frame(cv, sheet, sheets, title_extra=""):
    cv.rect(10, 10, W - 20, H - 20, "BORDER")
    # zone ticks
    for i in range(1, 8):
        x = 10 + i * (W - 20) / 8
        cv.line((x, 10), (x, 15), "THIN")
        cv.line((x, H - 10), (x, H - 15), "THIN")
    for i in range(1, 4):
        y = 10 + i * (H - 20) / 4
        cv.line((10, y), (15, y), "THIN")
        cv.line((W - 10, y), (W - 15, y), "THIN")
    cv.text((15, H - 9), "PRELIMINARY – FOR SUPPLIER REVIEW – NOT FOR PRODUCTION", 2.5, bold=True)
    cv.text((W - 15, H - 9), f"SHEET {sheet} OF {sheets}", 2.5, ha="right", bold=True)
    title_block(cv, sheet, sheets)


def title_block(cv, sheet, sheets):
    x0, y0, w, h = 240, 10, 170, 66
    cv.rect(x0, y0, w, h, "TITLE")
    rows = [
        # (label, value, x, y, width, height)
        ("PART NAME", "Mechanical Cylindrical Component", 0, 54, 110, 12),
        ("DRAWING STATUS", "PRELIMINARY – FOR SUPPLIER REVIEW", 110, 54, 60, 12),
        ("DRAWING TITLE", "Component Technical Drawing", 0, 42, 110, 12),
        ("DRAWING NUMBER", "TBC", 110, 42, 35, 12),
        ("REVISION", "00", 145, 42, 25, 12),
        ("MATERIAL", "TBC", 0, 30, 55, 12),
        ("SURFACE TREATMENT", "TBC", 55, 30, 55, 12),
        ("UNITS", "mm", 110, 30, 20, 12),
        ("SCALE (A3)", "1:1", 130, 30, 20, 12),
        ("SHEET", f"{sheet} / {sheets}", 150, 30, 20, 12),
        ("GENERAL TOLERANCES", "TBC", 0, 18, 55, 12),
        ("SURFACE FINISH", "TBC", 55, 18, 55, 12),
        ("DATE", DATE, 110, 18, 30, 12),
        ("PROJECTION", "", 140, 0, 30, 18),
        ("DRAWN / CHECKED / APPROVED", "TBC / TBC / TBC", 0, 6, 110, 12),
        ("DO NOT SCALE", "DRAWING", 110, 6, 30, 12),
        ("ALL DIMENSIONS TBC", "photo-based estimates", 0, 0, 110, 6),
        ("", "", 110, 0, 30, 6),
    ]
    for lab, val, x, y, ww, hh in rows:
        cv.rect(x0 + x, y0 + y, ww, hh, "TITLE")
        if hh >= 12:
            cv.text((x0 + x + 1.2, y0 + y + hh - 3.2), lab, 1.6)
            cv.text((x0 + x + 1.2, y0 + y + 2.2), val, min(2.6, (ww - 2.5) / (max(len(val), 1) * 0.95)), bold=True)
        elif lab:
            cv.text((x0 + x + 1.2, y0 + y + 1.6), f"{lab}: {val}", 1.8, bold=True)
    # first-angle projection symbol
    px, py = x0 + 141, y0 + 3
    cx = px + 6
    cv.polyline([(cx - 4, py + 4.5), (cx + 6, py + 2), (cx + 6, py + 11), (cx - 4, py + 8.5)], "THIN", closed=True)
    cv.line((cx - 6, py + 6.5), (cx + 8, py + 6.5), "CENTER")
    ccx = px + 21
    cv.circle((ccx, py + 6.5), 4.5, "THIN")
    cv.circle((ccx, py + 6.5), 2.0, "THIN")
    cv.line((ccx - 6, py + 6.5), (ccx + 6, py + 6.5), "CENTER")
    cv.line((ccx, py + 0.5), (ccx, py + 12.5), "CENTER")
    cv.text((px + 14.5, py - 1.9), "FIRST ANGLE", 1.6, ha="center")


# ---------------------------------------------------------------------------- views
def mirrored(pts, cx, cy):
    right = [(cx + r, cy + z) for r, z in pts]
    left = [(cx - r, cy + z) for r, z in reversed(pts)]
    return right + left[1:-1]


def elevation(cv, cx, cy, thread=True):
    """Front/side elevation of the solid of revolution. cy = paper y of Z=0."""
    pts = P.profile()
    cv.polyline(mirrored(pts, cx, cy), "OUTLINE", closed=True, fill="white")
    # edge lines across the part at every profile vertex (circular edges seen edge-on)
    seen = set()
    for r, z in pts:
        if r > 0 and (round(z, 3)) not in seen:
            rr = max(rad for rad, zz in pts if abs(zz - z) < 1e-6)
            cv.line((cx - rr, cy + z), (cx + rr, cy + z), "OUTLINE")
            seen.add(round(z, 3))
    z = P.z_levels()
    cv.line((cx, cy + z["stud_tip"] - 5), (cx, cy + z["flange_top"] + 5), "CENTER")
    if thread:
        rm = P.v("J") / 2 * 0.86
        z1 = z["stud_tip"] + P.CHAMFERS["c_stud_tip"] * 0.4
        z2 = -P.RENDER_THREAD_PLAIN
        cv.line((cx - rm, cy + z1), (cx - rm, cy + z2), "THIN")
        cv.line((cx + rm, cy + z1), (cx + rm, cy + z2), "THIN")
        cv.line((cx - P.v("J") / 2, cy + z2), (cx + P.v("J") / 2, cy + z2), "THIN")


def front_view(cv, cx, cy):
    elevation(cv, cx, cy)
    z = P.z_levels()
    A, C, E, G, J = (P.v(k) / 2 for k in "ACEGJ")
    # diameters
    cv.dim_linear((cx - A, cy + 13), (cx + A, cy + 13), cy + 13, dtext("A", True))
    zs = (z["body_top"] + z["shoulder_top"]) / 2 - 1.5
    cv.dim_linear((cx - C, cy + zs), (cx + C, cy + zs), cy + zs, dtext("C", True))
    zn = (z["shoulder_top"] + z["neck_top"]) / 2 - 1.5
    cv.dim_linear((cx - E, cy + zn), (cx + E, cy + zn), cy + zn, dtext("E", True))
    cv.dim_linear((cx - G, cy + z["flange_top"]), (cx + G, cy + z["flange_top"]),
                  cy + z["flange_top"] + 8, dtext("G", True))
    cv.dim_linear((cx - J, cy + z["stud_tip"]), (cx + J, cy + z["stud_tip"]),
                  cy + z["stud_tip"] - 7, dtext("J", True))
    # axial: right chain B, F ; left chain K, D, H ; overall far right
    xr = cx + A + 9
    cv.dim_linear((cx + A, cy + z["body_bottom"]), (cx + A, cy + z["body_top"]), xr, dtext("B"), horizontal=False)
    cv.dim_linear((cx + E, cy + z["shoulder_top"]), (cx + E, cy + z["neck_top"]), xr, dtext("F"), horizontal=False)
    xl = cx - A - 9
    cv.dim_linear((cx - J, cy + z["stud_tip"]), (cx - J, cy + z["body_bottom"]), xl, dtext("K"), horizontal=False)
    cv.dim_linear((cx - C, cy + z["body_top"]), (cx - C, cy + z["shoulder_top"]), xl, dtext("D"), horizontal=False)
    cv.dim_linear((cx - G, cy + z["neck_top"]), (cx - G, cy + z["flange_top"]), xl, dtext("H"), horizontal=False)
    cv.dim_linear((cx + J, cy + z["stud_tip"]), (cx + G, cy + z["flange_top"]), cx + A + 19,
                  f"OVERALL ({fmt(P.overall_height())})", horizontal=False)
    # thread callout
    cv.leader((cx + J, cy - 6), (cx + A + 2, cy - 13), "THREAD: TBC (note 4)", 2.0)
    cv.text((cx, cy + z["stud_tip"] - 17), "FRONT VIEW", 3.0, ha="center", bold=True)


def side_view(cv, cx, cy):
    elevation(cv, cx, cy)
    z = P.z_levels()
    ch = P.CHAMFERS
    A, C, G, J = (P.v(k) / 2 for k in "ACGJ")
    s = 2.0
    cv.leader((cx - G + 0.3, cy + z["flange_top"] - 0.3), (cx - G - 8, cy + z["flange_top"] + 6),
              f"C{fmt(ch['c_flange_top'])} (EST) TBC", s)
    cv.leader((cx + G - 0.2, cy + z["neck_top"] + 0.2), (cx + G + 9, cy + z["neck_top"] - 4),
              f"C{fmt(ch['c_flange_bottom'])} (EST) TBC", s)
    cv.leader((cx - C + 0.2, cy + z["shoulder_top"] - 0.2), (cx - A - 3, cy + z["shoulder_top"] + 4),
              f"C{fmt(ch['c_shoulder'])} (EST) TBC", s)
    cv.leader((cx + A - 0.2, cy + z["body_top"] - 0.2), (cx + A + 6, cy + z["body_top"] + 6),
              f"C{fmt(ch['c_body_shoulder_side'])} (EST) TBC", s)
    cv.leader((cx - A + 0.3, cy + 0.3), (cx - A - 6, cy - 6), f"C{fmt(ch['c_body_stud_side'])} (EST) TBC", s)
    cv.leader((cx + J - 0.3, cy + z["stud_tip"] + 0.3), (cx + A, cy + z["stud_tip"] - 4),
              f"C{fmt(ch['c_stud_tip'])} (EST) TBC", s)
    cv.text((cx, cy + z["stud_tip"] - 17), "SIDE VIEW (LEFT)", 3.0, ha="center", bold=True)
    cv.text((cx, cy + z["stud_tip"] - 21), "identical to front view – part is axisymmetric", 1.8, ha="center")


def section_view(cv, cx, cy):
    pts = P.profile()
    outline = mirrored(pts, cx, cy)
    cv.hatch(outline)
    cv.polyline(outline, "OUTLINE", closed=True)
    seen = set()
    for r, z in pts:
        if r > 0 and round(z, 3) not in seen:
            rr = max(rad for rad, zz in pts if abs(zz - z) < 1e-6)
            cv.line((cx - rr, cy + z), (cx + rr, cy + z), "OUTLINE")
            seen.add(round(z, 3))
    z = P.z_levels()
    cv.line((cx, cy + z["stud_tip"] - 5), (cx, cy + z["flange_top"] + 5), "CENTER")
    cv.text((cx, cy + z["stud_tip"] - 17), "SECTION A-A", 3.0, ha="center", bold=True)
    cv.text((cx, cy + z["stud_tip"] - 21), "shown as one-piece solid for geometry only", 1.8, ha="center")
    cv.text((cx, cy + z["stud_tip"] - 24), "internal construction / joints TBC – see note 6", 1.8, ha="center")


def centre_cross(cv, c, r):
    cv.line((c[0] - r - 4, c[1]), (c[0] + r + 4, c[1]), "CENTER")
    cv.line((c[0], c[1] - r - 4), (c[0], c[1] + r + 4), "CENTER")


def top_view(cv, c):
    """View from above (flange end). First angle: placed below the front view."""
    A, E, G = P.v("A") / 2, P.v("E") / 2, P.v("G") / 2
    ch = P.CHAMFERS
    cv.circle(c, A, "OUTLINE")
    cv.circle(c, A - ch["c_body_shoulder_side"], "OUTLINE")
    cv.circle(c, G, "OUTLINE")
    cv.circle(c, G - ch["c_flange_top"], "OUTLINE")
    cv.circle(c, E, "HIDDEN")
    centre_cross(cv, c, A)
    # cutting plane A-A (through the axis, parallel to the front view)
    y = c[1]
    for sx in (-1, 1):
        x_end = c[0] + sx * (A + 9)
        cv.line((c[0] + sx * (A + 2), y), (x_end, y), "CUT")
        cv.line((x_end, y), (x_end, y + 1), "CUT")
        cv.arrow((x_end, y + 6), (0, 1), 3)
        cv.line((x_end, y + 1), (x_end, y + 3), "DIM")
        cv.text((x_end + sx * 2.5, y + 4), "A", 3.5, ha="center", bold=True)
    cv.text((c[0], c[1] - A - 9), "TOP VIEW (FLANGE END)", 3.0, ha="center", bold=True)
    cv.text((c[0], c[1] - A - 13), "neck ØE shown hidden", 1.8, ha="center")


def bottom_view(cv, c):
    """View from below (stud end). First angle: placed above the front view."""
    A, J = P.v("A") / 2, P.v("J") / 2
    ch = P.CHAMFERS
    cv.circle(c, A, "OUTLINE")
    cv.circle(c, A - ch["c_body_stud_side"], "OUTLINE")
    cv.circle(c, J, "OUTLINE")
    cv.circle(c, J - ch["c_stud_tip"], "OUTLINE")
    cv.arc(c, J * 0.86, 0, 270, "THIN")  # cosmetic thread (minor dia, schematic)
    centre_cross(cv, c, A)
    cv.leader((c[0] + J * 0.86 * math.cos(math.radians(30)), c[1] + J * 0.86 * math.sin(math.radians(30))),
              (c[0] + A + 4, c[1] + 16), "THREAD: TBC", 2.0)
    cv.text((c[0] - A - 4, c[1] + A - 2), "BOTTOM VIEW", 3.0, ha="right", bold=True)
    cv.text((c[0] - A - 4, c[1] + A - 6), "(STUD END)", 3.0, ha="right", bold=True)


def iso_view(cv, cx, cy, scale=1.0, stud_up=True):
    """Isometric line view with painter's-algorithm hidden-line removal."""
    pts = P.profile()
    if stud_up:
        pts = [(r, -z) for r, z in pts]
    c30, s30 = math.cos(math.radians(30)), math.sin(math.radians(30))
    th = np.linspace(0, 2 * np.pi, 181)

    def ell(r, z):
        X, Y = r * np.cos(th), r * np.sin(th)
        return np.column_stack([cx + scale * (X - Y) * c30, cy + scale * ((X + Y) * s30 + z)])

    segs = []
    for (r1, z1), (r2, z2) in zip(pts[:-1], pts[1:]):
        if abs(z2 - z1) < 1e-9:
            continue
        if z1 > z2:
            (r1, z1), (r2, z2) = (r2, z2), (r1, z1)
        segs.append((r1, z1, r2, z2))
    segs.sort(key=lambda s: (s[1], s[3]))
    for r1, z1, r2, z2 in segs:
        P1, P2 = ell(max(r1, 1e-3), z1), ell(max(r2, 1e-3), z2)
        allp = np.vstack([P1, P2])
        hull = allp[ConvexHull(allp).vertices]
        cv.polyline([tuple(p) for p in hull], "OUTLINE", closed=True, fill="white", zorder=3)
        if r2 > 1e-6:
            cv.polyline([tuple(p) for p in P2], "OUTLINE", closed=True, zorder=3)
    if stud_up:
        # cosmetic thread rings on the visible half of the stud (visual only)
        J = P.v("J") / 2
        thf = np.linspace(-0.25 * np.pi, 0.75 * np.pi, 60)
        zz = np.arange(-P.RENDER_THREAD_PLAIN - 0.3, -P.v("K") + P.CHAMFERS["c_stud_tip"], -P.RENDER_THREAD_PITCH)
        for z in -zz:
            X, Y = J * np.cos(thf + np.pi), J * np.sin(thf + np.pi)
            seg = np.column_stack([cx + scale * (X - Y) * c30, cy + scale * ((X + Y) * s30 + z)])
            cv.polyline([tuple(p) for p in seg], "THIN", closed=False, zorder=4)
    cv.text((cx, cy - scale * 70), "ISOMETRIC VIEW", 3.0, ha="center", bold=True)
    cv.text((cx, cy - scale * 70 - 4), "oriented stud-up, as photographed", 1.8, ha="center")


NOTES = [
    "1. PRELIMINARY DRAWING FOR SUPPLIER REVIEW. NOT FOR PRODUCTION UNTIL ALL TBC ITEMS ARE CONFIRMED.",
    "2. ALL DIMENSIONS ARE ESTIMATES FROM PHOTOGRAPHS WITHOUT A SCALE (absolute size approx. ±20 %, proportions approx. ±5–10 %).",
    "    Values in ( ) are for visual reference only and must not be used for manufacture. Every dimension is TBC – see sheet 2.",
    "3. ALL DIAMETERS CONCENTRIC ON ONE COMMON AXIS. Coaxiality / runout tolerance: TBC.",
    "4. THREAD (ØJ): specification, pitch, tolerance class, usable length and run-out are TBC. Thread shown cosmetically.",
    "5. CHAMFERS SHOWN ARE ESTIMATED EDGE BREAKS (sizes TBC). Edge-break / deburr requirement for other edges: TBC.",
    "6. SAMPLE SHOWS JOINT LINES AND DEPOSITS AT NECK–FLANGE, NECK–SHOULDER, SHOULDER–BODY AND STUD–BODY JUNCTIONS (possible",
    "    weld or adhesive). One-piece vs. assembled construction: TBC. A burr / thin lip is visible on the body edge at the shoulder side.",
    "7. MATERIAL, SURFACE TREATMENT, SURFACE FINISH (Ra) AND GENERAL TOLERANCES: TBC.",
]


def sheet1(cv):
    frame(cv, 1, 3)
    cy = 150  # paper y of Z = 0 for the elevations
    front_view(cv, 75, cy)
    bottom_view(cv, (75, 252), )
    top_view(cv, (75, 78))
    side_view(cv, 178, cy)
    section_view(cv, 272, cy)
    iso_view(cv, 362, 205, 0.85)
    # notes
    y = 108
    cv.text((128, y + 4), "NOTES", 2.8, bold=True)
    for i, n in enumerate(NOTES):
        cv.text((128, y - 1 - i * 3.6), n, 1.9)
    cv.text((15, 30), "DIMENSION FORMAT:  ØA (50)  =  code A, estimated value 50 mm, TO BE CONFIRMED.", 2.0, bold=True)
    cv.text((15, 26), "Codes A–K are listed with photo ratios and the measurement method on sheet 2.", 2.0)
    cv.text((15, 21), "Model reference: body Ø scaled to 50 mm (EST). Coordinate Z=0 at stud-side body face.", 2.0)
    cv.text((15, 16), "3D: STEP / STL / BREP exported from the same parametric model (cad/params.py).", 2.0)
