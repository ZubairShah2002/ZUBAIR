"""Build the drawing package: DXF (sheet 1) and multi-page PDF (sheets 1-3)."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from matplotlib.backends.backend_pdf import PdfPages  # noqa: E402

from canvas import MplCanvas, DxfCanvas  # noqa: E402
import sheet1  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "exports")
NAME = "mechanical_cylindrical_component_PRELIM_rev00"


def main():
    dxf = DxfCanvas()
    sheet1.sheet1(dxf)
    dxf.save(os.path.join(OUT, NAME + "_drawing.dxf"))

    pages = []
    c1 = MplCanvas()
    sheet1.sheet1(c1)
    pages.append(c1)
    try:
        import sheets23
        for fn in (sheets23.sheet2, sheets23.sheet3):
            c = MplCanvas()
            fn(c)
            pages.append(c)
    except ImportError:
        pass
    with PdfPages(os.path.join(OUT, NAME + "_drawing.pdf"), metadata={
            "Title": "Mechanical Cylindrical Component – Component Technical Drawing (PRELIMINARY)",
            "Subject": "Preliminary supplier review drawing – all dimensions TBC"}) as pdf:
        for c in pages:
            pdf.savefig(c.fig)
    pages[0].fig.savefig(os.path.join(OUT, NAME + "_sheet1.png"), dpi=200)
    print("pages:", len(pages))


if __name__ == "__main__":
    main()
