# Eleven Binary Constant-Weight Codes (Lengths 36 to 43)

**Shrish Premkrishna** (`shrishp@stanford.edu`) · 12 December 2026

Explicit binary constant-weight codes establishing eleven improved lower bounds compared with [Andries Brouwer's table](https://aeb.win.tue.nl/codes/Andw.html) as of 12 December 2026. These certificates establish lower bounds only; priority and global optimality remain open.

## Summary of Bounds

| (n, d, w) | Table (2026-12-12) | Size | Gain | Binary | Hexadecimal |
| --- | ---: | ---: | ---: | --- | --- |
| (36, 8, 7) | 775 | 777 | +0.2581% | [36-8-7.txt](36-8-7.txt) | [36-8-7.hex](36-8-7.hex) |
| (37, 8, 7) | 873 | 907 | +3.8946% | [37-8-7.txt](37-8-7.txt) | [37-8-7.hex](37-8-7.hex) |
| (38, 8, 7) | 992 | 1042 | +5.0403% | [38-8-7.txt](38-8-7.txt) | [38-8-7.hex](38-8-7.hex) |
| (39, 8, 7) | 1160 | 1237 | +6.6379% | [39-8-7.txt](39-8-7.txt) | [39-8-7.hex](39-8-7.hex) |
| (40, 8, 7) | 1231 | 1308 | +6.2551% | [40-8-7.txt](40-8-7.txt) | [40-8-7.hex](40-8-7.hex) |
| (41, 8, 7) | 1308 | 1393 | +6.4985% | [41-8-7.txt](41-8-7.txt) | [41-8-7.hex](41-8-7.hex) |
| (42, 8, 7) | 1408 | 1497 | +6.3210% | [42-8-7.txt](42-8-7.txt) | [42-8-7.hex](42-8-7.hex) |
| (43, 8, 7) | 1591 | 1613 | +1.3828% | [43-8-7.txt](43-8-7.txt) | [43-8-7.hex](43-8-7.hex) |
| (37, 8, 6) | 284 | 286 | +0.7042% | [37-8-6.txt](37-8-6.txt) | [37-8-6.hex](37-8-6.hex) |
| (38, 8, 6) | 308 | 309 | +0.3247% | [38-8-6.txt](38-8-6.txt) | [38-8-6.hex](38-8-6.hex) |
| (38, 10, 8) | 292 | 293 | +0.3425% | [38-10-8.txt](38-10-8.txt) | [38-10-8.hex](38-10-8.hex) |

## File Formats

- **`n-d-w.txt`**: One length-`n` binary string per line, each with Hamming weight `w` and pairwise Hamming distance at least `d`. Coordinates are numbered from the left.
- **`n-d-w.hex`**: Uses `$BASE=16` on the first line; parse each subsequent line as a base-16 integer and zero-pad on the left to `n` bits.
- **`bounds.csv`**: Summary table of bounds, gains, pair counts, and SHA-256 hashes.
- **`reference.json`**: Retrieval date and SHA-256 hash of the Brouwer table snapshot used for comparison.
- **`verification.json`**: Full pairwise distance histograms and verification metadata for all eleven codes.
- **`verify_codes.py`**: Standalone Python 3.10+ verification script (standard library only).
- **`SHA256SUMS`** & **`README.txt`**: Original certificate manifest and plain-text overview.

## Verification

Requires Python 3.10 or later (standard library only):

```sh
python3 verify_codes.py .
```

This independently verifies all 6,394,433 unordered codeword pairs across the eleven codes, checking exact dimensions, weights, distinctness, complete distance histograms, forbidden `t`-subset uniqueness, and the column-sum distance identity.

To verify file integrity against the certificate manifest:

```sh
shasum -a 256 -c SHA256SUMS   # macOS
sha256sum -c SHA256SUMS       # Linux
```

## Attribution & Disclosure

All constructions start from Rafael Portugal Porto's codes of lengths 38 and 39 on [Andries Brouwer's table](https://aeb.win.tue.nl/codes/Andw.html). OpenAI Codex performed the computational search and drafted the verification software, with independent AI checks.
