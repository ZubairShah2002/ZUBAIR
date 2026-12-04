# Quilting & Panel-Cutting Line: 3D Digital Twin

A Three.js digital twin of the mattress-panel line in the reference photos in `reference/` (`ref01`–`ref09` are the main set; `photo1`–`photo3` are the earlier set):

1. **Multi-needle chain-stitch quilting machine**: head-end drive housing on red anti-vibration mounts, operator-side end frame, needle beam with two staggered rows of needle bars and presser feet, thread-guide comb, front chrome feed/tension rollers on shaped brackets, batting roll, backing feed, output pull rollers, a free-standing HMI console, the blue diamond-plate access step, the feed rack with its hex-chuck unwind roll and translucent canopy, and the floor roller bed.
2. **Overhead transfer and festoon frame**: square-tube portals with idler rollers and an LED batten. The quilted web hangs in a buffer loop between the two machines.
3. **HY-FQ-2 panel cutter**: grey cabinet with four leaves per side and red-tinted polycarbonate windows (the upstream white leaf stands open, as in photo 2), the far-end column, infeed tower with pinch rollers and operator controls, gantry beam with linear rail, drag chain and red LED strip, a travelling knife/edging carriage with thread cones, and the white C-channel outfeed conveyor with a dark belt and a cut panel.
4. The pile of quilted off-cuts and the steel-portal factory hall seen in all three photos.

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
* **Run / 360° / AO**: machine motion (needles, rollers, carriage, belt), slow auto-orbit, and ambient occlusion.

URL parameters: `?machine=cutter&view=front`, `?view=photo3`, `?select=Outfeed%20Belt%20Conveyor`, `?still` (no motion), `?noao`, `?nohall`.

## Accuracy notes

Dimensions were reconstructed from the photographs using the operators, the access step and the conveyor height as scale references. They are approximate, at about ±10%. Parts hidden in all three photos are reduced to plausible enclosures: the cabinet interior, the looper housing, and the rear of the needle beam. Manufacturer logos and web addresses on the cabinet doors are left out on purpose. Only the model designation "HY-FQ-2" on the gantry is reproduced.
