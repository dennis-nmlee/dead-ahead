# DEAD AHEAD | 前路未明

[**Play now**](https://dennis-nmlee.github.io/dead-ahead/?v=36)　·　[Watch the flight clip](https://dennis-nmlee.github.io/dead-ahead/pursuit.mp4)　·　[Read the playtest report](REVIEW36.md) · [Earlier 20-point review](REVIEW.md)

<img src="cover.webp" width="215" align="right" alt="Dead Ahead cover">

Someone signed for your delivery. They used your name.

Yan spots her delivery on the back of a van. Someone has already signed for it with the badge she handed in last winter. The van is carrying the original receipts for forty-eight unpaid workers.

Follow a courier, a union driver, a surveyor and an auditor through six fictional cities. Bank between container stacks, dive through the flooded mill and fly a sealed list under an airport terminal. Fire link pulses at orange relays. On the ground, catch a mailbag, load a rescue coach and put a name to the forgery. The journey continues when you miss.

**English · 简体中文 · 香港粵語**

No installation, account, payment or API key. Play on a phone or desktop. Portrait gives the dialogue the most room.

<br clear="right">

## How to play

1. Tap **Start journey**, then **Play as Yan**. Answer dispatch. Look for the yellow U48 case, the turquoise 19, the destination and the plate. When the camera opens, photograph them in any order. Unfinished shots remain available on the next camera pass.
2. In the three FPV flights, tap an orange survey drone to fire a pulse that reconnects the emergency network. Leave blue relays alone. At the airport only the lit drone is ready. Six consecutive links restore two kit points and add one protection charge.
3. Tap the object you see. A short line beneath the instruction shows time remaining. Calls and documents open on their own reading surface. When asked to stay quiet, let the phone ring.
4. Check the fork labels. One path shields a hit, the other lengthens the next three windows. Their positions change between scenes. Wait to go straight. Earlier evidence, damage and trust can change which paths are open.
5. Read the source. Tap the missing line, follow the money or trace who moved the signatures. Some stages offer a second chance at a cost of five kit points. Condition carries over. Helping someone can earn a pledge. Preserving a document can strengthen the case.
6. Tap **Ⅱ** to pause or review what you heard. After each chapter check what your decision changed. An unverified exhibit includes a recovery hint and a retry button. You can continue without it.

**12 stages × 30 seconds = six minutes of active play.** Standard timing has 74 story encounters plus 131 physical tasks. Of the 180.45 seconds reserved for physical tasks, 51.21 are FPV pulse windows. An early tap can clear an action before the window ends. The other tasks include the four photographs, the van pursuit, towline, mountain rescue and work on the evidence. Briefings, reports and credits take as long as you like.

Chapter unlocks, settings and endings carry over. A v35 save in a chapter with reassigned task IDs restarts that chapter at its briefing. Unchanged chapters retain their play position.

## Controls and access

- Tap only during play. A mouse click works on desktop. Escape toggles pause. Leaving the page pauses the action.
- Select **EN**, **简体** or **粵語** on the cover or pause screen. Changing language keeps the current run.
- **Settings** has mute, separate effects and score levels, captions, reduced motion, longer tap windows and Auto, Low or High graphics. Longer windows relax green-beat and catch timing and thin out incoming waves. Wave density locks when a stage starts. Reduced motion removes banking and dampens camera shake. The drone still follows the vertical course. The story uses text without recorded dialogue.
- Saves use this browser's local storage under `da.1`. The game saves after interactions and about every two seconds in play. Private browsing or clearing site data can make progress unavailable. No save leaves the device.
- **Chapters** replays a leg from its entry snapshot and replaces the active run. Later chapters already unlocked stay available. Continue through the following chapters to carry new decisions forward.

## On the journey

These are mobile WebGL frames. The turn at the mail dock, the launch and the final filing use separate cameras and physical props.

<p>
<img src="hand-off.jpg" width="31%" alt="Pilar follows U48 to the cargo plane">
<img src="towline.jpg" width="31%" alt="The yellow receipt beside the skiff’s towline">
<img src="filing.jpg" width="31%" alt="The port and bank copies on the courier’s case">
</p>

## In motion

<p>
<img src="van.jpg" width="31%" alt="U48 on the rear rack in Luma">
<img src="port-fpv.jpg" width="31%" alt="FPV flight in the cargo channel">
<img src="rescue.jpg" width="31%" alt="Eno and the line from the rescue launch">
</p>

[Gameplay clip](pursuit.mp4) · 13.5 seconds of earlier scripted in-engine captures from the street, all three FPV courses and the rescue launch. Sampled at 16 frames per simulated second, with the original drive cue mixed separately. This clip demonstrates the interaction and art direction. The sampling rate says nothing about phone performance. Older video files are historical captures.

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
| salvo.js, picking.js, flight35.js | Encounter clock, raycasting and scene-depth checks, flight formation, link pulses and protected craft |
| convoy36.js, skiff36.js, insert36.js | Vehicle pursuit, harbour deck, train brake, mill pickup, boarding and landing shots |
| direction36.js | Short dialogue, route selection, visual references, timing and confirmation |
| pursuit.js, rescue35.js, observe35.js | Van, animated street encounters, live rescue camera and five civilian activities |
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
- The browser smoke test checks touch, the first phone call, the fork, a photo, interruption, pausing, saves, language and reload. Layout checks cover 320 × 568, 390 × 844, 844 × 390 and 1280 × 720. The six-ending run uses a stepped clock, real pointer handlers and UI, suppressing most rasterisation for speed.
- See [the release review](REVIEW36.md) for the AI critics’ scope, issues found and changes. They sampled the game. The six complete ending paths were checked separately by automation.
- For the original campaign, five independent AI playtesters reviewed accelerated runs and sampled gameplay from the player's perspective. They caught unclear evidence rules, conflicting prop markings and a dip in variety midway through the campaign. These led to clearer filing requirements, a visual receipt comparison, matching challenges and new linked handovers.
- A previous release reached the first action in a throttled local test with audio blocked. No mainland endpoint, physical iPhone or device frame rate is certified here.

## Limits and credits

The characters and active 3D scenery are stylised. Some actions use a timed dispatch or document panel. The camera cuts between travel, close detail and rescue feeds. Routes rejoin, some challenge types recur and each ending uses one illustrated scene with four text beats. The software renderer reduces detail and omits shader effects. Performance targets remain unverified on physical phones. No physical iPhone audio test or mainland China network probe was available. All runtime requests stay on the host, so regional access still depends on reaching that host.

An original Dennis Lee project developed with AI assistance for writing, translation, programming, testing, artwork and audio. Original procedural geometry includes 104 catalogue entries counting model variants. The WebP atlases contain 12 chapter panels, six ending illustrations, four portraits and eight texture panels, alongside the separate cover. These are individual designs within shared files. OpenAI Image generated the illustrated assets. OpenAI Sound supplied six original cues, reused and mixed dynamically. The browser synthesises effects. All people and events are fictional.

The vendored Three.js r170 module is covered by its [MIT licence](THREE-LICENSE.txt). That licence applies to the library. No third-party game assets or soundtrack recordings are required.
