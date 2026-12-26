# Can a player tell what matters at a glance?

The strongest moment in the earlier game was the break in the first drone run. The camera went to the water, the person in trouble was visible, and a tap sent a life ring towards him. That sequence set the standard for this revision.

The weakest moments were the ones where a player could tap quickly and still have no idea what they had just done. A camera correction could lift props out of the street. A generic reaction then spun the object away. The same orange targets filled gaps in the chase, the harbour and the mountain drive. They rewarded speed, but they told the player almost nothing about those places.

## Changes by scene

| Scene | What a tap now means |
| --- | --- |
| Luma market | Photograph four real surfaces on the van in any order during a camera pass. The photos and green underlines show what you already have. Tap the postal header for the badge log. |
| Airport road | Tell LU 407 from LU 704, use the wiper, take the empty lane, radio the driver, follow the yellow case onto the apron and film the plane. It stays on screen for the call to Safiya. |
| Ostra docks | The survey drone leads into a rescue feed. Six links stabilise tracking. A player can also choose to mark the raft. A thrown ring and a backup pickup have distinct outcomes. |
| Bellac hotel | Match mail by its room, addressee or seal. Ignore Vale’s call to stay quiet. |
| Train | Catch a sliding case, buckle a strap, identify the canvas bag, then see the guard stumble as the bag skids away. |
| Senda launch | Handle the paper, compare it with the phone, catch a coiled line, choose boat or copy, transfer the tow and release the hook. |
| Flooded mill | A camera at the sorting belt shows the two loads. The scan comparison shows what the later image lost. |
| Mountain pass | Stop the coach, throw a rope to a stranded worker, lift a barrier, help a family board and stamp the list. |
| Evacuation | Match yellow 1 and blue 2 tags to two different loading bays. Each person boards through the door. |
| Airport | Amber lights lead to a landing pad. Touch the pad when the rim turns green. |
| Payroll | Follow the times and reveal the name behind the 09:00 entry. Choose whether to expose the clerk. |
| Port | Seal the case, rescue the loose receipt, cover it, distinguish the port copy from the bank copy and stamp it. Completing the handover earns a signed receipt. |

## What the playtests found

Three independent AI critics sampled a work-in-progress build without seeing a target score. The arcade and Cantonese readers played the first three chapters and replayed the opener. The narrative critic stepped through selected chapters and played the last two. Each reported 4/10 boredom, where zero is most engaging. Those are subjective assessments of samples. Browser control introduced response delays.

They understood the link between Yan’s badge and the missing receipts. They disliked waiting for a particular van label to become active, repeating nearly identical sorting actions and being told the answer to the audit before opening it. Their reports prompted the free photo order, the second bus colour, the expanded filing sequence, the 09:00 reveal and clearer explanations of the two pledge thresholds. One tester reproduced a software renderer failure in scenes without fog. The renderer now treats that as zero density.

## Verification

Run the commands in [README.md](README.md). The automated outcome paths step the game clock, use game pointer handlers and suppress most rasterisation. They test reachability. They do not measure enjoyment, human accuracy or device frame rates. A separate software-rendered browser sample covered 74 instants across all 12 stages. Phone-size and desktop WebGL frames were inspected separately.

Chapter prompts use specific verbs, aim points on physical models and a short clock. Dispatch conversations, route choices and paper comparisons still use readable panels. Fast cuts and recurring odds of losing equipment can still feel abrupt. The three FPV sections retain related pulse timing. The 30-second stage limit leaves little time to read while flying. Pause and review dialogue remain available.

## Second sample

A different group tried the revised scenes in touch-enabled Chromium. They played pairs of chapters. The second and third testers began from staged checkpoints.

| Chapters sampled | Boredom reported | Change prompted by that session |
| --- | --- | --- |
| Market and chase | 2/10 overall | The report distinguishes photo recognition from the winter badge check. Three pursuit hits now bring the van closer and earn protection. |
| Train and launch | 3/10 and 2/10 respectively | The immediate response names the person or object saved. The guard and skipper explain the other outcome. |
| Audit and filing | 4/10 overall | The opening verdict now identifies the actual failed requirement, including damaged equipment when the player already has enough records. |

The target of less than 1/10 was not reached in these sessions. The two groups sampled different chapters and builds, so these scores are not a controlled before-and-after measurement. No human panel or physical phone timing study was conducted.
