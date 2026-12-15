"""Check every short constant-weight code with the Python standard library."""
from itertools import combinations
from pathlib import Path
import re


def verify(path):
    n, d, w, size = map(int, path.stem.split("-"))
    lines = path.read_text(encoding="ascii").splitlines()
    if len(lines) != size + 1 or lines[0] != "$BASE=16":
        raise ValueError(f"{path.name}: wrong size or header")
    seen = set()
    for line, value in enumerate(lines[1:], 2):
        if not re.fullmatch("[0-9a-fA-F]+", value):
            raise ValueError(f"{path.name}:{line}: invalid hex")
        word = int(value, 16)
        if word.bit_length() > n or word.bit_count() != w:
            raise ValueError(f"{path.name}:{line}: wrong length or weight")
        points = [i for i in range(n) if word >> i & 1]
        for subset in combinations(points, w - d // 2 + 1):
            if subset in seen:
                raise ValueError(f"{path.name}:{line}: shared {subset}")
            seen.add(subset)
    return size


if __name__ == "__main__":
    files = sorted(Path(__file__).with_name("codes").glob("*.hex"))
    if not files:
        raise SystemExit("No files found")
    total = sum(verify(path) for path in files)
    print(f"Verified {len(files)} codes containing {total:,} words")
