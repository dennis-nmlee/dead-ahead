# Light on the water · DEAD AHEAD 45

[Play the campaign](https://dennis-nmlee.github.io/dead-ahead/?v=45) · [Flooded mill](https://dennis-nmlee.github.io/dead-ahead/?v=45&flight=mill) · [The hearing](https://dennis-nmlee.github.io/dead-ahead/?v=45&finale=1)

![The hearing, captured from the actual port set](frame44-12.webp)

## What changed on screen

- The coach depot has glazed shelters, recessed ticket windows, painted bays, worn wheel paths and detailed coach panels. The painter carries luggage and signals beside the waiting group.
- The archive has rack equipment, cable runs and a recessed terminal. Glass, metal, timber and cloth respond differently to the light. The port officer reaches over the counter and works the press. Local shadows anchor hands and bodies at the counter.
- The launch and the ferry have new crew and deck details. Water breaks up reflected silhouettes in the mill and harbour. The six films have separate lighting captured at the actual berth. Only the chosen outcome requests a full-resolution closing probe.
- Luma and Senda have new distant weather panoramas. Foreground streets, actors, targets and occlusion still use live geometry. The briefing art is twelve new WebGL captures. The characters remain stylised.
- The scripts, branch rules, input, save format and scoring are unchanged. No installation or account is required.

![Miren coach depot](frame44-09.webp)

## Delivery and memory

The campaign file inventory is **81.91 MB** in decimal units. It includes JS, HTML, CSS, audio, WebP, all ETC2 variants and all outcomes. It excludes test and build files, archived barrage.js, repository art and trailers. This is the available payload across alternatives. A single player downloads a subset.

The compact opening with narration requested **7.53 MB**. On high, the first full-size detail requests become eligible 2.3 seconds after a surface first draws. Including upgrades and the second shot, the first chapter reached 12.77 MB. Across the sampled twelve chapters, new files totalled 18.30 MB on compact and 68.03 MB on high, before the final film. The high-resolution film probe adds 1.40 MB. Counts sum each observed file once at its stored size. HTTP compression, media ranges, browser cache expiry, other choices and extra journal or voice activity can change actual traffic.

- WebGL2 with ETC2 uses 24 shared 256 px surfaces, 24 small light probes and precomputed mip levels. Other clients use local WebP sheets. A failed or stalled transfer leaves the game playable.
- Higher tiers can request 512 px colour and 1024 px surface normals as an object comes into view. High uses two 2048 × 1024 lighting captures per chapter, limited contact shadows and a 288 × 196 reflection pass on selected water. These passes are disabled on compact. High detail is optional and does not gate the input clock.
- Auto starts conservatively on iOS 16, small iPhones, reduced-data connections and low-memory devices. It adjusts rendering resolution from recent frame times. Compact schedules at most about 30 updates per second on a 60 Hz display. Low and High are manual overrides.
- Mesh batches use packed normals and surface parameters, indexed geometry, instances and character distance levels. Leaving the scene cancels chapter requests, releases temporary buffers and clears material bindings. The two shared compressed packs total 1.57 MB and can remain cached between chapters.

## Browser results

These measurements use desktop test hosts, local HTTP and mobile viewports. **No physical iPhone 8, iOS 16 Safari, thermal soak or device-speaker test was available.** Sustained 30 and 60 FPS remain targets. The runs below measure short samples of browser frame intervals with a stepped simulation. A browser can queue frames before the GPU has finished. Real device performance cannot be inferred from these samples.

| Test | Result |
| --- | --- |
| Playwright WebKit 26.5, 375 × 667, DPR 2, iOS 16.6 user agent, Auto | Selected compact, 348 × 620 canvas. Across 432 intervals, median 22 ms, 95th percentile 36 ms. An earlier run gave 28 and 57 ms. |
| Chromium 133, SwiftShader, 375 × 667, High, DPR 1 | 240 intervals, median 26 ms, 95th percentile 498 ms. The software renderer had noticeable stalls. |
| Cold local cover and tap to visible HUD | WebKit 440 ms and 1,065 ms. Chromium 391 ms and 1,978 ms. One isolated launch each with audio started during the briefing. Network and host load affect both timings. |
| WebKit Auto resource counters | At most 93 tracked geometries and 30 textures at sampled frames. Zero geometries and four textures after chapter 12 cleanup. |
| High replay stress | Three cycles through 6, 7 and 12, including three different films per cycle. The second and third cycles returned to zero geometries and four textures after each exit. These are renderer object counts, not process memory in MB. |
| Failed transfers | Both compressed packs withheld through pause, then returned HTTP 503. Repeated with early failure during the briefing. Both WebP sheets loaded and the saved game clock advanced after resume in each case. |
| Audio | After a gesture the selected music produced a nonzero signal on the title, both shots of all 12 chapters, all six films, summaries and credits. Native media advanced on both mobile profiles through pause and reload. |
| Regression | 175 automated checks passed. Accelerated UI runs reached the six endings with 50 opportunities each. The outcome runner skips most rendering. WebGL capture, audio and layout are checked separately. |

### Samples by chapter

Each row covers two fixed shots. The frame columns use 36 browser intervals from WebKit Auto. Transfer columns count new resources observed at those shots. Chapter one includes the initial load. Compact reuses the same lighting pack in later chapters.

| Chapter | Compact MB | High MB | Median ms | 95th percentile ms |
| --- | ---: | ---: | ---: | ---: |
| 01 | 7.53 | 12.77 | 22.5 | 28 |
| 02 | 0.82 | 6.49 | 25 | 44 |
| 03 | 1.52 | 4.31 | 24.5 | 32 |
| 04 | 0.46 | 5.01 | 20 | 35 |
| 05 | 0.43 | 4.10 | 21 | 44 |
| 06 | 0.73 | 6.32 | 19 | 28 |
| 07 | 1.07 | 6.48 | 22 | 27 |
| 08 | 2.32 | 5.99 | 25.5 | 47 |
| 09 | 0.97 | 4.64 | 24.5 | 32 |
| 10 | 0.40 | 3.20 | 31 | 45 |
| 11 | 0.41 | 4.08 | 17 | 21 |
| 12 | 1.65 | 4.64 | 27.5 | 64 |

## Run and verify

Serve the repository root over HTTP. The game uses the committed assets without a build step. The test tools require Node, Python and Playwright with Chromium and WebKit installed. Set CHROMIUM to a local executable if necessary.

```sh
node --test *.test.js
python3 outcomes.py
python3 safari45.py
python3 interrupt45.py
python3 cues45.py
python3 residency45.py 1 2
WEBKIT=1 FRAMES=18 python3 profile45.py auto
FRAMES=10 python3 profile45.py high
```

For re-authoring the maps install ImageMagick, a C++17 compiler and the Python package etcpak 0.9.15. The source sheets and horizon artwork are original AI-assisted OpenAI Image assets. Surface derivatives are computed in metals45.cpp. Lighting comes from cubemaps of the game scenes without recursive probes. Raster output can vary by browser, graphics driver and system fonts.

```sh
python3 materials45.py
python3 bake45.py
python3 bake45.py endings
python3 capture44.py
```

A physical check should include the tower dive, opening street and harbour under sustained load, backgrounding, the iOS mute switch, headphones, calls, device heat and Safari tab eviction. Mainland China reachability also remains unverified.
