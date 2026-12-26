# The six o’clock sailing

## Five independent playtests

Five AI game critics opened playable development builds without first reading the story bible. Each tried a different part of the game. The ratings below describe those samples before the last round of changes. Lower boredom is better. These are individual judgements, not a population survey or a score for the published game.

| Perspective | Played | Boredom / 10 | What the critic understood and where attention slipped |
| --- | --- | --- | --- |
| First-time viewer | Last chapter, sealed case | 4 | A missing signature could hold up the ferry. The signal needed time to register and a person to care about after the ruling. |
| Casual player | Chapters 01 and 02 | 5 | Someone had used the courier’s badge. The van lost its identity through the windscreen. The radio lingered and looked like a pause button. The hotel handover was hard to follow. |
| FPV player | All three flights | Ostra 2, mill 3, Varda 4 | Following a case or throwing a ring was a real tradeoff. The opening targets kept lining up at screen centre. The mill cut lost its bearings. The Varda recipient choice covered the bridge. |
| Visual continuity | Chapters 04, 05, 06 and 09 | 4 | The wet originals and the daughter’s dry copy connected well. Clean 3D sheets hid the damage. A missed decision could be mistaken for a failed recovery. |
| Cantonese portrait player | Final chapter with and without the public filing | 3 | The red light and job offer landed. The public ending left the witness’s fate open. The amount needed a visible source. A timestamp and spoken deadline disagreed. |

The samples included live and time-stepped browser sessions, including lower-detail rendering. They were not five continuous playthroughs. Human players have yet to rate this cut. The early chapters and the last Varda exchange remain the best places for another playtest. The latter still uses a dispatch choice before the physical delivery. The target of less than 1/10 is unverified.

## Changes made after playtesting

- The same yellow case and LU 407 plate stay on the vehicle through the cut. The radio has a talk grille, the recorder has a pause control, and the camera returns to the scene outside. The train booking gives Yan a reason to reach Bellac while Safiya covers Ostra.
- Water damage is visible before the choice. One loose sheet lies beside a supported pile. The ID carries Irena’s portrait. Reports name the actual decision that timed out.
- The close approaches put the van, valve and clock off centre by a repeatable amount. Reduced motion keeps them centred. The last view over the mill and the following shot line up on the same crane, tanks and chimneys.
- The officer compares the fare slip and payroll side by side. A missed gate and a missing timestamp have different explanations. The deadline agrees with the audio, and the 3D camera holds on the navigation light before tracking the ferry.
- Each outcome closes on a personal detail. The public filing now follows the consequences for both Eno and Yan. Pause, replay and the journey summary keep all four passages available.
- The small-screen checks exposed two overlapping English choices and a landscape photo collision. The choice labels now stay on their side of the shot and the ending uses the full viewport.

## Reproducible checks

The local Node suite passed 136 tests. Across six simulated campaigns the Chromium runner dispatched 49, 36, 48, 36, 49 and 48 successful taps respectively. Each reached its expected ending, route summary and credits. The rare ending deliberately missed the original photograph and recovered it at the hearing. The test advances the game clock and suppresses most drawing. It does not measure sustained frame rates or real player completion time.

The layout checks sample three languages at 320 × 568, 390 × 844, 844 × 390 and 1280 × 720. They measure selected frames and four captions for each outcome. The audio tests decode the voice regions and check output, suspend, unlock and replay. The 15-second film was sampled at 20 frames per second from WebGL with the interface hidden. Neither desktop emulation nor the capture establishes iPhone performance, speaker balance or network reachability in mainland China.
