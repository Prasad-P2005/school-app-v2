# Video — English 1.1 *My First Day*

A 20-second sung music video of the chapter's opening poem, cut from three shots.

| | |
|---|---|
| Model | Gemini (Veo 3) — generate each shot at 8 s, trim to the timings below |
| Style | 3D cartoon, Pixar-style |
| Aspect | 16:9 |
| Final length | 20 seconds |
| Topic | `1.1 My First Day` in `class-1/english-unit-1.ts` |
| Key | `my-first-day` (the topic already points at `local:my-first-day`) |

## The poem, split across the shots

| Shot | Timing | Lines |
|---|---|---|
| 1 | 0:00 – 0:07 | See me skip / See me run / I'm going to school like everyone. |
| 2 | 0:07 – 0:14 | See me walk / See me grin / When the bell rings, I go in. |
| 3 | 0:14 – 0:20 | See me jump / See me play / I'm in Grade One! / Hip hip hurray! |

**This clip sings, and that is correct here** — the lesson *is* the song, so the audio is the
content rather than something competing with the app's read-aloud. It is the exception to
the silent rule the other clips follow.

**One wording check.** The seed text and the textbook both read *I am going to school* and
*I am in Grade One*; the lyrics below use the contracted *I'm*, which sings better but no
longer matches the words on the page a child is following. Pick one and use it in both
places.

---

## Shot 1 of 3 — 0:00 to 0:07

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 7 seconds. Character: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform and a red backpack.
Scene: A sunny Indian primary school gate decorated with orange marigold garlands and a hand-painted signboard. Meera skips through the gate with light bouncing steps, then breaks into a happy run, her backpack bouncing and her braids swinging. Two other cartoon children in the same uniform wave at her from beside the gate. Camera tracks alongside her at knee height, moving smoothly left to right. Golden morning sunlight, small birds flying across the sky, dust motes drifting in the light.
Audio: a cheerful children's chorus at a bright walking tempo of about 100 bpm, with tabla and ukulele, singing clearly: "See me skip, see me run, I'm going to school like everyone." Ambient sound: birds chirping and distant happy school chatter under the music.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 2 of 3 — 0:07 to 0:14

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 7 seconds. Character: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform and a red backpack.
Scene: A bright school corridor lined with colourful children's drawings and potted plants. Meera walks proudly down the corridor, then turns her head and grins widely straight at the camera. A large brass school bell hanging in the corridor swings and rings. She turns back and steps toward an open classroom doorway. Camera follows smoothly behind her at child height, then pushes gently through the doorway with her. Soft light streaming in from side windows.
Audio: the same cheerful children's chorus at the same tempo of about 100 bpm, with the same tabla and ukulele, singing clearly: "See me walk, see me grin, when the bell rings, I go in." A clear brass bell chime lands exactly on the word "bell". Ambient: light footsteps on a tiled floor under the music.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

## Shot 3 of 3 — 0:14 to 0:20

```text
3D cartoon animation, Pixar-style soft rounded shapes, big expressive eyes, bright pastel colour palette, warm cinematic lighting. 6 seconds. Characters: Meera, a cheerful 6-year-old Indian girl with two short black braids tied with red ribbons, wearing a blue-and-white school uniform; Arjun, a cheerful 6-year-old Indian boy with neat black hair, wearing the same blue-and-white uniform.
Scene: Inside a bright, colourful Grade One classroom with low wooden desks and paper decorations on the walls. Meera and Arjun jump with joy, arms straight up in the air, as colourful confetti and paper stars fall from above. Five other cartoon children clap in a circle around them. The shot ends on a big group cheer with everyone's arms raised and a final burst of confetti. Camera starts on a medium shot and pulls back smoothly to a wide shot. Bright, joyful lighting.
Audio: the same children's chorus at the same tempo of about 100 bpm, with the same tabla and ukulele, singing clearly: "See me jump, see me play, I'm in Grade One! Hip hip hurray!" and ending on a loud happy cheer from a group of children.
Negative prompt: on-screen text, captions, subtitles, letters, numbers, watermarks, scary elements, photorealistic humans, dark tones.
```

---

## Assembling and wiring

1. Generate each shot at 8 seconds, then trim the tail to 7 / 7 / 6 so the cut lands at 20.
2. Cut on the beat between shots — each shot ends on a completed line, so the joins fall
   naturally at the end of a musical phrase.
3. Export `my-first-day.mp4`, drop it into `expo-app/assets/videos/`, and confirm the
   `my-first-day` key in `LOCAL_VIDEOS` (`expo-app/lib/local-videos.ts`) points at it. The
   topic's `videoUrl` is already `local:my-first-day`, so nothing in the seed changes.

## What is most likely to go wrong

- **Meera drifting between shots.** The character block is repeated word for word in all
  three prompts for exactly this reason — do not paraphrase it. If she still changes,
  generate shot 1, then feed its last frame as the starting image for shot 2 and the same
  again for shot 3.
- **The lyrics coming out slurred or wrong.** Sung words are the least reliable thing Veo
  produces. If two or three re-rolls do not give clean words, generate the shots with music
  and ambience only and lay a separately recorded vocal over the cut — the visuals are the
  part worth spending re-rolls on.
- **Text sneaking in.** The hand-painted signboard in shot 1 and the children's drawings in
  shot 2 both invite lettering, despite the negative prompt. Check both frames and re-roll
  rather than crop.
