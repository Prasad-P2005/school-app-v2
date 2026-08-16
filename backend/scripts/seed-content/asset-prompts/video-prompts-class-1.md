# Gemini / Veo video prompts — Class 1

One paste-ready paragraph per unit. Each paragraph is complete on its own: style, subject,
action beats, camera, audio and negatives are all inside it, so nothing needs to be
assembled before pasting.

| | |
|---|---|
| Model | Gemini (Veo 3) |
| Aspect | 16:9 |
| Length | 8 seconds |
| Covers | English Units 1–8, Mathematics Unit 1 |
| Seed content | `class-1/english-unit-1.ts`, `class-1/english-units-2-8.ts`, `class-1/mathematics.ts` |

**Every prompt bans on-screen text and spoken words.** The children cannot read, generated
lettering comes back misspelled, and the app already narrates the page through
`expo-speech` — a talking video would speak over it. Ambient sound only, mixed low.

**Three or four beats per clip, never more.** Eight seconds split five ways gives a
six-year-old nothing long enough to register. Each prompt below holds each beat and pauses
between them on purpose.

**Wiring the result:** drop `<key>.mp4` into `expo-app/assets/videos/`, add the key to
`LOCAL_VIDEOS` in `expo-app/lib/local-videos.ts`, and set the topic's `videoUrl` to
`local:<key>`. A key with no matching asset resolves to `null`, so the video page simply
hides rather than breaking.

---

## English Unit 1 — My First Day at School

Key: `eng-u1-first-day`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape, bright morning daylight. A happy six-year-old Indian child in a neat school uniform with a small backpack skips along a village lane past a neem tree, then runs a few steps and slows to a walk with a wide grin toward the camera; a round brass bell above the school gate swings from side to side; the child steps in through the open gate and jumps once with both arms raised in delight while two classmates wave from the doorway. Fixed camera at child height with no zoom, pan or dolly, and slow, large, clearly separated movements with a short pause after each one. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only a soft school bell and gentle birdsong, mixed low.
```

## English Unit 2 — All About Me

Key: `eng-u2-all-about-me`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape, bright even daylight. A smiling six-year-old Indian child stands centre frame facing the camera in a simple classroom, raises both hands beside their face and wiggles all ten fingers wide open; then, one at a time with a clear pause between each, the child points to their own two eyes, then cups both ears, then touches the tip of their nose; finally the child claps their hands twice and jumps once on the spot with a big smile. Fixed camera at child height with no zoom, pan or dolly, hands kept open and simple, and each pointing action held for about one second so it registers on its own. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only two soft hand claps and quiet room tone, mixed low.
```

## English Unit 3 — Colours, Shapes and Sizes

Key: `eng-u3-colours-shapes`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape, bright even daylight. A cheerful six-year-old Indian child stands behind a low wooden table facing the camera and lifts three objects toward the lens one after another with a clear pause on each: a bright red rose, then a sunny yellow ball, then a green leaf; the child sets them down in a neat row, then picks up a round flat chapati and a triangular samosa and holds one in each hand at the same height so their shapes are easy to compare; finally a very large red ball rolls in from the left and a tiny red ball rolls in from the right and both stop beside the child's feet. Fixed camera straight on at table height with no zoom, pan or dolly, every object kept fully separated with nothing overlapping. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only a soft wooden tap as each object is set down and quiet room tone, mixed low.
```

## English Unit 4 — Animals and Birds

Key: `eng-u4-animals`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape wide shot, bright morning daylight. A calm Indian village farmyard holds four friendly animals in clearly separated positions with plenty of space around each: a brown and white cow standing in a green field on the left, a dog sitting beside a wooden gate in the centre, a cat curled on a woven mat in front of a mud house on the right, and a black crow perched on a bare branch above. Each animal animates alone in turn while the others stay still, holding for about one and a half seconds: the cow lifts its head and opens its mouth, the dog wags its tail and barks, the cat stretches and yawns, and the crow flaps its wings twice and hops along the branch. Fixed wide camera with no zoom, pan or dolly. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only one soft moo, one bark, one meow and one caw, spaced apart and mixed low.
```

## English Unit 5 — Good Food, Good Habits

Key: `eng-u5-good-food`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape, warm indoor daylight. A six-year-old Indian child stands at a low tap on a simple tiled wall, holds both hands under a thin stream of running water and rubs them together with a bright soap lather for a full two seconds, then turns the tap off and shakes the hands dry; the child then sits cross-legged on the floor in front of a shining steel thali holding a round roti, a small bowl of yellow dal, white rice and green vegetables, and smiles down at it; finally the child reaches to a bowl beside the thali, lifts out a ripe yellow mango and holds it up toward the camera with both hands. Fixed camera at child height with no zoom, pan or dolly, and slow, deliberate movements with a clear pause between the three actions. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only soft running water and quiet room tone, mixed low.
```

## English Unit 6 — Numbers, Days and Months

Key: `eng-u6-numbers`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape, bright even daylight. A cheerful six-year-old Indian child sits on the step of a village verandah and acts out an old counting rhyme in four clearly separated beats, holding each for about one and a half seconds: first the child bends forward and buckles the strap of one shoe; then stands and knocks three times on a simple blue wooden door; then crouches and picks up three brown sticks from the ground one by one; then lays the sticks side by side in a neat straight row on the step and sits back, and a plump white hen walks into frame from the right and stops beside them. Fixed camera straight on at child height with no zoom, pan or dolly, and large, slow, unmistakable movements with a pause after each beat. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only three soft door knocks, a light wooden clatter of sticks and one quiet cluck, mixed low.
```

## English Unit 7 — The World Around Me

Key: `eng-u7-world-around-me`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape. One fixed view of a single leafy mango tree beside a small mud house, with a six-year-old Indian child standing on the grass in front of it, moves through three clearly held stages: first a bright yellow sun sits high in a clear blue sky and the child looks up wearing a cap; then grey rounded clouds slide in from the left, straight lines of rain begin to fall and the child opens a red umbrella and holds it overhead, holding for two seconds; then the rain stops, the clouds part, the sky deepens to indigo and a round white moon and a scatter of small yellow stars appear above the same tree while the child lowers the umbrella and looks up. Fixed camera with no zoom, pan or dolly, and slow smooth transitions rather than hard cuts. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only light rainfall fading into soft night crickets, mixed low.
```

## English Unit 8 — Story Time

Key: `eng-u8-thirsty-crow`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape, hot bright afternoon light. A glossy black crow flies in from the right and lands on the rim of a tall narrow clay pot standing alone on dry ground, leans its head deep into the mouth of the pot and cannot reach the thin band of blue water far down inside, then straightens up and droops its shoulders; the crow hops down to a small heap of grey pebbles beside the pot, picks one up in its beak, hops back to the rim and drops it in, and repeats this three times in quick clear repetitions; the blue water rises visibly higher up the inside of the pot with each pebble until the crow can dip its beak, drink, and lift its head with a happy shake. The pot is drawn in a simple cutaway side view so the water level is visible from outside throughout. Fixed camera side-on with no zoom, pan or dolly. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only three soft plops and a light warm breeze, mixed low.
```

---

## Mathematics Unit 1 — My Village

Key: `maths-u1-my-village`

```text
An eight-second 2D flat-vector animation in the style of a cheerful Indian primary-school picture book, with thick rounded outlines, simple geometric shapes, generous flat colour fills and soft cel shading, in a palette of sky blue, warm red, sunny yellow, marigold orange and violet on a clean pale background, 16:9 landscape wide shot, bright calm daylight. One fixed view of a peaceful Indian village holds every subject in clearly separated space with nothing overlapping: a large leafy tree stands left of centre with a cheerful monkey sitting on a thick lower branch and a cat resting on the ground under it, an open mud-and-thatch cowshed stands to the right with a cow standing fully inside it and a girl in a bright frock standing just outside close beside its open gate with one hand on it, and two children in different coloured clothes walk along a path in the foreground with one clearly ahead of the other. The scene animates in four held beats of about one and a half seconds each while everything else stays still: the monkey swings its tail on the branch and the cat stretches below it; the cow turns its head inside the shed and the girl pats the gate beside her; a small bird flies up high across the top of the frame while a round stone rolls a little way along the ground below; and the trailing child walks forward and overtakes the other so the two swap places on the path. A soft warm yellow glow pulses gently around whichever subject is moving so the eye follows it. Fixed camera with no zoom, pan or dolly. No text, letters, numbers, labels, arrows or subtitles anywhere in the frame, no speech and no singing; audio is only gentle birdsong and one soft distant moo, mixed low.
```

**The overtake at the end is doing the real work.** In front and behind are the only two
relationships in this chapter a still picture genuinely cannot teach — a single frame lets
a child read the pair as *the tall one* and *the red one* rather than as positions.
Watching the same two children change places is what proves the words describe where they
are, not who they are. Keep it as a walked overtake; do not replace it with a cut or a fade.

---

## Notes for whoever generates these

- **Re-roll rather than retouch.** These are flat vector fills, and a patched raster edit
  shows against them immediately.
- **The two failures to watch for** are *behind* coming back as side-by-side, and *near*
  coming back as either touching or far away. Both appear in the Maths clip; check them
  before accepting a take.
- **Faces and hands are where this style breaks.** Reject distorted fingers rather than
  shipping them to six-year-olds — the prompts keep hands open and simple for this reason.
- **If a take bakes in lettering anyway**, re-roll rather than cropping. Veo puts text in
  the middle of the frame often enough that a crop will cost the composition.
- **The palette matches the app's accent colours**, so a finished clip sits naturally next
  to the UI. A colour from outside it reads as foreign the moment it plays on a chapter card.
