# DEAD AHEAD | 前路未明

[**Play in your browser**](https://dennis-nmlee.github.io/dead-ahead/?v=34)　·　[Watch the three FPV runs](https://dennis-nmlee.github.io/dead-ahead/fpv.mp4)

<img src="cover.webp" width="215" align="right" alt="Dead Ahead cover">

Someone signed for your delivery. They used your name.

Yan has a short walk to a freight depot and a long weekend ahead of her. Forty-eight people are waiting for their wages. The only thing standing between them and a ferry about to leave port is a case of receipts that has already been collected.

Follow a courier, a union driver, a surveyor and an auditor through six fictional cities. Bank between container stacks, dive through the flooded mill and fly a sealed list under an airport terminal. Shoot down automated interceptors and protect the mail drones. The journey continues when you miss.

**English · 简体中文 · 香港粵語**

No installation, account, payment or API key. Play on a phone or desktop. Portrait gives the dialogue the most room.

<br clear="right">

## How to play

1. Tap **Start journey**. Read the brief at your own pace. Tap **Follow Yan** to move. Answer the ringing phone.
2. **Tap a gold sight to fire.** A red sight is about to expire. Leave the blue envelope drones alone. Shoot an interceptor during a blue delivery to earn cover. Six hits in a row earn two kit points and one charge of cover. A stray shot breaks your streak. In the hotel, tap the gold scanner lenses to send a silent pulse. Hit every target without a stray shot to earn the perfect stage mark.
3. Tap a ring before its coloured arc runs out. Watch for a second ring after the first tap. When the game says **No tap**, let the call pass.
4. Check the fork labels. One path shields a hit, the other lengthens the next three windows. Their positions change between scenes. Wait to go straight. Earlier evidence, damage and trust can change which paths are open.
5. Read the source. Tap the missing line, follow the money or trace who moved the signatures. Some stages offer a second chance at a cost of five kit points. Condition carries over. At a dilemma, the labels show whether you earn a pledge or another record. Read them before you tap.
6. Tap **Ⅱ** to pause, review the captions, see your route or check what the port needs. The debrief includes the full conversation under **Dialogue**. It shows your path in gold and alternatives in dashes. Your condition, evidence, relationships and filing decision determine one of six endings.

**12 stages × 30 seconds = six minutes of active play.** The schedule reserves 180.45 seconds for tap shooting. Standard play has 233 shooting targets (217 interceptors and 16 hotel scanners), 11 protected mail drones and 74 other timed events. A fast shot can clear a target before the next one appears. Pick the yellow cases off the conveyor, dodge four icy bends, help passengers onto two buses and lift five barriers on the run to the port. Two-step actions can take two taps, while silence and waiting can be deliberate. The briefs, debriefs, dialogue archive and endings let you read at your own pace. Pauses and restarts are separate.

Coming back from a previous release? Completed chapters, settings and unlocked endings carry over. An unfinished stage from an earlier version restarts at its briefing to avoid dropping you into a decision on the new clock.

## Controls and access

- Tap only during play. A mouse click works on desktop. Escape toggles pause. Leaving the page pauses the action.
- Select **EN**, **简体** or **粵語** on the cover or pause screen. Changing language keeps the current run.
- **Settings** has mute, separate effects and score levels, captions, reduced motion, longer tap windows and Auto, Low or High graphics. Longer windows relax green-beat and catch timing and thin out incoming waves. Wave density locks when a stage starts. Reduced motion removes banking and dampens camera shake. The drone still follows the vertical course. The story uses text without recorded dialogue.
- Saves use this browser's local storage under `da.1`. The game saves after interactions and about every two seconds in play. Private browsing or clearing site data can make progress unavailable. No save leaves the device.
- **Chapters** replays a leg from its entry snapshot and replaces the active run. Later chapters already unlocked stay available. Continue through the following chapters to carry new decisions forward.

## In motion

<p>
<img src="port-fpv.jpg" width="31%" alt="Gold targets in the container course">
<img src="mill-fpv.jpg" width="31%" alt="A blue mail drone crosses the flooded mill">
<img src="airfield-fpv.jpg" width="31%" alt="A tight turn under an airport service deck">
</p>

Browser captures from the live 3D engine. The [10.5-second clip](fpv.mp4) joins three sequences of scripted taps on the in-game clock, with the game's pursuit cue mixed in. Frames were sampled at 16 per simulated second. This is not a device performance benchmark. The [original clip](gameplay.mp4) documents the earlier release.

## Run locally

The repository root is the static site. Everything the game needs ships here, including the engine, textures and score. No package installation, compilation, CDN, inference service or analytics is needed. Serve the checkout over HTTP so ES modules and audio can load.

```sh
python3 -m http.server 8000
```

Open [localhost on port 8000](http://localhost:8000/). For GitHub Pages, publish the root of the main branch. The video and screenshots are never requested by the game.

## Inside the game

| Files | Responsibility |
| --- | --- |
| main.js, ui.js, style.css | Clock, pointer input, menus, languages, transcript, route diagrams and credits |
| state.js, story.js, sprint.js | Save snapshots, consequences, trilingual script and short captions, six outcomes |
| rhythm.js, routes.js, encounters.js, checks.js, relays.js | Seeded paths, closures, action windows, matching and linked actions |
| evidence.js, evidence.css | Interactive source documents and touch boundaries |
| salvo.js, barrage.js | Attack patterns, timing, protected mail, hit testing, five interceptor frames and pooled impact effects |
| cinema.js, fpv.js | Twelve camera profiles, three vertical courses, bank and field of view |
| surfaces.js | Texture scale, mipmaps, procedural finishes and specular response |
| world.js, chase.js, graphics.js, blocks.js | Camera, props, scene streaming, batched geometry, instancing and quality |
| city.js, coast.js, pass.js, interiors.js, models.js | Streets, ports, mountains, buildings, rail and moving objects |
| software.js | Reduced-detail CPU renderer with near-plane clipping, perspective and depth testing when WebGL 2 is unavailable |
| audio.js | Web Audio, positional cues, weather, motors, footfalls and score transitions |

The camera and road use the same metre-based path function. Side passages split and rejoin smoothly. Their scenery, encounters and benefits differ. The simulator records the seed separately from the choices. Replaying a checkpoint with the same input reproduces its route. Motion uses a sliding window of six-second sections. Slow scenes allow a higher automatic pixel ratio.

[Direction and route plan](DESIGN.md) · [Model catalogue](MODELS.md) · [Audio measurements](AUDIO.md) · [Story bible and continuity ledger, contains spoilers](STORY.md)

## Verification

Run the engine tests with Node.js 22 or later. The optional browser tests require Python, Playwright and Chromium. Set the CHROMIUM environment variable to use an existing executable.

```sh
node --test *.test.js
python3 -m pip install playwright
python3 -m playwright install chromium
python3 browser.py
python3 outcomes.py
python3 check_audio.py
FULL_AUDIO=1 python3 check_audio.py
```

- The engine suite tests fire windows, escort outcomes, shot spacing, frame stalls, nine FPV route clearances, seeded decisions, branch continuity, interior clearances, tap timing, evidence recovery, omitted inputs, save restoration, translations and all six endings. It includes entire campaigns with irregular frame times.
- The browser smoke test checks the first tap, fork and shot, pause, transcript, language switch, reload, resume and interruption. Layout checks cover 320 × 568, 390 × 844, 844 × 390 and 1280 × 720. The outcome runner advances the frame clock in Chromium and taps projected rings. It disables audio and skips most raster work. The separate audio test exercises playback, levels and transitions.
- Three AI reviewers followed timed mobile Chromium runs in English, Simplified Chinese and Hong Kong Cantonese. They flagged recurring prompts and a predictable rhythm. This led to paired attacks, protected couriers, the stamped fare check and a final gate after filing. Their observations come from scripted taps, game text and screen captures.
- For the original campaign, five independent AI playtesters reviewed accelerated runs and sampled gameplay from the player's perspective. They caught unclear evidence rules, conflicting prop markings and a dip in variety midway through the campaign. These led to clearer filing requirements, a visual receipt comparison, matching challenges and new linked handovers.
- A throttled test with 280 ms latency, 230 kB/s download throughput and music requests deliberately blocked reached the first action and pause screen. That checks resilience when music is unavailable.

## Limits and credits

The characters and active 3D scenery are stylised. Some portable objects appear as floating 3D symbols. Routes rejoin, some challenge types recur and each ending uses one illustrated scene with four text beats. The software renderer reduces detail and omits shader effects. Performance targets remain unverified on physical phones. No physical iPhone audio test or mainland China network probe was available. All runtime requests stay on the host, so regional access still depends on reaching that host.

An original Dennis Lee project developed with AI assistance for writing, translation, programming, testing, artwork and audio. Original procedural geometry includes 104 catalogue entries counting model variants. The WebP atlases contain 12 chapter panels, six ending illustrations, four portraits and eight texture panels, alongside the separate cover. These are individual designs within shared files. OpenAI Image generated the illustrated assets. OpenAI Sound supplied six original cues, reused and mixed dynamically. The browser synthesises effects. All people and events are fictional.

The vendored Three.js r170 module is covered by its [MIT licence](THREE-LICENSE.txt). That licence applies to the library. No third-party game assets or soundtrack recordings are required.
