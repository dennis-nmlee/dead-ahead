# Direction · DEAD AHEAD

A runaway train would give a strong start but make every subsequent threat feel smaller. A forged passenger list could support a puzzle but much of the action would be reading. We chose a missing case of receipts. Rescue a person or follow a van. Help a clerk or secure the paper. The way you respond in the first street should predict your instincts in the last one.

Still Works uses pre-rendered views for close material study. Keep the highlights, small hardware and readable silhouettes, but use WebGL2 here. A custom rasteriser would need its own depth, batching and clipping. Three.js gives us a self-hosted ES module and the ability to build and transform individual objects in metres. The first proof pairs a wet walk with a vehicle run.

## Edition 37

Keep an action, its cause and its aftermath in the same scene. Each scene has a single travelling camera. A slow-in, a change in viewing angle and a change of focal length move attention. The player can follow the geometry from wide to close. Briefings, reports and the illustrated ending sit outside the shot.

The production schedule is in take37.js. Each row weaves an untimed briefing, timed lines and up to four actions into one 30-second shot. The first action starts four seconds in. Read [the 30 design rules](DIRECTION37.md) for sources and tradeoffs.

| Stage | Camera and journey | What changes |
| --- | --- | --- |
| 01 | Walk alongside the van, lean toward the old badge, pull back on braking | Support the porter or document the van |
| 02 | Read two plates through the windscreen, call, brake, pull back at the airport | Contact the workers or confirm the flight |
| 03 | Dive between cranes, choose a height, drop alongside a moving raft | Witness the transfer or mark the raft, then cast the ring |
| 04 | Walk the hotel gallery and settle on the mail cart | Quietly recover the delivery and decide how to protect the clerk |
| 05 | Move from the guard to his mailbag, roll into the emergency stop | Brace the guard or catch the stamp |
| 06 | Watch the launch, dip to a dry receipt and swing to the tow | Support the skiff or recover the copy |
| 07 | Dive through the mill intake, stop at the breaker, skim the belt, climb the exhaust shaft | Red protects a miss. Blue recovers seven kit points. Warn the welders or preserve the order |
| 08 | See the slide, hold the bend and cross the pass | Avoid the rubble and check the coach count |
| 09 | Approach the bus queue and walk up to dispatch | Reunite the family or take a statement |
| 10 | Cross the tower trusses and park, hide in a flat or arcade, drop under the arches and climb to the courier | The register stays on the bike or changes hands at the union or bank desk |
| 11 | Approach the console, lean into the times and pull back from the signature | Protect Eno or document his involvement |
| 12 | Run along the quay, stop at the barrier and approach the filing desk | File openly or keep names sealed |

## Timing and rendering

The clock is expressed in seconds. Missed windows resolve chronologically even after a stalled frame. With extra reading enabled only the radio sections slow, with 0.33-second ramps. Motion reduction damps camera roll, sway, flashes and incidental movement. It retains the geography.

Geometry is shared by material where possible. The ground renderer recycles road and building sections. The three dedicated flight scenes are created on chapter entry and discarded when leaving. The automatic render scale reacts to a 90-frame sample. It can fall to 0.72 pixels per CSS pixel. Manual low and high caps are 0.72 and 2.0. The performance targets are 60 and 30 frames per second. Browser emulation is insufficient to validate those targets.

Scenes that do not offer a real fork no longer ask for a cosmetic route choice. The active flight files replace the earlier shared obstacle course. Older timeline, pulse and insert modules remain for historical regression tests. They do not schedule v37 encounters.
