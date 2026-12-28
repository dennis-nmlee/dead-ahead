# The crossing · v49

[Play the campaign](https://dennis-nmlee.github.io/dead-ahead/?v=49) · [Raw reviews by round](scores49.json) · [Previous build](REVIEW48.md)

## What a tap changes

* In the mail coach the guard checks a seal before he can sign for it. If Yan uses the stamp herself she has a postmark in place of an eyewitness.
* The inspection drone now has a working recovery arm. Spot the rescue helicopter over the tanks to earn cover for one mistake. At the mountain pass, signal the coach in the mirror. At the depot, compare departure times to the end of the painter’s shift.
* The company car crosses under the Varda dive. Photograph its blue lights before picking cover. The same vehicle reaches the quay during the handoff. The photo, helicopter call, document overlay and amber signal are optional. The clock keeps running.
* The hearing can draw on the mill scan and the auditor’s correction, the welder’s evidence or the original fare receipt. A successful filing lets you superimpose the wage and fare signatures. Their final strokes coincide. Naming witnesses in a public hearing has a separate consequence from editing the internal report.

## Five independent AI critics

These are judgements from five AI reviewers, without verified Steam testing credentials or a human player sample. Lower boredom and higher realism are better. All scores use a ten-point scale. Changing the route or having seen a twist before can affect a rating.

| Build | Change | Boredom | Realism |
| --- | --- | ---: | ---: |
| First | New models, faces, materials, camera and sound | 2.24 | 6.79 |
| Second | Mirror, real recovery mechanism, train and investigation changes | 1.94 | 7.17 |
| Third | Helicopter, overlay, experimental roll | 1.77 | 7.23 |
| Fourth | Replaced roll with a car sighting, delayed the reveal | 1.71 | 7.40 |

The last reduction was 0.058 points, below the 0.1 stopping threshold. The 1.0 target remains open. The investigators’ strongest reactions were to the welder and the final comparison. The Luma pursuit still relies heavily on two similar vans. The towline snag in Senda felt contrived to several reviewers. The photo inserts have more facial detail than the animated cast.

In round one each reviewer used a separate assisted WebKit session with a different seed, route and viewport. The script drove the action sequences. The reviewers chose answers in 04, 05, 08, 09 and 11 while the clock was held. All 25 decisions were correct. Round two used shared portrait and landscape replay captures with frame times and text logs. Round three checked changed sequences and round four checked 10 and 12. Unchanged ratings carried forward. The reviewers saw the first ruling card. The ending suite checked all six outcomes separately. These scores do not measure unassisted reaction time, continuous playback or audio quality. After scoring, the car thumbnail was moved clear of the portrait prompt and the vehicle’s crossing was reframed and slowed.

| Mission | Boredom, first | Boredom, last | Realism, first | Realism, last | Frame interval p50 (ms) | New assets sampled (MB) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 01 Postal lane | 1.76 | 1.76 | 7.28 | 7.28 | 86 | 7.39 |
| 02 Luma pursuit | 2.60 | 2.38 | 6.46 | 7.00 | 60 | 0.48 |
| 03 Ostra rescue | 1.42 | 1.42 | 6.28 | 6.28 | 57 | 1.06 |
| 04 Hotel | 1.28 | 1.28 | 8.06 | 8.06 | 75.5 | 0.85 |
| 05 Mail coach | 2.64 | 2.14 | 6.50 | 7.60 | 60 | 0.47 |
| 06 Senda launch | 2.42 | 2.36 | 6.90 | 6.98 | 50.5 | 0.78 |
| 07 Mill | 2.70 | 1.56 | 5.08 | 6.32 | 64 | 1.07 |
| 08 Mountain pass | 3.42 | 1.92 | 5.96 | 7.20 | 53.5 | 2.32 |
| 09 Evacuation | 1.38 | 1.38 | 8.56 | 8.56 | 52 | 1.01 |
| 10 Varda pursuit | 3.04 | 1.68 | 5.38 | 6.84 | 65.5 | 0.40 |
| 11 Audit | 1.46 | 1.42 | 7.94 | 7.96 | 55 | 0.41 |
| 12 Hearing | 2.78 | 1.26 | 7.12 | 8.76 | 76 | 1.65 |

## Measurements and reproduction

* The third build ran in Linux Playwright WebKit with a 375 × 667 touch viewport, iOS 16 user agent and automatic compact detail. The buffer measured 348 × 620. The first render with readback took 2,166 ms on a local server. First-shot resources totalled 7.39 MB. The 24 sampled shots requested 17.88 MB of distinct resources by local file size. These are sampled loads. They exclude unvisited paths, uncued audio and most endings. The first sample includes shared assets.
* Across 240 frame intervals, the median was 59 ms and p95 was 100 ms. Every scene release returned the renderer to zero allocated geometries and two to five cached textures. Peak sampled counts were 98 geometries and 33 textures. This does not measure device RAM. Physical iPhone 8 Safari, sustained 30 or 60 fps, speaker output and network access in mainland China remain unverified.
* All 198 Node tests passed. The final portrait WebKit replay reached the ruling after all 12 chapters. High-detail WebKit sampled both scenes in 01, 02, 07, 10 and 12.
* The six-route Chromium regression passed each ending through credits in the second build. It advances the clock and suppresses most draws. WebKit captured the subsequent revisions. Checks covered a chapter with no input, interrupted or resumed play, standalone previews, trilingual reports, the early, incorrect, late, missed and stalled hearings and a touch on the projected amber lamp. The audio harness verified signals, native playback, pause recovery and fallback in Chromium and WebKit. One WebKit run timed out under concurrent load. The repeat allowed 35 seconds for the automation step and passed.
* Run the commands below after installing Node 22+, Python Playwright, Chromium and WebKit. Use CHROMIUM to select a local executable. The replay takes simulated taps at projected positions, including the optional helicopter and vehicle shots, with narration off. The performance harness uses separate samples and real frame intervals.

```sh
node --test *.test.js
python outcomes.py
python hearing43.py
python journal44.py
python mobileaudio43.py
python replay49.py /tmp/crossing
WEBKIT=1 FRAMES=10 python profile45.py auto
```

## Visual production

The new nine-face atlas in characters49.webp uses original AI-generated portraits of fictional people, projected onto animated 3D heads. Procedural geometry, materials, staging, sound effects and code were AI-assisted. The optional depth and highlight pass releases its render target on a quality change. Compact devices keep direct rendering. The screenshots are WebKit game captures. No paid runtime services were added.
