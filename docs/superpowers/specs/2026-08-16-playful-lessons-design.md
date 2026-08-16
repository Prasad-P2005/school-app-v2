# Playful Lessons — Design Spec

Date: 2026-08-16
Status: agreed in brainstorming. Not built yet.

Written in Simplified Technical English. Short sentences. Active voice. One
meaning for each word. See §4 for the words this spec uses.

---

## 1. Goal

A Class 1 child is about six years old. Most cannot read the interface yet.
Today both screens ask the child to read. This spec makes both screens work
through pictures, order, sound and touch.

Two problems drive the work.

1. The chapter screen shows three lists. Every row looks the same. Only a small
   line icon separates a lesson from a test.
2. The lesson screen shows the whole explanation at once, inside a WebView.

---

## 2. Current state (as-built)

### 2.1 Chapter screen — `expo-app/app/chapter/[id].tsx`

The body has five parts:

1. `ScreenHeader` with the chapter title in the chapter colour, and `UnitStar`
   on the right (`:48-53`).
2. The chapter description as one grey paragraph, 14pt, `muted` (`:56-58`).
3. `CollapsibleSection` "Topics" holding one `TopicAccordionItem` per topic
   (`:60-77`).
4. `CollapsibleSection` "Tests" holding one `ItemRow` per test (`:79-94`).
5. `CollapsibleSection` "Practice" holding one `ItemRow` per practice (`:96-110`).

`ItemRow` (`:133-168`) draws a 36pt grey tile, an 18pt line icon, a 14pt title,
a 12pt meta line and a chevron. `TopicAccordionItem` draws the same shape. A tap
opens the row and shows two more text rows, "Explanation" and "Video". A second
tap then opens the lesson screen.

### 2.2 Lesson screen — `expo-app/app/topic/[id].tsx`

- Two pills, "Explanation" and "Watch video". They appear only when the topic
  has a video (`:121-136`).
- The explanation goes to `RichContent`, a WebView that renders Markdown and
  LaTeX (`:156-157`).
- Then the topic images (`:159-176`).
- Then `ActivityChecklist` (`:178-180`, `:228-336`). The child ticks each
  activity. Ticks are saved on the device by `lib/activity-progress.ts`.

`ACTIVITY_GLYPHS` (`:198-206`) already maps an activity verb to an emoji. Its
comment states the reason: "six-year-olds read the picture before the word".
This spec extends that idea to the chapter screen.

### 2.3 Backend

- No table stores progress. Two append-only logs exist: `topic_views` and
  `test_attempts`.
- `GET /api/student/chapters/:id` returns the chapter, its topics, its tests and
  its practices. It returns no progress.
- A topic carries one video field. There is no audio field.
- A practice is a title and a free-text `instructions` column. It has no steps.
- A test holds questions and options. Tests belong to a chapter, not to a topic.

### 2.4 Design system

`expo-app/docs/DESIGN_SYSTEM.md` describes a plum design. It is flat. Buttons
and fields use `Radius.sm` (8). Shadows are for dialogs only. The signed-in app
uses a 16pt gutter.

The doc already holds two exceptions. Section 6.12 (celebration) and section
6.13 (intro) break the flat rules on purpose.

There are no Figma mockups for the chapter screen or the lesson screen. The
"measure the mockup" rule in `TEMP-UI-MIGRATION-WORKFLOW.md` §3 cannot apply
here. This design is built from tokens instead.

---

## 3. Decisions (locked during brainstorming)

| Decision | Choice | Reason |
|---|---|---|
| Scope | Re-layout plus server-side progress | Node state must be true. A view is not a completion. |
| New activity types | Not now | Drag, match and topic quizzes need new tables, new API and new seeds. |
| Read aloud | `expo-speech` (device text-to-speech) | Official Expo module. Works offline. Needs no recording and no storage. |
| Chapter layout | A straight path with a title beside each node | Long titles stay readable. The screen still reads as a journey. |
| Lesson rendering | Keep the `RichContent` WebView | Smallest change. No rendering risk. |
| Locking | Never lock | A child often repeats a lesson, or follows the teacher. A lock becomes a dead end. |
| Theme | Duolingo-style play | Agreed with the user. §5 keeps it inside the design system. |

---

## 4. Terms

This spec uses one word for one thing.

| Word | Meaning |
|---|---|
| chapter screen | The screen that lists what is inside one chapter. The API calls this a chapter. The design doc calls it a unit. |
| lesson screen | The screen that shows one topic. |
| node | One circle on the path. |
| page | One part of an explanation. The child sees one page at a time. |
| card | The summary box at the top of the chapter screen. |
| item | A topic, a practice or a test. Each item becomes one node. |

---

## 5. Design system change — new section 6.17

`DESIGN_SYSTEM.md` gains section 6.17, "Learning surfaces". It lands in the same
commit as the code, as `TEMP-UI-MIGRATION-WORKFLOW.md` §8 requires.

The section states the rule: the chapter screen and the lesson screen are play
surfaces. They are round, solid and colourful. Every other screen stays flat and
plum. Forms, sign-in and onboarding do not change.

### 5.1 The node

| Part | Value |
|---|---|
| Shape | A circle with a solid bottom lip 4pt deep |
| Size, done or later | 72pt |
| Size, next | 88pt |
| Press | The circle moves down onto the lip by `Sizes.pathNodeLip`, then returns |
| Picture | An emoji, 30pt on a 72pt node, 36pt on an 88pt node |

The press is built inside `path-node.tsx`. It uses Reanimated shared values, as
the rest of this codebase does. `PressableScale` does not change. About 20 files
use it, and none of them want this press.

### 5.2 Node states

| State | Circle | Lip | Picture | Label under the title |
|---|---|---|---|---|
| Done | Chapter accent, solid | Accent, darker | Emoji, plus a `success` ✓ badge and a `star` badge | "done" |
| Next | Chapter accent, solid, 88pt, slow breathing ring | Accent, darker | Emoji | "Start here!" |
| Later | `surface` fill, 1pt dashed `border` | None | Emoji at 45% opacity | "later" |

The breathing ring uses `withRepeat`. `useReducedMotion()` parks it, as
`celebration-scene.tsx` does.

### 5.3 The path line

A 4pt vertical line joins the nodes. The line above a done node takes the
chapter accent. Every other part of the line takes `border`.

### 5.4 New token

One new colour token only: `star`.

| Token | Light | Dark |
|---|---|---|
| `star` | `#f6c218` | `#fbbf24` |

Every other colour reuses a token that exists: `success` for done, `accentFor()`
for the chapter colour, `surface` for a later node, `border` for the path ahead.
The doc forbids a new token for a value close to an existing one.

### 5.5 New sizes

```ts
pathNode: 72,
pathNodeNext: 88,
pathNodeLip: 4,
pathLine: 4,
```

All node sizes are above `MIN_TOUCH_TARGET` (44).

---

## 6. Chapter screen

`app/chapter/[id].tsx` keeps its header, its data hook and its error states. The
body (`:55-117`) is replaced.

### 6.1 Layout

1. **`ScreenHeader`** — no change.
2. **Card** — background from `accentSurface(accent, scheme)`, which exists. It
   holds the chapter title, a `ProgressBar`, the text "3 of 8 done", and a 🔊
   button. The button reads the chapter title and description aloud.
3. **Path** — one ordered list of nodes.
4. **Chapter complete** — see §6.4.

The description paragraph is removed from the body. Its text moves into the
card, clamped to two lines. The 🔊 button reads the full text.

### 6.2 Node order and pictures

Order: topics by `order`, then practices, then tests. This is the order a child
should follow. It matches the order the three old sections used.

| Item | Picture |
|---|---|
| Topic without a video | 📖 |
| Topic with a video | 🎬 |
| Practice | ✏️ |
| Test | 🏆 |

A topic that has a video also carries a small ▶ badge in the corner. The child
still lands on the lesson screen, where the video pill already exists.

### 6.3 Node state rules

- Done: the item is complete. See §9.
- Next: the first item that is not complete.
- Later: every item after the next one.

No node is locked. Every node opens on a tap. A tap goes straight to the item.
The old two-tap accordion is gone.

### 6.4 Chapter complete

When every item is done, the path ends with the `MascotRobot` component and the
celebration treatment. Both already exist under `components/celebration/`. No
new art is needed.

### 6.5 Deleted components

`CollapsibleSection` and `TopicAccordionItem` are used by `app/chapter/[id].tsx`
and by nothing else. Both files are deleted. Section 10 of `DESIGN_SYSTEM.md`
sets this rule: delete a component when something replaces it.

Note: `admin-app` has its own `topic-accordion-item.tsx`. It is a different file
and does not change.

---

## 7. Lesson screen

### 7.1 Pages

The explanation splits into pages on every `##` heading.

Rules:
- Text before the first `##` joins page 1.
- A `###` heading does not split a page. The seed content puts `###` inside a
  section, and it must stay there.
- An explanation with no `##` heading becomes one page. This is what happens
  today.

The seed content gives 2 to 3 pages for each Class 1 lesson.

### 7.2 Page controls

- One `RichContent` renders the current page. The component does not change.
- A row of dots shows the page count and the current page.
- A large **Next** button moves the child on.
- A 🔊 button reads the current page aloud.
- The last page shows **"I finished!"** instead of Next.

"I finished!" records the completion (§10), then returns to the chapter screen.
The node for that topic then shows done, and the next node moves forward.

### 7.3 Activities

`ActivityChecklist` becomes a sequence. The child sees one activity at a time.
A tick gives a haptic tap through `expo-haptics` and a short celebration, then
opens the next activity. A done list still shows every activity, ticked.

Ticks stay on the device, in `lib/activity-progress.ts`. This does not change.

### 7.4 What does not change

The video pill, `TopicVideoPlayer`, the topic images, and `recordTopicView`.

### 7.5 The one-scroller rule

The screen keeps one scroller. A page holds less content than the whole
explanation, so the WebView gets shorter, not nested. The Android
`pointerEvents` workaround in `rich-content.tsx` stays as it is.

---

## 8. Read aloud

Install with `npx expo install expo-speech`. It is an official Expo module. It
needs no config plugin.

`AGENTS.md` requires the exact SDK 54 docs before any code. Read
`https://docs.expo.dev/versions/v54.0.0/sdk/speech/` first.

### 8.1 New file — `lib/markdown-text.ts`

It turns Markdown into text for speech.

| Markdown | Speech |
|---|---|
| `## Let us sing` | "Let us sing" |
| `> See me skip\` | "See me skip" |
| `- item` and `1. item` | "item" |
| `**bold**`, `*italic*` | The plain word |
| `\_\_\_` (an escaped blank) | "blank" |
| A link | The link text only |

The escaped-blank rule matters. `english-unit-1.ts` writes fill-in-the-blank
exercises as `\_\_\_`. Read aloud, a run of underscores must become one word.

### 8.2 New component — `speak-button.tsx`

It calls `Speech.speak(text, { language: 'en-IN', rate: 0.85 })`.

It stops the speech when:
- the page changes,
- the screen loses focus,
- the screen closes.

The button shows a play state and a stop state. It carries an
`accessibilityLabel`.

---

## 9. Data model changes

One new table: `content_progress`. It follows the style of this schema — real
foreign keys, real checks.

```ts
export const contentProgress = pgTable('content_progress', {
  id: uuid('id').primaryKey(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  topicId: uuid('topic_id').references(() => topics.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  practiceId: uuid('practice_id').references(() => practices.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  testId: uuid('test_id').references(() => tests.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  completedAt: timestamp('completed_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('content_progress_user_id_idx').on(table.userId),
  uniqueIndex('content_progress_user_topic_unique_idx').on(table.userId, table.topicId),
  uniqueIndex('content_progress_user_practice_unique_idx').on(table.userId, table.practiceId),
  uniqueIndex('content_progress_user_test_unique_idx').on(table.userId, table.testId),
  check(
    'content_progress_exactly_one_item_check',
    sql`(CASE WHEN ${table.topicId} IS NULL THEN 0 ELSE 1 END
       + CASE WHEN ${table.practiceId} IS NULL THEN 0 ELSE 1 END
       + CASE WHEN ${table.testId} IS NULL THEN 0 ELSE 1 END) = 1`,
  ),
]);
```

Notes:
- `userId` is `text`, because Better Auth writes `user.id` as text.
- Postgres treats two NULLs as different. A unique index on
  (`userId`, `topicId`) therefore allows many rows whose `topicId` is NULL. This
  is correct here.
- The table has no `softDelete` and no `timestamps`. A completion is a fact and
  is never updated. `topic_views` uses the same shape, with `viewedAt` alone.
- A repeated call writes nothing, through `onConflictDoNothing`.

A finished test still comes from `test_attempts`. The `testId` column exists so
one query can read every completion, but the service treats an attempt as the
truth for a test. It does not write a test row twice.

Migration: `npm run db:generate`, then `npm run db:migrate`. The target is the
local Postgres on port 5433.

---

## 10. API changes

### 10.1 New routes

Both sit in `student.routes.ts` behind `requireAuth` and `requireVerified`.

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/student/topics/:id/complete` | none | `{ completed: true }` |
| POST | `/api/student/practices/:id/complete` | none | `{ completed: true }` |

Both are safe to repeat. Both return 404 when the item does not exist.

### 10.2 Changed route

`GET /api/student/chapters/:id` gains progress.

```ts
{
  id, subjectId, title, description, order,
  progress: { done: 3, total: 8 },
  topics:    [{ id, title, order, estimatedDuration, hasVideo, completed }],
  tests:     [{ id, title, completed }],
  practices: [{ id, title, completed }],
}
```

`hasVideo` is new. Today the chapter screen fetches the whole topic just to know
whether a video exists (`topic-accordion-item.tsx:42-48`). That is one extra
request for each expanded topic. The chapter query already reads the topic row,
so the server can answer this for free.

`completed` reads `content_progress` for topics and practices, and
`test_attempts` for tests.

### 10.3 One knock-on change

`getChapterDetail` now needs the user, because progress belongs to a student.
The admin preview endpoint called the same service function and has no student
to report on.

So the shared read moves into a private `loadChapterContent`, and the admin
route calls a new `getAdminChapterDetail`, which returns the chapter with no
progress. An admin gets no invented completion figures, and the student path
keeps one source of truth.

---

## 11. Seeds

`admin-app` cannot author any of this. The seed is the only way to see it.

Requirements:

- One Class 1 chapter must have a practice and a test, so the path shows all
  four pictures.
- Several topics must start complete for the dev student, so done, next and
  later all appear on one screen.

**As built, this differs from the plan above.** Two findings changed it.

1. `scripts/seed-content/` needed no change. Class 1 → English → Unit 1 already
   has a test, a practice, one topic with a video and nine without. Every
   `SeedChapter` already requires a test and a practice.
2. The completions live in `scripts/seed-analytics.ts`, not `seed-data.ts`.
   `seed-data.ts` deletes `studentProfiles` and never recreates them, so a query
   for the dev student inside its transaction always returns nothing.
   `seed-analytics.ts` already runs after onboarding and already seeds per-user
   rows, so it is the only correct home. It marks the first three topics of the
   first chapter of the first subject complete, chosen by `order` rather than by
   title so a content reword does not break it.

`seed-data.ts` still clears `content_progress` in its reset transaction.

---

## 12. Accessibility

- Every node is a `button`. Its `accessibilityLabel` names the item and its
  state, for example "Counting to 5, lesson, done".
- Every node is above the 44pt floor. No hit-slop is needed.
- The 🔊 button carries a label and a state.
- The Next button carries a label that names the page, for example
  "Next, page 2 of 3".
- `useReducedMotion()` parks the breathing ring and the celebration.

---

## 13. Platform rules this design must not break

From `AGENTS.md` and `DESIGN_SYSTEM.md`:

1. One scroller for each screen. The path draws plain views with `.map`. No
   `FlatList`.
2. No Reanimated `entering=`. Use `<Appear>` for mount animation. Use shared
   values for everything else.
3. Every rounded view that shows a background needs `overflow: 'hidden'` on
   Android.
4. No hardcoded hex. Read every colour through `useThemeColor`.
5. Set `fontFamily` from `Fonts`. Never set `fontWeight`.
6. Both schemes must work. `onTint` is dark plum in dark mode.

---

## 14. Files

**expo-app**

| File | Change |
|---|---|
| `app/chapter/[id].tsx` | Rewrite the body |
| `app/topic/[id].tsx` | Add pages, the speak button and the finish button |
| `components/ui/path-node.tsx` | New |
| `components/ui/chapter-progress-card.tsx` | New |
| `components/ui/speak-button.tsx` | New |
| `lib/markdown-text.ts` | New |
| `lib/api.ts`, `lib/types.ts` | New calls and new fields |
| `constants/theme.ts` | `star` token, path sizes |
| `docs/DESIGN_SYSTEM.md` | New section 6.17 |
| `components/ui/collapsible-section.tsx` | Delete |
| `components/ui/topic-accordion-item.tsx` | Delete |
| `package.json` | `expo-speech` |

**backend**

| File | Change |
|---|---|
| `src/db/schema/content-progress.ts` | New |
| `src/db/schema/index.ts` | Export it |
| `src/db/migrations/` | Generated |
| `src/repositories/student.repository.ts` | Completion reads and writes, `hasVideo` |
| `src/services/student.service.ts` | Progress in the chapter reply |
| `src/controllers/student.controller.ts` | Two new handlers |
| `src/routes/student.routes.ts` | Two new routes |
| `scripts/seed-content/`, `scripts/seed-data.ts` | Seed the states |

---

## 15. Out of scope

- New activity types: drag, match, fill-in, and a quiz inside a topic.
- Admin authoring for anything in this spec.
- A second language for lesson content.
- Recorded voice. Device text-to-speech only.
- Per-subject or per-class progress screens. Only the chapter screen changes.

---

## 16. Testing

The user's rule: write no unnecessary tests.

So the check is:

1. `npx tsc --noEmit` in `expo-app`
2. `npx expo lint` in `expo-app`
3. `npm run typecheck` in `backend`
4. `npm run seed` against the local database, then open the app and walk one
   chapter from first node to celebration

**The one proposed test was not written.** The plan was a single check: complete
a topic twice, then assert one row and `done: 1`.

All seven existing Vitest files run without a database. None import `db`.
`app.test.ts` states that its assertions "hold with no database". There is no
test transaction helper, no fixture loader, and no way to point Vitest at the
local Postgres.

Writing this test therefore means building a database test harness first. That
is a larger piece of work than the test, and it was not agreed. So the
completion endpoint has no automated cover. This is a known gap, not an
oversight.

Not verified by any of the above: how the screens look on a real device. That
needs a device.

---

## 17. Follow-ups this spec does not close

1. **Practice has no structure.** A practice is still a title and a text blob.
   The path gives it a node and a done state. It does not make the practice
   itself interactive.
2. **Tests belong to a chapter, not a topic.** A short check after each lesson
   would need a new link between a topic and a test.
3. **LaTeX in Class 1 content.** `RichContent` renders LaTeX. Class 1 content
   does not need it. This spec keeps the renderer as it is and does not act on
   this.
4. **Language.** Subjects carry a local name on the home screen. Lesson content
   is English only.
