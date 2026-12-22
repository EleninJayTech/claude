---
name: {{NAME_REFRESH}}
description: Check open todos against the real repositories and this PC, and bring their status up to date
argument-hint: "[none | <project name> | list]"
---

Compare the open lines (`todo`, `doing`, `hold`) in `{{TODO_FILE}}` with the real repositories and with what is on this PC. A todo's status stops at the moment the session that edited it ended — this closes the gap.
The line format and states are defined in "Todos" in the root `CLAUDE.md`, the script location in "Dashboard script".

| `$ARGUMENTS` | What to do |
| --- | --- |
| (none) | Every open line in the target folder |
| `<project name>` | Only lines whose `project:` is that name |
| `list` | Show repository locations and which line maps to which, then stop (no edits) |

## 1. Prepare
1. If the knowledge base is a git repository with a remote, run `git pull --ff-only`. If it fails, stop and say so in one line. Without a remote, or without git, skip this.
<!--if:sync-->
2. The target is **this PC's folder** ("Where to run and where to store" in the root `CLAUDE.md`). Do not edit lines in another PC's folder or in `{{COMMON_DIR}}/`. If this PC is not registered, stop.
<!--endif-->
<!--if:!sync-->
2. Pick the target folder with "Where to run and where to store" in the root `CLAUDE.md`. If unclear, ask.
<!--endif-->
3. Read repository locations from `repos` and `configured` in `node <dashboard script> repos --root <knowledge base>`. For a project that is missing, look **only in the parent folders** of the registered paths; if a folder with that name exists, propose registering it (`repos --set "<name>=<path>"`). Otherwise the line is "cannot check". Never search a whole drive.

## 2. Collect — read only
**Write nothing in other repositories.** Only `fetch`; no pull, checkout, commit or stash. Do not open `.env` files, keys or certificates.

| What | How |
| --- | --- |
| Reference | With a remote: `git fetch -q`, then `origin/<default branch>`. Without one: the local default branch. Read files with `git show <reference>:<path>` |
| Recent commits and tags | `git log <reference> -20 --format='%cs %h %s'`, and the first 5 of `git tag --sort=-creatordate` |
| Unmerged branches | `git branch -a --no-merged <reference>` |
| Progress notes | The top 5 entries of `docs/PROGRESS.md`; the words of the line's title in `docs/PROJECT_PLAN.md`. **If a repository has neither, judge from commits, tags and branches alone** |
| This PC | Only when the line mentions a scheduled task, hook or installed copy: does it exist, when did it last run |
<!--if:artifacts-->
| Published pages | Only **if `docs/status/ops-kit.md` exists**: the published URLs and output names in it |
<!--endif-->

With several repositories you may use one read-only subagent per repository. Give it only that repository's todo lines and the table above, and get back "current state, date, evidence (commit or file), what is left".

## 3. Judge — one result per line

| Result | When | How to write it |
| --- | --- | --- |
| Finished | There is evidence that everything left is done | `--state done --note "<evidence>"` |
| Updated | There was progress, or what is left changed | `--checked "<current state in one line>"` |
| No change | No evidence of progress since the line was written | `--checked "no progress"` |
| Cannot check | The repository is not on this PC, or the evidence is outside it | Do not edit; report only |
| New item | A next step left in the repository that is not in the todos | Propose a new line |

- **Never mark a line done without evidence.** "Probably finished" is "cannot check".
- If a repository's own notes contradict each other, only report it. Do not fix that repository.

## 4. Apply
1. Show the results — `title | result | change`.
2. Apply "updated" and "no change" right away. Apply **state changes to done or hold, and new lines, only as approved** from that one table.
3. Do not edit lines by hand; use the command (it keeps one check note per line): `node <dashboard script> set-todo --root <knowledge base> [--target <target>] --title "<title>" --project "<name>" --existing …`. For a new line, leave out `--existing`.
<!--if:artifacts-->
4. Add published pages whose URL is not in `{{ART_FILE}}` with `node <dashboard script> add-artifact …` (the command skips a URL that is already there).
<!--endif-->
5. In a git repository, `git add` only the edited files by path and ask whether to commit; with a remote, ask about pushing too. Never force. If the connection file has an `After recording:` value, follow it instead of asking.

## 5. Report
- One line: `finished N, updated N, no change N, cannot check N, new N`. Give titles for finished and new, reasons for cannot check.
- List lines due within 7 days separately at the end.
