# Mechanical Cylindrical Component: preliminary supplier package (Rev 00)

**Status: PRELIMINARY, FOR SUPPLIER REVIEW. Not production-ready.** The component was
reverse-engineered from 8 photographs (`reference/`) that have no measurement scale.
All dimensions are photo-based estimates marked TBC. Material, surface finish, tolerances
and the thread specification are not assigned.

## Deliverables (`exports/`, `renders/`)

| File | Content |
|---|---|
| `*_rev00.step` | 3D solid (AP214), for supplier CAD |
| `*_rev00.stl` | Mesh, for visualisation (watertight) |
| `*_rev00.brep` | OpenCascade native B-rep |
| `cad/build_model.py` + `cad/params.py` | **Native, editable parametric CAD model** (CadQuery) |
| `*_drawing.pdf` | 3 × A3 drawing sheets. Sheet 1: views, section, isometric, title block. Sheet 2: dimension schedule, thread, chamfers, manufacturing info, inspection points. Sheet 3: renders compared with the photos |
| `*_drawing.dxf` | Sheet 1 as DXF R2010 with layers and native dimensions |
| `*_sheet1.png` | Preview of sheet 1 |
| `renders/*.png` | 2400×1800 renders (5 viewpoints) |
| `docs/MEASUREMENT_CHECKLIST.md` | What to measure on the sample before manufacture |

## Geometry (estimates; ratios are more reliable than absolute values)

| Code | Feature | Ratio to ØA | Model value (mm) |
|---|---|---|---|
| A | Main body Ø | 1.00 | (50) |
| B | Main body height | 0.49 | (24.5) |
| C | Shoulder Ø | 0.71 | (35.5) |
| D | Shoulder height | 0.17 | (8.5) |
| E | Neck Ø | 0.45 | (22.5) |
| F | Neck height | 0.27 | (13.5) |
| G | Flange Ø | 0.71 | (35.5) |
| H | Flange thickness | 0.15 | (7.5) |
| J | Stud major Ø | 0.22 | (11) |
| K | Stud length | 0.22 | (11) |

## Regenerating after measurement

Enter the measured values in `cad/params.py` (and set the status to VERIFIED), then run:

```bash
pip install cadquery ezdxf matplotlib trimesh pypdf scipy pillow
python3 cad/build_model.py        # STEP / STL / BREP
python3 tools/make_drawing.py     # PDF + DXF
python3 tools/verify.py           # re-opens every file and checks it against params.py
# renders (needs Node, three.js and Playwright): export tools/render/geometry.json from params.py,
# serve tools/render/ with three in node_modules, then: node tools/render/shoot.js http://localhost:PORT renders
```
