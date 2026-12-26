# Release 40 · Following LU 407

## Where the momentum went

One AI tester replayed chapters 1, 2 and 10 before and after the changes. Another tried the new opening and airport run independently. They used mobile-sized Chromium with touch events. These are subjective ratings by software agents. They do not estimate audience response.

| Chapter | Earlier boredom | Latest replay | Main change |
| --- | --- | --- | --- |
| 1 · Luma | 6/10 | 3/10 | A moving pursuit replaces the long radio close-up. In the earlier real-time run, two radio captions held for 10.78 and 9.20 seconds. In the revised stepped run they held about four seconds each. |
| 2 · Airport | 6/10 | 3/10 | The earlier ticket decision left 18.8 seconds to the report. The later replay left about eight. The tester let the text advance automatically. |
| 10 · Varda | 5/10 | 4/10 | The clock-to-balcony gap fell from 24.9 to 15.3 seconds. The ascent and warning still separate the two actions. |

The earlier timing pass used a real clock in chapter 1 and a controlled clock in 2 and 10. The last pass used 200 ms steps in chapter 1 and a real clock in 2 and 10. These are approximate comparisons. The second critic gave the intermediate opening 5/10 overall and the plate hunt and braking 3/10. The target of 1/10 was not reached.

## Decisions and fixes

- When an action succeeds early, the camera travels the remaining path faster. The game still waits through the original decision window when you have yet to respond. The end of a spoken line can lead straight into a turn. Reading mode keeps its extended timing.
- The van carries the case inside its hold. Rear doors shut before the driver moves off. The badge and parcel have separate touch surfaces. Close the gap on two postal vans, read the plates and watch for the red brake lights. Choosing 704 now gives a correction back to 407.
- The airport approach opens onto a perimeter fence, cargo hangars and a runway. An elapsed-time caption places Yan at the rail link. Both physical tickets must be present before the browser test accepts the shot.
- A photographic frame stays clear of the action feedback. Feedback runs on elapsed time. Optional **Next** appears on closing captions the player can safely advance. One test found that the finger leaving a subtitle could select a report button beneath it. The menu now rejects that click.
- The camera returns to the moving train after the decision. The underpass and airport have separate traffic paths, speed changes, engine rises and passing sounds. The mountain route rewards spotting the clear lane with an earlier acceleration.

## Evidence and limits

Run the commands in the README. The scene clock retains the original shot coordinates so existing saves can resume. The pace tests simulate 60 Hz and check misses and reading modes at 30 Hz. They measure script timing, not rendering speed. A separate test samples the underpass every 1/120 second to check vehicle and barrier clearance. The browser outcome test exercises the six endings using a controlled clock. Separate checks render WebGL frames and test touch, layout, score and narration.

Two testers encountered Chromium tab crashes on repeat or concurrent software-rendered runs. The cause was not established. The city buffers are now released before the next scene is built. Isolated tests passed, including four consecutive ticket decisions in one tab at two orientations. Physical iPhone stability and mainland connectivity remain unverified.

## Asset record

The new postal van, loading bay, camera rig, traffic and airport scenery are original procedural Three.js geometry. The two local WebP sheets were generated with OpenAI Image for this release. In reading order, shutter40.webp shows the case, badge, van and braking wheel. flight40.webp shows the airport transfer, mill valve, mountain mirror and courier. They are short artistic inserts. cargo40.jpg, dashboard40.jpg and luma40.jpg are unretouched browser captures at 390 × 708. Audio uses the existing score, dialogue and new procedural engine and passing effects.
