# The sound of the route

The first clear, high double ping points toward a timed opportunity. A low mechanical click confirms a hit. Two bright overtones distinguish a precise hit. A short descending knock marks a miss. The direction comes from the horizontal position of the target. Visual prompts let people play with sound muted.

## Score and provenance

Six instrumental cues were generated for this game with OpenAI Sound from written scene and instrumentation directions. No reference recording was supplied. The mixes use stereo MP3 at 32 kHz and 96 kbps. Their combined size is 4,155,240 bytes. Each mission draws on a different five-cue sequence. The same music returns across missions. The six files hold approximately 5 minutes 46 seconds of distinct recorded music.

|File|Musical role|Decoded seconds|Integrated LUFS|True peak dBTP|
|---|---|---:|---:|---:|
|paper.mp3|Investigation, plucked bass and mallets|61.33|−16.5|−4.7|
|glass.mp3|Suspense, a metal tick under trembling strings|56.00|−17.5|−1.9|
|drive.mp3|Pursuit, broken percussion and growling bass|62.40|−16.6|−1.6|
|salt.mp3|Uncertainty, slow brass and distant percussion|58.97|−16.4|−2.9|
|witness.mp3|Revelation, cello and felt piano|47.00|−16.4|−3.5|
|storm.mp3|Convergence, low drums and interlocking strings|60.00|−16.4|−6.3|

The originals were trimmed, crossfaded at their loop boundaries, level matched and encoded. FFmpeg's ebur128 filter measured the compressed tracks before browser mixing. Chromium's AudioContext provided the durations. Check out the six files as shipped. Building the game needs no generation service, decoder extension or API key.

## Runtime

The first gesture unlocks one Web Audio context. Each cue loads on demand. During a slow transfer, the previous buffer loops until the next is decoded. New cues fade in over 2.8 seconds during playback. A scene change cancels any superseded fetch. Music drops briefly for prompts. A separate procedural layer changes with tension, bringing up the environment, opening a low-pass filter and adding a heartbeat at high tension.

The effects in [audio.js](./audio.js) use short noise envelopes, resonances, pitch changes and a short echo. Footfalls alternate stereo position, rain has two independent noise bands and motors have a slow drift in pitch. Luma has passing cars. Bellac has distant latches and rail joints. Senda has spray and boat horns. The weather and motor beds fade away at the endings. The game has no recorded speech.

A tap in a firing window plays a short directional pulse. A hit adds impact noise, with game-space pan derived from the horizontal tap position. The engine, wind and mechanical beds change on the three FPV courses. Firing uses the existing effects bus and master limiter.

## Check the mix

Run from the repository root with Python Playwright and its Chromium browser installed. Set the CHROMIUM environment variable to use a different executable.

```sh
python check_audio.py
FULL_AUDIO=1 python check_audio.py
```

The test launches a separate local page that imports the shipping audio module. It checks a gesture, directional prompts, isolated music and effects, mute, suspend and resume, scene changes, cue durations and ending transitions. The long option waits for a real-time soundtrack change. Testing Chromium with an iPhone 13 viewport does not establish how Safari handles calls, silent mode, Bluetooth or on-device speaker balance.
