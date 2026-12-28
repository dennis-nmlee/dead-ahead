# DEAD AHEAD · The fare receipt

[Play v48](https://dennis-nmlee.github.io/dead-ahead/?v=48) · [Ten scorecards](scores48.json) · [Prior review](REVIEW47.md)

Can you tell the difference between a worker who signed for a bus fare and one who collected three months’ pay? The same signature appears on both records. The hearing turns on which one you can substantiate.

<img src="depot48.jpg" width="32%" alt="The coach on its marked stand in Miren"> <img src="reply48.jpg" width="32%" alt="The welder signs after the redaction"> <img src="audit48.jpg" width="32%" alt="Four entries with two matching pairs">

## What changed

* The earlier train arrives later. Read both tickets before choosing. The coach dispatcher now shows empty seats, and the painter’s actual ticket identifies her trip. In the payroll office two pairs share a number. One pair has a legitimate explanation.
* The hotel signatures use different hands. The authentic one follows Irena into the payroll office. The unwelcome discovery happens on her face before the signature appears on the withdrawal.
* The human performances include a planted boot, an overhead strap, a two-person haul from the water and a hand-to-hand transfer at the end of the river flight. The new witness close-ups are photographic stills. The surrounding action is articulated 3D.
* The blue duct gives more time at the breaker when the kit is already full. The report distinguishes an order on file from Eno’s account. The hearing returns a stamped receipt and lists only evidence that made it into this run. A corrected filing earns no extra exhibit.
* A mother can hear her daughter explain why the driving lessons will have to wait. Three other people speak for themselves if the player earns their trust. The narration switch controls these scenes. Local-language reading uses the device voice when enabled and available.

## What the reviewers tested

Five fresh-context AI critics, with no claimed human testing credentials, used independent local WebKit sessions. Each saw a different route through all twelve missions to the first decision card. The driver stepped the clock, handled movement and assisted the action taps. Each critic inspected the screen and supplied touch coordinates for five investigations. All five solved all five on their first attempt, with the clock paused for inspection. That tests legibility and reasoning. It does not measure unaided reaction speed. The first complete assisted capture recorded 530.6 simulated seconds of play, excluding menus and the ending.

Portrait viewports were 320 × 568, 375 × 667 and 390 × 844. Landscape viewports were 667 × 375 and 740 × 384. Reviewers used HUD transcripts and rendered frames. They did not hear playback. Their sound design score is a proxy from a list of cues and track changes. It stayed fixed between passes.

The second pass used two shared WebKit replays, including alternate choices. Critics reassessed changed scenes and carried over unobserved ratings. The mean covers all six columns, reversing boredom with 10 minus the score. The first pass averaged 8.1286, the second 8.2036. The gain was 0.075, meeting the 0.10 stopping rule. Boredom moved from 1.835 to 1.742. Decimal places are for reproducibility only. Earlier panels used different reviewers.

| Mission | Visual | Realism | Pace | Sound proxy | Wow | Boredom ↓ | Mean |
|---|---:|---:|---:|---:|---:|---:|---:|
| 01 Luma van | 8.76 | 7.48 | 8.54 | 8.36 | 7.80 | 1.58 | 8.23 |
| 02 Airport road | 8.66 | 7.18 | 8.18 | 8.14 | 7.34 | 2.22 | 7.88 |
| 03 Ostra rescue | 8.90 | 7.52 | 9.00 | 8.88 | 9.12 | 1.04 | 8.73 |
| 04 Bellac hotel | 7.42 | 7.80 | 8.70 | 8.12 | 7.90 | 1.66 | 8.05 |
| 05 Mail train | 7.08 | 6.92 | 7.68 | 8.12 | 7.48 | 2.70 | 7.43 |
| 06 Senda crossing | 8.78 | 8.04 | 8.14 | 8.22 | 8.12 | 2.00 | 8.22 |
| 07 Flooded mill | 9.02 | 7.56 | 8.86 | 9.00 | 9.12 | 1.14 | 8.74 |
| 08 Miren coach | 8.02 | 7.54 | 7.44 | 7.94 | 7.16 | 2.48 | 7.60 |
| 09 Welder’s statement | 7.78 | 8.76 | 8.78 | 8.42 | 8.86 | 1.24 | 8.56 |
| 10 Varda pursuit | 7.78 | 6.60 | 8.24 | 8.44 | 8.80 | 1.82 | 8.01 |
| 11 Payroll office | 8.04 | 8.44 | 8.34 | 8.42 | 8.54 | 1.36 | 8.40 |
| 12 Port hearing | 8.94 | 8.18 | 8.62 | 8.88 | 8.66 | 1.66 | 8.60 |
| **Campaign** | 8.27 | 7.67 | 8.38 | 8.41 | 8.24 | 1.74 | 8.20 |

The report covers the reviewed builds. Final follow-up edits included the wider guard coat, new recorded replies, clearer outcomes, the removal of an early spoiler, moving the depot tag clear of the list, insetting the seal and removing the hearing card fade. These received technical checks without a further critic score.

## Technical checks and limits

From a local checkout, install Node.js, Python 3, Playwright, WebKit and Chromium. Set CHROMIUM if using a system browser. Serve the root using `python3 -m http.server 8080`.

```sh
node --test *.test.js
python3 outcomes.py
python3 hearing43.py
python3 journal44.py
python3 foley48.py
python3 testimony48.py
python3 cues45.py
python3 verdict46.py
python3 interrupt45.py
python3 browser.py
python3 culling48.py
WEBKIT=1 FRAMES=10 python3 profile45.py auto
python3 panels48.py /tmp/portrait
SIZE=667x375 CHOICES=110010110101 python3 panels48.py /tmp/wide
python3 critic47.py /tmp/interactive
```

The JavaScript suite passed 191 checks. The controlled camera comparison produced identical pixels in 24 of 24 shots while reducing submitted triangles from 1,339,852 to 946,670 and draw calls from 1,261 to 1,222. The four new speech clips decoded and produced nonzero offline output on both browsers. Peak sample magnitudes ranged from 0.655 to 0.689 with the narration gain set to 0.9. These are isolated voice checks. The Foley test passed 25 probes including silent controls.

A separate desktop WebKit sample at 375 × 667, DPR 2, iOS 16 user agent and automatic graphics rendered at 348 × 620. It recorded ten warmed animation intervals on each of two views per mission. The first shot’s local setup and synchronised readback took 2.324 s. The pooled median was 64 ms and p95 was 122 ms. The host missed the 30 FPS target. Figures below are resource lengths newly requested in that profile, excluding browser transfer overhead. The cache and compact quality tier avoid downloading all optional packs. This is not a sustained phone benchmark, a cold mobile network test or peak memory measurement. The released geometry and texture counts are renderer counters after scene disposal.

| Mission | New MB | Median ms | P95 ms | Geometries / textures remaining |
|---|---:|---:|---:|---:|
| 01 | 7.20 | 60.5 | 140.9 | 0 / 1 |
| 02 | 0.48 | 67.5 | 153.4 | 0 / 1 |
| 03 | 1.06 | 71.5 | 115.2 | 0 / 2 |
| 04 | 0.85 | 54.0 | 80.7 | 0 / 2 |
| 05 | 0.47 | 54.0 | 216.6 | 0 / 2 |
| 06 | 0.78 | 62.0 | 105.4 | 0 / 3 |
| 07 | 1.07 | 65.0 | 100.2 | 0 / 4 |
| 08 | 2.32 | 63.5 | 169.3 | 0 / 4 |
| 09 | 1.01 | 49.0 | 74.5 | 0 / 4 |
| 10 | 0.40 | 87.0 | 117.2 | 0 / 4 |
| 11 | 0.41 | 54.5 | 77.1 | 0 / 4 |
| 12 | 1.65 | 73.0 | 93.4 | 0 / 4 |

The most visible remaining compromise is the switch from stylised figures to photographic close-ups. The score is below 9.5. The test host cannot establish iPhone 8 Safari performance, phone speaker output, mainland network access or human enjoyment.

## Asset credits

The four fictional response stills in reaction48.webp were generated with OpenAI image generation from the existing witness designs. English voices were generated with OpenAI Sound using VoiceCaster stock voices Bryn, Malcolm, Ffion and Malik. Only edited mono dialogue is served to players. The new Foley is original procedural sound. The music library has not changed. Screenshots here were captured in the running game. See earlier credits for the base assets.
