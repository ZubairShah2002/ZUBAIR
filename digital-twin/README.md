# Quilting & Panel-Cutting Line: 3D Digital Twin

A Three.js digital twin of the mattress-panel line in the reference photos in `reference/` (`ref01`–`ref09` are the main set; `photo1`–`photo3` are the earlier set):

1. **Multi-needle chain-stitch quilting machine**:
   * both end housings on red levelling mounts, each with an upper box carrying a blue reset and red E-stop;
   * black bellows and a grey output-side operator panel on the head end;
   * needle beam with two rows of needle bars, thread-guide comb, and a looper row with blue holders;
   * perforated baskets of looper thread cones under the bed;
   * chrome feed rollers on bracket plates with large hub discs, grey ticking rolls, and the white backing feed;
   * black and brown take-off rollers on white pivot arms;
   * a net-covered top canopy with the needle-thread cone rack;
   * the console cabinet with touchscreen, red isolator, green tower light and paper signs;
   * the blue step, and the feed rack with its sloping rod bed and a cream wadding roll in orange saddles.
2. **Overhead festoon frame across the aisle**: white posts, box beams with LED strips, aluminium idlers on round bearing plates, a low return roller frame, and a red air gun with a blue hose. The web is grey honeycomb-quilted ticking on top with white non-woven backing underneath.
3. **HY-FQ-2 cross-cutter**:
   * the anthracite infeed nose and table, the blue step, and a black presser roller;
   * a gantry beam with two traversing heads: an overlock edging head and a circular-knife head with an orange guard, each with thread cones and a cable chain;
   * the operator cabinet with red window, button strip, "Auto cross quilting" HMI on an articulated arm, amber tower light, and grey/white doors with red windows;
   * the red-window far column, the HY-FQ-2 discharge beam, and a skirted teal-belt conveyor carrying a cut panel.
4. **Orange panel stacker**: slatted orange cage, grey control column with HMI and green tower light, aluminium bridge, gripper bar, and a stack of cut panels.
5. The selvedge off-cut pile and the steel-portal factory hall.

All geometry, materials and textures (quilt stitch pattern, batting fibre, tread plate, concrete, belt weave, decals, HMI screen) are generated in code. There are no external models or textures.

## Run

The page uses ES modules, so it has to be served over HTTP:

```bash
cd digital-twin
python3 -m http.server 8000
# open http://localhost:8000/
```

Three.js r170 is included in `vendor/` (MIT licence), so the page runs offline and can go straight onto a website.

## Controls

* **Drag** to orbit 360°, **right-drag** or **Shift-drag** to pan, **scroll** to zoom toward the cursor.
* **Machine**: frame the whole line, the quilter, or the HY-FQ-2.
* **Camera views**: Perspective, Top, Front (long side, flow left → right), Rear, Left (feed end), Right (discharge end).
* **Reference photo stations (1–9)**: move the camera to where each of `ref01`–`ref09` was taken and show the photo. *Overlay on 3D* lays it semi-transparently over the model so you can compare them directly.
* **Components**: click any part in the scene or the list to highlight it, read its description and approximate envelope, and focus the camera on it.
* **Run / 360° / AO**: machine motion (needles, rollers, cutting heads, belt, stacker gripper), slow auto-orbit, and ambient occlusion.

URL parameters: `?machine=cutter&view=front`, `?view=photo3`, `?select=Outfeed%20Belt%20Conveyor`, `?still` (no motion), `?noao`, `?nohall`.

## Accuracy notes

Dimensions were reconstructed from the photographs using the operators, the access step and the conveyor height as scale references. They are approximate, at about ±10%. Parts hidden in all the photos are reduced to plausible enclosures: the cabinet interior, the looper housing, and the rear of the needle beam. Manufacturer logos and web addresses on the cabinet doors are left out on purpose. Only the model designation "HY-FQ-2" on the gantry is reproduced.
