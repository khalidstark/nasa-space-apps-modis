"""python -m almatafi.harmonize [--grid data/grid] [--out data/harmonized] [--model M1]"""

from __future__ import annotations

import argparse
from pathlib import Path

from almatafi.harmonize.build import build
from almatafi.harmonize.models import MODELS

REPO = Path(__file__).resolve().parents[3]


def main(argv=None) -> None:
    ap = argparse.ArgumentParser(description="Harmonize the monthly grid into VIIRS S-NPP-equivalent values.")
    ap.add_argument("--grid", type=Path, default=REPO / "data" / "grid")
    ap.add_argument("--out", type=Path, default=REPO / "data" / "harmonized")
    ap.add_argument("--reports", type=Path, default=REPO / "data" / "reports")
    ap.add_argument("--model", choices=MODELS, default="M1")
    args = ap.parse_args(argv)
    r = build(args.grid, args.out, args.reports, args.model)
    print(f"{r['rows']:,} cell-months, {r['covered_start']} … {r['covered_end']}, model {r['model']}; "
          f"months by origin {r['months_by_origin']}; {r['fallback_rows']:,} rows used a fallback stratum")
    print(f"report: {r['report_path']}")


if __name__ == "__main__":
    main()
