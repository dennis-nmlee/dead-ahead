# DEAD AHEAD · Evidence and witnesses

[Play v46](https://dennis-nmlee.github.io/dead-ahead/?v=46) · [All five scorecards in each round](scores46.json) · [Review baseline](https://github.com/dennis-nmlee/dead-ahead/tree/fe41d6237df233abac57f9c0d01611bbc282d304)

**The biggest gains came from showing where the evidence came from.** A player can now identify the same mark on the paper, in the phone photo and in the record. The weaker scenes still ask players to confirm an answer the game has largely supplied. The flooded mill and Ostra flight give their choices visible consequences in the moving world.

<img src="carriage46.jpg" width="31%" alt="Mail carriage gameplay"> <img src="crossing46.jpg" width="31%" alt="Senda crossing gameplay"> <img src="deck46.jpg" width="31%" alt="Port hearing gameplay">

## The stopping decision

Each of five AI reviewers rated twelve missions in six categories. Every rating has the same weight. Boredom contributes 10 minus the reported value. We used the first gain of 0.1 points or less as the stopping rule. Differences use unrounded numbers. The three decimals make that calculation reproducible. They convey no statistical precision.

| Build | Composite / 10 | Change | Boredom ↓ | Focus |
|---|---:|---:|---:|---|
| 45 | 5.836 | — | 4.100 | Live reference |
| 46A | 6.389 | +0.553 | 3.625 | Match the objects, repair the mix and shorten idle holds |
| 46B | 6.518 | +0.129 | 3.517 | Explain the loan, distinguish the bags and show responses |
| 46C | 6.592 | +0.074 | 3.475 | Stage the train and ferry, vary the depot task |

The panel fell short of 9.5. Every mission improved overall against v45. Three chapters remain below 6. The final build includes small QA adjustments to the depot roster, date text, wrist alignment, splash and target position after C. Those changes received a functional rerun and no additional score.

## Mission comparison

The six category columns are five-reviewer means for C. A lower boredom score is better.

| Mission | Visuals | Realism | Pace | Audio | Wow | Boredom ↓ | v45 total | C total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 01 Luma van | 7.60 | 5.80 | 7.30 | 6.30 | 6.20 | 2.60 | 6.20 | 6.77 |
| 02 Airport road | 7.60 | 5.80 | 7.10 | 6.20 | 6.40 | 2.80 | 6.33 | 6.72 |
| 03 Ostra flight | 8.00 | 6.20 | 8.00 | 6.80 | 7.80 | 2.10 | 6.80 | 7.45 |
| 04 Bellac hotel | 7.40 | 5.60 | 6.00 | 5.50 | 5.00 | 4.40 | 4.60 | 5.85 |
| 05 Mail train | 7.10 | 5.60 | 5.90 | 6.30 | 5.00 | 4.60 | 4.83 | 5.88 |
| 06 Senda crossing | 7.60 | 6.00 | 6.80 | 6.40 | 6.40 | 3.80 | 5.53 | 6.57 |
| 07 Flooded mill | 8.00 | 5.90 | 8.10 | 7.20 | 8.00 | 2.00 | 7.40 | 7.53 |
| 08 Miren coach | 7.50 | 5.80 | 6.50 | 6.00 | 5.40 | 4.00 | 5.20 | 6.20 |
| 09 School witness | 6.90 | 5.70 | 6.10 | 6.40 | 5.50 | 4.40 | 5.03 | 6.03 |
| 10 Varda courier | 7.70 | 6.10 | 7.00 | 6.90 | 7.20 | 3.10 | 6.50 | 6.97 |
| 11 Payroll office | 7.40 | 5.70 | 5.80 | 5.80 | 5.60 | 4.80 | 4.93 | 5.92 |
| 12 Port hearing | 8.30 | 6.50 | 6.80 | 7.40 | 7.40 | 3.10 | 6.67 | 7.22 |
| **Campaign** | 7.592 | 5.892 | 6.783 | 6.433 | 6.325 | 3.475 | 5.836 | 6.592 |

## What changed and where attention still drops

| Chapter | What broke the illusion | Change | Remaining weakness |
|---|---|---|---|
| 01 | Inserts contradicted the van and its badge | Live scene crops, grounded wheels and more time to see the incident | Helping the porter still makes it easy to identify the plate |
| 02 | Destination and ticket were hard to connect | Closer view of the ticket and destination | Little cost to simply matching destinations |
| 03 | A survey drone appeared to provide a towline | The crew supplies the line and the drone tracks the rescue | The benefit of extra cover could be clearer |
| 04 | The room record appeared without an owner | The clerk carries the register and exposes the name beside the cart | Too little reaction from the clerk once the risk becomes clear |
| 05 | The second carriage felt like an empty room | Narrower vestibule, mail signage and a second worker | The guard has little time to react before the next reveal |
| 06 | The pouch and hard case could be mistaken for each other | Different tags and a retained photo if the pouch is lost | The skiff emergency interrupts a discovery |
| 07 | It was hard to tell who benefited from the warning | Show the workers moving in response | The duct choice is weaker with a full kit |
| 08 | Two consecutive fare checks repeated the same task | Compare the totals, then find Pilar on a different document | Labels make the second deduction easy |
| 09 | The person and the saved statement felt disconnected | Move closer to the attendant and clarify the witness decision | The welder’s voice and presence still feel distant |
| 10 | The wall seemed to have been built in days | Clarify that the payment was the final instalment on an existing wall | Sparse street activity between pursuit beats |
| 11 | A static phone obscured the office | A staffed desk, a grounded document and a visible signature | The benefit of adding another name is slight on a strong route |
| 12 | An empty ferry made the deadline abstract | Workers watch from the moving decks and the paper trail carries through | Similar poses and a heavily signposted final deduction |

A new pass aimed at a large improvement would need different investigation mechanics, more individual character performances and user tests on actual devices. Another round of document layout adjustments alone is unlikely to close the gap.

## Design references

- [Valve’s presentation on pacing](https://cdn.akamai.steamstatic.com/apps/valve/2009/GDC2009_ReplayableCooperativeGameDesign_Left4Dead.pdf#page=36) informed the shorter waits after resolution. The player still gets a clear stretch to read a newly acquired clue.
- [Richard Lemarchand’s GDC talk on attention](https://media.gdcvault.com/gdc2012/slides/Design%20Track/Lemarchand_Richard_Design_Attention_Not_Immersion.pdf#page=76) informed the use of silhouettes, colour and contrast to keep the same parcel recognisable across cuts.
- [Xbox Accessibility Guideline 104](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104) informed visual feedback alongside the new mechanical sounds.
- [Sonarworks on phase problems](https://www.sonarworks.com/blog/learn/fixing-phase-issues) guided a check of Salt in mono. Inverting the right channel of the existing stereo master changed interchannel correlation from −0.693 to +0.692. Mono summing loss fell from 8.13 to 0.73 dB. This is a file measurement. It cannot establish how loud a particular phone will sound.

## How the review worked

Five AI reviewers approached the game independently through visual direction, editing, audio, narrative logic and touch usability. They have no verified personal Steam testing histories. Their initial runs used a local cache of the public v45 files verified against the deployed game. WebKit opened the public URL with those cached responses. A test observer accelerated simulation and sent projected pointer events. Media ran on its own clock. The visual, editing, sound, logic and touch passes used 736 × 414, 375 × 667, 390 × 844, 360 × 740 and 320 × 568 respectively, at 3.5×, 2×, 2.4×, 3.4× and 3.2× simulation speed. The logic pass deliberately missed evidence in four chapters. Each run sampled 144 frames through the first verdict decision. The reviewers did not freely play in real time on handsets.

For each revision the five reviewers examined a common 144-frame English run with timing and result logs, a stepped clock, 375 × 667 WebKit viewport, route 001100011010 and scripted responses near 1.55 seconds. These comparisons control for route and viewport. The baseline comparison is directional because the original runs varied. One audio reviewer evaluated excerpts. Other ratings rely on measurements and cue placement. The sampled runs had audio off, so unchanged audio scores in B and C carry forward from A. Two reviewers also helped implement fixes after the first pass. Follow-up reviews were not blind. The later verdict decisions and six animations were tested separately for function.

## Reproducing the checks

Use Node for the unit tests and Python with Playwright and its browser binaries for the browser checks. Set CHROMIUM to a working Chromium binary for the Chromium scripts. The review used Chromium 143 with software WebGL and desktop Playwright WebKit.

```sh
node --test *.test.js
python panels46.py /tmp/frames46
python browser.py
python journal44.py
python outcomes.py
python cues45.py
python safari45.py
python verdict46.py
WEBKIT=1 FRAMES=5 python profile45.py auto
```

The separate observer in [critic46.py](critic46.py) reads a flat copy of the game files. For example, point CACHE at the checkout of the linked v45 reference and run `VER=45 CACHE=/path/to/v45 python critic46.py reference 375 667 2 001100011010`. Only use this instrumented mode for review.

- 175 Node tests passed. Chromium traversed all 12 chapters on six paths, reached six different animated endings and checked summaries, credits, timeouts and standalone saves. The final camera and document adjustments received a further twelve-chapter WebKit sample.
- Browser checks covered mobile taps, interruption, pause, reload, language changes and layouts. The journal checks covered all three languages. A standalone WebKit finale preview stalled in an earlier pass after six campaign endings. The full Chromium preview check passed. Physical Safari preview behaviour remains open.
- Audio checks detected output on the cover, both shots in every mission, all six endings, summaries and credits. The WebKit fallback test disabled Web Audio and checked that the native verdict recording advances, pauses and replays with a single request.
- A 375 × 667 WebKit profile with an iOS 16 user agent sampled five frame intervals per shot across 24 shots. Median was 37 ms and p95 was 87.5 ms under shared host load. The observed drawing buffer was 348 pixels wide. This short desktop run cannot verify sustained 30 or 60 FPS. After scene disposal the renderer reported zero geometries and one to four textures. These counters do not measure device RAM.
- First-scene requested file sizes totalled 7.13 MB. The sampled route requested about 17.10 MB. The 81.93 MB runtime file inventory includes optional variants. None of these file sums measures cellular transfer cost. Physical iPhone 8, phone speaker output and mainland China connectivity remain unverified.
