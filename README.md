# Flower Guy: The Director's Cut

**This is a game, and it is hosted right here on GitHub. You can play it in your browser, on a phone or a computer. There is nothing to install.**

### ▶ [Play Flower Guy](https://jgriffith3433.github.io/flower-guy/)

[![Flower Guy, with a petal in every color, in front of a meadow, a purple sky, a jungle of grass, a kite at sunset, a dream with a piano in it, a page of pencil drawings and a lake at midnight.](images/preview.png)](https://jgriffith3433.github.io/flower-guy/)

![A few seconds of the game: the wind takes his petals, he borrows some wings, he shrinks to the size of a ladybird, he climbs the rain, he rides a kite, he falls through somebody's dream, he dances for roses, he flies a paper plane past a pencil whale that turns blue, he wakes up some stars, and he dives into a heart.](images/gameplay.gif)

*Once upon a time, there was a flower with a petal for every color there is. Then came the wind. It took all of his colors, and it left him two petals. Most flowers would have stayed exactly where they were. But he had feet.*

So he goes to get them back, and you go with him. An old, dry cactus tells the story out loud while you play. Turn the sound up.

- **Seven chapters, and each one plays differently**: a meadow, a pond in the rain, the cliffs where the wind lives, a hole in the ground, the back of the story, a page that nobody finished, and a lake at midnight.
- **Petals are dances.** You start with two. Every friend gives one back, in a new color, and every color is a different dance with a different kind of magic. Dancing uses up the petal. Hearts grow it back.
- **The butterfly effect.** Borrow some wings, and every beat of them changes something in the world below. Some of it is still changed in the next chapter.
- **The small hours.** One drop of dew, and he's the size of a ladybird. There's an ants' regatta, and you can climb the rain.
- **Maybe's dream.** Somebody falls asleep, so he goes in after her. You can jump on nothing, walk on a piano, count on the sheep, and fall awake.
- **The last page.** Somebody drew all over it and never got round to the colors. He folds it into a paper plane and flies through it, and everything he passes colors itself in.
- **The encore.** The audience throws roses in time with the tune. Catch one, and you play the note.
- **Things to play with**: a kite that somebody let go of, seeds that want kicking into flowerpots, clouds that don't mind being bounced on, and a sky full of sleeping stars. Wake them all up and see who they turn into.
- **Six moves**, one from each friend, and **Gary's Greenhouse**, where hearts grow into upgrades that last.
- **A handmade world** of cut paper, felt and stitches, drawn entirely by code.
- **It's kind.** Fall into the same hole three times and somebody draws a bridge over it. It saves by itself.
- **Things to go back for**: 21 golden hearts, 7 lost postcards, 7 deleted scenes, a sketchbook with eight animated pages, and somebody hiding in the background.

## How to play

| | Phone or tablet | Keyboard | Game pad |
|---|---|---|---|
| Walk | Left thumb anywhere on the left, then lean | Arrow keys, or A and D | Left stick |
| Jump, and hold to float | Tap or hold anywhere on the right | Space | A |
| Stretch your neck, bite bells | Push the left thumb up, or press Stretch | Up arrow, or W | X or Y |
| Dance | Hold the Dance button, slide to a petal, let go | Hold E, press an arrow, let go. Or 1 to 7 | Hold a shoulder button, lean, let go |
| Plant yourself, once you have learned it | In the air, pull the left thumb straight down | In the air, down arrow, or S | In the air, stick down |
| Pause | Button at the top right | Esc | Start |

Somebody tells the story while you play. In Settings you can turn him off, keep him to the story, or hear his full director's commentary on everything you do. You can also swap the thumbs, or turn on Perennial mode, where petals never fall off.

Tip: on a phone, use "Add to Home Screen" to play it full screen.

## How it is made

Plain HTML, CSS and JavaScript. There are no libraries and no build step, and all the pictures are drawn by code while the game loads. GitHub Pages serves the files in this repository exactly as they are.

| To change | Edit |
|---|---|
| The story, as he tells it | `js/tale.js` |
| The director's commentary, and every other word | `js/script.js` |
| The layout of the scenes | `js/levels.js` |
| What happens in the story | `js/story.js` |
| The scenery | `js/scenes.js` |
| The music | `tools/music/scores.py` |
| The sound effects, and how loud everything is | `js/audio.js` |
| How he runs and jumps | `js/world.js` |
| Petals and dances | `js/petals.js` |
| The butterfly effect, the small hours, the dream, the last page | `js/flutter.js`, `js/elsewhere.js`, `js/dream.js`, `js/page.js` |
| Seeds, pots, the kite and the sleeping stars | `js/toys.js` |
| The encore | `js/encore.js` |
| The storybook opening | `js/opening.js` |
| What the moves and the upgrades do | `js/gifts.js` |
| The audition | `js/audition.js` |
| The greenhouse | `js/greenhouse.js` |
| The sketchbook | `js/sketchbook.js` |

### The music

One tune runs through the whole game: on a recorder in the meadow, in the strings at sunset, on a lone piano when he reaches the page that nobody finished, and backwards at the mirror.

![All seventeen pieces, drawn as sound. Time runs from left to right, low notes are at the bottom, and bright lines are the notes that are playing.](images/music.jpg)

*Every piece in the game. Time runs from left to right, low notes are at the bottom, and every bright line is a note.*

It's played on recordings of real instruments: a Steinway, a harp, strings, a flute, a clarinet, a recorder and a few friends. They come from the [VS Chamber Orchestra: Community Edition](https://github.com/sgossner/VSCO-2-CE) and the [Versilian Community Sample Library](https://github.com/sgossner/VCSL), which Versilian Studios gave to everybody (CC0). Every piece is two recordings that go round together. The first one is always there. The second one has the tune, and it comes in as more flowers open. When the storyteller speaks, or something big happens, the music makes room.

To change a piece, edit `tools/music/scores.py` and run it. The first lines of `tools/music/inst.py` say what it needs.

### His voice

The storyteller's voice doesn't exist anywhere else. [ElevenLabs](https://elevenlabs.io) made it up from a description of a very old, very dry cactus. All 358 of his lines are in `voice/`, with the time that every word starts, so that the subtitles can follow him.

When a line changes, run `node tools/lines.js` and push. GitHub notices, has him say the new line, and puts it in the game (`.github/workflows/voice.yml`). That needs one repository secret called `ELEVENLABS_API_KEY`, which is never written anywhere. A line without a recording is mumbled.

### Testing

```
node test/run.js
```

This plays the whole game without a browser in a few seconds. It replays recorded performances of every scene, collects every golden heart, deleted scene and postcard, reads the whole sketchbook, reloads from every save point, falls into every hole, and tries the touch controls. If you change a scene so that a recording no longer works, it works out a new one by itself. To check a single scene, add its number, as in `node test/run.js 3`.

`node test/storm.js` plays every scene while everything goes wrong: he is hit, dropped, paused, turned sideways, closed and opened again, with moves that he shouldn't have yet. Anything that gets stuck is a bug. It takes a few minutes.

`node test/feel.js` plays every scene like a clumsy person and shows how many petals each one costs, and where. It is the quickest way to see whether a scene is fair.

To try the game on your own computer, download the repository and open `index.html`. When you change a file, raise the number after `?v=` in `index.html`, so that nobody gets half of an old version.
