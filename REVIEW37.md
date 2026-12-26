# Edition 37 playtest notes

## The main change

A player could finish the previous full-evidence route with 211 gameplay taps. The equivalent scripted route now takes 37, an 82.5% reduction. That is one tap per 9.7 seconds averaged across 360 seconds, with some actions closer together. There are 38 timed opportunities. One asks the player to let a call ring out.

The 43 authored radio intervals no longer overlap any live decision. Each response window lasts at least four seconds. The script test limits each line to three English words per second, including the speaker, and seven displayed characters per second for either Chinese script. The optional slower mode changes time during dialogue, leaving input at normal speed. One 60-step-per-second simulation took about 432 seconds. Those are authoring limits and simulated times. They do not measure human comprehension.

## Five fresh perspectives

Independent AI reviewers sampled the local browser game during development. They used phone-size Chromium and the fallback renderer. They had no story bible. Several jumped into selected chapters. Screenshots and automation affected input timing. Scores are subjective where zero means no boredom. The builds differed as changes landed.

| Review | Boredom | Finding and response |
| --- | --- | --- |
| Opening pair, English | 3/10 | The phone connection had no visible cause. Dial from the plate, hear the driver warn of braking, then tap the red lamps. Explain the port’s leverage. |
| Three flights | 1, 3, 4/10 | The ring throw had the strongest payoff. Clarify the wave, remove the obsolete mill counter, extend balcony picking to the doorway and show the chosen recipient physically take the ledger. |
| Hotel, train, audit, port in Cantonese | 3, 2, 3, 3/10 | The bag awarded an unseen ticket. Raise the witness stamp out of the bag. Connect the opening to the wet originals, revise the Cantonese and move the audit controls down. |
| Varda replay after the handoff change | 2/10 | The bike action was implicit. Name the orange case, use one timer and extend the last choice to 5.25 seconds. |
| Opening pair with extra reading time | 3/10 | A reader expected separate buttons on the first dilemma. Explicitly invite a tap on the porter or van. The driver call, two plates, brake lights and Sunday stakes made sense. |

The sub-one target remains unverified. No human player panel or device frame-rate measurement was conducted. The next useful test is to ask new human players what they expect to happen before the brake, balcony and filing decisions.

## Checks

- Node regression and current tests cover the clocks, six conclusions, unobstructed taps, sample camera paths, seeds, failure recovery, route clearances and save upgrades.
- Chromium ran all six endings with a stepped clock, projected pointer input, route reports, closing beats and credits. Separate runs played the three standalone flights and checked the original save byte for byte.
- The live HUD layout sweep checks each beat in three languages at 320 × 568, 390 × 844, 844 × 390 and 1280 × 720. Separate tests use the menu screens and touch input, including pause, reload, interruption and dialogue review.
- The local Varda briefing and first interaction also ran at 300,000 bytes per second with 160 ms emulated latency, audio requests blocked and WebGL disabled. The browser resumed after pausing. That test cannot establish regional availability.
- Audio checks exercised unlock, active output, scene transitions, mute, suspension and resumption. The existing six recordings remain. New timed effects cover the switch, wave, braking and bridge approaches. A lower motor level marks the balcony.
- The flight clip is a silent, scripted capture before the last copy and timing edits. The contact sheet in chapters37.webp comes from the twelve WebGL scenes. The three README images are in-game frames.
