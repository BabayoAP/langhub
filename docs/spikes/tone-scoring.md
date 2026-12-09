# Spike: per-syllable tone scoring (2026-12-09) · result: not shippable

Question (from BACKLOG): can the browser tell a learner which syllable's tone was wrong in a shadowing take?

## Data
All 99 Chinese story lines + grammar examples (508 toned syllables), and 174 vocab words of 1-3 syllables.
Voices: Tingting (the app's recorded voice) to learn templates; Reed, Flo, Grandpa (other macOS zh-CN voices) to test.
Expected tones from the pinyin in the content, with 3-3 and 不 sandhi applied; neutral tones skipped.

## Method
1. Syllable segmentation from short-time energy (10 ms hop, 30 ms window), YIN pitch for voicing.
   - Free peak-picking, parameter sweep: best **58/97 lines (60%)** got the right syllable count; 85-90/97 within ±1.
   - Forced segmentation into the known N syllables (dynamic programming: low-energy / unvoiced boundaries, even lengths).
2. Per syllable: pitch at 3 points (start / middle / end) in semitones around the speaker's median (median-filtered f0),
   nearest-centroid tone classifier with centroids learned on Tingting.

## Results (per-syllable accuracy, chance = 25%)
| | sentences | single words |
|---|---|---|
| Tingting (training voice) | 46.5% | 64.7% |
| Reed | 43.5% | 56.7% |
| Flo | 51.0% | n/a |
| Grandpa | 36.8% | n/a |

Typical confusions: tone 2 read as 1 or 3, tone 4 read as 3 (connected-speech tones are compressed and coarticulated).

## Conclusion
On correct speech it would flag roughly half the syllables as wrong, which teaches the wrong thing. Not built.
What it would take: a trained classifier on a tone corpus (licence check needed: most Mandarin speech corpora are
non-commercial), plus a short pitch-range calibration per learner (needed to tell tone 1 from tone 3 on lone syllables).
The pitch overlay in Shadowing (compare by eye) stays the feedback.
