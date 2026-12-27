# DEAD AHEAD · The missing inch

[Play v47](https://dennis-nmlee.github.io/dead-ahead/?v=47) · [Five scorecards for every build](scores47.json) · [Earlier study](REVIEW46.md)

**One question drives the investigation. When the workers signed, what had they actually received?** A blue ink blot, one paper fold and the serial 36-048 give the player a way to answer that question. Listen to the people whose names appear on the records before deciding what can safely go public.

<img src="bellac47.jpg" width="31%" alt="Hotel collection slips beside Irena’s ticket"> <img src="train47.jpg" width="31%" alt="Payroll scan and two wet originals on the train"> <img src="school47.jpg" width="31%" alt="The welder answers after his son is protected">

## The revisions

| Build | Mean / 10 | Gain | Boredom ↓ | Changes |
|---|---:|---:|---:|---|
| A | 7.622 | — | 2.57 | New evidence tasks, faces, actors and sets |
| B | 7.753 | +0.131 | 2.42 | Rescue staging, route labels, character reactions and clue framing |
| C | 7.877 | +0.124 | 2.28 | Waterline, witness close-up and one hearing prompt |
| D | 7.998 | +0.120 | 2.14 | Visible radio lock, departure times, paper cut, filed statement |
| E | 8.065 | +0.068 | 2.08 | Daughter’s attachment, coach readability, accessible redaction and narrative continuity |

We ended the scored passes at the first gain of 0.10 or less. We applied that rule to the unrounded mean across all missions, critics and categories, using 10 minus boredom. The decimal places support checking the arithmetic. They do not establish statistical precision. The previous 6.59 was from a different panel reviewing the earlier version, so the between-panel difference cannot measure the effect of the changes.

## Final scores by mission

All scores are out of ten. Lower boredom is better. The visual score includes consistency.

| Mission | Visual | Realism | Pace | Audio* | Wow | Boredom ↓ | Mean |
|---|---:|---:|---:|---:|---:|---:|---:|
| 01 Luma van | 8.68 | 7.56 | 8.24 | 7.58 | 7.96 | 2.06 | 7.99 |
| 02 Airport road | 8.68 | 7.66 | 7.94 | 6.82 | 7.58 | 2.48 | 7.70 |
| 03 Ostra rescue | 8.64 | 7.72 | 8.84 | 7.72 | 8.98 | 1.38 | 8.42 |
| 04 Bellac hotel | 8.82 | 8.32 | 8.28 | 7.30 | 8.36 | 1.90 | 8.20 |
| 05 Mail train | 8.90 | 7.26 | 7.92 | 7.36 | 8.02 | 2.44 | 7.84 |
| 06 Senda crossing | 8.52 | 7.70 | 8.10 | 7.68 | 8.22 | 2.26 | 7.99 |
| 07 Flooded mill | 9.00 | 6.98 | 8.56 | 7.92 | 9.02 | 1.66 | 8.30 |
| 08 Miren coach | 8.76 | 7.04 | 7.86 | 7.26 | 7.32 | 2.64 | 7.60 |
| 09 Welder’s statement | 8.90 | 8.74 | 8.62 | 7.84 | 8.90 | 1.44 | 8.59 |
| 10 Varda pursuit | 8.32 | 6.92 | 8.08 | 7.46 | 8.70 | 2.14 | 7.89 |
| 11 Payroll office | 8.60 | 8.16 | 7.96 | 7.30 | 8.18 | 2.42 | 7.96 |
| 12 Port hearing | 8.92 | 8.10 | 8.00 | 8.08 | 8.80 | 2.14 | 8.29 |
| **Campaign** | **8.73** | **7.68** | **8.20** | **7.53** | **8.34** | **2.08** | **8.07** |

\* Audio is a proxy based on cue coverage and output levels. Assisted sessions ran with sound disabled. The reviewers held this category fixed. Separate automated tests checked the sound engine.

## What the player can do

- At the hotel, compare the time on Irena’s train ticket with the collection and check-in signatures. She cannot have been in two places at once. If the manager takes the slips, the clerk can no longer claim to have saved one.
- On the train, match the shape of a pen stroke to a wet original. A physical marker shows which part of the paper disappeared from the scan. The guard, the mail racks and the stained paper belong to the same carriage.
- On the water, save the daughter’s attachment. That image becomes a backup for the skiff decision. In the pass, read the dispatch totals. At the depot, identify the correct direction of travel by where the workers boarded.
- At the shelter, decide which sentence would expose a family member. The approved statement removes that sentence from the displayed text. The witness can withdraw his account if the player gets it wrong.
- At the payroll desk, link two entries that use the same signed slip. Tap the first entry again to change it. The hearing reuses the worker’s ink on both documents and identifies an available supporting source. The same papers are tappable from the moment they appear.
- The existing story branches, saved campaigns, tap controls and six animated endings remain available. New successful field inquiries can bank protection against an equipment loss. The chapter report records findings. Earlier save files have no fabricated findings.

## Who reviewed what

Five fresh AI reviewers each ran a separate, instrumented Playwright WebKit session on A. The mobile viewports were 375 × 667, 390 × 844, 360 × 740, 320 × 568 and 740 × 380. Each chose coordinates from the displayed clues for the five investigations in 04, 05, 08, 09 and 11. All 25 first decisions succeeded, including the two-part audit. That is a readability check. Time was held for those choices. A script assisted other taps and advanced the game clock. The reviewers were not human playtesters and have no verified Steam experience.

The same reviewers assessed changes independently in B through E from common mobile WebKit frame sequences and timing logs. They carried forward unchanged aspects of their previous scores. Later runs used a common route and included supplemental close-ups. Some early captures sampled a real-time fade before it finished because the game clock advanced faster. Settling transitions in the harness improved those samples. A change in the score can partly reflect the test method. The panel did not blind-play each revision from scratch. Over-familiarity with the five answers and differences in branch coverage limit the conclusions.

## Remaining weaknesses

The side-by-side seats are deliberately easy to scan in motion. The tickets still share a two-way layout. Supporting characters use animated meshes with stylised faces, and some cuts to photographic close-ups reveal the difference. The game uses compact original 3D sets. The ship and crowd shots still have less individual detail than the witnesses. The shortest successful route is a short-form thriller. The timed scenes alone do not amount to an hour.

## Reproduction and release checks

Run the browser checks from the repository root with Python, Playwright and its installed WebKit and Chromium engines. Set CHROMIUM to a local Chromium executable if needed. Run the JavaScript tests with a current Node installation.

```sh
node --test *.test.js
python3 browser.py
python3 journal44.py
python3 hearing43.py
python3 outcomes.py
python3 cues45.py
python3 verdict46.py
python3 interrupt45.py
python3 panels46.py /tmp/portrait
SIZE=740x380 python3 panels46.py /tmp/landscape
SIZE=320x568 LANG_ID=2 python3 panels46.py /tmp/cantonese
SIZE=667x375 LANG_ID=1 python3 panels46.py /tmp/simplified
python3 critic47.py /tmp/interactive
```

The JavaScript suite passed 178 tests. The Chromium campaign runner reached all six endings. It checks animated movement, credits, pause and a no-tap stalled-frame case. Separate hearing tests checked early and late answers, changing a mark, getting it wrong, pausing, timing out and a stalled frame. The WebKit mobile review traversed all twelve chapters in both orientations. We also ran Chinese layout passes in 320 × 568 Cantonese and 667 × 375 Simplified Chinese during development. The browser smoke check covered reload, resume and the three languages. A degraded-network test withheld two texture packages and checked that play, pause and resume still worked.

The cue test measured nonzero output at the cover, in each mission, at the hearing and in all six endings. A separate WebKit run forced the media element fallback and verified the soundtrack advanced after the cut, pause and replay. None of these measurements confirms the volume from a phone speaker.

## Performance sample

A 375 × 667 desktop WebKit session used the iOS 16 user agent with automatic graphics. The renderer selected 348 × 620. We recorded 10 warmed frame intervals in each of 24 shots, with a pooled median of 40 ms and 95th percentile of 88 ms. This host did not sustain 30 FPS. The first shot took 1.84 s to set up locally, including a synchronized GPU readback. Unique first-shot resources totalled 7.17 MB by file length. Optional high-detail bundles were not all fetched in this profile. New bytes below exclude resources already requested by earlier chapters. This is a short sample on a shared host. It does not measure sustained performance on iPhone 8, native iOS audio behavior, peak process memory or access from mainland China.

| Mission | New MB | Median frame ms | P95 ms | Geometries / textures after release |
|---|---:|---:|---:|---:|
| 01 | 7.17 | 26.5 | 37.2 | 0 / 1 |
| 02 | 0.48 | 44.0 | 69.0 | 0 / 1 |
| 03 | 1.06 | 37.5 | 149.1 | 0 / 2 |
| 04 | 0.65 | 31.5 | 40.2 | 0 / 2 |
| 05 | 0.43 | 32.0 | 57.5 | 0 / 2 |
| 06 | 0.73 | 41.0 | 55.4 | 0 / 3 |
| 07 | 1.07 | 55.5 | 135.4 | 0 / 4 |
| 08 | 2.32 | 54.0 | 80.5 | 0 / 4 |
| 09 | 0.97 | 30.5 | 55.4 | 0 / 4 |
| 10 | 0.40 | 61.5 | 101.5 | 0 / 4 |
| 11 | 0.41 | 47.0 | 123.1 | 0 / 4 |
| 12 | 1.65 | 43.0 | 75.4 | 0 / 4 |

Counts come from Three.js after clearing each mission. The four shared textures remaining at the end are included. Two framing adjustments followed this measurement. The release keeps the phone label away from its audio icon and centres the collected hotel slip. The panel scores refer to build E before those final framing fixes.

## Credits and asset origin

The four fictional reaction shots in `witness47.webp` were generated for this game with OpenAI image generation and compressed to a single 190,078-byte WebP. The browser loads the sheet when an investigation needs it. They are still inserts, separate from the articulated 3D performances. The three screenshots above were captured in mobile-sized WebKit runs. The mesh, material, paper, actor, shot and UI revisions are AI-assisted original code. No external service or paid API is needed at runtime. Earlier asset and audio credits remain in the repository.
