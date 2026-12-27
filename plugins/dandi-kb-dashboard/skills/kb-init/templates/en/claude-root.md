# CLAUDE.md — {{TITLE}}

A knowledge base: Claude classifies and stores what the user hands over, and searches it to answer when asked.
Nobody is expected to open these files and read them — the user asks and gets answers.

## Where to run and where to store
<!--if:folders-->
- Run from the repository root by default.
- Storage folders: {{TARGET_LIST}}. Decide by what is checked out — if only one is present, use that one.
<!--endif-->
<!--if:many-->
- If more than one is present, **ask which one.** Do not guess.
<!--endif-->
<!--if:!multi-->
- Run from the repository root and store records in the type folders under the root.
<!--endif-->
<!--if:sync-->
- Run from the repository root by default.
- Several PCs share this repository (shared mode). **Each PC has one folder.** Read this PC's name with `git config kb-dashboard.pc`; its folder is the `dir` in `{{SHARE_DIR}}/pcs/<PC name>.json`.
- If there is no name, this PC is not registered yet — do not guess and write into another PC's folder; tell the user to join with the knowledge base setup skill (`kb-init`).
- Things that do not depend on a PC go in `{{COMMON_DIR}}/` (see "PC folders and {{COMMON_DIR}}" below).
<!--endif-->

## Classification (this table is the source of truth for the types in use)

| type | what | where | file name | example |
| --- | --- | --- | --- | --- |
{{TYPE_TABLE}}

- **If the type is unclear, ask.** Do not drop it into `{{REF}}` on your own.
<!--if:sharedonly-->
- Things every target shares go in {{SHARED_DIRS}}.
<!--endif-->

<!--if:sync-->
### PC folders and {{COMMON_DIR}}

| where | what |
| --- | --- |
| this PC's folder | Work done on this PC (todos), things installed or registered on this PC (inventory lines with `pc:`), steps and issues that only hold on this PC, outputs made on this PC |
| `{{COMMON_DIR}}/` | Things that stay useful whatever the PC — prompts, general steps, references and tips, inventory lines without `pc:` (expiry dates, account-level items, cloud schedules) |

- One question decides it: **"If this PC disappeared, would this item still be useful as it is?"** If yes, `{{COMMON_DIR}}/`; if not, this PC's folder.
- Work information is the exception — keep it in the work PC's folder (every PC receives `{{COMMON_DIR}}/`).
- Never write into another PC's folder. If unsure, ask.
- The dashboard in `{{SHARE_DIR}}/` carries every PC's todo and inventory lines and record **titles** (no note text). PCs that do not check out a folder still receive that much.

<!--endif-->
### Changing types (they can grow or shrink)

Types change as records pile up. But **the only way to change them is to edit the table above.**

- A type that is not in the table **does not exist.** Do not create new folders ad hoc.
- Add, remove or rename a type **only after the user approves**, by editing the table.
- **When Claude should propose a change first**
  1. Three or more documents of the same kind have piled up in `{{REF}}/` → propose splitting them into a new type
  2. A type has stayed empty for a long time → propose removing it and folding it into `{{REF}}`
  3. The user keeps handing over the same kind of thing and no type fits → propose one on the spot
- When proposing, report **how many files would have to move.**
- Changing a type means **moving the folder and fixing each file's frontmatter `type:` together.**
  There is no index, so these two are all the type information there is — **fix only one and search breaks.**
- After editing the table, **also update `types` in `.claude/kb-dashboard.json`.** The dashboard (`{{CMD_DASH}}`) reads only that file — otherwise records of a new type drop out of the page as "format warnings". Do not put {{NON_TYPES}} in `types` — the dashboard reads them separately.

## Frontmatter — required in every record file (except `{{OUT_TYPE}}`)

```yaml
---
type: {{REF}}
project: blog-redesign    # related project; omit if none
tags: [search, words]     # words you would search for; one-line array
created: {{TODAY}}
updated: {{TODAY}}
---
```

There is no index file in this repository. **Search works only on file names and this frontmatter.**
A document with empty `tags` is practically unfindable.

## Recording protocol (when the user hands over information)

1. **Decide the type** (one from the table above).
2. **First look for an existing file on the same subject** — Glob for file names, Grep for `tags` and text.
   Creating a new file without looking scatters one subject across files and breaks search.
3. If one exists, **add to that file** and update `updated`. Otherwise create a new one.
4. Do not paste the original as is — **rewrite it following "Writing principles" below.**
5. After saving, **report only the path, in one line.** Do not repeat what you saved.

## Search protocol (when the user asks)

1. Glob for file names → 2. Grep for `tags` and text → 3. Read the candidate files and answer.
4. **If nothing is found, answer "no record".** Do not make up an answer from general knowledge.
5. Give the paths of the files you based the answer on.

<!--if:todo-->
## Todos

Write **one item per line** in `{{P}}{{TODO_FILE}}`.

```text
- [doing] Draft the blog post — project:blog-redesign · due:2026-01-20 · added:2026-01-15 · status:outline finished · checked:2026-01-17 no progress
- [done] Renew the domain — project:blog-redesign · added:2026-01-10 · status:extended for a year · done:2026-01-12
```

- There are only four states: `todo` `doing` `hold` `done`. To change a state, **replace only the word inside the brackets.**
- `status` is the last thing done, in one line. When it changes, replace it instead of adding to it.
- `checked` is the day the line was compared with the real repository, and the result (written by `{{CMD_REFRESH}}`). **Only one per line**, with the date after the key (`checked:YYYY-MM-DD <one line>`).
- When a line becomes `done`, add `done:YYYY-MM-DD`.
- Query with something like `grep "\[doing\]"`.
- When `[done]` passes 20 lines, move them to `{{P}}{{ARCHIVE_DIR}}/done-YYYY.md`.
- If an item needs a longer explanation, make it a record file and keep one line plus the file path in the todo file.

<!--endif-->
<!--if:inventory-->
## Inventory

Write easy-to-forget things in `{{P}}{{INV_FILE}}`, **one item per line**. The dashboard (`{{CMD_DASH}}`) compares them with what is really on this PC (scheduled tasks, hooks) and shows what stopped, what is not recorded and what is about to expire.

```text
- IP change alert — kind:task · pc:<host name> · live:task:ip-watch · every:daily · added:2026-01-15
- Deploy token — kind:expiry · expires:2026-06-30 · where:password manager · added:2026-01-15
```

- **When to add a line**: you created a scheduled task, hook or notification; you issued a token or certificate with an expiry date; you made a temporary fix that should be undone later; you use a runtime or OS with an end-of-support date.
- When you start waiting for an outside reply, add `{{SINCE_KEY}}:YYYY-MM-DD` to the todo line (the days waited are shown).
- Add lines with the dashboard skill's inventory argument. The format is defined in that skill's `references/config.md`.
- **Never write values** — for tokens, passwords and notification topics, write only the name and where it is kept.

<!--endif-->
## Dashboard script

The commands that write one-line records are in the dashboard skill's script. Look in this order and use the first one that exists.

1. `~/.claude/skills/{{DASH_DIR}}/scripts/kb-dashboard.mjs`
2. `.claude/skills/{{DASH_DIR}}/scripts/kb-dashboard.mjs` in this repository
3. Plugin: the most recent `{{DASH_DIR}}/scripts/kb-dashboard.mjs` under `~/.claude/plugins/cache/`

If there is none, say that the dashboard skill is not installed.

## Overview page

Building the dashboard (`{{CMD_DASH}}`) opens an overview page with projects, things that need attention, unattended jobs, artifacts, agents and skills on one page. When the user says one of these, use the commands of the script in "Dashboard script" (do not edit `overview` or `skills` in `.claude/kb-dashboard.json` by hand).

| The user says | Command |
| --- | --- |
| "Pin this artifact" / "Unpin it" | `node <script> pin --root <knowledge base> --url <URL>` / `unpin …` |
| "Describe this project as …", "Call it …" | `node <script> project --root <knowledge base> --name "<project>" --desc "<one line>"` / `--alias "<name>"` |
| "I downloaded this skill", "I made this skill" | `node <script> skill --root <knowledge base> --name "<skill>" --origin installed` / `own` |

- **Never make up a description.** If you do not know, leave it empty and ask.
- The config file is committed with the repository. Say that you changed it.
<!--if:sync-->
- The dashboard is not published while there are uncommitted changes. Ask whether to commit that file.
<!--endif-->

## Writing principles — the reader is Claude, not a person

The user does not read these files directly. They ask and get answers. So write **for search and recombination.**

- **Absolute dates.** `2026-01-15`. Never "last week" or "yesterday" — read later, the reference point is gone.
- **Repeat proper nouns instead of pronouns.** No "it" or "that one" — they never match a search.
- **Each file stands on its own.** If another document is needed, write its path.
- **Keep facts and judgments apart.** Give each judgment a one-line reason.
- Steps as numbered lists, conditions and branches as tables. No long prose.
- Mark what is unconfirmed or guessed as such. Do not mix it with confirmed facts.
- No decoration for humans (greetings, summary intros, emoji).

## Secrets
- Never write passwords, tokens or certificates **in any file.** Record only where they are managed.
- Do not put confidential originals (contracts, customer data, personal data) in the repository. Record only their location.
- A private repository limits access; it is not protection against leaks.

## Per-PC settings
- Values that differ per PC — paths, accounts, tool names — are read from `CLAUDE.local.md` (example: `CLAUDE.local.md.example`).
- Never commit it. If a value is needed and missing, **ask instead of guessing.**

## Scope
- **Do not look into other repositories or folders unless asked.**
