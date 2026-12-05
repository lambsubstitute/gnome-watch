# Gnome Watch

Ron's Christmas 2026 game: catch the garden gnomes sneaking in at night with a torch. See `DESIGN.md`. No build step and no libraries.

- **Play:** `python3 -m http.server 8818 -d gnome-watch` from the umbrella folder, then open http://localhost:8818
- **Test:** `npm test` (rules, hints, saving, and every night played by test players to check pacing)
- **Controls:** move a finger (or the mouse) to shine the torch. Hold the beam on a gnome to catch it.
- **Family settings:** hold the title for 2 seconds for easy mode (wider beam, slower gnomes).

| File | What's in it |
|---|---|
| `js/content.js` | Nights, gnome names, hiding spots, the ending message |
| `js/sim.js` | Rules and saving (no page code, so Node can test it) |
| `js/garden.js` | The garden artwork. Swap in Ron's real garden here |
| `js/draw.js` | Gnomes, night, torch beam, hints |
| `js/main.js` | Screens, touch, sound, vibration, pausing |
| `manifest.webmanifest`, `icons/` | Home-screen app icon (`icons/icon.svg` is the source) |

Progress is saved in `localStorage` under `gnomeWatch.v1`. In the console: `__gnome.unlock()` opens every night, `__gnome.reset()` wipes progress, `__gnome.tick(5)` runs the game 5 seconds forward.
