---
name: {{NAME_SYNC}}
description: Refresh todos, check the inventory and rebuild the dashboard with a single approval
argument-hint: "[none | check]"
---

Run `{{CMD_REFRESH}}`, the inventory check and the dashboard in one go. **Finish all reading first, then ask for approval once, with one table.** The todo rules live in `.claude/skills/{{NAME_REFRESH}}/SKILL.md` — this file only sets the order and how they are combined.

| `$ARGUMENTS` | What to do |
| --- | --- |
| (none) | Steps 1–7 |
| `check` | Steps 1–4. Show the table and stop — write nothing (no git pull either, only `fetch`) |

`<script>` is the path in "Dashboard script" in the root `CLAUDE.md`.

1. **Prepare** — step 1 of `{{NAME_REFRESH}}`. If the pull fails, stop.
2. **Check formats** — `node <script> check --root <knowledge base>`. Do not fix warnings; list them under the table.
3. **Collect and judge** — steps 2–3 of `{{NAME_REFRESH}}`. Then `node <script> inventory --root <knowledge base> --json`:
   - `flagged` (possibly stopped, overdue, due soon) is reported only.
   - `unrecorded` (scheduled tasks and hooks on this PC that are not recorded) are candidates. **If the purpose or period is unknown, write `unknown` — do not make it up.**
4. **Approve** — show one table, including what goes in without approval.

   | Group | Items | Approval |
   | --- | --- | --- |
   | Todos | updated, no change | applied right away |
   | Todos | changes to done or hold, new lines | only the chosen ones |
<!--if:artifacts-->
   | Artifacts | missing URLs | added right away |
<!--endif-->
   | Inventory | unrecorded candidates | only the chosen ones |
5. **Apply** — the commands in step 4 of `{{NAME_REFRESH}}`, then for each chosen inventory item `node <script> add-inventory --root <knowledge base> [--target <target>] --title "<name>" --kind "<kind>" --live "<value from unrecorded>"`.
6. **Commit the records** — same as item 5 in step 4 of `{{NAME_REFRESH}}`. Skip it without git. If it fails, stop and say so.
7. **Dashboard** — `node <script> build --root <knowledge base> --open`. It builds the details page and the overview page, and opens the overview. **Never before step 6.**
<!--if:sync-->
   With uncommitted files the page is not published (`sync=skipped:dirty`); the overview is still built. If step 6 was declined, say that too.
<!--endif-->

Report: step 5 of `{{NAME_REFRESH}}`, then `inventory added N, flagged N, left unrecorded N`, then the `OK …` and `OVERVIEW …` lines of the dashboard output.
