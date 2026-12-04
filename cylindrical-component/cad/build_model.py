"""
Native parametric CAD model (CadQuery / OpenCascade) of the
Mechanical Cylindrical Component. PRELIMINARY: all dimensions are estimates.

Each cylindrical section is modelled as its own feature, chamfered, then
fused into one concentric solid on the Z axis. The thread is represented
cosmetically (stud modelled at its major diameter), which is the usual
CAD practice; the thread spec is TBC.

Run:  python3 cad/build_model.py
Writes: exports/*.step, *.stl, *.brep
"""
import os
import sys

import cadquery as cq

sys.path.insert(0, os.path.dirname(__file__))
import params as P  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), "..", "exports")
NAME = "mechanical_cylindrical_component_PRELIM_rev00"


def section(dia, z0, h, ch_bottom=0.0, ch_top=0.0):
    """One concentric cylindrical section from z0 to z0+h, with optional outer-edge chamfers."""
    s = cq.Workplane("XY").workplane(offset=z0).circle(dia / 2).extrude(h)
    if ch_bottom > 0:
        s = s.faces("<Z").edges().chamfer(ch_bottom)
    if ch_top > 0:
        s = s.faces(">Z").edges().chamfer(ch_top)
    return s


def build():
    z = P.z_levels()
    ch = P.CHAMFERS
    v = P.v

    # 1. Threaded stud (cosmetic thread: major diameter, lead-in chamfer)
    stud = section(v("J"), z["stud_tip"], v("K"), ch_bottom=ch["c_stud_tip"])
    # 2. Main body
    body = section(v("A"), z["body_bottom"], v("B"),
                   ch_bottom=ch["c_body_stud_side"], ch_top=ch["c_body_shoulder_side"])
    # 3. Shoulder (stepped section between body and neck)
    shoulder = section(v("C"), z["body_top"], v("D"), ch_top=ch["c_shoulder"])
    # 4. Neck / upper shaft
    neck = section(v("E"), z["shoulder_top"], v("F"))
    # 5. Top flange / cap
    flange = section(v("G"), z["neck_top"], v("H"),
                     ch_bottom=ch["c_flange_bottom"], ch_top=ch["c_flange_top"])

    part = stud.union(body).union(shoulder).union(neck).union(flange).clean()
    return part


def main():
    os.makedirs(OUT, exist_ok=True)
    part = build()
    solid = part.val()
    assert solid.isValid(), "Model is not a valid solid"
    cq.exporters.export(part, os.path.join(OUT, NAME + ".step"))
    cq.exporters.export(part, os.path.join(OUT, NAME + ".stl"),
                        tolerance=0.01, angularTolerance=0.05)
    solid.exportBrep(os.path.join(OUT, NAME + ".brep"))
    bb = solid.BoundingBox()
    print(f"valid={solid.isValid()} volume={solid.Volume():.1f} mm^3")
    print(f"bbox X {bb.xmin:.2f}..{bb.xmax:.2f}  Y {bb.ymin:.2f}..{bb.ymax:.2f}  Z {bb.zmin:.2f}..{bb.zmax:.2f}")


if __name__ == "__main__":
    main()
