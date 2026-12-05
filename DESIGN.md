# Gnome Watch: design

Ron's Christmas 2026 game. Ron is Jen's mum and is over 80. Garden gnomes keep sneaking into her garden at night. She stands at the back door with a torch and catches them. Agreed 5 Dec 2026.

## Pillars
- **One gesture.** Her finger moves the torch beam. Nothing else is needed to play: no small targets, no timing, no menus mid-game.
- **Can't lose.** No game over, no lives, no clock. A night ends when every gnome is caught.
- **Easy to see.** Moonlit dark blue rather than pitch black. Big, bright, high-contrast gnomes. Text at least 24 px and buttons at least 80 px tall.
- **Cheeky, never scary.** The gnomes tiptoe, freeze with their arms up when the light hits them, and go "boing" into a sack.

## Hero and goal
Ron, with a torch, at her back door. Catch every gnome over 7 nights, a week of gnome trouble. After Night 7 comes a Christmas message from Jen and Beef.

## Rules
- The beam follows her finger, drawn a little above the fingertip so her finger doesn't hide the gnome. When she lifts her finger, the beam stays where it was.
- Gnomes come in through the gate, over the fence and out of the hedges. They only move in the dark. In the beam they freeze.
- Holding the beam on a gnome for 1 second catches it (Gnorman, the boss, takes 2.5 seconds). A green ring shows the catch filling up. If the beam slips off, the ring drains slowly rather than resetting.
- Gnomes that reach a hiding spot pose cheekily there. After a while they wander to another spot. They can be caught anywhere.
- Hints: after 20 seconds without progress, the nearest gnome giggles and its hat twinkles. After 40 seconds, an arrow points from the beam to it.
- Stars at dawn are just for fun: 3 stars if most gnomes were caught before reaching a hiding spot.
- A short buzz on each catch, where the phone allows it (Android; iPhone browsers can't).

## Nights

| Night | Gnomes | New trick |
|---|---|---|
| 1 | 3 | They walk in slowly, one at a time. An animated hand shows how to move the torch. |
| 2 | 4 | They hide behind the shed. Look for a hat poking out. |
| 3 | 5 | They stand still beside the stone ornaments. The grey stone gnome is real and can't be caught. |
| 4 | 6 | They come from both hedges at once. |
| 5 | 8 | A fast runner in trainers. |
| 6 | 10 | One climbs the apple tree. |
| 7 | 12 | Gnorman, King of the Gnomes, and his gang. |

Every gnome has a silly name. Caught gnomes go to the Gnome Jail (the shed), a gallery on the title screen.

## Flow
- Title: one huge "Play Night X" button, a row of moon icons to replay earlier nights, and the Gnome Jail.
- A short intro card before each night, then the dawn card with stars and the names caught.
- Saves automatically in the browser. Pauses when she switches away or a call comes in. Pull-to-refresh and swipe-back are blocked during play.
- Upright only. Turning a phone sideways shows a "turn your phone upright" picture.
- Hidden easy setting for the family: long-press the title for 2 seconds. It gives a wider beam and slower gnomes.
- Can be added to the home screen and opens full screen.

## Art and sound
- Soft cartoon shapes drawn in code, no image files. A warm torch beam over a dark blue moonlit garden.
- The garden is a generic one for now, drawn in `js/garden.js` on its own layer, so her real garden can replace it later without touching the rules.
- Gentle synthesised sound: crickets, an owl, a boing on each catch, a giggle for hints, a chime at dawn. Nothing depends on sound.

## Guesses to confirm
- Her real garden, from family photos (`js/garden.js` and the hiding spots in `js/content.js`).
- Ron's interests and in-jokes, and any real gnome story behind the idea.
- The ending words from Jen and Beef (`ENDING` in `js/content.js`).
- Gnome names (`NAMES` in `js/content.js`): family names could be swapped in.
