# Flower Guy: The Director's Cut

**This is a game, and it is hosted right here on GitHub. You can play it in your browser, on a phone or a computer. There is nothing to install.**

### ▶ [Play Flower Guy](https://jgriffith3433.github.io/flower-guy/)

[![Flower Guy. A flower with legs, a bee, a snail and a cactus with a megaphone, in front of seven different scenes.](images/preview.png)](https://jgriffith3433.github.io/flower-guy/)

![A few seconds of the game: the title growing like a plant, the audition, some of the moves, a page of the sketchbook, a boss made of weeds, and a pencil that draws a line under him when he falls.](images/gameplay.gif)

You are a flower with legs. Somebody called the Director is recording a commentary while you play. He can see everything you do, and he has notes.

- **An audition** that teaches you everything in two minutes, on a dark stage, with nothing that can hurt you.
- **Seven scenes, and each one plays differently**: a meadow, a pond in the rain, windy cliffs, the dark underground, a film studio, a page that nobody finished drawing, and a lake at midnight.
- **Six new moves**. A friend teaches you one at the end of each scene: a push in mid-air, planting yourself, running until you catch the sunset, a very long float, climbing walls, and a pencil that catches you when you fall.
- **Gary's Greenhouse**, where hearts grow into eight upgrades that last.
- **The Director's sketchbook**: eight animated pages that tell you where all of this came from.
- **Things to go back for**: 7 lost postcards behind the new moves, 21 golden hearts, 7 deleted scenes, 24 kinds of flower, new petals to wear, and somebody hiding in the background.
- **It's kind**. Fall into the same hole three times and somebody draws a bridge over it.
- **Something small every day**: a few hearts he saved for you, and a note from the Director with something to try.
- **Music that grows** as you open more flowers.
- **It saves by itself**, so you can close the page and carry on later.

## How to play

| | Phone or tablet | Keyboard | Game pad |
|---|---|---|---|
| Walk | Left thumb anywhere on the left, then lean | Arrow keys, or A and D | Left stick |
| Jump, and hold to float | Tap or hold anywhere on the right | Space | A |
| Stretch your neck, bite bells | Push the left thumb up, or press Stretch | Up arrow, or W | X or Y |
| Plant yourself, once you have learned it | In the air, pull the left thumb straight down | In the air, down arrow, or S | In the air, stick down |
| Pause | Button at the top right | Esc | Start |

In Settings you can turn the commentary off, keep it to the story, or hear everything the Director thinks. You can also swap the thumbs, or turn on Perennial mode, where petals never fall off.

Tip: on a phone, use "Add to Home Screen" to play it full screen.

## How it is made

Plain HTML, CSS and JavaScript. There are no libraries and no build step, and all the pictures and music are made by code while the game loads. GitHub Pages serves the files in this repository exactly as they are.

| To change | Edit |
|---|---|
| Anything the Director says, and every other word | `js/script.js` |
| The layout of the scenes | `js/levels.js` |
| What happens in the story | `js/story.js` |
| The scenery | `js/scenes.js` |
| The music | `js/tracks.js` |
| How he runs and jumps | `js/world.js` |
| What the moves and the upgrades do | `js/gifts.js` |
| The audition | `js/audition.js` |
| The greenhouse | `js/greenhouse.js` |
| The sketchbook | `js/sketchbook.js` |

### Testing

```
node test/run.js
```

This plays the whole game without a browser in about three seconds. It replays recorded performances of every scene, collects every golden heart, deleted scene and postcard, reads the whole sketchbook, reloads from every save point, falls into every hole, and tries the touch controls. If you change a scene so that a recording no longer works, it works out a new one by itself. To check a single scene, add its number, as in `node test/run.js 3`.

`node test/storm.js` plays every scene while everything goes wrong: he is hit, dropped, paused, turned sideways, closed and opened again, with moves that he shouldn't have yet. Anything that gets stuck is a bug. It takes about two minutes.

`node test/feel.js` plays every scene like a clumsy person and shows how many petals each one costs, and where. It is the quickest way to see whether a scene is fair.

To try the game on your own computer, download the repository and open `index.html`. When you change a file, raise the number after `?v=` in `index.html`, so that nobody gets half of an old version.
