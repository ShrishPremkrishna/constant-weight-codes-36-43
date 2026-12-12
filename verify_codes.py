#!/usr/bin/env python3
"""Verify eleven binary constant-weight codes, independently of all search software.

Python 3.10 or newer. Pass the directory containing the eleven n-d-w.txt files.
Only the standard library is used. The reference counts are a dated comparison,
not an automatically refreshed claim of priority.
"""
import argparse
import hashlib
import json
import math
from collections import Counter
from itertools import combinations
from pathlib import Path


# Each entry gives n, d, w, size, table size on 2026-12-12, and pair counts
# at increasing even distances d, d+2, ..., 2w.
CASES = (
    (38,  8, 7, 1042, 992, (70781, 127505, 231074, 113001)),
    (37,  8, 7,  907, 873, (56774,  99387, 172999,  81711)),
    (36,  8, 7,  777, 775, (44383,  75277, 124936,  56880)),
    (38, 10, 8,  293, 292, (10865,  12182,  14389,   5342)),
    (37,  8, 6,  286, 284, (12094,  14894,  13767)),
    (38,  8, 6,  309, 308, (13472,  17645,  16469)),
    (39,  8, 7, 1237, 1160, (94492, 173170, 328837, 167967)),
    (40,  8, 7, 1308, 1231, (97936, 193732, 368735, 194375)),
    (41,  8, 7, 1393, 1308, (102592, 218964, 419263, 228709)),
    (42,  8, 7, 1497, 1408, (109533, 250836, 484809, 274578)),
    (43,  8, 7, 1613, 1591, (117684, 287804, 563358, 331232)),
)


def require(test, message):
    # Fail under python -O as well.
    if not test:
        raise ValueError(message)


def read_code(path, n, w, m):
    raw = path.read_bytes()
    lines = raw.decode("ascii").splitlines()
    require(len(lines) == m, f"{path}: expected {m} rows, found {len(lines)}")
    require(len(set(lines)) == m, f"{path}: duplicate rows")
    blocks = []
    for j, s in enumerate(lines, 1):
        require(len(s) == n and set(s) <= {"0", "1"}, f"{path}:{j}: malformed row")
        block = tuple(k for k, bit in enumerate(s, 1) if bit == "1")
        require(len(block) == w, f"{path}:{j}: expected weight {w}")
        blocks.append(block)
    return raw, blocks


def verify(directory, n, d, w, m, b, counts):
    path = directory / f"{n}-{d}-{w}.txt"
    raw, blocks = read_code(path, n, w, m)

    # First test: every unordered pair, independent of the packing test.
    words = [int(row, 2) for row in raw.splitlines()]
    dist = Counter((x ^ y).bit_count() for x, y in combinations(words, 2))
    pairs = math.comb(m, 2)
    require(sum(dist.values()) == pairs, f"{path}: wrong pair count")
    require(min(dist) == d, f"{path}: found minimum distance {min(dist)}")
    expect = dict(zip(range(d, 2*w + 1, 2), counts, strict=True))
    require(dict(dist) == expect, f"{path}: wrong pair histogram {dist}")

    # Second test: a common t-subset is equivalent to distance less than d.
    t = w - d//2 + 1
    owner = {}
    degrees = Counter()
    for j, block in enumerate(blocks, 1):
        degrees.update(block)
        for sub in combinations(block, t):
            if sub in owner:
                raise ValueError(f"{path}: rows {owner[sub]} and {j} share {sub}")
            owner[sub] = j
    require(len(owner) == m*math.comb(w, t), f"{path}: wrong subset count")

    # Independent count of all Hamming disagreements by columns.
    total = sum(r*(m-r) for r in degrees.values())
    require(total == sum(h*c for h, c in dist.items()), f"{path}: sum mismatch")
    require(1000*m >= 1001*b, f"{path}: less than 0.1% above the dated table")
    return {
        "file": path.name, "sha256": hashlib.sha256(raw).hexdigest(),
        "size": m, "minimum_distance": min(dist), "weight": w, "length": n,
        "reference_size": b, "gain_percent": round(100*(m-b)/b, 6),
        "pairs": pairs, "distance_histogram": dict(sorted(dist.items())),
        "t": t, "distinct_t_subsets": len(owner), "sum_of_distances": total,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, nargs="?", default=Path("."))
    directory = parser.parse_args().directory
    reports = [verify(directory, *case) for case in CASES]
    print(json.dumps({
        "reference": "https://aeb.win.tue.nl/codes/Andw.html",
        "reference_date": "2026-12-12", "codes": reports,
        "total_pairs": sum(r["pairs"] for r in reports),
        "total_distinct_subsets_across_separate_tests":
            sum(r["distinct_t_subsets"] for r in reports),
    }, indent=2))


if __name__ == "__main__":
    main()
