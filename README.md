# Binary constant-weight codes

I search for large sets of binary words with a fixed weight and a minimum distance. I started with [11 codes](https://github.com/ShrishPremkrishna/constant-weight-codes-36-43/tree/5df97f6) at lengths 36–43. This is my collection of the strongest constructions I’ve verified for each set of parameters.

## Results

Each linked size is a lower bound on A(n,d,w). The row gives the length n and the column gives (distance d, weight w). These are project results. Some have since been surpassed in [Andries Brouwer’s table](https://aeb.win.tue.nl/codes/Andw.html).

| n | (8,6) | (8,7) | (10,7) | (10,8) |
|---:|---:|---:|---:|---:|
| 36 | — | [777](codes/36-8-7-777.hex) | — | — |
| 37 | [286](codes/37-8-6-286.hex) | [907](codes/37-8-7-907.hex) | — | — |
| 38 | [309](codes/38-8-6-309.hex) | [1042](codes/38-8-7-1042.hex) | — | [293](codes/38-10-8-293.hex) |
| 39 | — | [1237](codes/39-8-7-1237.hex) | — | — |
| 40 | — | [1308](codes/40-8-7-1308.hex) | — | — |
| 41 | — | [1393](codes/41-8-7-1393.hex) | — | — |
| 42 | — | [1497](codes/42-8-7-1497.hex) | — | — |
| 43 | — | [1613](codes/43-8-7-1613.hex) | — | — |
| 44 | [578](codes/44-8-6-578.hex) | — | — | — |
| 45 | [594](codes/45-8-6-594.hex) | [1989](codes/45-8-7-1989.hex) | — | — |
| 46 | [615](codes/46-8-6-615.hex) | [2294](codes/46-8-7-2294.hex) | — | — |
| 47 | — | [2644](codes/47-8-7-2644.hex) | — | — |
| 48 | — | [3052](codes/48-8-7-3052.hex) | — | — |
| 49 | — | [3437](codes/49-8-7-3437.hex) | — | — |
| 50 | — | [3527](codes/50-8-7-3527.hex) | — | [1206](codes/50-10-8-1206.hex) |
| 51 | — | [3839](codes/51-8-7-3839.hex) | — | [1389](codes/51-10-8-1389.hex) |
| 52 | — | [3892](codes/52-8-7-3892.hex) | — | [1603](codes/52-10-8-1603.hex) |
| 53 | — | [4261](codes/53-8-7-4261.hex) | — | [1840](codes/53-10-8-1840.hex) |
| 54 | — | [4777](codes/54-8-7-4777.hex) | — | [2122](codes/54-10-8-2122.hex) |
| 55 | — | [5303](codes/55-8-7-5303.hex) | — | [2452](codes/55-10-8-2452.hex) |
| 56 | — | [5923](codes/56-8-7-5923.hex) | — | [2829](codes/56-10-8-2829.hex) |
| 57 | — | [6287](codes/57-8-7-6287.hex) | [605](codes/57-10-7-605.hex) | [2890](codes/57-10-8-2890.hex) |
| 58 | — | [6635](codes/58-8-7-6635.hex) | — | [2957](codes/58-10-8-2957.hex) |
| 59 | [1272](codes/59-8-6-1272.hex) | [6912](codes/59-8-7-6912.hex) | [638](codes/59-10-7-638.hex) | [3075](codes/59-10-8-3075.hex) |
| 60 | — | [7211](codes/60-8-7-7211.hex) | [642](codes/60-10-7-642.hex) | [3141](codes/60-10-8-3141.hex) |
| 61 | — | — | [679](codes/61-10-7-679.hex) | [3354](codes/61-10-8-3354.hex) |
| 62 | — | — | — | [3793](codes/62-10-8-3793.hex) |
| 63 | — | — | — | [4306](codes/63-10-8-4306.hex) |
| 64 | — | — | — | [4832](codes/64-10-8-4832.hex) |

At (60,8,7) I reached 7,211 by splitting polynomial words into compatible pairs, then searching across all coordinates. The December 14, 2026 [table](https://aeb.win.tue.nl/codes/Andw.html) listed 7,206. [Longer constructions](lifts/) use compact certificates.

## How I search

I started by exchanging groups of words in Rafael Portugal Porto’s codes. At length 46 I extended the [Steiner system on 42 points](https://doi.org/10.1007/s10623-026-01888-w). I kept 462 blocks and added 153 using four new coordinates.

For lengths 57–59, I used seven columns of eight symbols. Cubics over GF(8) give 4,096 words. Two distinct cubics agree in at most three columns, so any new word occupying at most three columns is compatible with that entire layer. Starting from 1,512 blocks in [Jack Yuam’s code](https://aeb.win.tue.nl/codes/cwc/d8/a58.8.7.6592H), I searched over column rotations and symbol translations, then traded individual words. [This generator](gf8.js) reconstructs all three codes.

## Check the files

Each `codes/n-d-w-M.hex` contains `$BASE=16` followed by M hexadecimal words. Pad on the left to n bits. Run `python3 verify_codes.py` with Python 3.10+ to check sizes, weights and minimum distances. Two weight-w words violate the distance requirement exactly when they share a subset of size w − d/2 + 1.

Shrish Premkrishna · I used OpenAI Codex for computational search and verification.
