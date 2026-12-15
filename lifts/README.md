# Longer codes

All entries have distance eight and weight seven. The links point to standalone checks or their entry files. Run each with Node.js from this directory.

| Length | Lower bound | Certificate |
|---:|---:|---|
| 161 | 621,644 | [Witt design, seven symbols](161.js) |
| 259 | 2,219,702 | [37 columns](259.js) |
| 300 | 7,424,469 | [Witt design, thirteen symbols](300.js) |
| 371 | 11,266,567 | [53 columns](371.js) |
| 1,449 | 4,080,339,170 | [Nine-symbol lift](161.js) |
| 2,401 | 30,413,386,040 | [Eight-symbol lift](300.js) |
| 13,041 | 26,771,265,361,512 | [Nine-symbol lift](161.js) |
| 16,807 | 73,022,721,400,041 | [Seven-symbol lift](300.js) |
| 117,369 | 175,646,284,978,324,986 | [Nine-symbol lift](161.js) |
| 117,649 | 175,646,284,978,324,986 | Append 280 zero positions to the preceding code |

For each parent support, evaluate every cubic of degree at most three at seven distinct field elements, putting one symbol in each parent column. Distinct cubics agree at most three times. Different parent supports share at most three columns. This proves the distance bound for the polynomial layer without expanding it. The certificates check the extra blocks separately.

At length 259 the 907-word parent contributes 907 × 2,401 words. Add 37 full columns and 41,958 residual words. At length 371 the corresponding counts are 4,261 × 2,401, 53 and 1,035,853. The script for 371 checks the residual words using their orbit representatives.
