# Flower Guy: The Director's Cut

**This is a game, and it is hosted right here on GitHub. You can play it in your browser, on a phone or a computer. There is nothing to install.**

### ▶ [Play Flower Guy](https://jgriffith3433.github.io/flower-guy/)

[![Flower Guy. A flower with legs, a bee, a snail and a cactus with a megaphone, in front of seven different scenes.](images/preview.png)](https://jgriffith3433.github.io/flower-guy/)

![A few seconds from each of the seven scenes.](images/gameplay.gif)

You are a flower with legs. Somebody called the Director is recording a commentary while you play. He can see everything you do, and he has notes.

- **Seven scenes, and each one plays differently**: a meadow, a pond in the rain, windy cliffs, the dark underground, a film studio, a page that nobody finished drawing, and a lake at midnight.
- **A small story in every scene**, with friends to meet along the way.
- **Things to find**: 21 golden hearts, 7 deleted scenes, 24 kinds of flower, new petals to wear, and somebody hiding in the background.
- **Music that grows** as you open more flowers.
- **It saves by itself**, so you can close the page and carry on later.

## How to play

| | Phone or tablet | Keyboard | Game pad |
|---|---|---|---|
| Walk | Left thumb anywhere on the left, then lean | Arrow keys, or A and D | Left stick |
| Jump, and hold to float | Tap or hold anywhere on the right | Space | A |
| Stretch your neck, bite bells | Push the left thumb up, or press Stretch | Up arrow, or W | X or Y |
| Pause | Button at the top right | Esc | Start |

In Settings you can swap the thumbs, change how the Director talks, or turn on Perennial mode, where petals never fall off.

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

### Testing

```
node test/run.js
```

This plays the whole game without a browser in about two seconds. It replays recorded performances of every scene, collects every golden heart and deleted scene, reloads from every save point, and tries the touch controls. If you change a scene so that a recording no longer works, it works out a new one by itself. To check a single scene, add its number, as in `node test/run.js 3`.

`node test/feel.js` plays every scene like a clumsy person and shows how many petals each one costs, and where. It is the quickest way to see whether a scene is fair.

To try the game on your own computer, download the repository and open `index.html`. When you change a file, raise the number after `?v=` in `index.html`, so that nobody gets half of an old version.
