# UPDATES

Agent-maintained change log for this repository.

## Rule for every agent

**On every commit to `main`, add or update a note in this folder.**

Do this before or as part of the commit that lands on `main`:

1. Create a new markdown file, or append to an existing dated file, under `UPDATES/`.
2. Name new files: `YYYY-MM-DD-short-slug.md` (example: `2026-08-12-admin-auth-allowlist.md`).
3. Include at least:
   - **Date**
   - **Commit summary** (what changed and why)
   - **Areas touched** (paths: `backend/`, `admin-app/`, `expo-app/`, migrations, etc.)
   - **Env / ops impact** (new env vars, seed steps, migration commands) — never paste secret values
   - **Follow-ups** if anything is left incomplete
4. Stage the UPDATES file(s) in the **same commit** as the code change whenever possible.
5. Never commit `.env` or other secrets. Prefer `.env.example` for documented keys only.

## Why

So any agent (or human) picking up the repo can skim `UPDATES/` and know what recently changed on `main` without reconstructing history from diffs alone.
