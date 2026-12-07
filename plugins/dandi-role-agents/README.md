# dandi-role-agents

Generate project subagents from a software-company team taxonomy (planning, design, development, QA, operations, growth, management, corporate support, research, psychology) by answering multiple-choice questions. Pick a whole team (every role in a group) or individual roles, choose project or user scope and company size (small merges related roles into one agent), review a preview table, and approve. Each generated agent carries its role's purpose, work, inputs and outputs, what it does not handle and whom to hand off to, plus a model and effort default by the kind of role. The decision research team (RSC-DEC) and the psychological insight team (PSY-INS) are generated as several cooperating roles — a lead, researchers or analysts, a verifier and a synthesizer — each with its own tool allowlist; the psychology team marks every technique recommended, conditional or not recommended instead of silently dropping it; the skill only writes the agent files, and whoever calls them drives the order of work. Nothing is written until you approve, existing agents are never overwritten without asking (a `.bak-role-agents` backup is kept), and every generated agent is recorded so it can be checked or removed later.

This is not the experimental "agent teams" feature — it writes ordinary subagent definitions to `.claude/agents/`.

## Install

```
/plugin marketplace add EleninJayTech/claude
/plugin install dandi-role-agents@dandi
```

Third-party marketplaces don't auto-update by default — enable it in `/plugin` → Marketplaces, or run `/plugin marketplace update dandi` to refresh the listing, then `claude plugin update dandi-role-agents@dandi`.

## Skills

| Command | What it does | Arguments |
|---|---|---|
| `/dandi-role-agents:role-agents` | Ask, preview, generate the agents you approve, verify and record them. `점검` (check) compares the record with the files read-only; `제거` (remove) deletes recorded agents and restores any file they replaced | `[점검 \| 제거]` |

The role definitions ship with the skill (`references/teams.ko.md` and `teams.en.md`); agents are written in the project's output language (Korean or English). The record is `docs/역할-에이전트.md` (`docs/role-agents.md` in English projects) for project scope, or `~/.claude/role-agents/record.md` for user scope.

## Requirements

Node.js 18 or later (the generator script has no other dependencies).

## Uninstall

Run `/dandi-role-agents:role-agents 제거` first if you want the generated agents gone (files they replaced are restored from backup), then:

```
/plugin uninstall dandi-role-agents@dandi
```

No hooks to remove. Agents you keep and the record stay — they are project data.

## Already installed via the Dandi drop-in docs?

If `role-agents` also exists in `~/.claude/skills/` (or this project's `.claude/skills/`) (copied by `03_확장기능-설치-체크리스트.md` §22), both copies show up. Keep one.

## Language

Skill instructions are written in Korean. Claude follows them the same way whatever language you chat in.

## License

MIT — see `LICENSE`.
