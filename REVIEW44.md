# A signature, a fare and a ferry

[Play the campaign](https://dennis-nmlee.github.io/dead-ahead/?v=44) · [Mountain pass](https://dennis-nmlee.github.io/dead-ahead/?v=44&flight=miren) · [Varda](https://dennis-nmlee.github.io/dead-ahead/?v=44&flight=varda) · [Port preview](https://dennis-nmlee.github.io/dead-ahead/?v=44&finale=1)

## What the new scenes show

![Pilar’s carbon copy on the union launch](frame44-06.webp)

Pilar can point to a serial number, a coach and the number 36 on one piece of paper. The signature under the amount is what makes it evidence. Her account explains where the money went and why she remembers the journey.

| Chapter | Work in the scene |
| --- | --- |
| 1–5 | Articulated figures with more detailed heads, hands, footwear and work clothes. Nearby cast members keep the finer geometry. |
| 6–7 | A printed carbon copy with a perforated edge and ink mark, a mechanical breaker and archive cases. |
| 8–9 | A clouded mountain backdrop, rock surfaces and stands of conifers. A Miren date press, detailed coach and depot, passengers and luggage. |
| 10 | Varda’s tower, furnished hiding place, river and motorbike. The rider moves the parcel at the handover. |
| 11–12 | An audit workstation with individual keys and legible rows, a staffed booth on the quay and a spring-loaded stamp above the papers. |
| After the hearing | The ship has a shaped hull, wrapped bridge windows, lifeboats, davits and railings. The harbour lights, wake and camera respond to the outcome. |

![The courier on the Varda road](frame44-10.webp)

## Reading without rushing

Each briefing adds the viewpoint character’s immediate reason for acting. Open the small heading for a memory. The report explains who takes over next. A second passage below the continue button shows what the event meant to that character. The final receipt and the earned epilogue follow the film. **Read the full story** on the journey summary gathers the twelve chapters, the run’s decisions and the one ending reached. A sample hearing keeps the campaign journal hidden.

The same English text collections were counted before and after the rewrite, including optional reading, both decision branches and all six endings. The earlier collections have 2,307 words. The twelve new chapter accounts add 2,000, and the six epilogues add 576. That gives 4,883 words across the game. A single journey sees a subset. Menus, commands, duplicate journal views, unused scripts and recorded summaries are excluded. The count is reproduced by journal44.test.js. Simplified Chinese and Hong Kong Cantonese have corresponding passages. The extra text is for reading at rest. Narration keeps its earlier, shorter cues.

![The desk on the Senda quay](frame44-12.webp)

## Visual budget

Measured in repository bytes against [the previous release](https://github.com/dennis-nmlee/dead-ahead/commit/acaed2e1f169092bf8b7d459e3bac4f9f9ba726a). The measurements below describe files, not HTTP compression, GPU memory, triangle counts or a quality score.

| Content | v43 | v44 |
| --- | ---: | ---: |
| Scene and model modules with surface sheets and mountain panorama | 1,251,508 | 3,266,346 |
| Chapter artwork | 313,512 | 1,477,822 |
| Combined | 1,565,020 | 4,744,168 |

The first row includes the following JS modules where present.

```
models graphics blocks interiors city coast pass ground37 dock37 mill37 road37
varda37 approaches39 harbour39 objects39 actors43 opening41 skiff36 van40
dash40 world surfaces fpv pursuit cable41 cast44 conifer44 maritime44 ridge44
sets44 varda44
```

The maps are build.webp, materials.webp, workshop44.webp, quarry44.webp and miren44.webp. The chapter row compares chapters37.webp to the twelve frame44 WebPs. The old sheet remains in version control. The game requests individual new cards as their chapters appear. Three.js, audio, documentary images, films, tests, UI and other modules are outside this comparison.

The cast, props, ferry and other geometry are generated in code. The two new surface sheets and mountain panorama are original AI-assisted art made for this game. The twelve images in the chapter selector are real WebGL captures. Run `python3 capture44.py` in the development environment to regenerate them. GPU and font differences can change pixels.

## Checks

- 171 Node checks passed, including cast and ship geometry, interaction projection, recovery, route clocks and the language and volume checks for the new text.
- Six accelerated campaign runs reached the six corresponding endings through the UI. The test advances a manual clock and skips most raster work and audio. It does not measure first-play duration.
- Chromium rendered all twelve chapter images with WebGL. The journal test opened notes and chapters, checked all six epilogues and verified that unseen endings stay hidden in three languages at 320 × 568, 390 × 844 and 844 × 390.
- Touch, reload, interruptions, reset, preview-save isolation and hearing transitions were exercised separately. Audio regressions ran in Chromium and WebKit. See [the test commands](README.md#verification).
- This is stylised real-time 3D. Software rendering simplifies the materials. Physical iPhone frame pacing, speaker output and mainland access were not measured.
