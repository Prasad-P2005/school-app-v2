# Interactive Lesson Steps — Design Spec

Date: 2026-09-08
Status: agreed in brainstorming. Not built yet.
Source: the client folder `edzy-requirements` — one requirement note in Marathi
and English, one app-flow mockup, and four inspiration boards.

Written in Simplified Technical English. Short sentences. Active voice. One
meaning for each word. See §4 for the words this spec uses.

---

## 1. Goal

The client asks for one thing in many forms: **a child must learn without
reading**. The requirement note repeats it on every screen. A number speaks. An
apple speaks when the child touches it. An addition shows itself before it says
itself. A wrong answer never shows a red cross.

The note ends by naming five modes and calls them the identity of the app.

| Mode | Meaning |
|---|---|
| 👂 Listen | The app says the thing. |
| 👁️ See | The app shows the thing. |
| 👆 Touch | The child touches the thing. |
| 🧠 Understand | The app shows why. |
| 🎮 Practice | The child tries it. |

Today the app has Listen and See. This spec adds Touch, Understand and Practice
inside a lesson, in two languages.

---

## 2. Current state (as-built)

The August spec `2026-08-16-playful-lessons-design.md` is built. Commit
`081403e` shipped it. So a large part of the client's mockup already exists.

### 2.1 What exists

| Client mockup screen | State |
|---|---|
| 1 Splash | Built. `components/ui/app-splash.tsx` |
| 2 Class picker | Built. `app/choose-standard.tsx` |
| 3 Dashboard | Built. `app/(tabs)/index.tsx` |
| 4 Subject | Built. `app/subject/[id].tsx` |
| 5 Unit with topic list | Built as a path. `app/chapter/[id].tsx` uses `PathNode` |
| 6 Topic intro | **Missing** |
| 7 Learn | Partly. Markdown pages exist. The big character does not. |
| 8 Interactive learning | **Missing** |
| 9 Addition | **Missing** |
| 10 Practice inside a lesson | **Missing** |

### 2.2 The lesson screen — `expo-app/app/topic/[id].tsx`

The screen is already paged. `Page` is a union of three kinds:

```ts
type Page =
  | { kind: 'video' }
  | { kind: 'text'; markdown: string; lastText: boolean }
  | { kind: 'action'; activity: TopicActivity };
```

The list is built once in a `useMemo`: the video first, then one page for each
`##` section of the explanation, then one page for each activity. A footer holds
`SpeakButton`, Back and Next. The last page calls `api.completeTopic(id)`.

This spec adds one more kind to that union. It does not rewrite the screen.

### 2.3 Read aloud — `components/ui/speak-button.tsx`

The button calls `Speech.speak(text, { language: 'en-IN', rate: 0.85 })`. The
language is a literal. There is no second language anywhere in the app.

`lib/markdown-text.ts` holds `markdownToSpeech` and `splitIntoPages`.

### 2.4 Content model

`topics.explanation` is one `text` column. It holds Markdown and LaTeX. The app
splits it on `## `. A topic also has images, a video and an activity list.

There is no table for an interactive step. There is no second language column
anywhere in the schema.

### 2.5 Questions

`questions` and `options` belong to a `test`, and a test belongs to a chapter.
A test is graded on the server by `POST /api/student/tests/:id/submit`. The
server never sends `isCorrect` to a student before grading.

A practice is a title and a free-text `instructions` column. It has no steps and
no questions.

### 2.6 Admin

`admin-app` is a second Expo Router app. It authors topics through
`app/edit-topic.tsx` and test questions through `app/edit-question.tsx`. Both
save a child list by comparing it against the server list and then calling
create, update and delete for each difference. This spec reuses that pattern.

---

## 3. Decisions (locked during brainstorming)

| Decision | Choice | Reason |
|---|---|---|
| Where content lives | The database, authored in `admin-app` | The client wants this for every subject later. A file in the app would need a release for each fix. |
| First pass | One topic: Class 1 → Mathematics → Number 1 | The mockup's middle row is the whole pattern. One topic proves it end to end. |
| Demo content | Seed **and** author | The seed makes it reproducible. Authoring it once by hand proves the admin forms really work. |
| Voice | `expo-speech` now, recorded audio later | One `speak()` call site. A recorded file can replace the voice for one phrase without touching a screen. |
| Second language | Paired `_en` and `_mr` columns | The client asks for two languages for lesson content only, not for the whole interface. An i18n framework would be machinery for a problem we do not have. |
| Storage shape | Two relational tables | This schema uses real foreign keys and real checks everywhere. A `jsonb` payload would be the only one of its kind. |
| Quiz grading | On the device | A six-year-old needs the reward in the same frame as the touch. This is play, not an assessment. |
| Branding | No change | The mockup says "Magic Mind" in purple. The app is plum and is named Edzy. The shell screens work today. Only the lesson layer is new. |
| Step kinds now | Four | `intro`, `tap`, `sum`, `quiz`. The song and the animal cards use the same four. They need no fifth kind. |

---

## 4. Terms

| Word | Meaning |
|---|---|
| lesson | One topic, played from first page to last. |
| page | One screen of a lesson. The child sees one page at a time. |
| step | One interactive page. A step is a row in `lesson_steps`. |
| item | One thing inside a step. An apple, a choice, a digit. A row in `lesson_step_items`. |
| kind | What a step does: `intro`, `tap`, `sum` or `quiz`. |
| mode | One of the five words in §1. The app derives a mode from a kind. |
| glyph | One emoji that stands for an item or a step. |

---

## 5. The four step kinds

### 5.1 `intro` — mockup screen 6 and 7

One large glyph or picture. A title. A line under it. The app says the title
when the page opens and when the child presses the speaker.

Items: none.

Example: a big `1`. "This is Number 1." / "हा अंक एक आहे."

### 5.2 `tap` — mockup screen 8, and the animal and fruit cards

A prompt, a hint, and a row of items. Each item is a glyph or a picture. A touch
makes the item grow, gives a light haptic tap, and says its label in the chosen
language.

An item that the child has touched stays bright. An item not yet touched stays
at 45% opacity. So the screen shows what is left to do without a counter.

When the child has touched every item, the app says the step's answer line and
shows it in a card.

Example: one apple. "Let's count together!" / "Tap on the apple." Then
"1 apple. One apple." The same step with four apples teaches four.

This one kind covers all three of the client's tap examples: counting, the
animal that says its name in two languages, and the fruit that grows when
touched.

### 5.3 `sum` — mockup screen 9

Items carry a `groupIndex`. Group 1 is the first addend. Group 2 is the second.
The screen draws group 1, a `+`, group 2, an `=`, and a basket.

A touch on any item says its label. When every item is touched, the items move
into the basket, one after another, and the equation appears under it. The app
then says the answer line: "One plus one equals two." / "एक अधिक एक बरोबर दोन."

The client asks for exactly this: the child sees the addition before the app
states it.

### 5.4 `quiz` — mockup screen 10

A prompt, an optional picture row, and a row of choices. Each choice is an item
with `isCorrect`.

- A correct touch: a success haptic, a short celebration, the answer line spoken,
  then Next unlocks.
- A wrong touch: a warning haptic, a gentle shake on that choice, and the line
  "Let's try again!" The choice is **not** disabled and **not** marked red.

The client wrote this rule twice. It is a hard rule, not a preference.

### 5.5 Mode chips

The app derives the mode from the kind. No column stores it.

| Kind | Chip |
|---|---|
| `intro` | 👂 Listen |
| `tap` | 👆 Touch |
| `sum` | 🧠 Understand |
| `quiz` | 🎮 Practice |

A step that carries a picture also shows 👁️ See. The chip sits above the prompt.
It is the client's "core identity", made visible on every step.

---

## 6. Data model

Two new tables. Both follow this schema's style: real foreign keys, real check
constraints, `timestamps` and `softDelete` from `src/db/schema/shared.ts`.

### 6.1 `lesson_steps` — `backend/src/db/schema/lesson-steps.ts`

| Column | Type | Note |
|---|---|---|
| `id` | uuid PK | |
| `topic_id` | uuid FK → `topics.id`, cascade | |
| `kind` | varchar(16) notNull | check in `('intro','tap','sum','quiz')` |
| `prompt_en` | text notNull | "Let's count together!" |
| `prompt_mr` | text | nullable |
| `hint_en` | text | "Tap on the apples." nullable |
| `hint_mr` | text | nullable |
| `answer_en` | text | The sentence said when the step resolves. nullable |
| `answer_mr` | text | nullable |
| `glyph` | text | One emoji for an `intro` step. nullable |
| `image_url` | text | Cloudinary URL. nullable |
| `image_public_id` | text | For cleanup. nullable |
| `order` | integer | `> 0`, unique per topic |
| timestamps + soft delete | | |

### 6.2 `lesson_step_items` — `backend/src/db/schema/lesson-step-items.ts`

| Column | Type | Note |
|---|---|---|
| `id` | uuid PK | |
| `step_id` | uuid FK → `lesson_steps.id`, cascade | |
| `glyph` | text | "🍎". nullable |
| `image_url` | text | nullable |
| `image_public_id` | text | nullable |
| `label_en` | text notNull | "Apple" / "2" |
| `label_mr` | text | "सफरचंद". nullable |
| `group_index` | integer notNull default 1 | check `in (1, 2)`. Only `sum` uses 2. |
| `is_correct` | boolean notNull default false | Only `quiz` uses it. |
| `order` | integer | `> 0`, unique per step |
| timestamps + soft delete | | |

One child table serves all three roles. A quiz choice is an item with
`isCorrect`. A sum addend is an item with `groupIndex`. A tap object is an item
with neither. A second table for each role would hold the same six columns.

### 6.3 Rules the database cannot hold

A check constraint cannot count rows in another table, and a step is created
**before** its items — the admin form creates the step, then creates each item
against the new step id, exactly as `edit-question.tsx` creates a question then
its options. A service check for "exactly one correct" would therefore reject
every step at the moment it is created, before any item exists.

So these rules live in two places, and neither is the service:

1. **The admin form validates them**, as `edit-question.tsx` already validates
   "exactly one option is correct". The server has no such check for options
   either. This matches the codebase.
2. **The player degrades safely**, which is the rule that actually protects a
   child. A `quiz` with no correct item, or a `tap` with no items, leaves Next
   live instead of trapping the child on the page.

The rules the form enforces:

1. A `quiz` step has at least two items and exactly one with `isCorrect`.
2. A `tap` step has at least one item.
3. A `sum` step has items in group 1 and in group 2.
4. An `intro` step has no items.
5. Every item has a `glyph` or an `image_url`.

Rule 3's upper bound *is* expressible per row, so the database holds it: a check
constraint pins `group_index` to 1 or 2.

### 6.4 Why not reuse `questions` and `options`

A `question` belongs to a `test`, and a test is graded on the server and writes
a `test_attempts` row. A lesson quiz is play. It is graded on the device, it
records no attempt, and it carries a glyph and two languages. Bending the test
tables to hold both would make every test query check which sort of row it read.

### 6.5 Migration

`npm run db:generate`, then `npm run db:migrate`. The target is the local
Postgres on port 5433. `scripts/seed-data.ts` clears both new tables in its
reset transaction, in child-first order.

---

## 7. API

### 7.1 Changed route

`GET /api/student/topics/:id` gains one field.

```ts
{
  id, chapterId, title, explanation, videoUrl, estimatedDuration, order,
  images: TopicImage[],
  activities: TopicActivity[],
  steps: LessonStep[],          // new, ordered, [] for every topic today
}
```

```ts
interface LessonStepItem {
  id: string;
  glyph: string | null;
  imageUrl: string | null;
  labelEn: string;
  labelMr: string | null;
  groupIndex: number;
  isCorrect: boolean;
  order: number;
}

interface LessonStep {
  id: string;
  kind: 'intro' | 'tap' | 'sum' | 'quiz';
  promptEn: string;  promptMr: string | null;
  hintEn: string | null;   hintMr: string | null;
  answerEn: string | null; answerMr: string | null;
  glyph: string | null;
  imageUrl: string | null;
  order: number;
  items: LessonStepItem[];
}
```

`GET /api/admin/topics/:id` returns the same field, so the admin preview matches
what a student sees.

### 7.2 `isCorrect` is sent to the student

This breaks the rule the test endpoint follows, so it is written down.

A test is an assessment. Its score is stored and it appears in analytics, so the
answer must stay on the server. A lesson quiz stores nothing. It exists so a
six-year-old touches a picture and sees confetti in the same frame. A network
round trip for each touch would make the reward late and would fail on a weak
connection in a classroom.

The cost of a child reading the answer out of the API response is zero.

### 7.3 New admin routes

Two resources, each with the same five routes every other resource has, built
from the same generic controller, service and repository base classes:

```
GET    /api/lesson-steps        POST   /api/lesson-steps
GET    /api/lesson-steps/:id    PATCH  /api/lesson-steps/:id
DELETE /api/lesson-steps/:id

GET    /api/lesson-step-items        POST   /api/lesson-step-items
GET    /api/lesson-step-items/:id    PATCH  /api/lesson-step-items/:id
DELETE /api/lesson-step-items/:id
```

Both are behind `authorizeRoles(ROLES.ADMIN)`. The client sends `order`, taken
from the row's position in the form. This is what `activities` and
`topic_images` already do — `nextOrder()` is used by `topics` and `chapters`,
not by these child lists.

### 7.4 No new completion route

A step is not a completion. The topic is. `POST /api/student/topics/:id/complete`
already runs when the child reaches the last page, and the last page is now
usually a `quiz`. Nothing changes.

---

## 8. The lesson screen

### 8.1 Page order

`app/topic/[id].tsx` gains one page kind:

```ts
| { kind: 'step'; step: LessonStep }
```

The rule for building the list:

- **A topic with steps** plays: video (if any) → steps → actions (if any).
  The explanation is **not** paged.
- **A topic with no steps** plays exactly what it plays today. This is every
  topic in the database at the moment.

The explanation column stays. It is `notNull`, it still describes the topic for
an adult, and a topic can drop its steps later and go back to pages. The admin
form states this rule in plain words above the step list, so nobody has to
discover it.

### 8.2 Next is gated

Today Next is always live. A step may hold it:

| Kind | Next is live when |
|---|---|
| `intro` | Always |
| `tap` | The child has touched every item |
| `sum` | The child has touched every item |
| `quiz` | The child has found the correct choice |

A held Next is dimmed, not hidden. It keeps its place, so the layout never jumps.
Back is never held. A child must always be able to leave.

### 8.3 New components — `expo-app/components/lesson/`

| File | Purpose |
|---|---|
| `lesson-step.tsx` | Reads `kind` and renders one of the four. Holds the mode chip, the prompt, the hint and the speaker. |
| `intro-step.tsx` | The large glyph or picture, with a slow breathing scale. |
| `tap-step.tsx` | The item row and the answer card. |
| `sum-step.tsx` | Two groups, the operators, the basket and the equation. |
| `quiz-step.tsx` | The choice row, the celebration and the retry line. |
| `tappable-object.tsx` | One item. Grows on touch, gives a haptic tap, says its label. Used by all three interactive kinds. |
| `mode-chip.tsx` | The Listen / See / Touch / Understand / Practice badge. |
| `language-toggle.tsx` | English and Marathi. |

`tappable-object.tsx` is where the play lives. The other three files place it.

### 8.4 Reuse

- `PressableScale` gives the press and the haptic. It does not change.
- `Appear` gives every mount animation. `AGENTS.md` forbids Reanimated
  `entering=`.
- `Button`, `Icon`, `Screen`, `ScreenHeader` and `ProgressBar` do not change.
- The celebration reuses `components/celebration/`. No new art.
- `accentAt(position)` gives each step its colour, so two steps in a row never
  share one.

---

## 9. Two languages

### 9.1 The preference

`expo-app/lib/lesson-language.ts` holds one value: `'en'` or `'mr'`. It is
stored with `expo-secure-store` on a device and `localStorage` on the web, as
`lib/activity-progress.ts` already does. The default is `'en'`.

A small `useLessonLanguage()` hook reads it and writes it. Only lesson screens
use it. No other screen changes.

### 9.2 The toggle

`language-toggle.tsx` sits in the lesson footer beside the speaker. It shows
`EN` and `मराठी`. A change re-renders the step and stops any speech in progress.

A step with no `_mr` text falls back to its `_en` text. It never shows a blank.
The toggle is still live, because the *voice* changes even when the text does
not.

### 9.3 The voice — `expo-app/lib/speak.ts`

One new module. Every lesson call site uses it. `SpeakButton` is rewritten to
call it and gains an optional `language` prop; its current callers pass nothing
and keep `en-IN`.

```ts
speak(text: string, language: 'en' | 'mr'): Promise<void>
```

It does three things:

1. **Recorded audio first.** If a recording exists for the phrase, it plays it.
   Today nothing exists, so this branch is a lookup that returns null. It is the
   seam the client's later recordings drop into. It costs one `if`.
2. **Voice resolution.** `Speech.getAvailableVoicesAsync()` is read once and
   cached. For `'mr'` it tries `mr-IN`, then `mr`, then `hi-IN`. Marathi is
   written in Devanagari, and a Hindi voice reads Devanagari intelligibly. For
   `'en'` it uses `en-IN`.
3. **Silence, not a crash.** If no voice matches, the call resolves and nothing
   is said. The text stays on the screen.

**This is a real risk.** Many Android devices ship no Marathi voice. The
fallback makes Marathi usable on those devices instead of silent. Verify it on a
real Android device before the client sees it, and report which voice answered.

---

## 10. Admin authoring

### 10.1 The step list

`admin-app/app/edit-topic.tsx` gains one panel, "Interactive steps", under
Activities. It lists the topic's steps in order: the kind, the English prompt,
and an item count. It has Add, edit and delete. It carries one line of help text:

> When a topic has interactive steps, the app plays the steps instead of the
> explanation pages.

The panel is a list and three buttons. The form is a separate screen, exactly as
questions work today.

### 10.2 The step form — `admin-app/app/edit-lesson-step.tsx`

Route: `/edit-lesson-step?topicId=…` to create, `?id=…` to edit. Modelled on
`app/edit-question.tsx`.

Fields:

1. **Kind** — a `Segmented` with the four kinds. Changing it shows and hides the
   fields below, and warns before it drops items that the new kind cannot hold.
2. **Prompt** — English required, Marathi optional.
3. **Hint** — both optional.
4. **Answer line** — both optional. Hidden for `intro`.
5. **Picture** — a glyph field and an image upload. `intro` uses one of them.
6. **Items** — hidden for `intro`. Each row has a glyph field, an image upload,
   English label, Marathi label, and:
   - a group selector (1 or 2) when the kind is `sum`,
   - a correct-answer radio when the kind is `quiz`.

Items save with the same diff the form already uses for options and images:
compare against the server list, then create, update and delete each difference.

Validation runs in the form. §6.3 says why it cannot run in the service, and
what protects the child instead.

### 10.3 Upload

The glyph field covers almost every case and costs nothing. The image upload
reuses `api.uploadMedia()` and Cloudinary, exactly as topic images do. Deleting
a step or an item cleans its Cloudinary asset through
`media-cleanup.service.ts`, which already walks a topic's children.

---

## 11. Seed content

`scripts/seed-content/types.ts` gains two types and one helper.

```ts
export type SeedStepItem = {
  glyph?: string;
  labelEn: string;
  labelMr?: string;
  group?: 1 | 2;      // sum only
  correct?: boolean;  // quiz only
};

export type SeedStep = {
  kind: 'intro' | 'tap' | 'sum' | 'quiz';
  promptEn: string;   promptMr?: string;
  hintEn?: string;    hintMr?: string;
  answerEn?: string;  answerMr?: string;
  glyph?: string;
  items?: SeedStepItem[];
};
```

`SeedTopic` gains `steps?: SeedStep[]`. `scripts/seed-data.ts` inserts them,
child-last, with order taken from array position — the same way it already
inserts images, activities, questions and options.

### 11.1 Where Number 1 goes

**The client's numbering and the seed's numbering do not match.** The mockup
shows Maths → Unit 1 "Numbers Up to 10" → Topic 1 "Number 1". In
`scripts/seed-content/class-1/mathematics.ts`, Unit 1 is "My Village", about
position words. Unit 2 is "Counting Numbers".

So **Number 1 becomes the first topic of "Counting Numbers"**. Renumbering the
Maths chapters to match the mockup would move every other chapter's `order`, and
`order` is unique per subject. The gain would be a label. The cost would be a
migration of real content.

Report this to the client as a naming difference, not as a missing screen.

### 11.2 The topic

Title: **Number 1**. Four steps, which are mockup screens 6 to 10:

| # | Kind | Content |
|---|---|---|
| 1 | `intro` | Glyph `1`. "This is Number 1." / "हा अंक एक आहे." |
| 2 | `tap` | One 🍎. "Let's count together!" / "Tap on the apple." Answer: "One apple." / "एक सफरचंद." |
| 3 | `sum` | 🍎 in group 1, 🍎 in group 2. Answer: "One plus one equals two." / "एक अधिक एक बरोबर दोन." |
| 4 | `quiz` | "🍎 + 🍎 = ?" Choices `1 2 3 4`, `2` correct. Answer: "Correct! One plus one equals two." |

The Marathi lines come from the client's requirement note word for word. Do not
paraphrase them. A speaker of Marathi should confirm them before release.

### 11.3 Authoring it by hand as well

After the seed runs, create the same four steps once through `admin-app` on a
throwaway topic, then delete it. This proves the forms, the validation, the
upload and the diff-save all work. It is a check, not a deliverable. Report what
broke.

---

## 12. Design system

`expo-app/docs/DESIGN_SYSTEM.md` gains section 6.18, "Interactive lesson steps",
in the same commit as the code, as `TEMP-UI-MIGRATION-WORKFLOW.md` §8 requires.

It records:

- The step surface: a rounded card in `accentSurface(accent, scheme)`.
- The tappable object: 88pt, or 64pt when a row holds more than four. It grows
  to 1.12 on touch and sits at 45% opacity while it is untouched.
- The mode chip: a pill, `surface` fill, `caption` size.
- The rule that a wrong answer never uses `danger`. It shakes and it says
  "Let's try again!"

New tokens: none expected. `success`, `star`, `warning`, `surface` and the six
accents already cover every colour in the mockup. If a value is genuinely
missing, add it to `constants/theme.ts` and to §6.18 in the same commit. Never
write a hex in a screen.

New sizes in `Sizes`: `tapObject: 88`, `tapObjectSmall: 64`.

**There is no Figma file.** The client sent a rendered mockup, not a source.
`TEMP-UI-MIGRATION-WORKFLOW.md` §3 says to measure the mockup. Measure the
`ChatGPT_Image` file for the step-card gutter and the object row spacing, and
write the numbers into §6.18. Do not guess them.

---

## 13. Accessibility

- A tappable object is 88pt, or 64pt when a row holds more than four of them.
  The floor is 44, so both sizes clear it.
- Every object is a `button` with a label that names it and its state, for
  example "Apple, not yet touched".
- The mode chip is decoration. It is `accessibilityElementsHidden`.
- The language toggle is a `radiogroup` of two.
- `useReducedMotion()` parks the breathing intro glyph, the basket animation and
  the celebration, as `celebration-scene.tsx` already does.
- A wrong answer is announced as "Let's try again", never as an error.

---

## 14. Platform rules this design must not break

From `AGENTS.md` and `DESIGN_SYSTEM.md`:

1. One scroller for each screen. Steps draw plain views. No `FlatList`.
2. No Reanimated `entering=`. Use `<Appear>` and shared values.
3. Every rounded view with a background needs `overflow: 'hidden'` on Android.
4. Set `needsOffscreenAlphaCompositing` on any view that fades over a shadow.
5. No hardcoded hex. Read every colour through `useThemeColor`.
6. Set `fontFamily` from `Fonts`. Never set `fontWeight`.
7. Both colour schemes must work.

---

## 15. Files

**backend**

| File | Change |
|---|---|
| `src/db/schema/lesson-steps.ts` | New |
| `src/db/schema/lesson-step-items.ts` | New |
| `src/db/schema/index.ts`, `src/db/relations.ts` | Export and relate |
| `src/db/migrations/` | Generated |
| `src/{routes,controllers,services,repositories}/lesson-step*` | New, generic CRUD |
| `src/routes/index.ts` | Mount both |
| `src/services/student.service.ts`, `src/repositories/student.repository.ts` | `steps` on the topic reply |
| `src/services/media-cleanup.service.ts` | Collect step and item images |
| `src/repositories/topic.repository.ts` | Cascade the soft delete to steps and items |
| `scripts/seed-content/types.ts`, `scripts/seed-content/class-1/mathematics.ts` | Types and the Number 1 topic |
| `scripts/seed-data.ts` | Insert and reset the two tables |

**admin-app**

| File | Change |
|---|---|
| `app/edit-lesson-step.tsx` | New |
| `app/edit-topic.tsx` | The steps panel |
| `lib/api.ts`, `lib/types.ts` | CRUD calls for steps and items, and two types |

**expo-app**

| File | Change |
|---|---|
| `components/lesson/*` | Eight new files, §8.3 |
| `lib/speak.ts`, `lib/lesson-language.ts` | New |
| `components/ui/speak-button.tsx` | Calls `speak()`, takes a language |
| `app/topic/[id].tsx` | One page kind, the Next gate, the toggle |
| `lib/types.ts` | `LessonStep`, `LessonStepItem`, `steps` on `TopicDetail` |
| `constants/theme.ts` | Two sizes |
| `docs/DESIGN_SYSTEM.md` | Section 6.18 |

---

## 16. Out of scope

- The song lesson, the animal cards and the fruit cards. The four kinds already
  cover them. They are content, and they come after this topic is proven.
- Swipe to walk, and any other gesture. The app uses no gesture handler today.
- A third language.
- Recorded audio files. The seam exists. The recordings do not.
- Re-ordering steps in the admin. No list in this admin can be re-ordered. This
  one matches.
- Any change to the shell screens or the branding.
- Any change to tests, analytics or `content_progress`.

---

## 17. Verification

The user's rule: write no unnecessary tests. So the check is:

1. `npm run typecheck` in `backend`.
2. `npx tsc --noEmit` and `npx expo lint` in `expo-app`.
3. `npx tsc --noEmit` in `admin-app`.
4. `npm run db:generate` and `npm run db:migrate` against the local Postgres on
   port 5433, then `npm run seed`.
5. Open the app. Walk Class 1 → Mathematics → Counting Numbers → Number 1 from
   the intro to the quiz, in English and then in Marathi.
6. Open `admin-app`. Build the same four steps by hand on a throwaway topic.
7. Report which Marathi voice answered on the test device, or that none did.

Steps 5 to 7 need a device and a running database. State plainly which of them
ran and which did not. Do not report a screen as working if nobody saw it.
