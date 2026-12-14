[![make.fun · u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![rank](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/ghalydongdong/top10-wordfreq-sprint/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)
[![reward](https://make.fun/badge/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636/ghalydongdong/top10-wordfreq-sprint/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636)

Built for the [make.fun bounty](https://make.fun/bounty/u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-top-10-word-frequency-sprint-in-b36d0636).

# Top-10 Word Frequency Sprint

Fastest top-10 word frequency counter in Node for the make.fun bounty:
reads lowercase ASCII text from `/input/<id>.in`, writes the ten most
frequent words to `/output/<id>.out` as `<word> <count>`, count descending
then lexicographic ascending. Entrypoint `main.ts` (Node 22, standard
library only).

## Approach

- Single byte scan over the input buffer; no string is allocated per token.
- Open-addressing hash table over typed arrays (start offset, length,
  Int32 count, hash), growing at 70% load.
- Every hash hit is verified by a full byte comparison (native
  `Buffer.compare` for words over 16 letters), so hash collisions, the
  word `constructor`, and 3,000-letter words are all counted correctly.
- Int32 counts hold frequencies past 65,535.
- Top 10 kept as a running sorted list over the distinct slots only,
  with byte-order tie-breaking.

## Local measurement (honest)

Grade-local on the kit's public examples: 4/4 passed, score 100.
Against the kit-described reference (latin1 + split + Map + running
top-10) on the public practice file (1.37 MB) plus synthetic sets
mirroring the hidden tests (88k distinct, 38.4k all-tied, 3,000-letter
words, counts to 131,074, prose-like 1.5 MB): total 59.1 ms vs 251.7 ms
on this machine, ratio 0.235. Practice alone: 10.8 ms vs 50.1 ms.
Absolute times on the grader will differ; the ratio is the claim.

License: MIT.
