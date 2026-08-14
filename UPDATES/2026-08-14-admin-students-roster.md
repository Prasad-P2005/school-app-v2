# 2026-08-14 — Admin class selector + student roster

## Summary

Added a school-level student roster to the admin app and replaced the Analytics tab with a Students tab.

- **Class picker in the header.** A compact class selector sits in the top-right of the Dashboard and Students headers, shared between the two tabs through a `ClassRosterProvider`. Classes come from the existing `standards` table ("1st standard", "2nd standard", …).
- **Students tab.** The former Analytics tab is now Students. It lists every student and supports client-side class filtering, search, and sorting by name, roll number, division, and class.
- **Dashboard overview.** The Dashboard now shows the selected class and its student count.
- **Backend roster endpoint.** Added `GET /api/admin/students`, protected by the existing admin-role allowlist, backed by a read-only repository that joins `student_profiles`, `user`, `standards`, and `parent_details`.

## Areas touched

- `backend/src/repositories/admin.repository.ts` — new read-only roster query
- `backend/src/services/admin.service.ts` — roster response mapping
- `backend/src/controllers/admin.controller.ts` — `listStudents` handler
- `backend/src/routes/admin.routes.ts` — `GET /api/admin/students`
- `admin-app/lib/types.ts` — `AdminStudent`, `AdminStudentParent`, `Paginated`
- `admin-app/lib/api.ts` — `listAdminStandards`, `listAdminStudents`
- `admin-app/lib/class-roster.tsx` — shared class selection + roster data context
- `admin-app/components/ui/class-picker.tsx` — header class selector
- `admin-app/components/ui/brand-header.tsx` — `trailing` header slot
- `admin-app/constants/theme.ts` — `headerChip` / `headerChipBorder` tokens
- `admin-app/app/(tabs)/_layout.tsx` — Students tab + provider
- `admin-app/app/(tabs)/students.tsx` — student roster screen
- `admin-app/app/(tabs)/index.tsx` — Dashboard class picker + count
- `admin-app/components/ui/app-tab-bar.tsx` — Students tab icon

## Env / ops impact

- No new environment variables.
- No database migration required; reads existing tables.
- Deploy the backend first so `/api/admin/students` exists before the admin app calls it.

## Follow-ups

- The roster is fetched in full and filtered/sorted client-side. If the school grows large, add server-side pagination, search, and sorting later.
- A student whose class was soft-deleted still appears with `standardName: null` and will not match any class filter.
