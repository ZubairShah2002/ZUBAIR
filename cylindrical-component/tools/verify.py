"""Re-open every exported file and check it against the parameter file."""
import math
import os
import sys

import cadquery as cq
import ezdxf
import trimesh
from pypdf import PdfReader

ROOT = os.path.join(os.path.dirname(__file__), "..")
sys.path.insert(0, os.path.join(ROOT, "cad"))
import params as P  # noqa: E402

EX = os.path.join(ROOT, "exports")
N = "mechanical_cylindrical_component_PRELIM_rev00"
ok = True


def check(name, cond, info=""):
    global ok
    ok &= bool(cond)
    print(f"[{'PASS' if cond else 'FAIL'}] {name} {info}")


def pappus_volume(pts):
    """Exact volume of the revolved profile (shoelace + Pappus)."""
    a = cx = 0.0
    for (r1, z1), (r2, z2) in zip(pts, pts[1:] + pts[:1]):
        c = r1 * z2 - r2 * z1
        a += c
        cx += (r1 + r2) * c
    a /= 2
    cx /= 6 * a
    return abs(2 * math.pi * cx * a)


v_exp = pappus_volume(P.profile())
z = P.z_levels()

# STEP
s = cq.importers.importStep(os.path.join(EX, N + ".step")).val()
bb = s.BoundingBox()
check("STEP opens, valid solid", s.isValid())
check("STEP volume = profile volume", abs(s.Volume() - v_exp) / v_exp < 1e-4, f"{s.Volume():.1f} vs {v_exp:.1f} mm3")
check("STEP bbox Ø = A", abs(bb.xlen - P.v("A")) < 0.05, f"{bb.xlen:.2f}")
check("STEP height = overall", abs(bb.zlen - P.overall_height()) < 0.05, f"{bb.zlen:.2f}")
check("STEP concentric (bbox centred on axis)", abs(bb.center.x) < 1e-3 and abs(bb.center.y) < 1e-3)
# concentricity of every section: section through the solid at mid-height of each feature
for key, z0, z1, d in [("J", z["stud_tip"] + 2, -1, P.v("J")), ("A", 1.5, z["body_top"] - 1, P.v("A")),
                       ("C", z["body_top"], z["shoulder_top"] - 1, P.v("C")),
                       ("E", z["shoulder_top"], z["neck_top"], P.v("E")),
                       ("G", z["neck_top"] + 1, z["flange_top"] - 1.5, P.v("G"))]:
    zm = (z0 + z1) / 2
    sec = cq.Workplane().add(s).section(zm).val().BoundingBox()
    check(f"STEP section Ø{key} at z={zm:.1f}", abs(sec.xlen - d) < 0.05 and abs(sec.center.x) < 1e-3,
          f"{sec.xlen:.2f} (expected {d:g})")

# BREP
b = cq.Shape.importBrep(os.path.join(EX, N + ".brep"))
check("BREP opens, same volume", abs(b.Volume() - v_exp) / v_exp < 1e-4)

# STL
m = trimesh.load(os.path.join(EX, N + ".stl"))
check("STL watertight", m.is_watertight)
check("STL volume within 0.5 %", abs(m.volume - v_exp) / v_exp < 5e-3, f"{m.volume:.1f}")
check("STL extents", abs(m.extents[2] - P.overall_height()) < 0.05, str(m.extents.round(2)))

# DXF
doc = ezdxf.readfile(os.path.join(EX, N + "_drawing.dxf"))
aud = doc.audit()
check("DXF opens, audit no errors", len(aud.errors) == 0, f"errors={len(aud.errors)} fixes={len(aud.fixes)}")
dims = [d.dxf.text for d in doc.modelspace().query("DIMENSION")]
want = [f"{'%%c' if k in 'ACEGJ' else ''}{k} ({P.v(k):g})" for k in "ABCDEFGHJK"]
check("DXF carries every dimension code with model value", all(w in dims for w in want), f"{len(dims)} dims")

# PDF
r = PdfReader(os.path.join(EX, N + "_drawing.pdf"))
txt = " ".join(p.extract_text() for p in r.pages)
check("PDF opens, 3 sheets", len(r.pages) == 3)
check("PDF size A3 landscape", abs(float(r.pages[0].mediabox.width) - 1190.55) < 1)
for k in "ABCDEFGHJK":
    check(f"PDF shows code {k} = ({P.v(k):g})", f"{k} ({P.v(k):g})" in txt)
for t in ["Mechanical Cylindrical Component", "Component Technical Drawing", "PRELIMINARY – FOR SUPPLIER REVIEW"]:
    check(f"PDF title block: {t}", t in txt)

# renders
for f in sorted(os.listdir(os.path.join(ROOT, "renders"))):
    from PIL import Image
    im = Image.open(os.path.join(ROOT, "renders", f))
    check(f"render {f}", im.size == (2400, 1800), str(im.size))

print("\nALL CHECKS PASSED" if ok else "\nSOME CHECKS FAILED")
sys.exit(0 if ok else 1)
