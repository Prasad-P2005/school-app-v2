# 2026-08-14 — Collapsible chapter sections + topic actions

## Summary

Made the students app's chapter screen easier to scan by collapsing the unit's content into sections and turning each topic into a single-open accordion.

- **Topics / Tests / Practice are now collapsible.** Each section header toggles independently, so a student can collapse a long topic list to reach the tests or practice below.
- **Topics expand to two actions instead of inline content.** Expanding a topic shows *Explanation* and *Video*; each opens the full topic screen, with Video pre-selecting the topic's video tab via `?tab=video`. Only one topic stays expanded at a time — expanding another collapses the previous one.
- **Shared video player.** The inline topic video player was extracted into a reusable component so it can be used by both the topic screen and future content surfaces.

## Areas touched

- `expo-app/components/ui/collapsible-section.tsx` — new independent section accordion
- `expo-app/components/ui/topic-accordion-item.tsx` — new single-open topic accordion with Explanation/Video actions
- `expo-app/components/ui/topic-video-player.tsx` — extracted shared video player
- `expo-app/app/chapter/[id].tsx` — replace flat panels with collapsible sections
- `expo-app/app/topic/[id].tsx` — read `?tab=video` and reuse the shared player

## Env / ops impact

- No new environment variables.
- No database migration required.
- Students app only; no backend changes.

## Follow-ups

- None.
