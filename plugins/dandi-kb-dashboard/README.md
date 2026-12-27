# dandi-kb-dashboard

Two skills for a Markdown knowledge base — a repository of notes classified by frontmatter that Claude files and searches for you. **kb-init** creates one in an empty folder; **kb-dashboard** shows it as local HTML: a one-page overview and a details page.

The details page is one local HTML page for a Markdown knowledge base — a repository of notes classified by frontmatter. A bundled Node script reads the notes and builds the page: todos by status with overdue items on top, published artifact links and local outputs, tips, records by type, tag and project filters, search, each note's text expandable in place, and an optional roster of the subagents you defined across repositories (frontmatter only — name, description, model, effort), and the skills added to this PC — personal, repository, plugin and claude.ai account skills, grouped by origin (Dandi, added by hand, installed), without the ones that ship with Claude (frontmatter only; `"skills": false` turns it off). The page is **view-only** and is written **outside the repository** (`~/.claude/kb-dashboard/`), so no copy of your notes ends up in git or on an external service.

**Overview page.** Every build also writes `<repository folder name>-overview.html` next to the details page — always outside the repository, even in shared mode — and opens it. It keeps to projects and what is being worked on, things that need attention, the state of unattended jobs, pinned and new artifacts, agents, and added skills. It uses the same data as the details page, after anything you withheld or masked, and needs no new config. A job whose state could not be read is shown as "could not be checked", never as fine. If the overview fails, the details page is still built.

**Shared mode (optional).** When several PCs use one private git repository, turn on shared mode (`/dandi-kb-dashboard:kb-dashboard 모드 공유`): each PC gets one folder, and the dashboard becomes one tab per PC plus a common tab. Building then runs `git pull --rebase`, writes this PC's data file (`dashboard/pcs/<PC>.json`) and the combined page (`dashboard/index.html`) **inside the repository**, commits those two files only and pushes. Note text, local file links and absolute paths are left out; sections can be withheld per PC; the list of added skills is left out unless that PC turns it on (`--show skills`); a secret-looking value stops the publish. Push failures are reported as authentication, network or conflict, and the page is kept. The default stays local.

## Install

```
/plugin marketplace add EleninJayTech/claude
/plugin install dandi-kb-dashboard@dandi
```

Third-party marketplaces don't auto-update by default — enable it in `/plugin` → Marketplaces, or run `/plugin marketplace update dandi` to refresh the listing, then `claude plugin update dandi-kb-dashboard@dandi`.

## Skills

| Command | What it does | Arguments |
|---|---|---|
| `/dandi-kb-dashboard:kb-init` | Creates a knowledge base in an empty folder: a root `CLAUDE.md` with the classification table, target and type folders, a todo file, project skills (`/log`, `/find`, `/report`; with a todo file `/todo` and `/refresh`; with an inventory too, `/sync`), a README, `.gitignore`, and the dashboard config. Existing files are never overwritten; no remote repository is created. Asks for the mode first — local (default) or shared (one folder per PC, pushes after asking) — and adds this PC's folder to an existing shared knowledge base (join). `갱신` compares an existing knowledge base with the current template and adds only what is missing and you pick. `연결` lets Claude sessions in other folders leave one-line records here | optional folder path, `갱신` (update; read-only until you pick), `연결 <켜기\|끄기\|상태>` (connect other folders: on, off, status) |
| `/dandi-kb-dashboard:kb-dashboard` | Builds the overview and details pages and opens the overview in the browser | none (build and open), `아티팩트 <URL> <title>` (record one published artifact link; no commit), `고정 <URL>` / `고정해제 <URL>` (pin or unpin an artifact on the overview), `프로젝트 <name> <description>` (describe a project on the overview; both edit the config, no commit), `인벤토리 [what to record]` (list stopped or unrecorded automations and record them one line each; no commit), `저장소` (show and register where the repositories in the config are on this PC), `감시 <켜기|끄기|상태>` (turn the session-start check on/off, or show it), `설정` (create or edit the config), `점검` (check the config and note formats), `모드 [공유\|로컬]` (show or switch the shared mode), `공유점검` (preview what this PC would publish) |

Manual invocation only — Claude never starts it on its own.

The first run creates `<repo>/.claude/kb-dashboard.json` with you: target folders, record types, todo states and the page language (`ko` or `en`). The script follows that file only. A knowledge base made by kb-init already has this file, so the dashboard opens without the setup step.

## Recording work from other folders (optional, off until you turn it on)

`/dandi-kb-dashboard:kb-init 연결 켜기` changes two things in your global Claude Code settings, after showing them and asking: it creates `~/.claude/rules/kb-<folder name>.md` and adds one entry to `permissions.additionalDirectories` in `~/.claude/settings.json` (backed up first), which lets sessions read the knowledge base without a prompt — writing still follows each session's permission mode. You choose what happens after a line is written: nothing, commit, or commit and push. With push, lines go to your remote without asking from then on. `연결 끄기` removes only what was added.

Repository paths differ per PC, so the shared config holds repository names and each PC keeps the paths in `~/.claude/kb-dashboard/repos.json` (never committed).

## Inventory and the session-start check

An optional inventory file (`inventory.file` in the config) holds one line per easy-to-forget thing: scheduled tasks, hooks, notification channels, update settings, cloud schedules, expiry dates, temporary fixes, end-of-support dates, pending replies, and where secrets are kept (names only — never values). When the page is built, the script **reads** this PC: Windows scheduled tasks (via the built-in Windows PowerShell 5.1, so the check survives a missing `pwsh`), hooks in your Claude Code settings, plugin, marketplace and MCP server names. It flags tasks that failed, have not run for well past their period (at least four days), point at a missing program or script, are disabled, are gone, or use a version-pinned `WindowsApps` path, and lists user-made tasks and hooks that are not recorded yet. It never changes a task. Scheduled tasks are read on Windows only; elsewhere the page shows the records and the Claude Code side.

The plugin carries a `SessionStart` hook that runs this check once a day — but it does nothing until you run `/dandi-kb-dashboard:kb-dashboard 감시 켜기` for a repository (state file `~/.claude/kb-dashboard/watch.json`). When something is wrong it adds one line to the session context for Claude to pass on. On a company PC, check your policy first: plugins run code with your permissions.

## Requirements

Node.js 18 or later. Reading scheduled tasks uses Windows PowerShell 5.1 (`%SystemRoot%System32WindowsPowerShell1.0powershell.exe`), which ships with Windows. Built-in modules only — nothing to `npm install`. Tested on Windows 11; macOS and Linux open the page with `open` / `xdg-open` (not yet verified).

## Uninstall

```
/plugin uninstall dandi-kb-dashboard@dandi
```

If you connected other folders, run `/dandi-kb-dashboard:kb-init 연결 끄기` **before** uninstalling. Uninstalling removes the skills and the session-start hook. Delete the generated pages, `watch.json` and `repos.json` in `~/.claude/kb-dashboard/` yourself. The config `.claude/kb-dashboard.json` and any artifact list file belong to your repository and stay there. A knowledge base created by kb-init (folders, notes, `CLAUDE.md`, the project skills) belongs to your repository and stays. If you used shared mode, removing `dashboard/` from the repository (`git rm -r dashboard`) is your call; run `git config --local --unset kb-dashboard.pc` in each clone.

## Already installed via the Dandi drop-in docs?

If `kb-init` or `kb-dashboard` also exists in `~/.claude/skills/` (or this project’s `.claude/skills/`) (copied by `03_확장기능-설치-체크리스트.md` §18), both copies show up. Keep one.

## Language

Skill instructions are written in Korean. Claude follows them the same way whatever language you chat in. The page itself is Korean or English, set by `lang` in the config.

## License

MIT — see `LICENSE`.
