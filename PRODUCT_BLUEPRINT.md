# ORBIT AI — V2 Product Blueprint

## Project line
This is an isolated V2 development line. The existing production project and its GitHub Pages deployment remain unchanged.

## Product objective
Build ORBIT AI as a Personal Operating System that converts long-term life outcomes into measurable goals, daily actions, evidence, reviews, and an auditable history.

## Core operating model
Every record belongs to a date and a life module. Day 2 must never overwrite Day 1.

### Daily execution record
Each day contains:
1. Daily intention and top priorities.
2. Planned schedule and actionable missions.
3. Mission owner/status (initially the user), due window, and expected outcome.
4. Action notes and evidence/result.
5. Blockers and corrective action.
6. End-of-day review and rating.
7. Audit events with timestamp, day, module, action, and previous/new status where applicable.

### Six life modules
- Body & Fitness
- Mind & Learning
- Career & Business
- Finance
- Relationships
- Personal Discipline

Each module contains:
- Outcome / goal
- Metric and unit
- Baseline/current value
- Target value and target date
- Weekly milestones
- Next action
- Evidence
- Weekly review and adjustment

## Day 1–30 programme

| Days | Phase | Required outcome |
|---|---|---|
| 1–3 | Baseline | Record current state, constraints, available time, and starting measurements |
| 4–7 | Plan | Define one primary outcome and measurable target per active module |
| 8–14 | Execution | Complete daily actions and capture evidence |
| 15–21 | Improvement | Review gaps, remove blockers, and adjust actions |
| 22–28 | Consolidation | Repeat high-value actions and measure consistency |
| 29–30 | Review | Compare baseline to current state and set the next 30-day cycle |

## Navigation and screens
1. Command dashboard: today's priorities, progress, upcoming reviews, and alerts.
2. Day workspace: date selector, plan, missions, action/evidence, blockers, review.
3. Life modules: six module workspaces and their goals.
4. Weekly review: planned vs actual, evidence, missed actions, trends, corrections.
5. Audit book: searchable chronological event history.
6. Data & settings: local autosave, export, import, backup validation, theme.

## Data integrity requirements
- Persist daily records by ISO date and stable record ID, not by a single mutable Day 1 object.
- Keep module records independent from daily records.
- Autosave edits with a visible saved / saving / error state.
- Export a versioned JSON backup containing all records, settings, and audit history.
- Validate imported backups before replacing current data; offer a merge/restore strategy in a later release.
- Never silently clear or replace existing user data.
- Clearly label local-only storage until a secure cloud sync service exists.

## Delivery phases
### V2.1 — Reliable foundation
- Date-based daily records and navigation.
- Six module goal records.
- Autosave and versioned export/import.
- Audit event history.
- Mobile-first responsive layout.

### V2.2 — Measurement and reviews
- Weekly review workflow.
- Baseline vs target vs current metrics.
- Missed-action and blocker tracking.
- Module and overall progress summaries.

### V2.3 — Intelligence
- Rule-based recommendations from recorded data.
- Cross-module trends and correlations.
- Reminders and review prompts.
- AI-generated weekly summaries, with user confirmation before changing goals.

## Acceptance criteria
- Saving Day 1 and then Day 2 preserves both independently after refresh.
- Every module's goal and progress survives refresh and export/import.
- Editing a mission records its action and evidence under the selected day.
- Daily completion does not automatically imply a day is fully reviewed.
- A day is marked reviewed only after an explicit review action.
- Audit history shows what changed, when, and where.
- Backup import rejects malformed data without damaging existing records.
- The UI clearly distinguishes local device storage from cloud sync.

## Out of scope for the first V2 delivery
- Automatic access to phone sensors or private health/financial accounts.
- Unapproved external account connections.
- Claims of AI coaching based on data the app has not collected.
- Cloud sync until authentication, encryption, and conflict handling are designed.

## Production protection
All V2 work stays on branch `orbit-ai-v2-development`. Do not merge to the production branch or change GitHub Pages deployment until the V2 acceptance criteria are tested and approved.
