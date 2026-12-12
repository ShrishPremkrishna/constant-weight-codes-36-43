Eleven binary constant-weight codes, 12 December 2026
Shrish Premkrishna <shrishp@stanford.edu>

Each n-d-w.txt file lists a code in binary. The corresponding .hex file uses
$BASE=16. Read each line after the header as an integer, then zero-pad it
on the left to n binary digits. Positions are numbered from the left.

Run "python3 verify_codes.py ." in this directory with Python 3.10 or later.
The output gives all 6,394,433 pair counts across the eleven separate tests.
The script checks the complete histogram for each code, all forbidden
subsets, dimensions, distinctness, weights and the column-sum identity.

The comparison is with https://aeb.win.tue.nl/codes/Andw.html on 2026-12-12.
All the constructions start from codes of Rafael Portugal Porto. OpenAI
Codex ran the search and drafted software, with independent AI checks.
Priority and global optimality remain open.
