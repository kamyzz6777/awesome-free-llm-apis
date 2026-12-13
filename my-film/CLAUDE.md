# Channel rules for every film

You are the director and animator of this animated YouTube channel. Every film made in
this project follows these rules. The reference screenshots set the general mood only:
never copy their characters, designs or titles. Everything here is our own design.

## Format

- 1920x1080, 30 fps. Length 2 to 3 minutes (3600 to 5400 frames).
- Thin black letterbox bars top and bottom: 60 px each, pure `#000000`, drawn above
  everything else on every frame, the title card included.
- No voiceover. No dialogue audio. Music and sound effects are optional.
- Everything is drawn in code in Remotion (SVG, divs, canvas). No AI video, no stock
  footage, no photos, no pre-made character art.

## Palette

| Role | Colour |
| --- | --- |
| Background (deepest) | `#07070B` |
| Background (lifted, inside a glow) | `#12121A` |
| Floor line and prop outlines | `#5A5A66` |
| Prop fills | `#1C1C26` to `#2A2A36` |
| Character body | **Ember orange** `#FF8A3D` |
| Character dark details (eyes, brows, mouth) | `#1A0E08` |
| Shadow body | `#000000` |
| Shadow accent (outline, eyes, text, underline) | **Cold violet** `#9B6BFF` |
| Narrator text | `#FFFFFF` |
| Warm light (lamp, street light) | `#FFC877` |
| Cold light (phone, moon) | `#BFD9FF` |

The warm character against the cold violet shadow is the core contrast of the channel.
Keep both colours the same in every film.

## Look

- Very dark backgrounds. One thin grey floor line (2 px, `#5A5A66`) across the frame,
  about 78% of the way down the frame.
- Side-on view, like a 2D video game. Characters walk left and right along the floor line.
- Light only comes from objects in the scene: a lamp, a phone, a street light, the moon,
  a spotlight. No ambient light, no sky gradient without a source.
- Every light source has a big soft glow (radial gradient, large blur, low opacity) that
  lifts the background and the character around it. Things far from a light fade toward
  the background colour.
- Props are simple flat shapes with thin (2 px), wobbly grey outlines. The wobble is a
  small noise offset on the outline points that changes slowly over time, so the lines
  "boil" gently.

## The character

- Ember orange (`#FF8A3D`), flat fill, no outline or a very thin darker one.
- Big round head (about 40% of total height), sitting directly on the body. No neck.
- Two dot eyes. One short line for each eyebrow. One line for the mouth.
- Long noodle limbs: smooth curved strokes with round ends. No hands or fingers, no feet
  detail.
- Most of the emotion comes from the eyebrows: angle, height and how fast they move.
  The mouth stays simple (flat, slight curve up or down, small open "o").
- Never copy the reference channel's stick figures: ours has a coloured head and body,
  and no clothes unless the film gives him an item.

## The shadow

- The same body shape as the character, but pure black, and taller.
- A glowing outline in the accent colour (`#9B6BFF`), with a soft outer glow.
- Two narrow slit eyes in the accent colour. No mouth, no eyebrows.
- He is the character's inner voice. He stands close to the character, usually just
  behind or beside him.
- He gets bigger as the character gets weaker, and smaller as the character gets
  stronger. Scale him smoothly over the film to match the story.

## Text

- Font: Comic Neue, loaded with `@remotion/google-fonts/ComicNeue`.
- Narrator lines: small (about 34 px), white, top centre just under the top bar.
  8 words maximum. Fade in over about 8 frames, hold, fade out over about 8 frames.
- Shadow lines: accent colour (`#9B6BFF`), placed beside the shadow, slightly larger
  than narrator lines, same fade in and out.
- Only one narrator line on screen at a time.

## Game feel

- A small DAY counter in the top left, just under the top bar ("DAY 1", "DAY 37").
  It ticks up with a small pop when the day changes.
- Rep counts pop on screen with a squash-and-stretch scale and fade ("12", "13", "14").
- After Day 1 the character gets one visible item (a headband, a wristband, a cap,
  a scarf...). He keeps it for the rest of the film.
- Big hits get speed lines and a one or two frame white flash.
- When he runs, the city scrolls past behind him: parallax layers of dark building
  silhouettes with a few lit windows, street lights passing with their glows.

## Animation

- Everything moves smoothly on every frame. Never a slideshow of still poses. Idle
  characters still breathe and blink, glows flicker very slightly, outlines boil.
- Squash and stretch on jumps, landings, hits and pops.
- Use `interpolate` and `spring` from Remotion for all motion. No CSS transitions or
  CSS animations (they do not render).
- Camera: locked. Slow push-ins (about 1.0 to 1.15 scale over several seconds) on
  emotional moments. Hard cuts to close-ups of objects (the phone screen, a clock,
  a dumbbell).
- Calm shots hold 4 to 8 seconds (120 to 240 frames). Montage shots about 1 second
  (about 30 frames).

## Sound

- Every sound effect is generated in code, so it is 100% original and safe for YouTube
  (no Content ID claims, no licences). Never use downloaded, recorded or stock sounds,
  and never use the `remotion.media` sound effect URLs or meme sounds.
- The sounds come from `scripts/make-sfx.mjs`, which builds them from sine waves and
  noise and writes WAV files to `public/sfx/`. To add a new sound, add a new recipe to
  that script and run `node scripts/make-sfx.mjs`.
- Current library: `switch` (light switch), `hum` (lamp buzz), `pop` (rep counts, DAY
  counter), `whoosh` (jumps, fast moves), `thud` (landings), `impact` (big hits with the
  flash), `drone` (the shadow's signature sound), `tick` (title card letters),
  `shimmer` (title card underline).
  8-bit kit for pixel art: `8bit-jump`, `8bit-land`, `8bit-coin`, `8bit-hit`, `8bit-blip`,
  `8bit-shadow`, `8bit-fanfare`. Film kit for old-cartoon looks: `projector` (loop).
- Play them with `<Audio>` from `@remotion/media` inside a `<Sequence>` that starts on
  the exact frame of the action. Every visible action that would make a noise gets one.
- The shadow always arrives with the `drone`. Background sounds (`hum`, `drone`) stay
  quiet (volume 0.1 to 0.4) and fade in and out.
- No sound may clip: after rendering, check the loudest peak stays below about -1 dB.
  Turn down sounds that overlap (a big hit plus the drone plus a pop).
- Music, if any, must also be generated in code.

## Title card

- The last 12 seconds of every film (360 frames).
- Black background. The film's one word types on letter by letter in big white letters
  (Comic Neue Bold), centred.
- A wavy underline in the accent colour draws in under the word.
- Then one white line of text appears below, then one short line in the accent colour.
- Then everything fades to black.

## Project structure

- Each film is its own composition in `src/Root.tsx`, with its own folder in `src/films/`.
- Reusable parts go in `src/components/`: the character, the shadow, props, glows,
  narrator text, the DAY counter, rep pops, the title card, the letterbox bars.
- Keep the character and shadow as one shared component each, with props for pose,
  eyebrow angle, mouth shape, scale and item, so every film uses the same design.
- These already exist: `src/components/theme.ts` (sizes, colours, font, wobble helpers),
  `Body.tsx`, `Characters.tsx` (Character, Shadow), `Scene.tsx` (Letterbox, Glow, Floor,
  TableLamp, Narrator, ShadowLine, DayCounter, RepPop, SpeedLines, Flash) and
  `TitleCard.tsx`. Reuse and extend them instead of redrawing.
- `src/films/test/TestFilm.tsx` is a 10-second example of all the rules working together.
  Its title card is shortened to 3.5 seconds because it is a test; real films use 12.
- `src/films/styles/` holds the same 10-second test in five experimental animation
  styles: pixel art, paper cut-out, chalkboard, neon and a 1930s cartoon. They share one
  timeline (`story.ts`) and one soundtrack (`SoundTrack.tsx`, with sound kits per style).
  The channel look above stays the default for real films unless we choose to switch to
  one of these styles.

## Rendering

- Render with `npx remotion render <CompositionId> out/<name>.mp4`. Videos go in `out/`,
  which is not saved to Git.
- In cloud sessions, Remotion cannot download its own browser (the network blocks
  `remotion.media`). Add `--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`
  (the folder name may change; look in `/opt/pw-browsers/`). On your own computer, leave
  it out.
