# Gnome Watch: design

Ron and Phil's Christmas 2026 game. Ron is Jen's mum and is over 80; Phil is Ron's husband. Garden gnomes keep sneaking into their garden at night. They stand at the back door with a torch and catch them. Agreed 5 Dec 2026, made harder with stone gnomes on 6 Dec 2026.

## Pillars
- **One gesture.** Her finger moves the torch beam. Nothing else is needed to play: no small targets, no menus mid-game.
- **A real challenge, gently.** Gnomes left in the dark too long turn to stone and stay in the garden. Six stone gnomes and the gnomes have taken over: the garden is cleared and they try that night again. Nothing is ever lost but the try.
- **Easy to see.** Moonlit dark blue rather than pitch black. Big, bright, high-contrast gnomes. Text at least 24 px and buttons at least 80 px tall.
- **Cheeky, never scary.** The gnomes tiptoe, freeze with their arms up when the light hits them, and go "boing" into a sack.

## Hero and goal
Ron and Phil, with a torch, at their back door. Catch every gnome over 7 nights, a week of gnome trouble. After Night 7 comes a Christmas message to them both from Jen and Beef. Every message on screen speaks to the player as "you", so either of them can play.

## Rules
- The beam follows the player's finger, drawn a little above the fingertip so the finger doesn't hide the gnome. When the finger lifts, the beam stays where it was.
- Night 1: gnomes come in through the gate. From Night 2 they come from every side: the back fence, both hedges, and round both sides of the house at the bottom of the screen. They come in where the torch isn't. They only move in the dark. In the beam they freeze.
- Holding the beam on a gnome for 1 second catches it (Gnorman, the boss, takes 2.5 seconds). A green ring shows the catch filling up. If the beam slips off, the ring drains slowly rather than resetting.
- Gnomes that reach a hiding spot pose cheekily there. After a while they wander to another spot. They can be caught anywhere.
- Turning to stone: each gnome has a few seconds in the dark (20 on Night 1, 11 on Night 2, down to 8 by Night 6; Gnorman gets half as long again). The clock stops while the beam is on it. In its last 3 seconds it shivers, fades to grey, giggles, a star twinkles over it and an arrow points from the beam to it. Then it turns to stone where it stands.
- Stone gnomes stay in the garden from night to night and take up their hiding spots. The top of the screen shows "Stone gnomes: 2 of 6". At 6, the night is lost: "The gnomes have taken over!", the garden is cleared and they play that night again. Starting Night 1 always clears the garden. The torch on a stone gnome gets "That one has turned to stone".
- No turning to stone during the Night 1 demonstration, until the player first touches the screen.
- Pace: gnomes arrive every 1 to 2.5 seconds, up to 6 in the garden at once by Night 7, so there is always something to chase.
- Stars at dawn: 3 for no new stone gnomes that night, 2 for one or two, otherwise 1.
- A short buzz on each catch, where the phone allows it (Android; iPhone browsers can't).

## Nights

| Night | Gnomes | New trick |
|---|---|---|
| 1 | 5 | They walk in one at a time through the gate. An animated hand shows how to move the torch. |
| 2 | 7 | They come from every side, and turn to stone if left. Some hide behind the shed. |
| 3 | 9 | They stand still beside the stone ornaments. |
| 4 | 11 | They come in two at a time, from opposite sides. |
| 5 | 13 | A fast runner in trainers. |
| 6 | 15 | One climbs the apple tree. |
| 7 | 18 | Gnorman, King of the Gnomes, and his gang. |

Every gnome has a silly name. Caught gnomes go to the Gnome Jail (the shed), a gallery on the title screen. Each caught gnome gets an American-style police mug shot: a height chart in inches behind it, holding a "GNOME WATCH POLICE" board with its name, booking number and the night it was caught. Gnomes not caught yet are dark shapes holding "AT LARGE".

## Flow
- Title: one huge "Play Night X" button, a row of moon icons to replay earlier nights, and the Gnome Jail.
- A short intro card before each night, then the dawn card with stars and the names caught.
- Saves automatically in the browser. Pauses when the player switches away or a call comes in. Pull-to-refresh and swipe-back are blocked during play.
- Upright only. Turning a phone sideways shows a "turn your phone upright" picture.
- Hidden easy setting for the family: long-press the title for 2 seconds. It gives a wider beam, slower gnomes and half as long again before they turn to stone.
- Can be added to the home screen and opens full screen.

## Art and sound
- Soft cartoon shapes drawn in code, no image files. A warm torch beam over a dark blue moonlit garden.
- The garden is a generic one for now, drawn in `js/garden.js` on its own layer, so their real garden can replace it later without touching the rules.
- Gentle synthesised sound: crickets, an owl, a boing on each catch, a giggle and a grinding noise as a gnome turns to stone, a chime at dawn. Nothing depends on sound.

## Guesses to confirm
- Her real garden, from family photos (`js/garden.js` and the hiding spots in `js/content.js`).
- Ron and Phil's interests and in-jokes, and any real gnome story behind the idea.
- The ending words from Jen and Beef (`ENDING` in `js/content.js`).
- Gnome names (`NAMES` in `js/content.js`): family names could be swapped in.
