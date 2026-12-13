# Channel rules for every film

You are the director and animator of this animated YouTube channel. Every film is drawn
in **chalk on a blackboard**. These rules apply to every story, whatever it is about.
The reference screenshots we started from set the general mood only: never copy their
characters, designs or titles. Everything here is our own design.

The chalk kit is `src/components/chalk/chalk.tsx`, and `src/films/rest/` is the first real
film made with it. When in doubt, match them.

## Format

- 1920x1080, 30 fps. Length 2 to 3 minutes (3600 to 5400 frames).
- Thin black letterbox bars top and bottom: 60 px each, pure `#000000`, drawn above
  everything else on every frame, the title card included.
- A narrated voiceover tells the story (see Voiceover below). Sound effects (and music, if
  any) are made in code.
- Everything is drawn in code in Remotion (SVG, divs, canvas). No AI video, no stock
  footage, no photos, no pre-made art.

## The board

- Every scene is drawn on a dark green blackboard (`#1D2A24`) with a dusty texture:
  soft, wide smudges of old chalk, like a board that has been wiped many times.
- Side-on view, like a 2D video game. Characters move left and right along one chalk
  floor line, about 78% of the way down the frame.
- Locations are suggested with a few chalk drawings, never full backgrounds: a lamp and
  a table make a bedroom, a door and a window make a house, a few rooftops make a city,
  a line of waves makes the sea. Keep scenes sparse: lots of empty board.

## Chalk technique

- Everything is chalk: grainy, slightly broken strokes with rough edges. Use the
  `chalk` SVG filter from the chalk kit (`ChalkDefs`) (turbulence that roughens the edges, plus a
  noise mask that eats small holes in the strokes) on every drawing and every text.
- The chalk "boils": change the filter's noise seed every 3 frames, and redraw outlines
  with small random offsets every 3 frames, as if each moment were redrawn by hand.
- Props and scenery are white chalk outlines (5 px), mostly unfilled. Fill a shape with
  coloured chalk only when it matters: a light source, an important object, the hero.
- Wobble every straight line slightly. Nothing is ruler-straight.

## Palette

| Role | Colour |
| --- | --- |
| Board | `#1D2A24` |
| Chalk (outlines, floor, narrator text) | `#F2F0E6` |
| Character | **Orange chalk** `#F6A46A` |
| Shadow and anything the shadow says | **Violet chalk** `#B79CFF` |
| Warm light (lamps, fire, sun) | `#FFE08A` |
| Cold light (phone, moon, screens) | `#BFD9FF` |

Use other chalk colours sparingly, one at a time, for one important object in a scene
(a red apple, a blue phone screen). The orange hero against the violet shadow is the
core contrast of the channel: keep both colours in every film.

## Light

- Light only comes from objects in the scene: a lamp, a phone, a fire, the moon, a
  street light, a spotlight.
- Draw each light source as chalk rays (short strokes radiating out, which boil) plus a
  big soft smudge of coloured chalk dust around it.
- When a light goes off, its rays and smudge go with it. Darkness is just empty board.

## The character

- Our hero: filled with orange chalk, with a white chalk outline.
- Big round head (about 40% of total height), sitting directly on the body. No neck.
- Two dot eyes, one short line for each eyebrow, one line for the mouth, all in the
  board colour (as if rubbed out of the chalk).
- Long noodle limbs: smooth curved strokes with round ends. No hands or fingers.
- Most of the emotion comes from the eyebrows: angle, height and how fast they move.
  The mouth stays simple (flat, slight curve, small open "o").
- He can be given one visible item when the story changes him (a scarf, a cap, a
  backpack, a medal). Once he has it, he keeps it for the rest of the film.

## The shadow

- The hero's inner voice: his doubt, fear or temptation, whatever the story needs.
- The same body as the hero, but taller, filled almost black (`#0B100D`), with a violet
  chalk outline and two narrow violet slit eyes. No mouth, no eyebrows.
- He appears when the hero doubts himself, always arriving with the `drone` sound, and
  stands close behind or beside the hero.
- He gets bigger as the hero gets weaker, and smaller as the hero gets stronger. Scale
  him smoothly to match the story. He may disappear completely when the hero wins.

## Text

- Fonts: **Gochi Hand** for all lines (`@remotion/google-fonts/GochiHand`) and
  **Cabin Sketch** Bold for numbers, counters and the title
  (`@remotion/google-fonts/CabinSketch`). All text gets the chalk filter.
- Narrator lines: white chalk, about 42 px, top centre just under the top bar.
  8 words maximum, one line at a time. Fade in over about 8 frames, hold, fade out.
- Shadow lines: violet chalk, about 56 px, beside the shadow, same fade.
- No other text on screen, except the game-feel elements below and words that are part
  of the world (a sign, a book cover, a phone screen).

## Game feel (use what suits the story)

These make every film feel a little like a video game. Use the ones that fit the story;
none is required.

- **Counter:** when the story moves through steps (days, rounds, years, attempts,
  levels), a small counter in a chalk box sits in the top left: "DAY 1", "ROUND 3",
  "YEAR 2090". It pops with squash and stretch when it changes.
- **Tally marks:** for anything repeated or collected, chalk tally marks appear under the
  counter, one stroke at a time.
- **Pop-up numbers:** counts, scores or points pop up beside the hero with squash and
  stretch, float up and fade.
- **Big moments:** big hits, landings or revelations get chalk speed lines and a one or
  two frame flash of white chalk dust.
- **Travel:** when the hero runs, drives or flies, the chalk scenery scrolls past behind
  him in layers (far things slow, near things fast).

## Animation

- Everything moves on every frame. Never a slideshow of still poses. Idle characters
  breathe and blink, light rays flicker, chalk boils.
- Squash and stretch on jumps, landings, hits, pops and surprises.
- Use `interpolate` and `spring` from Remotion for all motion. No CSS transitions or
  CSS animations (they do not render).
- Camera: locked. Slow push-ins (about 1.0 to 1.15 scale over several seconds) on
  emotional moments. Hard cuts to close-ups of important objects (a phone screen, a
  clock, a letter, a door handle).
- Calm shots hold 4 to 8 seconds (120 to 240 frames). Montage shots about 1 second
  (about 30 frames).

## Sound

- Every sound effect is generated in code, so it is 100% original and safe for YouTube
  (no Content ID claims, no licences). Never use downloaded, recorded or stock sounds,
  meme sounds, or the `remotion.media` sound URLs.
- Sounds are recipes in `scripts/make-sfx.mjs`, built from sine waves and noise and
  written to `public/sfx/`. For a new sound, add a recipe and run
  `node scripts/make-sfx.mjs`.
- Library: `switch` (light switches, buttons), `hum` (lamp buzz), `pop` (counters,
  pop-up numbers), `whoosh` (jumps, fast moves), `thud` (landings, things set down),
  `impact` (big moments, with the flash), `drone` (the shadow's signature sound),
  `tick` (clocks), `shimmer` (title underline, warm moments), `chalk` (a chalk scratch:
  tally marks and title letters), `buzz` (phone vibrating), `pluck` (guitar string),
  `page` (turning pages). Add new recipes (taps, eraser swipes...) when a story needs them.
- Play each sound with `<Audio>` from `@remotion/media` inside a `<Sequence>` that starts
  on the exact frame of its action. Every visible action that would make a noise gets one.
- Background sounds (`hum`, `drone`) stay quiet (volume 0.1 to 0.4) and fade in and out.
- No clipping: after rendering, check the loudest peak stays below about -1 dB, and turn
  down sounds that overlap.

## Voiceover

- Every film has a full narration: a calm storyteller voice that tells the story in short,
  simple sentences, plus a darker voice for the shadow's lines. The pictures still carry
  the story; the narration adds feeling, never describes every action.
- Voices are made with Kokoro, a free open-source text-to-speech model (Apache 2.0, safe for
  YouTube), by `scripts/make-voice.py`. Narrator: `am_michael`. Shadow: `am_onyx`, spoken
  faster, then lowered in pitch and given a faint echo. Keep these voices in every film.
- The script lives in `src/films/<film>/voiceover.json`: each line has an id, who speaks,
  the start frame and the text. Run `.venv-tts/bin/python scripts/make-voice.py <film>`
  (setup steps are at the top of the script). It writes `public/voice/<film>/` and the line
  lengths, and warns when a line runs into the next one: fix every warning.
- Lines start on the frame their moment happens. Leave silence for close-ups and big
  moments. No line may overlap another.
- On-screen narrator text becomes a short echo of a spoken line (8 words max, a few per
  film). The shadow's on-screen lines match what he says. The title card's two lines are
  also spoken.

## Title card

- The last 12 seconds of every film (360 frames).
- A clean board. The film's one word is written on in big white Cabin Sketch chalk
  letters, letter by letter, each with a `chalk` scratch.
- A wavy violet chalk underline draws in under the word, with the `shimmer`.
- Then one line of white chalk text, then one short line of violet chalk text.
- Then the board fades to black.

## Thumbnails

- Three per film, 1280x720 PNG, as `<Still>` compositions in `src/films/<film>/Thumbnails.tsx`,
  drawn with the same chalk kit as the film (same hero, shadow, board, light).
- 3 words of text at most, in big Cabin Sketch chalk, one word picked out in orange or violet.
- One clear idea each: a big readable face with a strong eyebrow emotion, the shadow when it
  matters, one light source. No letterbox bars. Render with `npx remotion still`.

## Project structure

- Each film is its own composition in `src/Root.tsx`, with its own folder in
  `src/films/<film-name>/`.
- The chalk kit, `src/components/chalk/chalk.tsx`, has everything a film needs: the filters
  (`ChalkDefs`), `Board`, `Letterbox`, hand-drawn shape helpers (`poly`, `rect`, `line`,
  `stroke`), `Light`, `Hero` (with headlamp and held objects), `ChalkShadow`, `Narrator`,
  `ShadowSays`, `Counter` with tallies, `PopUp`, `ChalkTitle`, and the sound helpers
  `Sfx` and `Bed`. Reuse and extend it; never redraw these pieces inside a film.
- Each film keeps all its timings in one `timeline.ts` (see `src/films/rest/timeline.ts`)
  and its drawing and sound in the film file.
- The character and shadow always use the one shared body in `src/components/Body.tsx`,
  so they look identical in every film.
- Older experiments are kept for reference only and are not the channel look:
  `src/films/test/` with `src/components/Scene.tsx`, `Characters.tsx` and
  `TitleCard.tsx` (the first dark look), and the pixel, paper, chalk, neon and 1930s
  style tests in `src/films/styles/`. Their 8-bit and projector sounds are not used in chalk films.

## Rendering

- Render with `npx remotion render <CompositionId> out/<name>.mp4`. Videos go in `out/`,
  which is not saved to Git.
- In cloud sessions, Remotion cannot download its own browser (the network blocks
  `remotion.media`). Add `--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`
  (the folder name may change; look in `/opt/pw-browsers/`). On your own computer, leave
  it out.
