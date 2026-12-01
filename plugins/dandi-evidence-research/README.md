# dandi-evidence-research

Run evidence-based research that judges many candidates against your own filters, on any topic. A twenty-questions intake (four multiple-choice questions per round, with contradictions and risks pointed out after each round) turns loose notes into a brief with goals, constraints, candidate filters and one shared set of verdict rules. The skill then builds a research folder — research rules, an evidence ledger format, per-stage prompts, a verification prompt and a handoff document — and runs each stage with separate subagents: one researches, a different one reopens every URL to verify, and a third applies only the findings that survive a check against the brief. Every number carries an evidence ID; cells without evidence are scored as `1 (no evidence)` instead of being hidden. It ends with a handoff document the next session can pick up from, and a result page.

This is not the built-in deep-research skill — that one writes a single narrative report from many sources. This one judges candidates against filters and keeps an evidence ledger and a verification loop.

## Install

```
/plugin marketplace add EleninJayTech/claude
/plugin install dandi-evidence-research@dandi
```

Third-party marketplaces don't auto-update by default — enable it in `/plugin` → Marketplaces, or run `/plugin marketplace update dandi` to refresh the listing, then `claude plugin update dandi-evidence-research@dandi`.

## Skills

| Command | What it does | Arguments |
|---|---|---|
| `/dandi-evidence-research:evidence-research` | No argument: read the current folder and suggest the next step. `intake` builds the brief through questions; `scaffold` creates the research folder; `run` runs research / verify / fix subagents for a stage or bundle; `verify` re-verifies one result document; `report` finishes the handoff document and result page | `[intake \| scaffold \| run <stage\|bundle> \| verify <result doc> \| report]` |

Before research starts you decide whether evidence fetched outside WebFetch (raw curl, text extracted from PDFs) counts — the skill never decides that for you. Nothing is written without showing the file list first, and the skill never signs up, pays, posts or sends anything.

## Requirements

A tool that can open web pages (WebFetch). Research runs several subagents per stage and uses a lot of usage — try one bundle end to end first.

## Uninstall

```
/plugin uninstall dandi-evidence-research@dandi
```

No hooks or settings to remove. Research folders you created stay — they are your data.

## Already installed via the Dandi drop-in docs?

If `evidence-research` also exists in `~/.claude/skills/` (or this project's `.claude/skills/`) (copied by `03_확장기능-설치-체크리스트.md` §23), both copies show up. Keep one.

## Language

Skill instructions and templates are written in Korean. Claude follows them the same way whatever language you chat in, and writes the research files in your output language.

## License

MIT — see `LICENSE`.
