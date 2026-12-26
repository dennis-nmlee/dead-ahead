# Dead Ahead · Timing and performance review

The most distracting moments came just after a tap. The camera left people before they reacted, or held on a question the player had already answered. In the first scene the porter should be someone you recognise when he slips. He now signals the driver on approach. His hands, legs and weight keep moving as he recovers.

## Chapter decisions

Seconds below are simulated active play at 60 steps per second, with a response 0.95 seconds after each cue. They exclude menus, briefings, reports and the ending film. They measure the timing script. A player can take longer, skip some captions, or let an opportunity go by.

| Chapter | v42 | v43 | What to watch for |
|---|---:|---:|---|
| 01 | 39.4 | 40.4 | The porter signals, slips and braces. The camera holds on his recovery. |
| 02 | 40.0 | 43.8 | The brake cue sits closer to the hazard. Watch the postal van clear the barrier as the train approaches. |
| 03 | 41.7 | 45.9 | The mail launch and the line get time to tell you how Eno survived. |
| 04 | 44.7 | 40.7 | The identity question follows the spoken setup. The clerk passes the case across the desk. |
| 05 | 42.1 | 39.8 | The guard steadies himself. The damaged receipts move onto a support. |
| 06 | 40.9 | 37.4 | The evidence decision appears sooner after the opening line. |
| 07 | 43.3 | 45.7 | The flight stays near the gallery for the workers’ reaction, then climbs through the roof. |
| 08 | 40.3 | 40.3 | The mountain drive keeps the original time to judge a lane. |
| 09 | 40.4 | 39.0 | The welder holds his cup. His request for privacy leads straight to the recorder. |
| 10 | 42.2 | 47.3 | A closer look at the exchange shows who takes the register. |
| 11 | 42.5 | 38.0 | Vale’s job offer precedes the decision. Watch the signature appear under the pen. |
| 12 | 60.0 | 50.5 | You can mark a receipt during the spoken line. The filing response leads into the final harbour film. |

A short dissolve connects a completed scene to its report. A late tap on the scene cannot dismiss that report. A missing response still lets the story continue. Previous checkpoints keep their original route coordinates.

## How we checked

- Compared rendered moments on both sides of decisions, including the guard’s shoulders, the porter’s grip, the mail van’s clearance, the worker at the school and the courier handover. People use stylised articulated geometry. The accompanying portraits are more detailed than the moving figures.
- Exercised all six endings in the browser with a controlled clock. Separate checks cover the actual character mesh, camera travel, filing a receipt during speech, a stalled frame, a wrong receipt, a timeout, and the summary on small screens.
- Checked the cover, the changes of score during all twelve chapters and the six closing sequences with an output meter. Tested missing settings, an interrupted session, a denied session request and an unavailable audio context. See [audio notes](AUDIO.md).
- A reviewer of an intermediate cut rated boredom at 3/10 and identified the repeated close-ups as a weak spot. The desk, document and signature responses changed afterwards. This was an AI playtest opinion. There is no measured audience boredom score or physical iPhone speaker test.

The reproduction commands are in the [README](README.md). The [previous visual review](REVIEW41.md) covers the earlier drone and harbour work.
