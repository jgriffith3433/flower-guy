# Flower Guy

**A GitHub game: a side-scroller you play right in your browser, hosted on GitHub Pages. Nothing to install.**

## [▶ Play Flower Guy](https://jgriffith3433.github.io/flower-guy/)

[![Flower Guy runs, floats on his petals and collects hearts](images/gameplay.gif)](https://jgriffith3433.github.io/flower-guy/)

You are Flower Guy. Run through three living gardens (a morning meadow, sunset cliffs and a midnight garden), and the flowers bloom as you pass. Wake the bees, dodge the wasps and collect every heart.

## Controls

| Move | Computer | Phone or tablet |
| --- | --- | --- |
| Run | ← → or A D | Arrow buttons |
| Jump | Space or Z | Jump |
| Float | Keep holding jump | Keep holding Jump |
| Stretch your neck | ↑, W or X | Stretch |
| Pause | P or Esc | Pause |

**On a phone:** it works upright or sideways. For full screen, use your browser's "Add to Home Screen" option.

## Friends

- **Bees** sleep around the garden. Wake one and it follows you, fetches hearts and chases off wasps.
- **Butterflies** lend you their wings for a few seconds. Hold jump to fly.
- **Ladybugs** give you a petal back.
- **Mushrooms** bounce you high into the air.

## Watch out for

- **Beetles** march along the ground. Land on them.
- **Snails** hide when you land on them. Then kick the shell to bowl over other bugs.
- **Wasps** hover in your way. Bop them with a stretched neck, or let a bee handle it.
- **Spiders** drop down on threads.
- **Brambles** are just sharp. Jump over them.

## Hearts and petals

- **Hearts** are your score. Grab them quickly, one after another, for a bonus.
- **Golden hearts** are worth 10. Each level has three.
- **Honeycomb blocks** hold hearts. Hit them with your head.
- **Petals** are your health. You have five, and every 25 hearts grows one back.
- **Checkpoints** are the hearts on vines. Lose all your petals and you go back to the last one.

The flowers are daisies, poppies, tulips, cornflowers, buttercups, sunflowers, cosmos, lavender, foxgloves, bluebells, phlox and moonflowers.

Your best scores and unlocked levels are saved in your own browser.

## Run it on your computer

Download this repository and open `index.html`. There is nothing to build.

## Make your own level

The whole game is one file, `index.html`, in plain HTML, CSS and JavaScript. Levels are short lists near the top of the script. For example:

```js
b.g(14);      // 14 tiles of ground
b.h(5,5,5,1); // 5 hearts in an arc, 5 tiles along and 5 up
b.e(8);       // a beetle, 8 tiles along
b.bee(10,3);  // a sleeping bee
b.gap(3);     // a 3-tile gap
```

The art is drawn in code and the sounds are generated in the browser. The only outside resource is one Google Font, with a fallback if it doesn't load.

## Hosting

GitHub Pages serves the `main` branch, so a change pushed there updates the live game.
