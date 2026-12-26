# Release 41 · The ten-past-twelve handover

Five AI playtesters tried selected scenes in Chromium with touch input. Each gave a subjective boredom score, from 0 for none to 10 for severe boredom. The first tester returned for a second pass. The other four started fresh. These are impressions from sampled play, with some taps delayed by screenshots. They cannot predict a human audience’s reaction.

| Scene | Earlier version | First check during this revision | Fresh check after changes |
| --- | --- | --- | --- |
| Luma in the rain | — | 3 | 2 |
| Ostra harbour | 3 | 2 | — |
| Miren pass | — | 3 | — |
| Varda river | 6 | 4 | 2 |

The 1/10 target remains open. The last two testers both landed on a report control with a late tap. We then extended the guard to 680 ms from the report opening and measured from finger contact. We also separated a missing photograph from a successful badge cancellation in the first report. These last adjustments have automated checks, without another critic score.

## How the player changes the shot

- **Luma**. The porter slips on a wet drain. Lend a hand and he reaches back. Film the van and he has to get up alone. The dashboard radio becomes usable at the end of the spoken line. Its cue follows the actual switch.
- **Ostra**. A moving wake heels the mail boat, the guard loses his grip and the spray breaks over him. The raft marker and the ring throw have separate outcomes. The report distinguishes the player's rescue from the backup boat.
- **Miren**. The reflected coach is the same vehicle that overtakes when Safiya gives it the road. The slide has a sequence of impacts. At the depot the fare totals replace the labels that previously gave away the answer.
- **Varda**. Sync the bank clock and the camera slips below a moving cabin. Miss and the flight clears the cables from above. The climb and dive share the tower, camera and scene. The car slows outside the flat, and stays on the courier's trail longer on the exposed route. A successful recording needs a clock sync, rider identification and a chosen recipient. The report uses an actual frame from the handover. The pixels stay in memory during that session. The save retains the decisions.

## Timing and verification

At a simulated 60 Hz with a response 0.95 seconds after each prompt, the next balcony choice appeared 11.70 seconds after the clock tap. The previous build took about 15.3 seconds. The van-to-harbour gap measured 10.68 seconds, and the mill valve to duct choice took 12.35 seconds. These spans include the camera movement and narration. The full sequence of 12 chapters ran for about 8 minutes 38 seconds of action under this test, excluding menus, the epilogue and player reading time. More reading time and reduced motion change the pacing.

The Node suite covers both cable routes, late taps, the tower transition, all three requirements for a filmed handover, the porter, a moving coach and both rescues. The browser tests use a controlled clock for repeatability. The six ending runs use real game logic and projected targets while skipping most raster work. The screenshot and camera checks enable rendering. The new report check samples actual canvas pixels at 390 × 844 with software WebGL and at 844 × 390 and 320 × 568 with the fallback renderer. It tests both recipients, timeout and all three languages. The settings and narration checks are separate.

The three new JPEGs are captures from the game with the test clock. The contact sheet in witness41.webp contains four original AI-generated illustrations for a radio sighting and chapter reports. Engine sounds, impacts, the cable pass and clock chime use the existing Web Audio system. No physical iPhone, hardware frame-rate or mainland China network results are claimed.
