# DEAD AHEAD | Critic’s review and release notes
## What broke the illusion

The opening gave Yan a convincing reason to follow a van and no convincing reason to shoot anything. By the second chase, I was watching the middle of the screen for orange shapes. I was losing the thread of who had signed for the delivery. The strongest moment in the revised game is seeing the same yellow case pull away on a boat with a man in the water beside it. The question about what to save finally has two visible subjects.

[Play the revision](https://dennis-nmlee.github.io/dead-ahead/?v=35) · [Watch the gameplay capture](pursuit.mp4)

## Twenty weaknesses, ranked by impact on play

The list combines findings from the prior public build and playtests during the revision. The changes in the last column are in this release. Some rows contain early story spoilers.

| Rank | What weakened the game | What changed |
| --- | --- | --- |
| 1 | Quietly following a stranger turned into an unexplained shootout. | Yan follows the actual delivery van, watches the porter and photographs U48. There is no firing in the opener. |
| 2 | Targets followed the lens. The player could aim at a screen position and ignore the scene. | Survey drones now travel along the route in metres. They bank, approach and recede with their own transforms. |
| 3 | A tap near a sight could hit through a wall or the gaps in a model. | The game casts rays through the rendered mesh and tests nearer solid surfaces. Mobile tolerance samples adjacent rays. A wall still blocks them. |
| 4 | The missing object was mostly a line of dialogue. | The yellow case rides on a steel rack with latches, a badge panel, destination and registration plate. The case reappears aboard the mail boat. |
| 5 | Eno went overboard while the player looked at dry container walls. | Control switches to the launch’s moving camera. Players see Eno, the drifting raft and the departing boat together. |
| 6 | Missing the rescue throw looked identical to succeeding. | A direct throw sends a ring on a line, pulls Eno aboard and earns protection. On a miss the backup launch approaches him. Dialogue and the report distinguish the two. |
| 7 | The same action appeared in a quiet hotel, a carriage and an evacuation queue. | Check hotel mail, strap down sliding cases, load luggage, photograph the auditor’s timestamps and close the document carrier. Each job has its own 3D props and animation. |
| 8 | Shooting appeared unrelated to finding a van or keeping someone safe. | Six fast stages use a storm relay network. Each burst identifies the call, person or task it supports. The objective changes once the driver answers or Eno is safe. |
| 9 | Shooting feedback looked like a mark on the glass. | The pulse terminates on a struck triangle. The craft changes colour, gives a short rising confirmation and accelerates away. |
| 10 | The first street kept asking for variations of the same tap. | A commuter crosses Yan’s path. Tap to sidestep, react to brake lights, read the badge and decide whether to help the fallen porter. |
| 11 | Photographing something left little sense of what the player had captured. | Successful shots copy the actual visible frame into a small strip of photographs. Four successful captures improve Pilar’s identification in the following chapter. |
| 12 | Tiny, stretched badge lettering made the central clue difficult to read. | The van labels now use textures with the physical aspect ratio of each plate. The badge and destination have separate contrasting colours. |
| 13 | Drone streaks were largely a score counter. | Six in a row bring LU 407 closer in the chase and stabilise the raft track in Ostra. The ordinary repair bonus remains. |
| 14 | The third FPV run tested the same skill as the first. | At the airport only the first lit transponder accepts a link. The next lights as the sequence advances. Blue craft are still protected. |
| 15 | A delayed tap intended for a drone could select a witness or a route. | Choice input has a short guard interval and a longer rescue camera handover. The simulation keeps moving. High-latency input remains a risk. |
| 16 | The decisive explanation for the stolen badge appeared too briefly. | The Ostra report explains who used Yan’s badge, why the originals were in danger and where they went. |
| 17 | Reopening the transcript after a stage showed a different script. | Review reads the same short captions as play, including voicemail, decision replies and rescue outcomes. |
| 18 | A failed evidence check ended with a score and little guidance. | Each unverified exhibit now has a specific recovery hint and a direct retry link. Continue is still available. |
| 19 | The final timeout implied that the player had chosen secrecy and earned trust. | The briefing explains the privacy default. Silence protects names, grants no extra trust and is labelled in the report. The prior decision explicitly names Eno. |
| 20 | It was hard to see why a plausible claim failed or how earlier decisions mattered. | Reports lead with the decision and consequence, show current requirements and separate exhibits from extra records. The post-game account lists missing proof and the journey taken. |

## What the critics actually tried

Three independent AI critics sampled an interim build and revisited the same weak spots after changes. These are subjective boredom ratings. Zero means fully engaged and ten means thoroughly bored. These were sampled browser sessions, not a survey of human players or full real-time completions.

| Reviewer | First sample | Replay | Coverage |
| --- | ---: | ---: | --- |
| English, reading quickly | 4 | 2.5 | Opening three chapters on a simulated phone, selected later stills |
| Arcade player | 5 | 3 | Sampled chapters 2, 3, 7 and 10. Replayed both rescue outcomes and the airport light order with stepped time |
| Hong Kong Cantonese | 4 | 3 | First two chapters with touch input and the software renderer, plus selected later images |

Mean boredom fell from 4.33 to 2.83. The target was 2. Later touch timing, boat clearance and call text fixes were checked separately. No new score is assumed for them.

## Remaining weaknesses

The end of the airport run still asks players to read while tracking objects, especially on a small screen. Some conversations and route decisions still use symbolic controls. The on-rails camera cannot take a detour to inspect scenery. Crew faces are stylised. Long input queues can carry a late tap across a transition. A hardware phone test would be more informative than another simulated timing pass.

The campaign is twelve 30-second runs. All six fast stages contain pulse firing. This is 96.78 seconds of scheduled pulse windows across 360 seconds of action. The other timed tasks include evidence gathering and rescue. The photographs are not counted as firing. This cut gives priority to the story in civilian locations.
