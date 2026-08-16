# Gemini / Veo shot prompts — Class 1, two shots per unit

Pixar-style 3D companion set to `video-eng-1-1-my-first-day.md`. Two shots per video, eight
seconds each, sixteen seconds finished — no trimming needed.

| | |
|---|---|
| Model | Gemini (Veo 3), 8 s per shot |
| Style | 3D cartoon, Pixar-style |
| Aspect | 16:9 |
| Final length | 16 seconds per unit |
| Covers | English Units 2–8, Mathematics Unit 1 |
| Seed content | `class-1/english-units-2-8.ts`, `class-1/mathematics.ts` |

## The recurring cast

Meera and Arjun carry the whole series, so a child meets the same two children in every
unit. Their description is repeated **word for word** in every prompt below; that repetition
is the only thing holding their faces steady across sixteen separate generations, so do not
paraphrase it when re-rolling.

```text
Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform
Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform
```

"and a red backpack" is appended only in shots where they are travelling to or from school.

## Which units sing and which do not

The five units built on a verse sing it, exactly as the textbook prints it. Unit 8 and the
Maths unit have no verse, so they carry music and sound effects only and let the app's
read-aloud narrate the page. A clip inventing its own words for a story the page already
tells would just talk over `expo-speech` in slightly different words.

**One deliberate change.** The rain rhyme in Unit 7 reads *Little Aarav wants to play* in
the book; the prompt below sings *Little Arjun* so the series keeps one boy instead of
introducing a near-identical second name. Change the seed text to match, or change the
lyric back — but do not ship them differently.

---

# English Unit 2 — All About Me

Key: `eng-u2-all-about-me` · Rhyme: *Ten Little Fingers*

| Shot | Lines |
|---|---|
| 1 | Ten little fingers, ten little toes, / Two little ears and one little nose. |
| 2 | Two bright eyes and one wide smile, / This is me, and I like my style. |

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Character: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform.
Scene: A bright Grade One classroom with low wooden desks and paper decorations. Meera sits cross-legged on a colourful floor mat facing the camera, holds both hands up beside her face and wiggles all ten fingers wide open, then leans forward and touches her ten toes one foot at a time. She sits back up, wiggles both ears with her fingertips, then taps the tip of her nose once and giggles. Camera is a steady medium shot at her eye level, no movement. Soft daylight from a side window.
Audio: a cheerful children's chorus at a bright tempo of about 100 bpm, with tabla and ukulele, singing clearly: "Ten little fingers, ten little toes, two little ears and one little nose." Ambient: quiet classroom room tone under the music.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: The same bright Grade One classroom. Meera points to each of her own two eyes with two fingers and blinks them wide, then spreads a huge smile across her face with both hands framing it. Arjun sits down beside her and copies both actions. They turn together toward the camera, point at themselves with both thumbs and laugh. Camera starts on a medium two-shot and pulls back gently to a wide shot. Bright, joyful lighting.
Audio: the same children's chorus at the same tempo of about 100 bpm, with the same tabla and ukulele, singing clearly: "Two bright eyes and one wide smile, this is me, and I like my style." Ambient: two children laughing at the end.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

---

# English Unit 3 — Colours, Shapes and Sizes

Key: `eng-u3-colours-shapes` · Rhyme: *A Song of Colours*

| Shot | Lines |
|---|---|
| 1 | Red is the rose in Aaji's pot, / Yellow is the sun so hot. |
| 2 | Green is the leaf upon the tree, / Blue is the sky above me. |

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Character: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform.
Scene: A sunny courtyard outside a village home, with a low wall and terracotta pots. Meera kneels beside a clay pot holding one large bright red rose, cups the flower gently in both hands and leans in to smell it, then looks up and shields her eyes with one hand as a big warm yellow sun beams down from a clear sky. Camera is a steady medium shot at child height, no movement. Golden morning light, a few butterflies drifting past.
Audio: a cheerful children's chorus at a bright tempo of about 100 bpm, with tabla and ukulele, singing clearly: "Red is the rose in Aaji's pot, yellow is the sun so hot." Ambient: soft birdsong under the music.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: The same courtyard beside a leafy green mango tree. Meera reaches up and holds one broad green leaf between her fingers, turning it toward the camera. Arjun lies back on the grass beside her, points straight up at a wide clear blue sky, and Meera lies back to look up too. Camera starts on a medium shot and tilts smoothly upward to end on the blue sky filling the frame. Bright, clear daylight.
Audio: the same children's chorus at the same tempo of about 100 bpm, with the same tabla and ukulele, singing clearly: "Green is the leaf upon the tree, blue is the sky above me." Ambient: light rustling leaves under the music.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

---

# English Unit 4 — Animals and Birds

Key: `eng-u4-animals` · Rhyme: *The Animals Sing*

| Shot | Lines |
|---|---|
| 1 | A cow in the field says moo, moo, moo, / A dog at the gate says bow, bow, bow. |
| 2 | A cat on the mat says meow, meow, meow, / A crow on the tree says caw, caw, caw. |

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Character: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform.
Scene: A sunny Indian village farmyard with a green field on the left and a wooden gate on the right. A friendly brown and white cow stands in the field, lifts its head and moos three times while Meera pats its neck. She then walks to the gate, where a happy tan dog with floppy ears sits wagging its tail and barks three times, and she scratches its ears. Camera tracks smoothly alongside her, left to right, at child height. Warm morning sunlight, distant green hills.
Audio: a cheerful children's chorus at a bright tempo of about 100 bpm, with tabla and ukulele, singing clearly: "A cow in the field says moo, moo, moo, a dog at the gate says bow, bow, bow." Real cow and dog sounds land on each set of three, mixed under the vocal.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: The verandah of the same village house. A fluffy grey cat is curled on a woven mat by the door; it stretches, yawns and meows three times as Arjun strokes its back. Meera looks up and points to a glossy black crow perched on a bare branch above the verandah, which flaps its wings and caws three times before hopping along the branch. Camera starts low on the cat and tilts smoothly up to the crow on the branch. Warm afternoon light and soft shadows.
Audio: the same children's chorus at the same tempo of about 100 bpm, with the same tabla and ukulele, singing clearly: "A cat on the mat says meow, meow, meow, a crow on the tree says caw, caw, caw." Real cat and crow sounds land on each set of three, mixed under the vocal.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

---

# English Unit 5 — Good Food, Good Habits

Key: `eng-u5-good-food` · Rhyme: *Wash Your Hands*

| Shot | Lines |
|---|---|
| 1 | Wash your hands before you eat, / Rub them well and keep them neat. |
| 2 | Water, soap and one, two, three, / Clean hands smiling back at me. |

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: A bright school washing area with a low tap on a clean tiled wall. Meera turns the tap on and holds both hands under a thin stream of water, then takes a bar of soap and rubs her hands together into a bright white lather, working between her fingers. Arjun waits beside her holding a steel plate, watching. Camera is a steady medium shot at child height, no movement. Cool clean daylight from a window above.
Audio: a cheerful children's chorus at a bright tempo of about 100 bpm, with tabla and ukulele, singing clearly: "Wash your hands before you eat, rub them well and keep them neat." Ambient: soft running water under the music.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: Meera rinses the lather away under the tap, shakes her hands dry and holds both clean open palms up toward the camera with a wide smile. She and Arjun then sit cross-legged on a mat in front of a shining steel thali holding a round roti, a small bowl of yellow dal, white rice and green vegetables, with a bowl of ripe yellow mangoes beside it. Camera starts on her open palms and pulls back smoothly to a wide shot of the two children and the thali. Warm indoor daylight.
Audio: the same children's chorus at the same tempo of about 100 bpm, with the same tabla and ukulele, singing clearly: "Water, soap and one, two, three, clean hands smiling back at me." Ambient: running water stopping, then quiet room tone.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

---

# English Unit 6 — Numbers, Days and Months

Key: `eng-u6-numbers` · Rhyme: *One, Two, Buckle My Shoe*

| Shot | Lines |
|---|---|
| 1 | One, two, buckle my shoe, / Three, four, knock at the door. |
| 2 | Five, six, pick up sticks, / Seven, eight, lay them straight, / Nine, ten, a big fat hen. |

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Character: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform.
Scene: The step of a village verandah with a simple bright blue wooden door. Meera sits on the step, bends forward and carefully buckles the strap of one black school shoe, then the other, and taps both feet together. She stands, walks to the blue door and knocks on it three times with her knuckles, then waits with her hands behind her back. Camera tracks smoothly with her from the step to the door at child height. Warm morning sunlight and soft shadows.
Audio: a cheerful children's chorus at a bright tempo of about 100 bpm, with tabla and ukulele, singing clearly: "One, two, buckle my shoe, three, four, knock at the door." Three clear door knocks land on the word "door".
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: The open yard beside the verandah. Meera and Arjun crouch and pick up brown sticks from the ground one by one, gathering an armful each, then kneel and lay the sticks side by side in a neat straight row on the ground, patting them level. A plump white hen with a red comb waddles into frame from the right, stops beside the row of sticks and pecks the ground. Camera starts on a medium shot of the children and pulls back to a wide shot as the hen arrives. Bright, cheerful daylight.
Audio: the same children's chorus at the same tempo of about 100 bpm, with the same tabla and ukulele, singing clearly: "Five, six, pick up sticks, seven, eight, lay them straight, nine, ten, a big fat hen." A light wooden clatter of sticks and one clear cluck at the end.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

---

# English Unit 7 — The World Around Me

Key: `eng-u7-world-around-me` · Rhymes: *Rain, Rain, Go Away* and *Twinkle, Twinkle*

| Shot | Lines |
|---|---|
| 1 | Rain, rain, go away, / Come again another day. / Little Arjun wants to play, / Rain, rain, go away. |
| 2 | Twinkle, twinkle, little star, / How I wonder what you are. |

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: A village doorway beside a leafy mango tree, in steady monsoon rain. Arjun stands under the doorway holding a small ball, looking out at the falling rain with his chin in his hand. Meera opens a bright red umbrella and steps out into the rain, splashes once in a puddle and beckons him to come. He grins, runs out to join her under the umbrella and they both look up as the rain begins to ease. Camera is a steady medium shot at child height, no movement. Soft grey daylight, straight lines of rain, ripples in the puddles.
Audio: a cheerful children's chorus at a bright tempo of about 100 bpm, with tabla and ukulele, singing clearly: "Rain, rain, go away, come again another day, little Arjun wants to play, rain, rain, go away." Ambient: light steady rainfall and one puddle splash.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: The same doorway and mango tree, now at night with a clear sky. The rain has stopped and the puddles reflect the sky. Meera and Arjun sit side by side on the doorstep, lean back and look up together as a round white moon and a wide scatter of small golden stars appear above the tree, the stars twinkling gently one after another. Meera raises one hand and points at a single bright star. Camera starts on a medium shot of the two children and tilts smoothly upward to end on the moon and stars filling the frame. Soft indigo night light with a warm glow from the doorway.
Audio: the same children's chorus, now gentle and slower like a lullaby with soft ukulele and light chimes, singing clearly: "Twinkle, twinkle, little star, how I wonder what you are." Ambient: quiet night crickets under the music.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

---

# English Unit 8 — Story Time

Key: `eng-u8-thirsty-crow` · **No vocal** — the page tells the story and the app reads it aloud

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Character: a glossy black crow with big expressive eyes and a friendly face.
Scene: A dry sunlit village clearing on a hot summer day, with a tall narrow clay pot standing alone on cracked earth and a small heap of grey pebbles beside it. The thirsty crow flies in from the right, lands on the rim of the pot and leans its head deep inside, straining toward a thin band of blue water far down. It cannot reach, pulls its head out, tries once more, then straightens up and droops its wings and shoulders in disappointment. The pot is drawn in a simple side view with a soft cutaway so the low water level is visible from outside. Camera is a steady side-on medium shot, no movement. Hot bright afternoon light with a shimmer of heat.
Audio: gentle storybook music with light sitar and marimba, warm and curious, no singing and no narration. Ambient: dry breeze and one soft disappointed caw.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Character: the same glossy black crow with big expressive eyes and a friendly face.
Scene: The same clearing and the same tall clay pot in cutaway side view. The crow's eyes light up with an idea. It hops to the heap of grey pebbles, picks one up in its beak, hops back to the rim and drops it in; it repeats this three more times in quick clear repetitions, and the blue water rises visibly higher up the inside of the pot with each pebble. When the water reaches near the top, the crow dips its beak, drinks deeply, lifts its head with a happy shake and flies up out of frame. Camera is a steady side-on medium shot, no movement, so the rising water line stays readable throughout. Hot bright afternoon light.
Audio: the same gentle storybook music with light sitar and marimba, lifting brighter as the water rises, no singing and no narration. Ambient: four distinct soft plops and a light wingbeat at the end.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

> **The cutaway pot is the whole trick.** A crow dropping stones into an opaque pot is a bird
> making a mess; the lesson only exists if the child can watch the water climb. If a take
> comes back with a solid pot, it has failed even when everything else looks right.

---

# Mathematics Unit 1 — My Village

Key: `maths-u1-my-village` · **No vocal** — the page names each position word and the app reads it aloud

## Shot 1 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Character: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform.
Scene: A peaceful Indian village with a large leafy tree on the left and an open mud-and-thatch cowshed on the right, everything clearly separated with generous space and nothing overlapping. In three held beats of about two and a half seconds each, with everything else still: a cheerful monkey sitting high on a thick lower branch of the tree swings its tail while a ginger cat resting on the ground directly below it stretches; then a brown and white cow standing fully inside the cowshed turns its head; then Meera, standing just outside the shed close beside its open wooden gate with one hand resting on it, pats the gate and smiles. A soft warm yellow glow pulses gently around whichever subject is moving. Camera is a steady wide shot, no movement. Bright calm daylight.
Audio: gentle instrumental music with tabla and ukulele at a calm tempo, no singing and no narration. Ambient: soft birdsong and one distant moo.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 2

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 8 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing a blue-and-white school uniform.
Scene: A dirt path across the same village, seen from a three-quarter rear angle so depth is obvious, with a line of trees receding along it. In two held beats: first a small bird flies high across the top of the frame while a round stone rolls a little way along the ground below, the two movements clearly far apart vertically; then Meera and Arjun walk along the path in the same direction with Arjun clearly ahead of Meera, they walk for two seconds, and Meera then walks forward and overtakes him so the two swap places and stop, standing still in the new order for two seconds. A soft warm yellow glow pulses gently around whichever subject is moving. Camera is a steady three-quarter shot, no movement. Bright calm daylight.
Audio: the same gentle instrumental music with tabla and ukulele at a calm tempo, no singing and no narration. Ambient: light footsteps on dry earth and soft birdsong.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

> **The overtake in shot 2 is doing the real work.** In front and behind are the only
> relationships in this chapter a still frame cannot teach — a single picture lets a child
> read the pair as *the tall one* and *the girl* rather than as positions. Watching the same
> two children change places is what proves the words describe where they are, not who they
> are. Keep it as a walked overtake; never a cut or a fade.

---

## Assembling and wiring

1. Generate both shots at 8 seconds and join them — 16 seconds, no trimming.
2. Cut on the beat. Every sung shot ends on a completed line, so the join falls at the end
   of a musical phrase.
3. Export `<key>.mp4` into `expo-app/assets/videos/`, add the key to `LOCAL_VIDEOS` in
   `expo-app/lib/local-videos.ts`, and set the topic's `videoUrl` to `local:<key>`. A key
   with no matching asset resolves to `null`, so a typo hides the video rather than showing
   a player that never loads.

## What is most likely to go wrong

- **Meera and Arjun drifting between shots.** If the repeated character block is not enough,
  generate shot 1 first and feed its last frame as the starting image for shot 2.
- **Sung lyrics slurring.** This is the least reliable thing Veo produces. After two or
  three re-rolls, generate the shot with music and ambience only and lay a recorded vocal
  over the cut — the visuals are what the re-rolls are worth spending on.
- **Text sneaking in** wherever the scene invites it: the blue door in Unit 6, the
  classroom decorations in Unit 2, the signboards in any village shot. Re-roll rather than
  crop; Veo puts lettering near the centre often enough that a crop will cost the framing.
- **The two prepositions that fail most** are *behind*, which comes back as side-by-side,
  and *near*, which comes back as touching or as far away. Both are in the Maths clips.
