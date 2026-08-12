# TEMPORARY — UI migration workflow

**Status: temporary. Delete this file when the UI migration is done.**

Active only while the app is being migrated onto the plum design system
(`docs/DESIGN_SYSTEM.md`). It exists because that migration is mockup-driven,
screen-by-screen work with a specific failure mode: guessed colours, drifted
spacing and "done" claims that were never run. These rules exist to prevent
exactly that, and they stop being useful the moment the migration ends.

Permanent rules live in `AGENTS.md` (platform gotchas) and `docs/DESIGN_SYSTEM.md`
(the spec). Nothing here overrides them.

## When to delete it

The migration is complete when every screen matches `docs/DESIGN_SYSTEM.md` and
the follow-up table in its §10 (files still carrying hardcoded cobalt or
off-token colour) is empty.

At that point:

1. Delete this file.
2. Remove the `@TEMP-UI-MIGRATION-WORKFLOW.md` line from `CLAUDE.md`.
3. Remove the "Temporary workflow" pointer from the top of `AGENTS.md`.

If any of the three is left behind, the workflow is stale — treat a dangling
reference as a bug, not a decoration.

---

## 1. Track the work with todos

Open a todo list for any migration task that is more than one edit, before
touching code.

- One todo per real step — token change, screen rebuild, shared-component fix,
  verification, doc update. Not one per file, not one per keystroke.
- Mark `in_progress` **before** starting the step and `completed` **immediately
  after** it lands. The list is the user's live progress bar; a stale list is
  worse than none.
- Never tick a step whose verification failed or that you only partly did. If it
  is blocked, leave it `in_progress` and add a todo describing the blocker.
- Verification is its own todo. So is updating the design doc. Both get done in
  the same pass as the code, not "later".

## 2. Be efficient on purpose

- **Batch independent tool calls into one message.** Reads, greps, measurements
  and installs that do not depend on each other go out together.
- **Do not re-read a file you just wrote.** The edit tools fail loudly; silence
  means it landed.
- **When the mockup is unambiguous, build — do not interview.** The mockups
  *are* the requirements. Ask only when two readings would produce materially
  different work, and ask while continuing everything that does not depend on
  the answer.
- Skip the survey of options you are not going to take. State the call, give the
  one-line reason, move.
- Do not spawn subagents or workflows unless the user asks for them.

## 3. Measure the mockup — never eyeball it

Guessed hexes and "looks about right" spacing are the main source of drift.

```powershell
Add-Type -AssemblyName System.Drawing
$b = [System.Drawing.Bitmap]::FromFile("path\to\mockup.png")
"size: $($b.Width)x$($b.Height)"
# a colour at a point
$c = $b.GetPixel(180, 754); "#{0:X2}{1:X2}{2:X2}" -f $c.R, $c.G, $c.B
# a gradient: walk one column clear of the artwork
for ($y = 0; $y -lt $b.Height; $y += 50) { $c = $b.GetPixel(2, $y); "y=$y #{0:X2}{1:X2}{2:X2}" -f $c.R,$c.G,$c.B }
# an element's box: bound the pixels that match it (white button, yellow text, …)
$minX=999;$maxX=0;$minY=999;$maxY=0
for ($y=650; $y -lt 800; $y++) { for ($x=0; $x -lt $b.Width; $x++) { $c=$b.GetPixel($x,$y)
  if ($c.R -gt 245 -and $c.G -gt 245 -and $c.B -gt 245) {
    if($x -lt $minX){$minX=$x}; if($x -gt $maxX){$maxX=$x}
    if($y -lt $minY){$minY=$y}; if($y -gt $maxY){$maxY=$y} } } }
"bbox x=$minX..$maxX y=$minY..$maxY"
$b.Dispose()
```

That gives real gradient stops, real gutters, real control heights and real type
sizes. Write the numbers into `docs/DESIGN_SYSTEM.md` so the next screen
inherits the measurement instead of re-deriving it.

## 4. Tokens first, screens second

- Every sampled value lands in `constants/theme.ts`. Screens and components read
  colour through `useThemeColor` — **no hardcoded hexes**.
- A fixed branded surface (the navy celebration screen, the intro gradient) gets
  tokens that are *identical* in light and dark. Say so in a comment; otherwise
  someone will "fix" it later.
- Do not add a token for a value within a shade of an existing one.

## 5. Reuse before you build

- Look for the existing primitive first: `Button`, `PressableScale`, `Appear`,
  `ThemedText`, `Icon`, `Screen`. Match the surrounding code's idiom, comment
  density and naming.
- Before changing shared behaviour, grep for every consumer and confirm the
  change is right for all of them. Say what you found.
- Preserve behaviour you did not set out to change. A redesigned screen keeps
  its existing entry points and params (e.g. the intro's `?replay=1`).

## 6. Accessibility beats pixel fidelity — and gets documented

A mockup below the 44pt touch floor is not shipped as drawn. Scale the control
or add hit-slop, then record the deviation and its reason in
`docs/DESIGN_SYSTEM.md`. Undocumented deviations get silently re-litigated;
documented ones survive.

Where two mockups disagree (different gutters on sibling frames), pick one value
for the screen, apply it consistently, and flag the choice in the summary.

## 7. Verify, then claim

- Run `npx tsc --noEmit` and `npx expo lint` from `expo-app/` before saying
  anything is done. Report the actual result.
- Never claim "works" for something you have not run. State the gap in one line:
  *"Typecheck and lint pass; not visually verified — that needs a device."*
- If a step failed or was skipped, say so explicitly rather than letting the
  summary imply completeness.

## 8. Keep the design doc in the same commit as the code

`docs/DESIGN_SYSTEM.md` is the spec; `constants/theme.ts` is the source of
truth. When you add a screen pattern or a token, add its section in the same
pass — including the measurements behind it. Delete superseded docs instead of
letting two versions of the design language coexist.

## 9. Close with the judgment calls

End the task with a short report: what changed, then the decisions a reviewer
could not infer from the diff — deviations from the mockup, fixed typos in
supplied copy, elements deliberately dropped, and anything still unverified.
Nothing else needs narrating.
