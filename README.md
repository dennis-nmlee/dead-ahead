# DEAD AHEAD | 前路未明

[**Play the campaign**](https://dennis-nmlee.github.io/dead-ahead/?v=38) · [Watch the Varda chase](https://dennis-nmlee.github.io/dead-ahead/varda37.mp4) · [Thirty design rules and sources](DIRECTION37.md)

<img src="cover.webp" width="200" align="right" alt="Dead Ahead">

Someone signed for your delivery. They used your name.

Yan recognises the yellow mail case on the van ahead. It contains the original receipts of 48 unpaid workers. The van is going to the wrong city. By Sunday the ferry will sail, and the port will lose its chance to hold it for the crew.

Follow a courier, a union driver, a surveyor and an auditor through six fictional cities. Photograph a badge in the rain, catch a falling mail guard and decide whose names to put on the record.

**English · 简体中文 · 香港粵語**

**New in this edition** · The narrator follows the yellow case from the first delivery to your ending. Start the journey to hear the opening. Use the speaker on a briefing or report to stop or replay its summary. On a solo flight, tap the speaker to hear the briefing or go straight into the action.

Free, browser-based and tap-only. No account, installation, analytics, API keys or external asset hosts. Portrait and landscape work. Use portrait for larger dialogue.

<br clear="right">

## Take a single flight

Each link opens a 30-second chapter in memory. Replays, setting changes and exits here leave your campaign save untouched.

| Flight | Journey |
| --- | --- |
| [Ostra harbour](https://dennis-nmlee.github.io/dead-ahead/?v=38&flight=ostra) | Drop below a crane or bank over the stacks. Stay with the yellow case until a wave hits the mail launch. |
| [The flooded mill](https://dennis-nmlee.github.io/dead-ahead/?v=38&flight=mill) | Cross floodwater, enter a ventilation duct, cut the conveyor power and lift an archive case before the surge. |
| [Varda river pursuit](https://dennis-nmlee.github.io/dead-ahead/?v=38&flight=varda) | Dive through the lattice tower, cross the park and take cover before the company car passes. Follow the orange bike along the river, then watch where the register ends up. |

<p>
<img src="harbour37.jpg" width="31%" alt="Eno overboard at the harbour">
<img src="mill37.jpg" width="31%" alt="Duct entry over the flooded mill yard">
<img src="chase37.jpg" width="31%" alt="Orange motorcycle courier on the tree-lined quay">
</p>

The screenshots show the WebGL game. The silent [30-second capture](varda37.mp4) uses 600 frames at 20 frames per second on a controlled clock. It shows the route and touch results before the final cue wording and timing adjustment. Its frame rate does not measure phone performance.

## How to play

1. Tap **Start journey**. Read the briefing, then start the shot. Movement is automatic. A gold line under a prompt shows when you can act.
2. Tap the object itself or an answer on a document or call. A phone can ring out. A missed action costs an opportunity or equipment condition. A fallback keeps the story moving.
3. Evidence establishes what happened. Helping people earns pledges. A pledge also protects the next chapter from one equipment loss. The report explains the outcome and lets you review dialogue. The filing decision and your history determine one of six endings.
4. Tap **Ⅱ** or press Escape to pause. Review dialogue, adjust settings or replay from an unlocked chapter. Replaying replaces your active run and preserves unlocked chapters. The game pauses on loss of focus. Saves stay in this browser.
5. Select **EN**, **简体** or **粵語** on the cover or from pause. Settings include captions, wider touch tolerance, reduced motion, automatic or manual graphics, master mute and separate levels for narration, music and effects. Turn off **Narration** for the original radio captions. **Review dialogue** also retains that script. English narration is recorded. With 简体 or 粵語, the game tries an installed Mandarin or Cantonese voice and falls back to the English recording. Disable the device voice to prefer English with translated subtitles. **More reading time** eases down to 65% speed during dialogue. It leaves response windows unchanged.

Twelve stages take six active minutes at default speed. The game has 38 opportunities, including one intentional silence. The full-evidence browser run used 37 gameplay taps. A simulated run with extra reading time took about 7 minutes 12 seconds, excluding menus and reports. Existing unlocked chapters, endings and settings carry over. A v36 save in the middle of a shot restarts that chapter at its briefing because the old action IDs no longer apply.

## Run locally

Use a static HTTP server from this directory. There is no build step.

```sh
python3 -m http.server 8000
```

Open [localhost](http://localhost:8000/). GitHub Pages serves the root of the main branch. Keep the files together, including the vendored Three.js module.

## Inside the game

| Files | Responsibility |
| --- | --- |
| main.js, ui.js, direction36.js, style sheets | Input, menu, responsive radio, timed panels, settings and replay |
| take37.js, state.js, story.js | Current chapter clock, spoken lines, decisions, saves, briefings, outcomes and endings |
| world.js, ground37.js, road37.js, pursuit.js, skiff36.js | Camera, travel, walk-in close-ups, boat, roads and action choreography |
| dock37.js, mill37.js, varda37.js | Three separate flight environments, camera paths and physical interactions |
| graphics.js, surfaces.js, models.js, blocks.js | Geometry, batching, materials, scenery and streaming |
| picking.js, evidence.js | Depth-tested picking and measured document regions |
| narration38.js, words38.js, timings38.js, localvoice38.js | Narrator, trilingual script, recording cues and installed voices |
| audio.js, software.js | Web Audio and a lower-detail fallback renderer |

[Direction and route plan](DESIGN.md) · [Story bible and continuity, with spoilers](STORY.md) · [Playtest notes](REVIEW37.md) · [Model catalogue](MODELS.md) · [Audio measurements](AUDIO.md)

## Verification

Use Node.js 22 or later. Browser tests require Python, Playwright and Chromium. Set CHROMIUM to a local executable if needed. FFmpeg is used for the video capture and optional voice packing.

```sh
node --test *.test.js
python3 -m pip install playwright
python3 -m playwright install chromium
python3 browser.py
python3 layout37.py
python3 outcomes.py
python3 check_audio.py
python3 check_voice38.py
python3 capture37.py
```

The test suite includes earlier engine modules preserved for regression testing. The current timeline is covered by take37.test.js and the flight and road suites ending in 37.test.js. The outcome runner steps the actual frame loop and dispatches pointer events at projected targets. It skips most rasterisation and mutes sound. Browser smoke, layout, audio and capture tests run separately.

## Limits and credits

The game uses stylised geometry and short authored routes. The three flights and two road journeys branch spatially. Some quieter scenes have one path, with choices affecting records or relationships. The story cuts between chapters. Phone and paper panels briefly cover the scene. The software fallback simplifies lighting, water and particles. Physical iPhone playback, device frame rates and mainland China connectivity have not been verified. The host must be reachable on the player's network.

An original Dennis Lee project developed with AI assistance for writing, translation, code, tests, artwork and sound. The new chapter artwork and screenshots are captures of the original 3D scenery. OpenAI Image supplied illustrated assets. OpenAI Sound supplied six original cues, mixed dynamically. Browser synthesis adds effects. All characters and events are fictional. The vendored Three.js r170 module uses the [MIT licence](THREE-LICENSE.txt).
