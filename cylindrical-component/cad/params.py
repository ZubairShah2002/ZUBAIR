"""
Single source of truth for the geometry of the Mechanical Cylindrical Component.

STATUS: PRELIMINARY. Every value below is an ESTIMATE derived from photographs
without a measurement scale. Absolute size was inferred from the hand in the
photos (about +/-20 %). Relative proportions are better (about +/-5-10 %).
None of these numbers is verified. All must be measured on the physical
sample before manufacture: see docs/MEASUREMENT_CHECKLIST.md.

Coordinate system (used by the CAD model, drawing and renders):
  * Z axis = axis of revolution, all features concentric on it.
  * Z = 0 at the stud-side face of the main body.
  * Threaded stud points to -Z ("bottom"); end flange is at +Z ("top").

Units: millimetres.
"""

# Reference diameter used to scale the proportional estimates.
REF_BODY_DIA = 50.0  # EST: from the hand scale in IMG_0209 / IMG_0210, about +/-20 %

# Each entry: key -> (code, description, ratio to body Ø, model value [mm], status)
# ratio is the photo-measured proportion; the model value is REF_BODY_DIA * ratio, rounded.
DIMS = {
    "A":  ("A",  "Main body diameter",                      1.00, 50.0, "EST"),
    "B":  ("B",  "Main body height (axial)",                0.49, 24.5, "EST"),
    "C":  ("C",  "Shoulder diameter",                       0.71, 35.5, "EST"),
    "D":  ("D",  "Shoulder height (axial)",                 0.17,  8.5, "EST"),
    "E":  ("E",  "Neck / upper shaft diameter",             0.45, 22.5, "EST"),
    "F":  ("F",  "Neck / upper shaft exposed height",       0.27, 13.5, "EST"),
    "G":  ("G",  "Top flange diameter",                     0.71, 35.5, "EST"),
    "H":  ("H",  "Top flange thickness",                    0.15,  7.5, "EST"),
    "J":  ("J",  "Threaded stud major diameter",            0.22, 11.0, "EST"),
    "K":  ("K",  "Threaded stud length (from body face)",   0.22, 11.0, "EST"),
}

# Edge breaks (45 deg chamfers). All EST: only their presence is suggested by the photos.
CHAMFERS = {
    "c_body_stud_side":    1.0,  # main body, outer edge on stud face (bright bevel ring in IMG_0206/0205)
    "c_body_shoulder_side": 0.5,  # main body, outer edge on shoulder side (burr/lip observed; TBC)
    "c_shoulder":          0.5,  # shoulder, outer edge towards neck
    "c_flange_top":        1.0,  # flange, outer edge on end face (chamfer ring visible in IMG_0203)
    "c_flange_bottom":     0.5,  # flange, outer edge towards neck
    "c_stud_tip":          1.0,  # stud lead-in chamfer
}

# Thread: NOT ASSIGNED. Spec, pitch, class and usable thread length are TBC.
THREAD_SPEC = "TBC"
# Visual-only pitch used for the render mesh (NOT a specification).
RENDER_THREAD_PITCH = 1.75   # visual only
RENDER_THREAD_PLAIN = 2.0    # visual only: plain/run-out length at the stud root


def v(key):
    """Model value [mm] for a dimension code."""
    return DIMS[key][3]


def z_levels():
    """Axial stations (mm) of every section boundary."""
    B, D, F, H, K = v("B"), v("D"), v("F"), v("H"), v("K")
    return {
        "stud_tip": -K,
        "body_bottom": 0.0,
        "body_top": B,
        "shoulder_top": B + D,
        "neck_top": B + D + F,
        "flange_top": B + D + F + H,
    }


def overall_height():
    z = z_levels()
    return z["flange_top"] - z["stud_tip"]


def profile():
    """
    Half cross-section (r, z) of the solid of revolution, as a closed polyline
    starting and ending on the axis. Used by the drawing and render scripts so
    every output shows the same geometry as the CAD model.
    """
    A, C, E, G, J = v("A") / 2, v("C") / 2, v("E") / 2, v("G") / 2, v("J") / 2
    z = z_levels()
    ch = CHAMFERS
    pts = [
        (0.0, z["stud_tip"]),
        (J - ch["c_stud_tip"], z["stud_tip"]),
        (J, z["stud_tip"] + ch["c_stud_tip"]),
        (J, z["body_bottom"]),
        (A - ch["c_body_stud_side"], z["body_bottom"]),
        (A, z["body_bottom"] + ch["c_body_stud_side"]),
        (A, z["body_top"] - ch["c_body_shoulder_side"]),
        (A - ch["c_body_shoulder_side"], z["body_top"]),
        (C, z["body_top"]),
        (C, z["shoulder_top"] - ch["c_shoulder"]),
        (C - ch["c_shoulder"], z["shoulder_top"]),
        (E, z["shoulder_top"]),
        (E, z["neck_top"]),
        (G - ch["c_flange_bottom"], z["neck_top"]),
        (G, z["neck_top"] + ch["c_flange_bottom"]),
        (G, z["flange_top"] - ch["c_flange_top"]),
        (G - ch["c_flange_top"], z["flange_top"]),
        (0.0, z["flange_top"]),
    ]
    return pts


if __name__ == "__main__":
    for k, d in DIMS.items():
        print(f"{k}: {d[1]:42s} ratio {d[2]:.2f}  model {d[3]:6.1f} mm  [{d[4]}]")
    print("Overall height:", overall_height())
