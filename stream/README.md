# Stream view

Open `/stream/` on the same site as the game. Capture that browser window with the streaming software you already use. The game owns the controls and audio. This page has no camera, microphone, account or network service of its own.

- The lift needle follows the car between the first and second floors. The green marker stays at the high mark. All figures come from the game.
- The counter reads the game's falls. The longest unbroken drop can still grow after a fall first registers.
- A new incident prints a note. **Ticket** saves a 1080 × 1350 PNG with the current ride stats. You can save another whenever you like. Pause first if you need to.
- The **Scan to Ride** panel is a 16:9 place for a camera source. Cover it in your streaming software or leave it on screen for viewers to scan. At 1920 × 1080 the panel is about 320 × 180. Use the sliders button to move the meter to the other side.
- On small displays the gauge collapses to a compact row or column. The controls move to the setup dialog. **Play without the meter** opens the regular player.

## Integration

The child is the real player at `../play/?booth=1`. The host accepts messages only from that same-origin frame. The player can send data while embedded like this.

```js
window.parent.postMessage({
  type: "sfp:lift", v: 1,
  mode: "playing", height: 39.8, peak: 102.9, goal: 258,
  worst: 63.1, falls: 5, zone: "Hall of the First Stair"
}, location.origin)
```

The four modes are `title`, `playing`, `paused` and `won`. Distances are metres. `falls` is an integer. The meter sends no commands back and never writes a game save. The only preference it remembers in browser storage is which side the meter goes on.

## Assets

The QR code points to the public player. If you publish a fork, regenerate it from this directory with your own URL.

```sh
qrencode -t PNG -l M -s 8 -m 4 --foreground=132927 --background=FFF0CD -o entry.png https://nearbycoder.github.io/second-floor-please/play/
```

Barlow Condensed Bold and Marcellus are bundled under the SIL Open Font License. Their notices are in the fonts directory. The dial and ticket are drawn using SVG, CSS and the browser Canvas API.
