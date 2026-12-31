# Second Floor, Please

[Play free](https://nearbycoder.github.io/second-floor-please/play/) · [Visit the museum](https://nearbycoder.github.io/second-floor-please/) · [Watch the captioned trailer](https://nearbycoder.github.io/second-floor-please/#film) · [Stream view](https://nearbycoder.github.io/second-floor-please/stream/)

![Edie in a red lift with two brass arms, climbing the Museum of Upstairs](site/media/cover.jpg)

This morning the mayor cut the ribbon. Regrettably, that was the cable.

You’re a very small lift. Edie operated your brass handle for 43 years, and today she gets to ride as a passenger. She’s going up one floor. The Museum of Upstairs has put 258 metres of mezzanines in the way.

A single-player 3D physics comedy for a browser with WebGL 2 and WebAssembly. No installation, accounts, ads or game analytics. All the player’s assets, including the audio tour, live on the site.

## How to go up

**Stick.** Tap a glowing plate. A single dot holds one plunger. Swing on it or reach for a second stud. With two dots, the other arm will join in when you wind up.

**Wind up.** Drag in the direction you want to fly. The dots trace your throw. Hold for the full green bar and watch the corners around a possible catch. A moving plate keeps moving while you aim. A porcelain one lasts 2.8 seconds.

**Let go.** Release, then tap the next plate. The lift remembers an early grab for 0.64 seconds. Try steering as you fly, or catch a passing stud on the way down. The narrow pipe on the far left goes all the way to Ground.

| Device | Grip, aim and throw | Swing or steer | Peel | Pause and sound |
| --- | --- | --- | --- | --- |
| Mouse | Click a plate. Drag anywhere on the scene towards the next hold. Release. | On-screen arrows | Right-click | Top-right buttons |
| Touch | Tap a plate or Grip. Drag from the scene or Grip. Release. | On-screen arrows | Peel | Top-right buttons |
| Keyboard | Tap Space, E or Enter. Hold it and aim with the arrows or WASD. Release. | Left or right, A or D | X or Q | Esc or P, M |
| Standard gamepad | Tap A or RT. Hold and aim with the left stick or D-pad. Release. | Stick or D-pad | B or LT | Start, Y |

Use arrows and Enter, or the D-pad and A, to navigate. Escape or B goes back. At the top, ring the bell with a click, a tap, Space or A. There is one more request.

Touch supports both orientations. On some browsers a click, tap or keypress may be needed to enable sound before a gamepad-only session. Options include individual audio switches, captions, reduced motion, hints, timer and picture quality. Try Light on a slower GPU.

## A bad afternoon, preserved

- **All stops** has ten recovery balconies, plus Ground and the roof. **Express** removes all ten. The clock runs from the first move to the landing. There is a separate record book for each mode.
- The ride autosaves about once per second and on pause. Resume restores the lift, grips, moving exhibits, breakage and velocity. The throw control is released safely when you return. A confirmed restart replaces the one shared ride, keeping your records. Browser storage is local to that browser profile. The pause screen warns if storage is unavailable.
- Pause or finish to print an incident ticket. A completed fall of at least five metres unlocks **Replay**. Watch the longest fall or rescue of this ride in slow motion at the decisive moment. Scrub with the slider, arrows or D-pad. Space or A plays and pauses. Esc or B goes back. Replays stay in memory for this page session.
- The [broadcast desk](site/stream/README.md) adds a live dial, fall counter, camera space and QR ticket printer. The [stream kit](https://nearbycoder.github.io/second-floor-please/media/stream-kit.zip) contains three scenes and a local switcher. The site never accesses your camera or microphone.

![The lift clinging to a moving plate in the Saurian Ballroom](site/media/stills/saurian.webp)

## Run or rebuild

The checked-in [site](site) contains the tested JavaScript and WebAssembly. Use HTTP so browsers can load the module, fonts and film ranges. With Node.js 22 or newer, this needs no package installation to serve.

```sh
npm start
```

Open [the entrance](http://127.0.0.1:4179/) or [the player](http://127.0.0.1:4179/play/). The same development server understands the repository subpath. Set PORT to change the port.

The original release was built with Node.js 26.11.1, npm 12.2.1 and [Blood](https://blood-lang.org/) **0.0.24**. Use [Blood 0.0.28](https://github.com/anomalyco/blood/releases/tag/v0.0.28) at `~/.blood/toolchains/v0.0.28/blood`, on PATH or via `BLOOD_BIN`. Dependencies are pinned in the lockfile.

```sh
npm ci
npm run build
npm test
```

The [builder](tools/build.mjs) compiles the lift package with the wasm32-unknown-unknown target, generates a reader from the C-layout records and bundles the browser code. Run `npm run build:sim` or `npm run build:web` for one half. The game has no runtime npm or hosted API dependency.

### Verification

```sh
(cd sim && blood check && blood lint && blood test)
npx playwright install chromium
npm run test:all
```

The native command expects Blood 0.0.28 on PATH. The browser runner uses a local HTTP server and Playwright Chromium. Set MUSEUM_GPU=0 to use SwiftShader when a Vulkan device is unavailable. Software rendering will run considerably slower.

- `npm test` drives the shipped WASM. It checks the complete regular and Express routes, prediction, moving grips, porcelain, exact save round-trips, replay isolation, a continuous 234 m rescue and a 254 m miss.
- `npm run test:browser` climbs both modes with mouse, keyboard, touch in both orientations and the standard Gamepad API. It exercises the bell, results, ticket download, pause, reload, restart and replay. Tests control the animation clock, inject input events and read the local projected grip positions. The route files contain gestures and timing, with no teleports, custom levels or checkpoint loads.
- `npm run test:site` checks entrance layouts, film playback, seeking, the caption track, voices, downloads, the live meter and selected axe accessibility rules. These are automated browser and emulated input tests. They do not certify live controller, phone hardware or screen-reader support.
- With MUSEUM_URL set to a deployed URL ending in a slash, the browser runner repeats the keyboard and simulated gamepad climbs without local diagnostics. The site runner checks the public site. `npm run verify:release` compares the published files with the local release.

### The machinery

[sim/lift.blood](sim/lift.blood) and [sim/museum.blood](sim/museum.blood) own the 120 Hz simulation. The 61 plates, collision sweeps, spring joints, moving anchors, fracture timers, landing tolerances, wall limits, drop measurement, save state, mode, progression and playable bell all run in the import-free [WebAssembly module](site/play/lift.wasm). Motion uses metres along the arc and height on a curved facade. The renderer wraps the surface around an 8.75 m radius in a real 3D scene. The camera follows the bend automatically.

[The renderer](source/view.js) draws the [lift and passenger](source/cab.js), [museum](source/museum.js) and [kinetic exhibits](source/exhibits.js). It adjusts the picture budget separately from physics. [Input](source/input.js) converts gestures to a grip request, aim and flags. The [incident reel](source/reel.js) feeds historical frames to a second display record, leaving the live WASM record untouched. [The audio tour](source/sound.js) responds to what happens on the ride.

## Film and archive

[Trailer MP4](https://nearbycoder.github.io/second-floor-please/media/trailer.mp4) · [720p](https://nearbycoder.github.io/second-floor-please/media/trailer-small.mp4) · [English captions](site/media/trailer.vtt) · [Descriptive transcript](site/media/trailer.txt) · [Cover](site/media/cover.png) · [Gameplay PNG](site/media/gameplay.png)

[Edie WAV](site/media/edie.wav) · [MP3](site/media/edie.mp3) · [Transcript](site/media/edie.txt) · [Guide WAV](site/media/guide.wav) · [MP3](site/media/guide.mp3) · [Transcript](site/media/guide.txt)

The 54-second film was captured from the local game at four physical ticks per frame. Its missed roof and 240 m catch are a continuous take. The camera cuts closer after the save. The film has its own voice edit, effects, score, captions and end titles. The [artwork notes](art/prompts.md) and [sound archive](art/sound.md) cover the original generated assets. To capture and edit again, install the browser above, FFmpeg with libx264 and ImageMagick 7. Allow at least 4 GB of working space.

```sh
npm run film:record
npm run film:edit
node tools/stills.mjs
```

These tools write into build/ and replace the corresponding files in site/media/. GPU, browser, font rendering and encoder changes can affect the pictures and film bytes. The game build itself never regenerates artwork, audio or film.

## Licences

Original code and tools use the [MIT licence](LICENSE). Original creative material is available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) to the extent rights apply. Streaming and sharing are welcome. Credit **Second Floor, Please by nearbycoder**, link the game and licence, and note edits. See [credits and third-party notices](site/credits.txt) for bundled fonts, Three.js and the Blood runtime.

[Buy me a coffee](https://buymeacoffee.com/nearbycoder)
