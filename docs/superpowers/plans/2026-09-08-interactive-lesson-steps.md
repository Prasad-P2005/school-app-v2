# Interactive Lesson Steps Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a Class 1 child finish a lesson without reading — a number that speaks, an apple that says its name in English and Marathi when touched, an addition that shows itself before it states itself, and a practice question that never shows a red cross.

**Architecture:** Two new relational tables (`lesson_steps`, `lesson_step_items`) hang off `topics` and are authored in `admin-app`. `GET /api/student/topics/:id` gains a `steps` array. The existing paged lesson screen gains one page kind, so a topic with steps plays its steps and a topic without steps behaves exactly as it does today. Bilingual content is paired `_en`/`_mr` columns, and one `speak()` module resolves the voice.

**Tech Stack:** Express 5 + Drizzle ORM + Postgres 16 on port 5433 (backend); Expo SDK 54 + Expo Router 6 + Reanimated 4 + `expo-speech` (both apps).

**Spec:** `docs/superpowers/specs/2026-09-08-interactive-lesson-steps-design.md`

## Global Constraints

- **Paths** are relative to `backend/`, `admin-app/` or `expo-app/` as each task states.
- **Backend imports carry the `.js` extension** on relative paths (ESM, `"type": "module"`): `import { topics } from './topics.js'`.
- **App imports use the `@/` alias**: `import { Button } from '@/components/ui/button'`.
- **This codebase has no 422.** Validation failures throw `ValidationError` from `src/errors/app-error.ts` → HTTP 400. Not-found throws `NotFoundError` → 404.
- **`order` on a child list is client-supplied**, taken from the row's position in the form — the pattern `activities` and `topic_images` use. `nextOrder()` is for `topics` and `chapters`; do not call it here.
- **No cross-row validation in the service.** A step is created before its items exist, so a "exactly one correct" service check would reject every create. The admin form validates; the player degrades safely. Spec §6.3.
- **Android rules from `expo-app/AGENTS.md` are binding:** every rounded `View` showing a background needs `overflow: 'hidden'`; never use Reanimated `entering=` — use `<Appear>` or shared values; exactly one scroller per screen; set `needsOffscreenAlphaCompositing` on a view that fades over an elevation shadow.
- **Never set `fontWeight`.** Set `fontFamily` from `Fonts` (`Fonts.regular`, `Fonts.medium`, `Fonts.semibold`, `Fonts.bold`). Emoji `Text` carries **no** `fontFamily` — Poppins has no emoji coverage and naming it loses the colour glyph.
- **No hardcoded hex in a screen or component.** Read every colour through `useThemeColor`, `Accents`, `accentAt`, `accentSurface`.
- **The app is locked to light mode.** `hooks/use-color-scheme.ts` returns the literal `'light'`, so call it as `const scheme = useColorScheme();` with no `?? 'light'` fallback — the fallback is unreachable and lint flags it. Dark tokens must still be defined; they are simply not selected at runtime yet.
- **No new colour tokens are expected.** `success`, `star`, `warning`, `surface`, `border`, `muted`, `learnWash`, `learnEdge` and the six `Accents` cover the design. Add one only if a value is genuinely missing, and document it in `DESIGN_SYSTEM.md` §6.18 in the same commit.
- **No new npm dependencies.** `expo-speech`, `expo-haptics`, `expo-secure-store`, `react-native-reanimated` and `react-native-svg` are all installed in `expo-app`.
- **Write no tests.** The user's standing rule. Each task ends with the typecheck/lint gate below and a commit.
- **Marathi copy is the client's own wording, verbatim.** Do not paraphrase, do not "improve" it:
  - `हा अंक एक आहे.` — This is number one.
  - `एक सफरचंद.` — One apple.
  - `एक अधिक एक बरोबर दोन.` — One plus one equals two.
  - `सफरचंद` — Apple.
  - `पुन्हा प्रयत्न करूया!` — Let's try again!
- **A wrong answer never uses the `danger` token and never disables the choice.** It shakes and says "Let's try again!". The client wrote this rule twice.
- **No git commands.** The user has instructed that no git operations run during this work. Never `git add`, `git commit`, `git checkout`, `git stash` or `git branch`. Every change stays in the working tree; a task ends at its gate command.
- **Gate commands**, run from the named directory before any task is marked done:
  - `backend/`: `npm run typecheck`
  - `expo-app/`: `npx tsc --noEmit` then `npx expo lint`
  - `admin-app/`: `npx tsc --noEmit`

---

### Task 1: The two tables and the migration

**Files:**
- Create: `backend/src/db/schema/lesson-steps.ts`
- Create: `backend/src/db/schema/lesson-step-items.ts`
- Modify: `backend/src/db/schema/index.ts`
- Generated: `backend/src/db/migrations/0003_*.sql` + `meta/`

**Interfaces:**
- Consumes: nothing from earlier tasks.
- Produces: `lessonSteps` and `lessonStepItems` Drizzle tables, exported from `src/db/schema/index.js`. Every later backend task imports them from there.

- [ ] **Step 1: Create `src/db/schema/lesson-steps.ts`**

```ts
import { check, index, integer, pgTable, text, uniqueIndex, uuid, varchar } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { topics } from './topics.js';
import { softDelete, timestamps } from './shared.js';

/**
 * One interactive page of a lesson.
 *
 * A Class 1 child is about six and mostly cannot read the interface, so a step
 * carries a picture, a spoken prompt and something to touch — not a paragraph.
 * `kind` chooses which of the four screens the app draws; `lesson_step_items`
 * holds whatever is inside it.
 *
 * Every text column is paired `_en` / `_mr`. The client asked for two languages
 * for lesson content only, not for the whole interface, so this is two columns
 * rather than a translation framework. A null `_mr` falls back to `_en` in the
 * app — a step never shows a blank.
 */
export const lessonSteps = pgTable('lesson_steps', {
  id: uuid('id').primaryKey(),
  topicId: uuid('topic_id').notNull().references(() => topics.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  kind: varchar('kind', { length: 16 }).notNull(),
  promptEn: text('prompt_en').notNull(),
  promptMr: text('prompt_mr'),
  hintEn: text('hint_en'),
  hintMr: text('hint_mr'),
  /** Said and shown when the step resolves: "One plus one equals two." */
  answerEn: text('answer_en'),
  answerMr: text('answer_mr'),
  /** One emoji for the big picture on an `intro` step. */
  glyph: text('glyph'),
  imageUrl: text('image_url'),
  imagePublicId: text('image_public_id'),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('lesson_steps_topic_id_idx').on(table.topicId),
  uniqueIndex('lesson_steps_topic_id_order_unique_idx').on(table.topicId, table.order),
  check('lesson_steps_order_positive_check', sql`${table.order} > 0`),
  check('lesson_steps_kind_check', sql`${table.kind} in ('intro', 'tap', 'sum', 'quiz')`),
]);
```

- [ ] **Step 2: Create `src/db/schema/lesson-step-items.ts`**

```ts
import { boolean, check, index, integer, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { lessonSteps } from './lesson-steps.js';
import { softDelete, timestamps } from './shared.js';

/**
 * One thing inside a step: an apple to touch, a digit to choose, an addend.
 *
 * Deliberately ONE table for all three roles. A quiz choice is an item with
 * `isCorrect`; a `sum` addend is an item with `groupIndex`; a `tap` object is an
 * item with neither. Three tables would carry the same six columns and force
 * every read to ask which sort of row it holds.
 *
 * Not folded into `questions`/`options`: those belong to a `test`, are graded on
 * the server and write a `test_attempts` row. A lesson quiz is play — graded on
 * the device, recording nothing, carrying a glyph and two languages.
 */
export const lessonStepItems = pgTable('lesson_step_items', {
  id: uuid('id').primaryKey(),
  stepId: uuid('step_id').notNull().references(() => lessonSteps.id, { onDelete: 'cascade', onUpdate: 'cascade' }),
  glyph: text('glyph'),
  imageUrl: text('image_url'),
  imagePublicId: text('image_public_id'),
  labelEn: text('label_en').notNull(),
  labelMr: text('label_mr'),
  /** Which addend a `sum` step's item belongs to. Every other kind uses 1. */
  groupIndex: integer('group_index').notNull().default(1),
  /** Only a `quiz` step reads this. */
  isCorrect: boolean('is_correct').notNull().default(false),
  order: integer('order').notNull(),
  ...timestamps,
  ...softDelete,
}, (table) => [
  index('lesson_step_items_step_id_idx').on(table.stepId),
  uniqueIndex('lesson_step_items_step_id_order_unique_idx').on(table.stepId, table.order),
  check('lesson_step_items_order_positive_check', sql`${table.order} > 0`),
  // The one cross-row rule a single row CAN hold. The rest (at least two
  // choices, exactly one correct) live in the admin form — see spec §6.3.
  check('lesson_step_items_group_check', sql`${table.groupIndex} in (1, 2)`),
]);
```

- [ ] **Step 3: Export both from `src/db/schema/index.ts`**

Add these two lines directly after `export * from './activities.js';`:

```ts
export * from './lesson-steps.js';
export * from './lesson-step-items.js';
```

- [ ] **Step 4: Generate and apply the migration**

```bash
cd backend
npm run db:generate
npm run db:migrate
```

Expected: a new `src/db/migrations/0003_*.sql` creating both tables, and `db:migrate` reporting it applied. If `db:migrate` cannot reach the database, start it first — the local Postgres for this project listens on **port 5433**, not 5432.

- [ ] **Step 5: Typecheck**

```bash
cd backend && npm run typecheck
```

---

### Task 2: Admin CRUD for steps and items

**Files:**
- Create: `backend/src/validators/lesson-step.validator.ts`
- Create: `backend/src/validators/lesson-step-item.validator.ts`
- Create: `backend/src/repositories/lesson-step.repository.ts`
- Create: `backend/src/repositories/lesson-step-item.repository.ts`
- Create: `backend/src/services/lesson-step.service.ts`
- Create: `backend/src/services/lesson-step-item.service.ts`
- Create: `backend/src/controllers/lesson-step.controller.ts`
- Create: `backend/src/controllers/lesson-step-item.controller.ts`
- Create: `backend/src/routes/lesson-step.routes.ts`
- Create: `backend/src/routes/lesson-step-item.routes.ts`
- Modify: `backend/src/routes/index.ts`

**Interfaces:**
- Consumes: `lessonSteps`, `lessonStepItems` from Task 1.
- Produces: `/api/lesson-steps` and `/api/lesson-step-items`, each with the five-route CRUD shape. Task 8 calls them from `admin-app`.

- [ ] **Step 1: Create both validators**

`src/validators/lesson-step.validator.ts`:

```ts
import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

/** A short optional line of lesson copy, in either language. */
const line = z.string().trim().max(300).nullable().optional();

export const createLessonStepSchema = z.object({
  topicId: z.string().uuid(),
  kind: z.enum(['intro', 'tap', 'sum', 'quiz']),
  promptEn: z.string().trim().min(1).max(300),
  promptMr: line,
  hintEn: line,
  hintMr: line,
  answerEn: line,
  answerMr: line,
  // A couple of emoji at most. Long enough for a flag or a family sequence.
  glyph: z.string().trim().max(16).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  imagePublicId: z.string().trim().max(255).nullable().optional(),
  order: positiveOrder,
}).strict();

export const updateLessonStepSchema = createLessonStepSchema.partial();
```

`src/validators/lesson-step-item.validator.ts`:

```ts
import { z } from 'zod';
import { positiveOrder } from './common.validators.js';

export const createLessonStepItemSchema = z.object({
  stepId: z.string().uuid(),
  glyph: z.string().trim().max(16).nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
  imagePublicId: z.string().trim().max(255).nullable().optional(),
  labelEn: z.string().trim().min(1).max(120),
  labelMr: z.string().trim().max(120).nullable().optional(),
  // Only `sum` uses 2. The table holds the same bound as a check constraint.
  groupIndex: z.coerce.number().int().min(1).max(2).optional(),
  isCorrect: z.boolean().optional(),
  order: positiveOrder,
}).strict();

export const updateLessonStepItemSchema = createLessonStepItemSchema.partial();
```

- [ ] **Step 2: Create both repositories**

`src/repositories/lesson-step.repository.ts`:

```ts
import { lessonSteps } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const lessonStepRepository = new BaseRepository(
  lessonSteps,
  [lessonSteps.promptEn],
  { order: lessonSteps.order, createdAt: lessonSteps.createdAt },
);
```

`src/repositories/lesson-step-item.repository.ts`:

```ts
import { lessonStepItems } from '../db/schema/index.js';
import { BaseRepository } from './base.repository.js';

export const lessonStepItemRepository = new BaseRepository(
  lessonStepItems,
  [lessonStepItems.labelEn],
  { order: lessonStepItems.order, createdAt: lessonStepItems.createdAt },
);
```

- [ ] **Step 3: Create both services**

Both subclass `BaseService` for the Cloudinary lifecycle, exactly as `topic-image.service.ts` does. An admin who replaces a step's picture or deletes a step should not leave the old asset paying rent.

`src/services/lesson-step.service.ts`:

```ts
import { lessonSteps } from '../db/schema/index.js';
import type { UpdateInput } from '../repositories/base.repository.js';
import { lessonStepRepository } from '../repositories/lesson-step.repository.js';
import { BaseService } from './base.service.js';
import { deleteAssetsBestEffort } from './media-cleanup.service.js';

/**
 * Generic step CRUD plus the Cloudinary asset lifecycle. Best-effort — the row
 * change has already committed by the time the destroy runs, so a storage
 * failure must not fail the request.
 *
 * No cross-row validation here on purpose: a step is created before any of its
 * items exist, so "a quiz has exactly one correct item" cannot be true at create
 * time. The admin form enforces it and the player degrades safely. Spec §6.3.
 */
class LessonStepService extends BaseService<typeof lessonSteps> {
  async update(id: string, data: UpdateInput<typeof lessonSteps>) {
    const existing = await this.findById(id);
    const updated = await super.update(id, data);

    const imageReplaced = data.imageUrl !== undefined && data.imageUrl !== existing.imageUrl;
    if (imageReplaced && existing.imagePublicId) {
      await deleteAssetsBestEffort([{ publicId: existing.imagePublicId, resourceType: 'image' }]);
    }

    return updated;
  }

  async delete(id: string) {
    const existing = await this.findById(id);
    const deleted = await super.delete(id);
    if (existing.imagePublicId) {
      await deleteAssetsBestEffort([{ publicId: existing.imagePublicId, resourceType: 'image' }]);
    }
    return deleted;
  }
}

export const lessonStepService = new LessonStepService(lessonStepRepository, 'Lesson step');
```

`src/services/lesson-step-item.service.ts` — identical shape, swapping the table, repository, import and resource name:

```ts
import { lessonStepItems } from '../db/schema/index.js';
import type { UpdateInput } from '../repositories/base.repository.js';
import { lessonStepItemRepository } from '../repositories/lesson-step-item.repository.js';
import { BaseService } from './base.service.js';
import { deleteAssetsBestEffort } from './media-cleanup.service.js';

/** Generic item CRUD plus the Cloudinary asset lifecycle. See the step service. */
class LessonStepItemService extends BaseService<typeof lessonStepItems> {
  async update(id: string, data: UpdateInput<typeof lessonStepItems>) {
    const existing = await this.findById(id);
    const updated = await super.update(id, data);

    const imageReplaced = data.imageUrl !== undefined && data.imageUrl !== existing.imageUrl;
    if (imageReplaced && existing.imagePublicId) {
      await deleteAssetsBestEffort([{ publicId: existing.imagePublicId, resourceType: 'image' }]);
    }

    return updated;
  }

  async delete(id: string) {
    const existing = await this.findById(id);
    const deleted = await super.delete(id);
    if (existing.imagePublicId) {
      await deleteAssetsBestEffort([{ publicId: existing.imagePublicId, resourceType: 'image' }]);
    }
    return deleted;
  }
}

export const lessonStepItemService = new LessonStepItemService(lessonStepItemRepository, 'Lesson step item');
```

- [ ] **Step 4: Create both controllers**

`src/controllers/lesson-step.controller.ts`:

```ts
import { BaseController } from './base.controller.js';
import { lessonStepService } from '../services/lesson-step.service.js';

export const lessonStepController = new BaseController(lessonStepService, 'Lesson step');
```

`src/controllers/lesson-step-item.controller.ts`:

```ts
import { BaseController } from './base.controller.js';
import { lessonStepItemService } from '../services/lesson-step-item.service.js';

export const lessonStepItemController = new BaseController(lessonStepItemService, 'Lesson step item');
```

- [ ] **Step 5: Create both route files**

`src/routes/lesson-step.routes.ts`:

```ts
import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import { lessonStepController } from '../controllers/lesson-step.controller.js';
import { authorizeRoles } from '../middlewares/authorize.middleware.js';
import { validateRequest } from '../middlewares/validate.middleware.js';
import { idParamsSchema, paginationQuerySchema } from '../validators/common.validators.js';
import { createLessonStepSchema, updateLessonStepSchema } from '../validators/lesson-step.validator.js';

const router = Router();

router.use(authorizeRoles(ROLES.ADMIN));
router.get('/', validateRequest({ query: paginationQuerySchema }), lessonStepController.list);
router.get('/:id', validateRequest({ params: idParamsSchema }), lessonStepController.getById);
router.post('/', validateRequest({ body: createLessonStepSchema }), lessonStepController.create);
router.patch('/:id', validateRequest({ params: idParamsSchema, body: updateLessonStepSchema }), lessonStepController.update);
router.delete('/:id', validateRequest({ params: idParamsSchema }), lessonStepController.delete);

export default router;
```

`src/routes/lesson-step-item.routes.ts` — the same file with `lessonStepItemController` and the item schemas substituted.

- [ ] **Step 6: Mount both in `src/routes/index.ts`**

Add the imports next to the other resource imports:

```ts
import lessonStepRoutes from './lesson-step.routes.js';
import lessonStepItemRoutes from './lesson-step-item.routes.js';
```

and the mounts directly after `router.use('/activities', activityRoutes);`:

```ts
router.use('/lesson-steps', lessonStepRoutes);
router.use('/lesson-step-items', lessonStepItemRoutes);
```

- [ ] **Step 7: Typecheck**

```bash
cd backend && npm run typecheck
```

---

### Task 3: Serve steps to the app, and clean them up on delete

**Files:**
- Modify: `backend/src/repositories/student.repository.ts`
- Modify: `backend/src/services/student.service.ts`
- Modify: `backend/src/repositories/topic.repository.ts`
- Modify: `backend/src/services/media-cleanup.service.ts`

**Interfaces:**
- Consumes: `lessonSteps`, `lessonStepItems` from Task 1.
- Produces: `GET /api/student/topics/:id` and `GET /api/admin/topics/:id` now return `steps: LessonStep[]`, ordered, each with an ordered `items` array. Tasks 5 and 7 consume this shape.

- [ ] **Step 1: Add the two reads to `student.repository.ts`**

Beside `listActivitiesByTopic`, following its exact hand-written `db.select` style (this repository does not use Drizzle relational queries):

```ts
listStepsByTopic(topicId: string) {
  return db
    .select({
      id: lessonSteps.id,
      kind: lessonSteps.kind,
      promptEn: lessonSteps.promptEn,
      promptMr: lessonSteps.promptMr,
      hintEn: lessonSteps.hintEn,
      hintMr: lessonSteps.hintMr,
      answerEn: lessonSteps.answerEn,
      answerMr: lessonSteps.answerMr,
      glyph: lessonSteps.glyph,
      imageUrl: lessonSteps.imageUrl,
      order: lessonSteps.order,
    })
    .from(lessonSteps)
    .where(and(eq(lessonSteps.topicId, topicId), isNull(lessonSteps.deletedAt)))
    .orderBy(asc(lessonSteps.order));
},

/**
 * Every item under the given steps, in one query rather than one per step.
 *
 * `isCorrect` IS sent to the student, unlike the test endpoint. A lesson quiz
 * stores nothing and must reward the touch in the same frame; a round trip per
 * tap would make the confetti late and fail on a classroom connection. Spec §7.2.
 */
listItemsBySteps(stepIds: string[]) {
  if (stepIds.length === 0) return Promise.resolve([]);
  return db
    .select({
      id: lessonStepItems.id,
      stepId: lessonStepItems.stepId,
      glyph: lessonStepItems.glyph,
      imageUrl: lessonStepItems.imageUrl,
      labelEn: lessonStepItems.labelEn,
      labelMr: lessonStepItems.labelMr,
      groupIndex: lessonStepItems.groupIndex,
      isCorrect: lessonStepItems.isCorrect,
      order: lessonStepItems.order,
    })
    .from(lessonStepItems)
    .where(and(inArray(lessonStepItems.stepId, stepIds), isNull(lessonStepItems.deletedAt)))
    .orderBy(asc(lessonStepItems.order));
},
```

Add `lessonSteps` and `lessonStepItems` to this file's `../db/schema/index.js` import, and `inArray` to its `drizzle-orm` import if it is not already there.

- [ ] **Step 2: Attach `steps` in `student.service.ts`**

Replace the body of `getTopicDetail` with:

```ts
async getTopicDetail(topicId: string) {
  const topic = await studentRepository.findTopic(topicId);
  if (!topic) throw new NotFoundError('Topic not found');

  const [images, topicActivities, steps] = await Promise.all([
    studentRepository.listImagesByTopic(topicId),
    studentRepository.listActivitiesByTopic(topicId),
    studentRepository.listStepsByTopic(topicId),
  ]);

  // Items come back flat and are grouped here, so one query serves every step
  // instead of one query per step. `stepId` is the grouping key and is dropped
  // from the reply — the item is already nested under its step.
  const items = await studentRepository.listItemsBySteps(steps.map((step) => step.id));
  const byStep = new Map<string, Omit<(typeof items)[number], 'stepId'>[]>();
  for (const { stepId, ...item } of items) {
    const bucket = byStep.get(stepId);
    if (bucket) bucket.push(item);
    else byStep.set(stepId, [item]);
  }

  return {
    ...topic,
    images,
    activities: topicActivities,
    steps: steps.map((step) => ({ ...step, items: byStep.get(step.id) ?? [] })),
  };
}
```

The admin preview at `GET /api/admin/topics/:id` calls this same service method, so it gains `steps` with no further change.

- [ ] **Step 3: Cascade the soft delete in `topic.repository.ts`**

`softDeleteTopicChildren` currently soft-deletes only `topicImages`. Activities were never added, which is why deleting a topic leaves its activities live today. Do not repeat that: fix the helper for all four children.

```ts
export async function softDeleteTopicChildren(topicIds: string[], tx: DbExecutor): Promise<void> {
  if (topicIds.length === 0) return;

  await tx
    .update(topicImages)
    .set({ deletedAt: now(), updatedAt: now() })
    .where(and(inArray(topicImages.topicId, topicIds), isNull(topicImages.deletedAt)));

  // Activities were missing from this cascade. A soft-deleted topic left its
  // activity rows live, and the DB-level `onDelete: 'cascade'` only fires on a
  // hard delete, which this app never does.
  await tx
    .update(activities)
    .set({ deletedAt: now(), updatedAt: now() })
    .where(and(inArray(activities.topicId, topicIds), isNull(activities.deletedAt)));

  // Items first, then their steps: the item rows are found through `stepId`, so
  // reading them after the steps are hidden would find nothing.
  const stepRows = await tx
    .select({ id: lessonSteps.id })
    .from(lessonSteps)
    .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonSteps.deletedAt)));
  const stepIds = stepRows.map((row) => row.id);

  if (stepIds.length > 0) {
    await tx
      .update(lessonStepItems)
      .set({ deletedAt: now(), updatedAt: now() })
      .where(and(inArray(lessonStepItems.stepId, stepIds), isNull(lessonStepItems.deletedAt)));
  }

  await tx
    .update(lessonSteps)
    .set({ deletedAt: now(), updatedAt: now() })
    .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonSteps.deletedAt)));
}
```

Extend this file's schema import to cover `activities`, `lessonSteps` and `lessonStepItems`.

- [ ] **Step 4: Collect step media in `media-cleanup.service.ts`**

`collectTopicMediaAssets` walks `topicImages` and `topics.videoPublicId`. Add the two new sources so a deleted topic does not orphan its step pictures. Inside `collectTopicMediaAssets`, extend the `Promise.all` and the returned array:

```ts
const [imageRows, topicRows, stepRows, itemRows] = await Promise.all([
  db
    .select({ publicId: topicImages.publicId })
    .from(topicImages)
    .where(and(inArray(topicImages.topicId, topicIds), isNull(topicImages.deletedAt))),
  db
    .select({ videoPublicId: topics.videoPublicId })
    .from(topics)
    .where(and(inArray(topics.id, topicIds), isNull(topics.deletedAt))),
  db
    .select({ publicId: lessonSteps.imagePublicId, id: lessonSteps.id })
    .from(lessonSteps)
    .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonSteps.deletedAt))),
  db
    .select({ publicId: lessonStepItems.imagePublicId })
    .from(lessonStepItems)
    .innerJoin(lessonSteps, eq(lessonStepItems.stepId, lessonSteps.id))
    .where(and(inArray(lessonSteps.topicId, topicIds), isNull(lessonStepItems.deletedAt))),
]);

return [
  ...imageRows.flatMap((row) => (row.publicId ? [{ publicId: row.publicId, resourceType: 'image' as const }] : [])),
  ...topicRows.flatMap((row) => (row.videoPublicId ? [{ publicId: row.videoPublicId, resourceType: 'video' as const }] : [])),
  ...stepRows.flatMap((row) => (row.publicId ? [{ publicId: row.publicId, resourceType: 'image' as const }] : [])),
  ...itemRows.flatMap((row) => (row.publicId ? [{ publicId: row.publicId, resourceType: 'image' as const }] : [])),
];
```

Add `lessonSteps` and `lessonStepItems` to the schema import.

- [ ] **Step 5: Typecheck**

```bash
cd backend && npm run typecheck
```

---

### Task 4: Seed the Number 1 topic

**Files:**
- Modify: `backend/scripts/seed-content/types.ts`
- Modify: `backend/scripts/seed-content/class-1/mathematics.ts`
- Modify: `backend/scripts/seed-data.ts`

**Interfaces:**
- Consumes: the tables from Task 1.
- Produces: a Class 1 → Mathematics → Counting Numbers → **Number 1** topic with four steps. Task 9 walks it on a device.

**Where it goes.** The client's mockup shows Maths → Unit 1 "Numbers Up to 10" → "Number 1". This seed's Maths Unit 1 is **"My Village"** (position words); Unit 2 is **"Counting Numbers"**. Number 1 becomes the **first topic of "Counting Numbers"**. Renumbering the chapters to match the mockup would move every chapter's `order`, which is unique per subject, to gain a label. Report this to the client as a naming difference, not a missing screen.

- [ ] **Step 1: Add the seed types to `scripts/seed-content/types.ts`**

```ts
export type SeedStepItem = {
  glyph?: string;
  labelEn: string;
  labelMr?: string;
  /** `sum` only: which addend this item belongs to. Defaults to 1. */
  group?: 1 | 2;
  /** `quiz` only: exactly one item per step should set this. */
  correct?: boolean;
};

/**
 * One interactive page. `intro` takes no items; `tap`, `sum` and `quiz` do.
 * Marathi fields are optional and fall back to English in the app.
 */
export type SeedStep = {
  kind: 'intro' | 'tap' | 'sum' | 'quiz';
  promptEn: string;
  promptMr?: string;
  hintEn?: string;
  hintMr?: string;
  answerEn?: string;
  answerMr?: string;
  glyph?: string;
  items?: SeedStepItem[];
};
```

and add one line to `SeedTopic`:

```ts
  /**
   * Interactive steps. A topic that has them plays the steps INSTEAD of paging
   * its explanation — the explanation stays for reference and for the day the
   * steps are removed.
   */
  steps?: SeedStep[];
```

- [ ] **Step 2: Add the Number 1 topic to `class-1/mathematics.ts`**

Insert it as the **first** entry of the `topics` array of the chapter titled `'Counting Numbers'`, before `'Counting to 100 in Tens'`:

```ts
{
  title: 'Number 1',
  estimatedDuration: 5,
  explanation: md`## Number one
One is the first number we count. One apple, one nose, one sun.

## One and one
Put one apple with one more apple. Now there are two apples.
`,
  steps: [
    {
      kind: 'intro',
      glyph: '1',
      promptEn: 'This is Number 1.',
      promptMr: 'हा अंक एक आहे.',
      hintEn: 'One',
      hintMr: 'एक',
    },
    {
      kind: 'tap',
      promptEn: "Let's count together!",
      promptMr: 'चला मोजूया!',
      hintEn: 'Tap on the apple.',
      hintMr: 'सफरचंदाला स्पर्श करा.',
      answerEn: 'One apple.',
      answerMr: 'एक सफरचंद.',
      items: [{ glyph: '🍎', labelEn: 'Apple', labelMr: 'सफरचंद' }],
    },
    {
      kind: 'sum',
      promptEn: "Let's add!",
      promptMr: 'चला बेरीज करूया!',
      hintEn: 'Tap each apple.',
      hintMr: 'प्रत्येक सफरचंदाला स्पर्श करा.',
      answerEn: 'One plus one equals two.',
      answerMr: 'एक अधिक एक बरोबर दोन.',
      items: [
        { glyph: '🍎', labelEn: 'One', labelMr: 'एक', group: 1 },
        { glyph: '🍎', labelEn: 'One', labelMr: 'एक', group: 2 },
      ],
    },
    {
      kind: 'quiz',
      promptEn: '🍎 + 🍎 = ?',
      promptMr: '🍎 + 🍎 = ?',
      hintEn: 'Try it yourself!',
      hintMr: 'स्वतः करून पहा!',
      answerEn: 'Correct! One plus one equals two.',
      answerMr: 'बरोबर! एक अधिक एक बरोबर दोन.',
      items: [
        { labelEn: '1', labelMr: '१', glyph: '1' },
        { labelEn: '2', labelMr: '२', glyph: '2', correct: true },
        { labelEn: '3', labelMr: '३', glyph: '3' },
        { labelEn: '4', labelMr: '४', glyph: '4' },
      ],
    },
  ],
},
```

- [ ] **Step 3: Insert and reset the rows in `scripts/seed-data.ts`**

Add both tables to the schema import, then declare the two row arrays beside `activityRows`:

```ts
const lessonStepRows: Row[] = [];
const lessonStepItemRows: Row[] = [];
```

Inside the `ch.topics.forEach` callback, directly after the `activities` loop:

```ts
(tp.steps ?? []).forEach((step, stIdx) => {
  const stepId = randomUUID();
  lessonStepRows.push({
    id: stepId,
    topicId,
    kind: step.kind,
    promptEn: step.promptEn,
    promptMr: step.promptMr ?? null,
    hintEn: step.hintEn ?? null,
    hintMr: step.hintMr ?? null,
    answerEn: step.answerEn ?? null,
    answerMr: step.answerMr ?? null,
    glyph: step.glyph ?? null,
    order: stIdx + 1,
  });
  (step.items ?? []).forEach((item, itIdx) => {
    lessonStepItemRows.push({
      id: randomUUID(),
      stepId,
      glyph: item.glyph ?? null,
      labelEn: item.labelEn,
      labelMr: item.labelMr ?? null,
      groupIndex: item.group ?? 1,
      isCorrect: item.correct ?? false,
      order: itIdx + 1,
    });
  });
});
```

In the reset transaction, delete children before parents — both new lines go **above** `await tx.delete(topics);`:

```ts
await tx.delete(lessonStepItems);
await tx.delete(lessonSteps);
```

In the insert block, after the activities insert:

```ts
if (lessonStepRows.length) await tx.insert(lessonSteps).values(lessonStepRows);
if (lessonStepItemRows.length) await tx.insert(lessonStepItems).values(lessonStepItemRows);
```

And add both counts to the closing `logger.info` object:

```ts
lessonSteps: lessonStepRows.length,
lessonStepItems: lessonStepItemRows.length,
```

- [ ] **Step 4: Run the seed**

```bash
cd backend
npm run typecheck
npm run seed
```

Expected: the log line reports `lessonSteps: 4` and `lessonStepItems: 7`. If it reports 0, the topic was added to the wrong chapter — it belongs to `'Counting Numbers'`, not `'My Village'`.

---

### Task 5: Bilingual speech and the language preference

**Files:**
- Create: `expo-app/lib/lesson-language.ts`
- Create: `expo-app/lib/speak.ts`
- Modify: `expo-app/components/ui/speak-button.tsx`
- Modify: `expo-app/lib/types.ts`

**Interfaces:**
- Consumes: the `steps` field from Task 3.
- Produces:
  - `type LessonLanguage = 'en' | 'mr'`
  - `useLessonLanguage(): { language: LessonLanguage; setLanguage: (next: LessonLanguage) => void }`
  - `speak(text: string, language: LessonLanguage): Promise<void>` and `stopSpeaking(): void`
  - `interface LessonStep`, `interface LessonStepItem`, and `steps: LessonStep[]` on `TopicDetail`
  - `SpeakButton` gains an optional `language?: LessonLanguage` prop, defaulting to `'en'`.
  - Tasks 6 and 7 use all of these.

- [ ] **Step 1: Add the types to `lib/types.ts`**

```ts
/** What a step does. Chooses which of the four interactive screens is drawn. */
export type LessonStepKind = 'intro' | 'tap' | 'sum' | 'quiz';

export interface LessonStepItem {
  id: string;
  glyph: string | null;
  imageUrl: string | null;
  labelEn: string;
  labelMr: string | null;
  /** `sum` only: 1 is the first addend, 2 the second. Every other kind uses 1. */
  groupIndex: number;
  /** `quiz` only. Sent to the app on purpose — the quiz is graded here. */
  isCorrect: boolean;
  order: number;
}

export interface LessonStep {
  id: string;
  kind: LessonStepKind;
  promptEn: string;
  promptMr: string | null;
  hintEn: string | null;
  hintMr: string | null;
  answerEn: string | null;
  answerMr: string | null;
  glyph: string | null;
  imageUrl: string | null;
  order: number;
  items: LessonStepItem[];
}
```

and add one line to `TopicDetail`, after `activities`:

```ts
  /** Empty for every topic that has no interactive steps. */
  steps: LessonStep[];
```

- [ ] **Step 2: Create `lib/lesson-language.ts`**

Copies the storage pattern of `lib/activity-progress.ts` verbatim — SecureStore on a device, `localStorage` on the web, every access wrapped so unreadable storage degrades to the default.

```ts
import { useCallback, useState } from 'react';
import * as SecureStore from 'expo-secure-store';

/** The two languages the lesson content is authored in. */
export type LessonLanguage = 'en' | 'mr';

/**
 * Which language a lesson plays in, stored on the device.
 *
 * Only lesson screens read this. The interface itself stays in English: the
 * client asked for two languages for lesson CONTENT, and translating the whole
 * app is a different, much larger job.
 */
const KEY = 'edzy.lessonLanguage';
const webStorage = typeof globalThis.localStorage === 'undefined' ? null : globalThis.localStorage;

export function loadLessonLanguage(): LessonLanguage {
  try {
    const raw = webStorage ? webStorage.getItem(KEY) : SecureStore.getItem(KEY);
    return raw === 'mr' ? 'mr' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLessonLanguage(language: LessonLanguage): void {
  try {
    if (webStorage) webStorage.setItem(KEY, language);
    else SecureStore.setItem(KEY, language);
  } catch {
    // Best-effort: the toggle still works for this session.
  }
}

/** Reads the stored language once on mount and writes every change through. */
export function useLessonLanguage() {
  const [language, setLanguageState] = useState<LessonLanguage>(loadLessonLanguage);

  const setLanguage = useCallback((next: LessonLanguage) => {
    setLanguageState(next);
    saveLessonLanguage(next);
  }, []);

  return { language, setLanguage };
}
```

- [ ] **Step 3: Create `lib/speak.ts`**

Before writing it, read `https://docs.expo.dev/versions/v54.0.0/sdk/speech/` — `AGENTS.md` requires the exact SDK 54 docs before any Expo code.

```ts
import * as Speech from 'expo-speech';

import type { LessonLanguage } from './lesson-language';

/**
 * Says a line of lesson text in the chosen language.
 *
 * Every lesson call site goes through here rather than calling `Speech.speak`
 * directly, so the voice-resolution rule and the future recorded-audio swap
 * live in one place.
 *
 * The Marathi fallback matters. Many Android devices ship no Marathi voice at
 * all. Marathi is written in Devanagari and a Hindi voice reads Devanagari
 * intelligibly, so `hi-IN` is a usable last resort — far better than silence.
 */
const VOICE_ORDER: Record<LessonLanguage, string[]> = {
  en: ['en-IN', 'en-US', 'en'],
  mr: ['mr-IN', 'mr', 'hi-IN'],
};

/** Slower than conversation. These are six-year-olds meeting a word for the first time. */
const RATE = 0.85;

/**
 * The seam for the client's recorded audio.
 *
 * Empty today, and deliberately so: a recorded phrase is better than any device
 * voice, but recordings do not exist yet and playing one would also need an
 * audio module this app does not install. When they arrive, map the phrase to a
 * bundled asset here and play it before falling through to the device voice.
 */
const RECORDINGS: Record<string, never> = {};

let voicesPromise: Promise<Speech.Voice[]> | null = null;

function loadVoices(): Promise<Speech.Voice[]> {
  // Read once per launch: the list does not change, and the call is not cheap.
  voicesPromise ??= Speech.getAvailableVoicesAsync().catch(() => []);
  return voicesPromise;
}

/** The best available BCP-47 tag for this language, or null if none matches. */
async function resolveVoice(language: LessonLanguage): Promise<string | null> {
  const wanted = VOICE_ORDER[language];
  const voices = await loadVoices();

  // Web and some older devices report no voices at all while still speaking.
  // Handing the platform the preferred tag is better than refusing to try.
  if (voices.length === 0) return wanted[0];

  for (const tag of wanted) {
    // `Voice.language` is a non-optional string in SDK 54. Android reports
    // `mr_IN`, iOS reports `mr-IN`, so normalise the separator before matching.
    const match = voices.some((voice) =>
      voice.language.toLowerCase().replace('_', '-').startsWith(tag.toLowerCase()),
    );
    if (match) return tag;
  }
  return null;
}

/** Told when the voice finishes, stops or fails, so a caller can show a state. */
interface SpeakHandlers {
  onDone?: () => void;
}

/**
 * `Speech.speak()` returns `void` — it resolves nothing and finishes through
 * callbacks. So this takes `onDone` rather than returning a promise that ends
 * with the sentence: awaiting the call would report "finished" the moment the
 * voice STARTED. `onDone` fires once for done, stopped and error alike, because
 * every one of those means the same thing to a caller: stop showing "speaking".
 */
export async function speak(
  text: string,
  language: LessonLanguage,
  handlers: SpeakHandlers = {},
): Promise<void> {
  const settle = () => handlers.onDone?.();

  const trimmed = text.trim();
  if (!trimmed || trimmed in RECORDINGS) {
    settle();
    return;
  }

  const voice = await resolveVoice(language);
  // No voice for this language on this device. Say nothing rather than read
  // Devanagari with an English voice, which produces noise, not words. The text
  // stays on the screen either way.
  if (!voice) {
    settle();
    return;
  }

  await Speech.stop();
  Speech.speak(trimmed.slice(0, Speech.maxSpeechInputLength), {
    language: voice,
    rate: RATE,
    onDone: settle,
    onStopped: settle,
    // Android and iOS only. On web a failure still reaches `onDone`.
    onError: settle,
  });
}

export function stopSpeaking(): void {
  void Speech.stop();
}
```

- [ ] **Step 4: Give `SpeakButton` a language**

In `components/ui/speak-button.tsx`:

- Add `language?: LessonLanguage` to `SpeakButtonProps`, documented as *"Which language to read in. Defaults to English, so existing callers are unchanged."* Default it to `'en'` in the destructure.
- Add `language` to the dependency list of the `useEffect` that stops speech when the text changes, so switching language also cuts the sentence in progress.
- Replace `Speech.stop()` with `stopSpeaking()` and `Speech.speak(...)` with `speak(...)`, both from `@/lib/speak`. Drop the `expo-speech` import entirely — this component no longer talks to the module directly.
- Keep `markdownToSpeech`, the `speaking` state and the `mounted` ref exactly as they are. The existing `settle` callback becomes the `onDone` handler:

```tsx
const spoken = markdownToSpeech(text);
if (!spoken) return;

const settle = () => {
  if (mounted.current) setSpeaking(false);
};

setSpeaking(true);
void speak(spoken, language, { onDone: settle });
```

Do **not** `await speak(...)` and then clear the state: `Speech.speak()` returns `void` and finishes through callbacks, so the await resolves when the voice *starts*, not when it ends, and the button would flash back to idle immediately.

- [ ] **Step 5: Verify**

```bash
cd expo-app && npx tsc --noEmit && npx expo lint
```

---

### Task 6: The four step screens

**Files:**
- Create: `expo-app/components/lesson/mode-chip.tsx`
- Create: `expo-app/components/lesson/tappable-object.tsx`
- Create: `expo-app/components/lesson/language-toggle.tsx`
- Create: `expo-app/components/lesson/intro-step.tsx`
- Create: `expo-app/components/lesson/tap-step.tsx`
- Create: `expo-app/components/lesson/sum-step.tsx`
- Create: `expo-app/components/lesson/quiz-step.tsx`
- Create: `expo-app/components/lesson/lesson-step.tsx`
- Modify: `expo-app/constants/theme.ts`

**Interfaces:**
- Consumes: `LessonStep`, `LessonStepItem`, `LessonLanguage`, `speak` from Task 5; `Accent`, `Sizes`, `accentSurface` from `@/constants/theme`; `PressableScale` and `Appear` from `@/components/ui/`.
- Produces: `<LessonStepView step accent language onResolvedChange />` where `onResolvedChange: (resolved: boolean) => void` tells the lesson screen whether Next may go live. Task 7 renders it.

- [ ] **Step 1: Add the two sizes to `constants/theme.ts`**

Inside `Sizes`, after the learning-path block, with a comment in the house style:

```ts
  // — Interactive lesson steps (DESIGN_SYSTEM.md §6.18) —
  // The client's mockup is a 1024×1536 poster of fifteen phone frames, so one
  // frame is ~180px wide — about 0.46px per point. Spacing measured off it would
  // be sub-pixel noise, so like §6.17 these are chosen, not sampled.
  /** A thing the child touches. Comfortably above the 44 floor for small hands. */
  tapObject: 88,
  /** The same object where a row holds more than four of them. Still above 44. */
  tapObjectSmall: 64,
```

- [ ] **Step 2: Create `components/lesson/mode-chip.tsx`**

A small pill naming the mode. The client called these five modes the identity of the app, so they are visible on every step. The mode is derived from the kind — nothing stores it.

```tsx
import { StyleSheet, Text, View } from 'react-native';

import { Fonts, FontSizes, Radius, Spacing } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonStepKind } from '@/lib/types';

/** Spec §5.5. Derived from the kind so no column has to store it. */
const MODES: Record<LessonStepKind, { glyph: string; label: string }> = {
  intro: { glyph: '👂', label: 'Listen' },
  tap: { glyph: '👆', label: 'Touch' },
  sum: { glyph: '🧠', label: 'Understand' },
  quiz: { glyph: '🎮', label: 'Practice' },
};

/** A step carrying a picture is also a "See" step. */
const SEE = { glyph: '👁️', label: 'See' };

interface ModeChipProps {
  kind: LessonStepKind;
  /** True when the step draws a picture as well as words. */
  hasPicture: boolean;
}

export function ModeChip({ kind, hasPicture }: ModeChipProps) {
  const surface = useThemeColor({}, 'surface');
  const muted = useThemeColor({}, 'muted');
  const modes = hasPicture ? [MODES[kind], SEE] : [MODES[kind]];

  return (
    // Decoration. The prompt below already says what to do, and a screen reader
    // announcing "Touch, See" before every step would be noise.
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {modes.map((mode) => (
        <View key={mode.label} style={[styles.chip, { backgroundColor: surface }]}>
          <Text style={styles.glyph}>{mode.glyph}</Text>
          <Text style={[styles.label, { color: muted }]}>{mode.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
  },
  // No fontFamily: Poppins has no emoji coverage.
  glyph: { fontSize: 13, lineHeight: 18 },
  label: { fontSize: FontSizes.caption, fontFamily: Fonts.medium },
});
```

- [ ] **Step 3: Create `components/lesson/tappable-object.tsx`**

This is where the play lives; the other three screens only place it.

```tsx
import * as Haptics from 'expo-haptics';
import { Image as ExpoImage } from 'expo-image';
import { useEffect } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { accentSurface, Radius, Sizes, type Accent } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStepItem } from '@/lib/types';

/**
 * The label for an item in the chosen language.
 *
 * Marathi falls back to English rather than showing a blank: a step with only
 * half its translation still teaches, and an empty tile teaches nothing. Shared
 * by all four step screens.
 */
export function labelFor(item: LessonStepItem, language: LessonLanguage): string {
  if (language === 'mr') return item.labelMr ?? item.labelEn;
  return item.labelEn;
}

/** How far the object grows once the child has touched it. */
const TOUCHED_SCALE = 1.12;
/** A wrong answer's nudge. Small: it says "not that one", not "you failed". */
const SHAKE_DISTANCE = 8;
const SPRING = { damping: 12, stiffness: 220, mass: 0.6 };

interface TappableObjectProps {
  item: LessonStepItem;
  language: LessonLanguage;
  accent: Accent;
  /** Defaults to `Sizes.tapObject`. A crowded row passes `tapObjectSmall`. */
  size?: number;
  touched: boolean;
  /** Bump this to replay the wrong-answer nudge. Quiz only. */
  shakeToken?: number;
  onPress: () => void;
}

/**
 * One thing a child touches: an apple, a digit, an animal.
 *
 * It grows and STAYS grown once touched, and sits at 45% opacity until then, so
 * the screen shows what is left to do without a counter a six-year-old would
 * have to read. That is why this is not `PressableScale` — that primitive
 * springs back on release, and about twenty other files depend on it doing so.
 *
 * A wrong answer nudges the object and never colours it. The client asked for
 * this twice: no red cross, nothing disabled, nothing that reads as failure.
 */
export function TappableObject({
  item,
  language,
  accent,
  size = Sizes.tapObject,
  touched,
  shakeToken = 0,
  onPress,
}: TappableObjectProps) {
  const scheme = useColorScheme();
  const reduceMotion = useReducedMotion();
  const label = labelFor(item, language);

  const scale = useSharedValue(1);
  const nudge = useSharedValue(0);

  useEffect(() => {
    const target = touched ? TOUCHED_SCALE : 1;
    scale.value = reduceMotion ? target : withSpring(target, SPRING);
  }, [reduceMotion, scale, touched]);

  useEffect(() => {
    // 0 is the initial render, which is not a wrong answer.
    if (shakeToken === 0 || reduceMotion) return;
    nudge.value = withSequence(
      withTiming(-SHAKE_DISTANCE, { duration: 60 }),
      withTiming(SHAKE_DISTANCE, { duration: 60 }),
      withTiming(0, { duration: 60 }),
    );
  }, [nudge, reduceMotion, shakeToken]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateX: nudge.value }],
  }));

  function handlePress() {
    // Matches every other tappable surface in this app.
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    void speak(label, language);
    onPress();
  }

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${touched ? 'touched' : 'not yet touched'}`}
        style={[
          styles.object,
          {
            width: size,
            height: size,
            backgroundColor: accentSurface(accent, scheme),
            opacity: touched ? 1 : 0.45,
          },
        ]}>
        {item.glyph ? (
          // No fontFamily: Poppins carries no emoji, and naming it drops the
          // colour glyph through a per-character fallback.
          <Text style={[styles.glyph, { fontSize: size * 0.5, lineHeight: size * 0.62 }]}>
            {item.glyph}
          </Text>
        ) : item.imageUrl ? (
          <ExpoImage source={{ uri: item.imageUrl }} style={styles.image} contentFit="contain" transition={150} />
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  object: {
    borderRadius: Radius.xl,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: { textAlign: 'center' },
  image: { width: '78%', height: '78%' },
});
```

- [ ] **Step 4: Create `components/lesson/language-toggle.tsx`**

Two pills, `EN` and `मराठी`, as a `radiogroup`. Props `{ language: LessonLanguage; onChange: (next: LessonLanguage) => void }`. The selected pill fills with the step's accent and takes `accent.onSolid`; the other takes `surface` and `muted`. Call `stopSpeaking()` inside `onChange` before reporting the new value, so a half-spoken English sentence does not run under the Marathi one. Each pill is at least `MIN_TOUCH_TARGET` tall and carries `accessibilityRole="radio"` with `accessibilityState={{ selected }}`.

- [ ] **Step 5: Create `components/lesson/tap-step.tsx`**

The template the sum screen derives from.

```tsx
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { Fonts, FontSizes, Radius, Sizes, Spacing, type Accent } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStep } from '@/lib/types';
import { TappableObject } from './tappable-object';

/** Above four in a row, the objects step down a size so they still fit a 320pt phone. */
const CROWDED = 4;

interface TapStepProps {
  step: LessonStep;
  accent: Accent;
  language: LessonLanguage;
  onResolvedChange: (resolved: boolean) => void;
}

/**
 * "Let's count together!" — a row of things to touch.
 *
 * Every object says its own name, so one screen teaches the object and the word
 * for it in whichever language the child is in. The step resolves when all of
 * them have been touched; untouched objects sit at 45% opacity, which is the
 * whole progress indicator.
 */
export function TapStep({ step, accent, language, onResolvedChange }: TapStepProps) {
  const text = useThemeColor({}, 'text');
  const card = useThemeColor({}, 'card');
  const [touched, setTouched] = useState<Set<string>>(() => new Set());

  // A different step is a different row of objects.
  useEffect(() => setTouched(new Set()), [step.id]);

  const answer = language === 'mr' ? (step.answerMr ?? step.answerEn) : step.answerEn;

  // An authored step with no items must not trap the child on the page.
  const resolved = step.items.length === 0 || touched.size >= step.items.length;

  useEffect(() => {
    onResolvedChange(resolved);
  }, [onResolvedChange, resolved]);

  // Said once, when the last object is touched — not on every re-render.
  const complete = resolved && step.items.length > 0;
  useEffect(() => {
    if (complete && answer) void speak(answer, language);
  }, [answer, complete, language]);

  const size = useMemo(
    () => (step.items.length > CROWDED ? Sizes.tapObjectSmall : Sizes.tapObject),
    [step.items.length],
  );

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {step.items.map((item) => (
          <TappableObject
            key={item.id}
            item={item}
            language={language}
            accent={accent}
            size={size}
            touched={touched.has(item.id)}
            onPress={() =>
              setTouched((previous) => {
                const next = new Set(previous);
                next.add(item.id);
                return next;
              })
            }
          />
        ))}
      </View>

      {complete && answer ? (
        <Appear offset={10}>
          <View style={[styles.answer, { backgroundColor: card }]}>
            <Text style={[styles.answerText, { color: text }]}>{answer}</Text>
          </View>
        </Appear>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: Spacing.xl },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  answer: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  answerText: {
    fontSize: FontSizes.subtitle,
    fontFamily: Fonts.semibold,
    textAlign: 'center',
  },
});
```

- [ ] **Step 6: Create `components/lesson/quiz-step.tsx`**

This screen carries the client's hardest rule. Read it before writing it: **a wrong answer never shows red, never disables the choice, and never says the child is wrong.**

```tsx
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { Appear } from '@/components/ui/appear';
import { Fonts, FontSizes, Spacing, type Accent } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import { speak } from '@/lib/speak';
import type { LessonStep, LessonStepItem } from '@/lib/types';
import { TappableObject } from './tappable-object';

/** The client's copy, verbatim. A wrong answer is an invitation, not a verdict. */
const RETRY = { en: "Let's try again!", mr: 'पुन्हा प्रयत्न करूया!' };
const PRAISE = { en: 'Great!', mr: 'छान!' };

interface QuizStepProps {
  step: LessonStep;
  accent: Accent;
  language: LessonLanguage;
  onResolvedChange: (resolved: boolean) => void;
}

/**
 * "Try it yourself!" — the practice question, graded here on the device.
 *
 * Graded locally on purpose (spec §7.2): a six-year-old needs the reward in the
 * same frame as the touch, and a round trip per tap would arrive late and fail
 * on a classroom connection. Nothing is recorded — this is play, not a test.
 *
 * A wrong choice gets a nudge and a warm line. It is NOT coloured `danger`, NOT
 * disabled, and NOT counted. The client wrote that rule twice, so it is a rule.
 */
export function QuizStep({ step, accent, language, onResolvedChange }: QuizStepProps) {
  const muted = useThemeColor({}, 'muted');
  const success = useThemeColor({}, 'success');
  const star = useThemeColor({}, 'star');

  const [foundIt, setFoundIt] = useState(false);
  const [wrongToken, setWrongToken] = useState<Record<string, number>>({});

  useEffect(() => {
    setFoundIt(false);
    setWrongToken({});
  }, [step.id]);

  // A step where nobody marked an answer correct is an authoring mistake. Let
  // the child move on rather than stranding them on an unanswerable page.
  const hasAnswer = step.items.some((item) => item.isCorrect);
  const resolved = foundIt || !hasAnswer;

  useEffect(() => {
    onResolvedChange(resolved);
  }, [onResolvedChange, resolved]);

  const answer = language === 'mr' ? (step.answerMr ?? step.answerEn) : step.answerEn;

  function handlePress(item: LessonStepItem) {
    if (item.isCorrect) {
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      setFoundIt(true);
      if (answer) void speak(answer, language);
      return;
    }

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    }
    // Bumping the token replays the nudge even on a repeated wrong tap.
    setWrongToken((previous) => ({ ...previous, [item.id]: (previous[item.id] ?? 0) + 1 }));
    void speak(RETRY[language], language);
  }

  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {step.items.map((item) => (
          <TappableObject
            key={item.id}
            item={item}
            language={language}
            accent={accent}
            touched={foundIt && item.isCorrect}
            shakeToken={wrongToken[item.id] ?? 0}
            onPress={() => handlePress(item)}
          />
        ))}
      </View>

      {foundIt ? (
        <Appear offset={10}>
          <View style={styles.feedback}>
            <Text style={styles.celebrate}>⭐</Text>
            <Text style={[styles.praise, { color: success }]}>{PRAISE[language]}</Text>
            {answer ? <Text style={[styles.answer, { color: star }]}>{answer}</Text> : null}
          </View>
        </Appear>
      ) : Object.keys(wrongToken).length > 0 ? (
        // `muted`, never `danger`. Nothing here should read as an error.
        <Text style={[styles.retry, { color: muted }]}>🙂 {RETRY[language]}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: Spacing.xl },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: Spacing.md },
  feedback: { alignItems: 'center', gap: Spacing.xs },
  // No fontFamily on emoji.
  celebrate: { fontSize: 40, lineHeight: 50 },
  praise: { fontSize: FontSizes.display, fontFamily: Fonts.bold },
  answer: { fontSize: FontSizes.small, fontFamily: Fonts.medium, textAlign: 'center' },
  retry: { fontSize: FontSizes.body, fontFamily: Fonts.medium, textAlign: 'center' },
});
```

- [ ] **Step 7: Create `intro-step.tsx` and `sum-step.tsx`**

Both are short and both reuse what Steps 3, 5 and 6 built.

**`intro-step.tsx`** — the big picture and nothing else. Renders `step.glyph` in a `Text` at 96pt (no `fontFamily`), or `step.imageUrl` through `expo-image`, centred. A slow breathing scale built exactly as `path-node.tsx` builds its ring: `useSharedValue` + `withRepeat(withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }), -1, true)`, parked mid-travel by `useReducedMotion()`, cancelled with `cancelAnimation` on unmount. Speaks the prompt once on mount. Calls `onResolvedChange(true)` in a mount effect — an intro never holds Next.

**`sum-step.tsx`** — `TapStep` with grouping and a basket. Partition `step.items` by `groupIndex` into `groupOne` and `groupTwo`. Lay out `[group 1] + [group 2] = 🧺` in a centred row, each item a `TappableObject` exactly as `TapStep` renders them, sharing one `touched` set across both groups. `resolved` is `touched.size >= step.items.length || groupOne.length === 0 || groupTwo.length === 0` — the empty-group case is the same authoring-mistake escape hatch `TapStep` and `QuizStep` use. When resolved, run one shared value from 0 to 1 with `withDelay(index * 120, withTiming(...))` per item so the objects travel into the basket one after another, then reveal the equation under it in an `<Appear>` and speak the answer line, following `TapStep`'s "speak once on completion" effect exactly.

- [ ] **Step 8: Create `components/lesson/lesson-step.tsx`**

The dispatcher, and the only thing Task 7 imports.

```tsx
import { StyleSheet, Text, View } from 'react-native';

import { accentSurface, Fonts, FontSizes, Radius, Spacing, type Accent } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColor } from '@/hooks/use-theme-color';
import type { LessonLanguage } from '@/lib/lesson-language';
import type { LessonStep } from '@/lib/types';
import { IntroStep } from './intro-step';
import { ModeChip } from './mode-chip';
import { QuizStep } from './quiz-step';
import { SumStep } from './sum-step';
import { TapStep } from './tap-step';

interface LessonStepViewProps {
  step: LessonStep;
  accent: Accent;
  language: LessonLanguage;
  /** Tells the lesson screen whether Next may go live. */
  onResolvedChange: (resolved: boolean) => void;
}

/**
 * One interactive page: the mode chip, the prompt, the hint, then whichever of
 * the four screens the step's `kind` names.
 *
 * The chip is here rather than inside each screen so all four carry the client's
 * five modes identically, and so a new kind cannot forget one.
 */
export function LessonStepView({ step, accent, language, onResolvedChange }: LessonStepViewProps) {
  const scheme = useColorScheme();
  const text = useThemeColor({}, 'text');
  const muted = useThemeColor({}, 'muted');

  const prompt = language === 'mr' ? (step.promptMr ?? step.promptEn) : step.promptEn;
  const hint = language === 'mr' ? (step.hintMr ?? step.hintEn) : step.hintEn;
  const hasPicture = !!step.glyph || !!step.imageUrl || step.items.length > 0;

  const inner = { step, accent, language, onResolvedChange };

  return (
    <View style={[styles.card, { backgroundColor: accentSurface(accent, scheme) }]}>
      <ModeChip kind={step.kind} hasPicture={hasPicture} />

      <Text style={[styles.prompt, { color: text }]}>{prompt}</Text>
      {hint ? <Text style={[styles.hint, { color: muted }]}>{hint}</Text> : null}

      {step.kind === 'intro' ? <IntroStep {...inner} /> : null}
      {step.kind === 'tap' ? <TapStep {...inner} /> : null}
      {step.kind === 'sum' ? <SumStep {...inner} /> : null}
      {step.kind === 'quiz' ? <QuizStep {...inner} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.xl,
    // Android clips borderRadius only with an explicit overflow.
    overflow: 'hidden',
    marginTop: Spacing.lg,
  },
  prompt: {
    fontSize: FontSizes.display,
    lineHeight: 32,
    fontFamily: Fonts.bold,
    textAlign: 'center',
  },
  hint: {
    fontSize: FontSizes.small,
    fontFamily: Fonts.regular,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
});
```

- [ ] **Step 9: Verify**

```bash
cd expo-app && npx tsc --noEmit && npx expo lint
```

---

### Task 7: Play the steps in the lesson, and document the surface

**Files:**
- Modify: `expo-app/app/topic/[id].tsx`
- Modify: `expo-app/docs/DESIGN_SYSTEM.md`

**Interfaces:**
- Consumes: `LessonStepView` from Task 6; `useLessonLanguage` from Task 5; `steps` on `TopicDetail` from Task 3.
- Produces: the finished student-facing feature.

- [ ] **Step 1: Add the page kind**

Extend the `Page` union with:

```ts
  | { kind: 'step'; step: LessonStep }
```

and change the `useMemo` that builds `pages` so that a topic **with** steps plays `video? → steps → actions` and skips the markdown pages entirely, while a topic **without** steps builds exactly the list it builds today:

```ts
const pages = useMemo<Page[]>(() => {
  if (!data) return [];
  const list: Page[] = [];
  if (resolveTopicVideo(data.topic.videoUrl)) list.push({ kind: 'video' });

  const steps = data.topic.steps ?? [];
  if (steps.length > 0) {
    // A topic with steps plays the steps. Its explanation is not paged: the
    // steps ARE the lesson for a child who cannot read it. The column stays for
    // reference and for the day the steps are removed. Spec §8.1.
    for (const step of steps) list.push({ kind: 'step', step });
  } else {
    const chunks = splitIntoPages(data.topic.explanation);
    chunks.forEach((markdown, index) =>
      list.push({ kind: 'text', markdown, lastText: index === chunks.length - 1 }),
    );
  }

  for (const activity of data.topic.activities ?? []) list.push({ kind: 'action', activity });
  return list;
}, [data]);
```

- [ ] **Step 2: Gate the Next button**

Add `const [stepResolved, setStepResolved] = useState(false);` and reset it on every page turn (`useEffect` on `pageIndex`, setting it back to `false`). Pass `onResolvedChange={setStepResolved}` into `LessonStepView`.

Then compute, next to `primaryLabel`:

```ts
// A step holds the way forward until the child has done it: touched every
// apple, found the right answer. `intro` never holds. Back is never held —
// a child must always be able to leave.
const waiting = page?.kind === 'step' && page.step.kind !== 'intro' && !stepResolved;
```

Pass `disabled={waiting}` to the primary `Button`. It stays in place and dims; it is never hidden, so the layout does not jump.

- [ ] **Step 3: Render the step and wire the footer**

Inside the `<Appear key={pageIndex}>` block, after the `action` branch:

```tsx
{page?.kind === 'step' ? (
  <LessonStepView
    step={page.step}
    accent={accent}
    language={language}
    onResolvedChange={setStepResolved}
  />
) : null}
```

Take `const { language, setLanguage } = useLessonLanguage();` at the top of the screen. Extend `speakText` so a step page reads its own prompt:

```ts
const speakText =
  page?.kind === 'text'
    ? page.markdown
    : page?.kind === 'action'
      ? page.activity.text
      : page?.kind === 'step'
        ? (language === 'mr' ? (page.step.promptMr ?? page.step.promptEn) : page.step.promptEn)
        : topic.title;
```

Pass `language={language}` to `SpeakButton`. Render `<LanguageToggle language={language} onChange={setLanguage} />` in the footer row, **only when the lesson has at least one step** — a markdown-only topic has nothing bilingual to toggle, and an inert control is worse than none.

- [ ] **Step 4: Write `DESIGN_SYSTEM.md` §6.18**

`TEMP-UI-MIGRATION-WORKFLOW.md` §8 requires the doc in the same commit as the code. Add §6.18 "Interactive lesson steps" directly after §6.17, matching its voice and its table style. It must record:

- The four kinds and what each draws.
- The step card: `accentSurface(accent, scheme)`, `Radius.xl`, `overflow: 'hidden'`.
- The tappable object: `Sizes.tapObject` (88), or `tapObjectSmall` (64) above four in a row; springs to 1.12 on touch; sits at 45% opacity untouched.
- The mode chip: pill, `surface` fill, `caption` size, hidden from the screen reader.
- **The rule that a wrong answer never uses `danger`**, never disables the choice, and says "Let's try again!".
- **Why nothing was measured.** State it plainly, as §6.17 states its own: the client supplied a 1024×1536 poster of fifteen phone frames, so a frame is ~180px wide and one point is ~0.46px. Spacing taken from it would be sub-pixel noise. Colours *were* sampled and are recorded below, but not adopted — the app keeps its plum system and the six `Accents`, by decision:

  | Sampled from the mockup | Value |
  |---|---|
  | Dominant purple (buttons, headings) | `#7942F3` |
  | Next-arrow circle | `#5C49EC` |
  | Practice choice tiles | `#653EC8`, `#FACC4F` |

- The Next gate, and that Back is never gated.
- The language toggle, and that it appears only on a lesson that has steps.

Also add one row to §10's follow-up table if any hardcoded value survives; if none does, leave the table alone.

- [ ] **Step 5: Verify**

```bash
cd expo-app && npx tsc --noEmit && npx expo lint
```

---

### Task 8: Author steps in the admin

**Files:**
- Modify: `admin-app/lib/types.ts`
- Modify: `admin-app/lib/api.ts`
- Create: `admin-app/app/edit-lesson-step.tsx`
- Modify: `admin-app/app/edit-topic.tsx`

**Interfaces:**
- Consumes: the endpoints from Task 2 and the `steps` field from Task 3.
- Produces: the authoring path. Task 9 uses it by hand.

Expo Router auto-registers anything under `app/`, so `edit-lesson-step.tsx` needs no `Stack.Screen` entry.

- [ ] **Step 1: Add types to `admin-app/lib/types.ts`**

Mirror the app-side `LessonStep` / `LessonStepItem` from Task 5, and add the two editor payloads. Both carry `order`, as `ActivityInput` and `TopicImageInput` do:

```ts
export interface LessonStepInput {
  topicId: string;
  kind: LessonStepKind;
  promptEn: string;
  promptMr?: string | null;
  hintEn?: string | null;
  hintMr?: string | null;
  answerEn?: string | null;
  answerMr?: string | null;
  glyph?: string | null;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  order: number;
}

export interface LessonStepItemInput {
  stepId: string;
  glyph?: string | null;
  imageUrl?: string | null;
  imagePublicId?: string | null;
  labelEn: string;
  labelMr?: string | null;
  groupIndex?: number;
  isCorrect?: boolean;
  order: number;
}
```

Add `steps: LessonStep[]` to this file's `TopicDetail` too, so the topic form can list them.

- [ ] **Step 2: Add the six calls to `admin-app/lib/api.ts`**

Exactly the style the option calls use:

```ts
createLessonStep: (payload: LessonStepInput) =>
  request<LessonStep>('/api/lesson-steps', { method: 'POST', body: JSON.stringify(payload) }),
updateLessonStep: (id: string, payload: Partial<LessonStepInput>) =>
  request<LessonStep>(`/api/lesson-steps/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
deleteLessonStep: (id: string) =>
  request<LessonStep>(`/api/lesson-steps/${id}`, { method: 'DELETE' }),

createLessonStepItem: (payload: LessonStepItemInput) =>
  request<LessonStepItem>('/api/lesson-step-items', { method: 'POST', body: JSON.stringify(payload) }),
updateLessonStepItem: (id: string, payload: Partial<LessonStepItemInput>) =>
  request<LessonStepItem>(`/api/lesson-step-items/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
deleteLessonStepItem: (id: string) =>
  request<LessonStepItem>(`/api/lesson-step-items/${id}`, { method: 'DELETE' }),
```

- [ ] **Step 3: Create `app/edit-lesson-step.tsx`**

Copy the whole structure of `app/edit-question.tsx` — it is the same shape of problem: a parent form plus a repeating child list, saved by diffing against the server. Differences:

- Params: `useLocalSearchParams<{ topicId: string; id?: string }>()`, `editing = !!id`.
- There is no single-step read, so load the parent with `api.getAdminTopicDetail(topicId)` and find the step by id within `topic.steps` — the same trick `edit-question.tsx` uses on its test.
- **Kind** is a `Segmented` of the four values. Changing it away from `intro` when items exist, or to `intro` when items exist, must warn through `ConfirmSheet` (imported from `@/components/ui/form-sheet` — there is no `confirm-sheet.tsx`) before dropping them.
- **Prompt (English)** is required; **Prompt (Marathi)**, **Hint** ×2 and **Answer line** ×2 are optional. Hide the answer-line fields when the kind is `intro`.
- **Picture**: a `glyph` `Input` (placeholder `e.g. 🍎 or 1`) plus an "Add image" button reusing `pickImages`/`api.uploadMedia` from `edit-topic.tsx`.
- **Items** panel, hidden when the kind is `intro`. Each row: glyph `Input`, English label, Marathi label, plus a group `Segmented` (`1` / `2`) when the kind is `sum` and the one-correct radio (copied verbatim from `edit-question.tsx`) when the kind is `quiz`.
- `validate()` enforces spec §6.3's list and returns the messages: `'Enter the English prompt.'`, `'Add at least two choices.'`, `'Mark exactly one choice as correct.'`, `'Add at least one thing to tap.'`, `'A sum needs an item in group 1 and in group 2.'`, `'Every item needs a glyph or an image.'`
- `handleSave()` creates or updates the step, then diffs items against `serverItems` exactly as `edit-question.tsx` diffs options, with `order` taken from array position (`let itemOrder = 1; … itemOrder += 1`), then `router.back()`.

- [ ] **Step 4: Add the steps panel to `app/edit-topic.tsx`**

A new `Panel` under Activities, listing the topic's steps in order — kind, English prompt, item count — each row navigating to `/edit-lesson-step?topicId=${id}&id=${step.id}`, with a delete affordance calling `api.deleteLessonStep` behind a `ConfirmSheet`, and an "Add step" `Button` going to `/edit-lesson-step?topicId=${id}`.

The panel carries this line verbatim as its `subtitle`, because nobody should have to discover the rule from behaviour:

> When a topic has interactive steps, the app plays the steps instead of the explanation pages.

Steps can only be added on an existing topic (a step needs a `topicId`), so on the create form render the panel disabled with the note `Save the topic first, then add steps.` — the same constraint images already have.

- [ ] **Step 5: Verify**

```bash
cd admin-app && npx tsc --noEmit
```

---

### Task 9: Walk it, author it, and report honestly

**Files:** none. This task produces a report, not a diff.

**Interfaces:**
- Consumes: everything above.

The user chose **both** a seeded topic and a hand-authored one, so both get checked.

- [ ] **Step 1: Run every gate**

```bash
cd backend   && npm run typecheck
cd ../expo-app && npx tsc --noEmit && npx expo lint
cd ../admin-app && npx tsc --noEmit
```

- [ ] **Step 2: Reset the database and seed**

```bash
cd backend && npm run db:migrate && npm run seed
```

- [ ] **Step 3: Walk the lesson on a real Android device**

Open the app, sign in as the dev student, go **Class 1 → Mathematics → Counting Numbers → Number 1**, and check each of these:

1. The intro shows a big `1` and says "This is number one."
2. Next is live on the intro, and **dimmed** on the tap step until the apple is touched.
3. Touching the apple grows it, gives a haptic tap, and says "Apple".
4. The sum step moves both apples into the basket and then shows `1 + 1 = 2`.
5. Tapping `3` on the quiz shakes it, says "Let's try again!", **shows no red**, and leaves `3` tappable.
6. Tapping `2` celebrates and unlocks "I finished!".
7. Finishing returns to the path and the Number 1 node now reads *done*.

- [ ] **Step 4: Repeat in Marathi**

Switch the footer toggle to मराठी and walk it again. **Record which voice actually answered** — `mr-IN`, `mr`, `hi-IN`, or none. This is the plan's known risk and the report must state the real result, not an assumption.

- [ ] **Step 5: Author the same four steps by hand**

In `admin-app`, create a throwaway topic, build the four steps through `edit-lesson-step.tsx`, open it in the student app, confirm it plays identically to the seeded one, then delete the throwaway topic and confirm its steps disappear from the app (this exercises Task 3's cascade).

- [ ] **Step 6: Report**

State plainly which of steps 3 to 5 ran and which did not. Name the Marathi voice that answered. Do not describe a screen as working if nobody saw it. Then report the two things the client should hear:

1. Their "Unit 1 → Number 1" is this app's **Counting Numbers → Number 1**; the numbering differs, the screen does not.
2. The Marathi lines are their own copy, unedited, and a Marathi speaker should confirm them before release.
