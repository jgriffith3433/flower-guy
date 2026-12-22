# Flower Guy

**A GitHub game: a side-scroller you play right in your browser, hosted on GitHub Pages. Nothing to install.**

## [▶ Play Flower Guy](https://jgriffith3433.github.io/flower-guy/)

[![Flower Guy runs, floats on his petals and collects hearts](images/gameplay.gif)](https://jgriffith3433.github.io/flower-guy/)

You are Flower Guy. Run, float on your petals, stretch your neck and collect every heart across three levels.

## Controls

| Move | Computer | Phone or tablet |
| --- | --- | --- |
| Run | ← → or A D | Arrow buttons |
| Jump | Space or Z | Jump |
| Float | Keep holding jump | Keep holding Jump |
| Stretch your neck | ↑, W or X | Stretch |
| Pause | P or Esc | Pause |

## How it works

- **Hearts** are your score. Grab them quickly, one after another, for a bonus.
- **Golden hearts** are worth 10. Each level hides three.
- **Heart blocks** pop open when you hit them with your head. Jump into them or stretch up.
- **Petals** are your health. You have five, and every 25 hearts grows one back.
- **Grumpy bugs** can be bopped by landing on them. Your stretched head also knocks them out.
- **Mushrooms** launch you high into the air.
- **Checkpoints** are the heart flags. Lose all your petals and you go back to the last one.

Your best scores and unlocked levels are saved in your own browser.

## Run it on your computer

Download this repository and open `index.html`. There is nothing to build.

## Make your own level

The whole game is one file, `index.html`, in plain HTML, CSS and JavaScript. Levels are short lists near the top of the script. For example:

```js
b.g(14);      // 14 tiles of ground
b.h(5,5,5,1); // 5 hearts in an arc, 5 tiles along and 5 up
b.e(8);       // a grumpy bug, 8 tiles along
b.gap(3);     // a 3-tile gap
```

The art is drawn in code and the sounds are generated in the browser. The only outside resource is one Google Font, with a fallback if it doesn't load.

## Hosting

GitHub Pages serves the `main` branch, so a change pushed there updates the live game.
