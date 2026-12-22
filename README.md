# Rings of Cronus • Ascendant

[**Play the game**](https://jasonmichalas.github.io/rings-of-cronus/) · [**Original prompt**](PROMPT.md) · [**90-second brief**](90-SECOND-BRIEF.md) · [**Source code**](src/) · [Route guide](https://jasonmichalas.github.io/rings-of-cronus/guide.html)

[![A skater jumps between ice shelves alongside a fleet of spacecraft](cover.jpg)](https://jasonmichalas.github.io/rings-of-cronus/)

Skate 1.62 km through the rings of a gas giant. Pick **Ride** to carve your own line or **Watch** for a continuous 90-second tour. Press **Enter** to take over the tour, even in midair. On a touchscreen, tap the ice and choose **Take over**.

## From prompt to game

The [original production prompt](PROMPT.md) describes the first 57-second concept. The [follow-up brief](90-SECOND-BRIEF.md) extends the ride to 90 seconds and sets the final timing for the jumps, flybys and soundtrack. Read them in that order. The [source](src/) includes the changes made while testing the game.

The film and the playable tour use the same skating simulation. It runs at 120 physics steps per second. The film samples every second step, giving 5,400 frames at 60 fps. In the browser you can take control of the skater at any point in that replay.

## Your first jump

Let the skater coast. Hold **E** as you reach the first gap to spin. On a phone, hold **Spin** instead. When you reach the orbital station, stop on the ice and call the survey drone.

| Action | Keyboard |
|---|---|
| Carve | A / D or left / right |
| Push / brake | W / S or up / down |
| Jump / boost | Space / Shift |
| Spin | Q / E |
| Turn around | X |
| Call the drone or ring the bell | F |
| Slow exploration pace | C |
| Change view | V or drag |
| Jump to a landmark | 1–9 and 0 |
| Pause, change detail or save a photo | P or Escape |
| Toggle sound | M |

On touchscreens, drag the left side to steer and the right side to look around. Pick **Light** in the graphics settings for slower devices.

## Run locally

The game is already built. From the repository root, run `python -m http.server 8000 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8000/) in a browser with WebGL 2 and hardware acceleration.

## Build from source

Use Node.js 22 or later with npm. From the repository root, run these commands to install the pinned dependencies and compare a fresh build with the published files.

```sh
npm ci
npm test
```

Edit [the source files](src/), then run `npm run build` to update `index.html` and `cronus.js`. For a standalone game with the music and textures embedded, run `npm run offline` and open `offline/index.html` directly. This creates the game only. The illustrated [route guide](https://jasonmichalas.github.io/rings-of-cronus/guide.html) is separate.

The three texture maps live at the repository root. If you host your own copy, update the preview and canonical URLs in [src/share.html](src/share.html) before rebuilding.

Three.js is distributed under the [MIT license](Three-LICENSE.txt).
