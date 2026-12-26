# The sound of the route

The first clear, high double ping points toward a timed opportunity. A low mechanical click confirms a hit. Two bright overtones distinguish a precise hit. A short descending knock marks a miss. The direction comes from the horizontal position of the target. Visual prompts let people play with sound muted.

## Narration

An original English script was recorded with a synthetic narrator using OpenAI Sound. No performer impersonation or outside soundtrack was used. Twelve chapter files contain 12 introductions, 43 in-motion lines and 12 reports. One more file holds the six alternate ending lines. Edition 39 adds 18 spoken cues across two more files. The library now holds 91 regions, including legacy reports. The current campaign goes directly from the hearing to an ending, skipping the old final report. Each card offers a short spoken summary. Read the printed card for the full account, including consequences specific to your save.

The browser loads a chapter at a time and retains at most three decoded narration files. The player’s first tap unlocks the shared Web Audio context. While a line plays, the gain of the music and effects bus eases down to 31% of its usual value. The independent voice bus feeds the same limiter and master mute. A new action cancels pending speech. A late download can leave a line caption-only. The story clock never waits for a download.

The Chinese scripts are original translations. The device option uses only voices the browser identifies as local and language-matched. When unavailable, the English MP3 plays. The pace, pronunciation, volume response and availability of installed voices vary by browser. The game caps speech at the end of a story beat. A slow device voice can lose the end of a sentence. Switch off the device voice for the recorded track. No text is sent to a speech API by the game.

The shipped voice files are mono MP3, 32 kHz, 80 kbps. They are ready to serve. The optional pack38.py tool accepts thirteen ordered WAV masters (chapters 00–11 then the endings) and uses Python, NumPy, FFmpeg and marks38.json to normalise, encode and measure line boundaries. It writes the MP3s and timings38.js. The private recording sessions are excluded from distribution. words38.js holds the three caption scripts. Use new recordings with matching timing when replacing the master takes.

The two new voice files are chapter39-0.mp3 and chapter39-1.mp3. Their nine regions each correspond in order to the trilingual script and offset tables in script39.js. They were generated separately from the first takes and have small differences in inflection.

## Score and provenance

The seventh cue, verdict39.mp3, is a new original instrumental generated with OpenAI Sound. Its 62-second stereo MP3 is encoded at 112 kbps and 32 kHz. The first half accompanies the evidence comparison and the approach to the light. Replaying the ending starts at the 30-second mark. A resumed hearing picks up at the saved position. The short film uses the same cue with fades. The table below covers the six earlier pieces.

Six instrumental cues were generated for this game with OpenAI Sound from written scene and instrumentation directions. No reference recording was supplied. The mixes use stereo MP3 at 32 kHz and 96 kbps. Their combined size is 4,155,240 bytes. Each mission draws on a different five-cue sequence. The same music returns across missions. The six files hold approximately 5 minutes 46 seconds of distinct recorded music.

|File|Musical role|Decoded seconds|Integrated LUFS|True peak dBTP|
|---|---|---:|---:|---:|
|paper.mp3|Investigation, plucked bass and mallets|61.33|−16.5|−4.7|
|glass.mp3|Suspense, a metal tick under trembling strings|56.00|−17.5|−1.9|
|drive.mp3|Pursuit, broken percussion and growling bass|62.40|−16.6|−1.6|
|salt.mp3|Uncertainty, slow brass and distant percussion|58.97|−16.4|−2.9|
|witness.mp3|Revelation, cello and felt piano|47.00|−16.4|−3.5|
|storm.mp3|Convergence, low drums and interlocking strings|60.00|−16.4|−6.3|

The originals were trimmed, crossfaded at their loop boundaries, level matched and encoded. FFmpeg's ebur128 filter measured the compressed tracks before browser mixing. Chromium's AudioContext provided the durations. Building the game needs no generation service, decoder extension or API key.

## Runtime

The first gesture unlocks one Web Audio context. Each cue loads on demand. During a slow transfer, the previous buffer loops until the next is decoded. New cues fade in over 2.8 seconds during playback. A scene change cancels any superseded fetch. Music drops briefly for prompts. A separate procedural layer changes with tension, bringing up the environment, opening a low-pass filter and adding a heartbeat at high tension.

The effects in [audio.js](./audio.js) use short noise envelopes, resonances, pitch changes and a short echo. Footfalls alternate stereo position, rain has two independent noise bands and motors have a slow drift in pitch. Luma has passing cars. Bellac has distant latches and rail joints. Senda has spray and boat horns. The weather and motor beds fade away at the endings.

A tap in a firing window plays a short directional pulse. A hit adds impact noise, with game-space pan derived from the horizontal tap position. The engine, wind and mechanical beds change on the three FPV courses. Firing uses the existing effects bus and master limiter.

## Check the mix

Run from the repository root with Python Playwright and its Chromium browser installed. Set the CHROMIUM environment variable to use a different executable.

```sh
python check_audio.py
python check_voice38.py
FULL_AUDIO=1 python check_audio.py
```

The voice test isolates spoken audio at the master output, checks replay, interruption, mute, settings, a report, an ending and a solo flight. It disables installed voices for repeatable measurements. The music test launches a separate local page that imports the shipping audio module. It checks a gesture, directional prompts, isolated music and effects, mute, suspend and resume, scene changes, cue durations and ending transitions. The long option waits for a real-time soundtrack change. Testing Chromium with an iPhone 13 viewport does not establish how Safari handles calls, silent mode, Bluetooth or on-device speaker balance.
