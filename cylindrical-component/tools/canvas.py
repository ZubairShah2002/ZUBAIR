"""
Tiny 2D drawing abstraction with two back ends (matplotlib -> PDF, ezdxf -> DXF),
so the PDF drawing and the DXF drawing are produced from identical geometry.
All coordinates are paper millimetres (A3 landscape, 420 x 297).
"""
import math

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.patches import Polygon, Circle, Arc, Rectangle  # noqa: E402

PT_PER_MM = 72 / 25.4

# line weights in mm (ISO 128: thick 0.5, thin 0.25)
LW = {"OUTLINE": 0.5, "THIN": 0.25, "CENTER": 0.18, "HIDDEN": 0.25, "DIM": 0.18,
      "HATCH": 0.13, "BORDER": 0.7, "TITLE": 0.35, "CUT": 0.5}
LS = {"CENTER": (0, (12, 2.5, 1.5, 2.5)), "HIDDEN": (0, (4, 2)), "CUT": (0, (12, 2.5, 1.5, 2.5))}

DXF_LAYERS = {
    "OUTLINE": (7, "CONTINUOUS", 50), "THIN": (7, "CONTINUOUS", 25),
    "CENTER": (1, "CENTER", 18), "HIDDEN": (3, "HIDDEN", 25), "DIM": (4, "CONTINUOUS", 18),
    "HATCH": (8, "CONTINUOUS", 13), "BORDER": (7, "CONTINUOUS", 70), "TITLE": (7, "CONTINUOUS", 35),
    "TEXT": (7, "CONTINUOUS", 18), "CUT": (1, "CENTER", 50), "MASK": (7, "CONTINUOUS", 0),
}


class MplCanvas:
    def __init__(self, w=420, h=297):
        self.fig = plt.figure(figsize=(w / 25.4, h / 25.4))
        self.ax = self.fig.add_axes([0, 0, 1, 1])
        self.ax.set_xlim(0, w)
        self.ax.set_ylim(0, h)
        self.ax.set_aspect("equal")
        self.ax.axis("off")

    def _lw(self, layer):
        return LW.get(layer, 0.25) * PT_PER_MM

    def line(self, p1, p2, layer="OUTLINE"):
        self.ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color="black", lw=self._lw(layer),
                     linestyle=LS.get(layer, "-"), solid_capstyle="butt", zorder=3)

    def polyline(self, pts, layer="OUTLINE", closed=False, fill=None, zorder=3):
        pts = list(pts)
        self.ax.add_patch(Polygon(pts, closed=closed, fill=fill is not None,
                                  facecolor=fill if fill else "none", edgecolor="black",
                                  lw=self._lw(layer), linestyle=LS.get(layer, "-"),
                                  joinstyle="miter", zorder=zorder))

    def hatch(self, pts, spacing=1.6, angle=45):
        self.ax.add_patch(Polygon(pts, closed=True, fill=False, hatch="////",
                                  edgecolor="black", lw=0, zorder=2))
        plt.rcParams["hatch.linewidth"] = LW["HATCH"] * PT_PER_MM

    def circle(self, c, r, layer="OUTLINE"):
        self.ax.add_patch(Circle(c, r, fill=False, edgecolor="black", lw=self._lw(layer),
                                 linestyle=LS.get(layer, "-"), zorder=3))

    def arc(self, c, r, a0, a1, layer="THIN"):
        self.ax.add_patch(Arc(c, 2 * r, 2 * r, theta1=a0, theta2=a1, edgecolor="black",
                              lw=self._lw(layer), linestyle=LS.get(layer, "-"), zorder=3))

    def rect(self, x, y, w, h, layer="TITLE", fill=None):
        self.ax.add_patch(Rectangle((x, y), w, h, fill=fill is not None, facecolor=fill or "none",
                                    edgecolor="black", lw=self._lw(layer), zorder=1))

    def text(self, p, s, size=2.5, ha="left", va="baseline", rot=0, bold=False):
        # size = text height in mm (cap height approx)
        self.ax.text(p[0], p[1], s, fontsize=size * PT_PER_MM / 0.72, ha=ha, va=va, rotation=rot,
                     family="DejaVu Sans", weight="bold" if bold else "normal", zorder=5,
                     rotation_mode="anchor")

    def arrow(self, tip, direction, size=2.5):
        dx, dy = direction
        n = math.hypot(dx, dy)
        dx, dy = dx / n, dy / n
        w = size * 0.18
        b = (tip[0] - dx * size, tip[1] - dy * size)
        pts = [tip, (b[0] - dy * w, b[1] + dx * w), (b[0] + dy * w, b[1] - dx * w)]
        self.ax.add_patch(Polygon(pts, closed=True, facecolor="black", edgecolor="black",
                                  lw=0.1, zorder=4))

    def image(self, img, x, y, w, h):
        self.ax.imshow(img, extent=(x, x + w, y, y + h), zorder=2, interpolation="lanczos")

    # --- dimensions (drawn as graphics in the PDF) -------------------------------------------
    def dim_linear(self, p1, p2, at, text, horizontal=True, size=2.5):
        _dim_graphics(self, p1, p2, at, text, horizontal, size)

    def leader(self, tip, knee, text, size=2.5):
        self.line(tip, knee, "DIM")
        end = (knee[0] + (12 if knee[0] >= tip[0] else -12), knee[1])
        self.line(knee, end, "DIM")
        self.arrow(tip, (tip[0] - knee[0], tip[1] - knee[1]))
        ha = "left" if knee[0] >= tip[0] else "right"
        self.text((knee[0] + (1 if ha == "left" else -1), knee[1] + 0.8), text, size, ha=ha)

    def save(self, path):
        self.fig.savefig(path)


def _dim_graphics(cv, p1, p2, at, text, horizontal, size):
    ext_gap, ext_over = 1.0, 2.0
    if horizontal:
        y = at
        for p in (p1, p2):
            s = 1 if y > p[1] else -1
            if abs(y - p[1]) > ext_gap:
                cv.line((p[0], p[1] + s * ext_gap), (p[0], y + s * ext_over), "DIM")
        a, b = (p1[0], y), (p2[0], y)
        cv.line(a, b, "DIM")
        d = 1 if b[0] > a[0] else -1
        cv.arrow(a, (-d, 0))
        cv.arrow(b, (d, 0))
        cv.text(((a[0] + b[0]) / 2, y + 1.0), text, size, ha="center")
    else:
        x = at
        for p in (p1, p2):
            s = 1 if x > p[0] else -1
            if abs(x - p[0]) > ext_gap:
                cv.line((p[0] + s * ext_gap, p[1]), (x + s * ext_over, p[1]), "DIM")
        a, b = (x, p1[1]), (x, p2[1])
        cv.line(a, b, "DIM")
        d = 1 if b[1] > a[1] else -1
        cv.arrow(a, (0, -d))
        cv.arrow(b, (0, d))
        cv.text((x - 1.0, (a[1] + b[1]) / 2), text, size, ha="center", va="baseline", rot=90)


class DxfCanvas:
    """Same API, writes a DXF R2010 file. Dimensions are native DIMENSION entities."""

    def __init__(self):
        import ezdxf
        self.doc = ezdxf.new("R2010", setup=True)
        self.doc.units = 4  # mm
        self.msp = self.doc.modelspace()
        for name, (col, lt, lw) in DXF_LAYERS.items():
            if name not in self.doc.layers:
                self.doc.layers.add(name, color=col, linetype=lt, lineweight=lw)
        st = self.doc.dimstyles.get("EZDXF")
        st.dxf.dimtxt = 2.5
        st.dxf.dimasz = 2.5
        st.dxf.dimexe = 2.0
        st.dxf.dimexo = 1.0
        st.dxf.dimgap = 0.8
        st.dxf.dimtad = 1
        st.dxf.dimdec = 1
        self.doc.header["$LTSCALE"] = 0.5

    def line(self, p1, p2, layer="OUTLINE"):
        self.msp.add_line(p1, p2, dxfattribs={"layer": layer})

    def polyline(self, pts, layer="OUTLINE", closed=False, fill=None, zorder=3):
        if fill:  # white solid hatch masks entities drawn earlier (hidden-line removal)
            h = self.msp.add_hatch(dxfattribs={"layer": "MASK"})
            h.rgb = (255, 255, 255)
            h.set_solid_fill(color=7, rgb=(255, 255, 255))
            h.paths.add_polyline_path(list(pts), is_closed=True)
        self.msp.add_lwpolyline(list(pts), close=closed, dxfattribs={"layer": layer})

    def hatch(self, pts, spacing=1.6, angle=45):
        h = self.msp.add_hatch(color=8, dxfattribs={"layer": "HATCH"})
        h.set_pattern_fill("ANSI31", scale=0.6)
        h.paths.add_polyline_path(list(pts), is_closed=True)

    def circle(self, c, r, layer="OUTLINE"):
        self.msp.add_circle(c, r, dxfattribs={"layer": layer})

    def arc(self, c, r, a0, a1, layer="THIN"):
        self.msp.add_arc(c, r, a0, a1, dxfattribs={"layer": layer})

    def rect(self, x, y, w, h, layer="TITLE", fill=None):
        self.msp.add_lwpolyline([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], close=True,
                                dxfattribs={"layer": layer})

    def text(self, p, s, size=2.5, ha="left", va="baseline", rot=0, bold=False):
        from ezdxf.enums import TextEntityAlignment as A
        al = {("left", "baseline"): A.LEFT, ("center", "baseline"): A.CENTER,
              ("right", "baseline"): A.RIGHT, ("left", "center"): A.MIDDLE_LEFT,
              ("center", "center"): A.MIDDLE_CENTER, ("right", "center"): A.MIDDLE_RIGHT,
              ("left", "top"): A.TOP_LEFT, ("center", "top"): A.TOP_CENTER,
              ("right", "top"): A.TOP_RIGHT}.get((ha, va), A.LEFT)
        t = self.msp.add_text(s.replace("Ø", "%%c").replace("±", "%%p").replace("°", "%%d"),
                              height=size * 0.8, rotation=rot, dxfattribs={"layer": "TEXT"})
        t.set_placement(p, align=al)

    def arrow(self, tip, direction, size=2.5):
        dx, dy = direction
        n = math.hypot(dx, dy)
        dx, dy = dx / n, dy / n
        w = size * 0.18
        b = (tip[0] - dx * size, tip[1] - dy * size)
        h = self.msp.add_solid([tip, (b[0] - dy * w, b[1] + dx * w), (b[0] + dy * w, b[1] - dx * w)],
                               dxfattribs={"layer": "DIM"})
        return h

    def image(self, *a, **k):
        pass  # raster images are not embedded in the DXF

    def dim_linear(self, p1, p2, at, text, horizontal=True, size=2.5):
        txt = text.replace("Ø", "%%c")
        if horizontal:
            d = self.msp.add_linear_dim(base=(p1[0], at), p1=p1, p2=p2, angle=0, text=txt,
                                        dimstyle="EZDXF", dxfattribs={"layer": "DIM"})
        else:
            d = self.msp.add_linear_dim(base=(at, p1[1]), p1=p1, p2=p2, angle=90, text=txt,
                                        dimstyle="EZDXF", dxfattribs={"layer": "DIM"})
        d.render()

    def leader(self, tip, knee, text, size=2.5):
        self.line(tip, knee, "DIM")
        end = (knee[0] + (12 if knee[0] >= tip[0] else -12), knee[1])
        self.line(knee, end, "DIM")
        self.arrow(tip, (tip[0] - knee[0], tip[1] - knee[1]))
        ha = "left" if knee[0] >= tip[0] else "right"
        self.text((knee[0] + (1 if ha == "left" else -1), knee[1] + 0.8), text, size, ha=ha)

    def save(self, path):
        self.doc.saveas(path)
