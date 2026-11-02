"""python -m almatafi.mock [--seed 2026] [--end 2026-10-31] [--regions nile-delta,rio-negro] [--out DIR]"""

from __future__ import annotations

import argparse
import time
from datetime import date
from pathlib import Path

from almatafi.mock.generate import DEFAULT_END, DEFAULT_SEED, generate, write
from almatafi.mock.regions import REGIONS

REPO = Path(__file__).resolve().parents[3]


def main(argv=None) -> None:
    ap = argparse.ArgumentParser(description="Write mock FIRMS CSVs in the archive format.")
    ap.add_argument("--out", type=Path, default=REPO / "data" / "raw" / "mock")
    ap.add_argument("--seed", type=int, default=DEFAULT_SEED)
    ap.add_argument("--end", type=date.fromisoformat, default=DEFAULT_END, help="last day, YYYY-MM-DD")
    ap.add_argument("--regions", default=",".join(REGIONS), help=f"comma list from: {', '.join(REGIONS)}")
    ap.add_argument("--messy-year", type=int, default=2016, help="year for the messy test files, 0 to skip")
    args = ap.parse_args(argv)

    regions = [r.strip() for r in args.regions.split(",") if r.strip()]
    unknown = set(regions) - set(REGIONS)
    if unknown:
        ap.error(f"unknown region(s): {', '.join(sorted(unknown))}")
    if args.end > date.today():
        ap.error("--end is in the future; ingest would drop those rows as bad_date")

    t0 = time.time()
    result = generate(args.seed, args.end, regions)
    manifest = write(result, args.out, args.seed, args.end, args.messy_year or None)
    print(f"MODIS rows: {len(result['MODIS']):,}  VIIRS rows: {len(result['VIIRS']):,}  "
          f"fires: {int((~result['events']['static']).sum()):,}")
    print(f"{len(manifest['files'])} files in {args.out} ({time.time() - t0:.1f}s)")


if __name__ == "__main__":
    main()
