# Inside Rings of Cronus

[Play](https://jasonmichalas.github.io/rings-of-cronus/) · [Original prompt](../PROMPT.md) · [90-second brief](../90-SECOND-BRIEF.md) · [Build instructions](../README.md#build-from-source)

Start with [game.js](game.js). Search for `inputAt` to see the inputs for the guided run, `step` for the skating simulation, and `follow` for the chase camera. The `beats` array sets the timing of the 13 gaps, including the final jump at 86.67 seconds.

| File | What to change |
|---|---|
| [game.js](game.js) | Track, skater, spacecraft, lighting, shaders, physics, replay and camera |
| [controller.js](controller.js) | Gamepad input and analog response |
| [shell.html](shell.html) | Menus, loading screen, touch buttons and launch code |
| [sound.js](sound.js) | Live effects, stereo placement and music playback |
| [ride.mp3](ride.mp3) | The instrumental that plays during the ride |
| [score.cjs](score.cjs) and [line.json](line.json) | Music synthesis and timed effects for the original mix |
| [share.html](share.html) | Link preview, favicon and browser preload hints |

The [build script](../build.cjs) bundles the game and embeds the soundtrack. The web version loads [cloud.png](../cloud.png), [ice.png](../ice.png) and [matter.png](../matter.png) separately. The offline version embeds all three.
