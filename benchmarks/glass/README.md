# Glass benchmark

Run `bun benchmarks/glass/server.ts` and open the printed loopback URL. Keep the page visible. The server prints the browser, viewport, device pixel ratio and measurements as JSON when the test finishes. In iOS Simulator, open the URL in Safari with `xcrun simctl openurl <device-id> http://127.0.0.1:4287/`.

The test moves an 80-row list underneath a stationary panel, then moves the panel over the list. Both modes use the same tint and 12px blur setting. Each scene runs native, WebGL, WebGL, native. Each pass discards 30 animation frames and measures the next 120. Check that the WebGL passes have `rendered: true` and `filter: "none"` so a fallback cannot be mistaken for WebGL.

## Safari 27.3 on the iPhone 17 simulator

Two runs at 402 CSS pixels wide, 3×, with four measured passes per cell. Each cell gives mean frame rate, range of per-pass 95th percentile frame intervals, and total intervals above 25ms out of 480.

| Scene        | Native backdrop filter | Shared WebGL lens      |
| ------------ | ---------------------- | ---------------------- |
| Scrolling    | 59.9 fps, 17–18 ms, 0  | 60.0 fps, 18–20 ms, 1  |
| Moving panel | 60.0 fps, 17–18 ms, 0  | 59.4 fps, 25–26 ms, 32 |

Glass renders a high-density rim for stationary and moving panels. While the scene scrolls it uses one output pixel per CSS pixel and restores the higher density after 120 ms of quiet. Both modes approached the 60 Hz ceiling. The WebGL lens had more long intervals during panel movement. These numbers measure animation callback pacing on a Mac running Simulator. They do not measure physical display updates, GPU load, power usage or sustained performance on an iPhone.
