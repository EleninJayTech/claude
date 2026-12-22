# {{TITLE}}

A knowledge base you use through Claude Code.

Hand over information and Claude classifies and stores it; ask and it finds the answer.
Nobody is expected to open the files and read them — **you ask and get answers.**

> **The rules live in `CLAUDE.md`.** Classification, recording and search steps are all there,
> and it is the file Claude reads automatically at the start of a session. This README is for people.

## How to use

Run `claude` in this folder and use the commands below.

| Command | What |
| --- | --- |
| `{{CMD_LOG}} <text>` | Classify and store what you hand over |
| `{{CMD_FIND}} <question>` | Answer from the stored records |
<!--if:todo-->
| `{{CMD_TODO}}` | List, add and change todos |
| `{{CMD_REFRESH}}` | Check open todos against the real repositories and update their status |
<!--endif-->
<!--if:upkeep-->
| `{{CMD_SYNC}}` | Refresh todos, check the inventory and rebuild the dashboard in one go |
<!--endif-->
| `{{CMD_REPORT}} <topic>` | Collect related records into an md or html output |
| `{{CMD_DASH}}` | See an overview page and a details page with every record, as local HTML (when the Dandi `kb-dashboard` skill is installed) |

You can also just talk: "record this", "how did I do that again".

## Folders

| Path | What |
| --- | --- |
| `CLAUDE.md` | **The rules** — classification, recording and search steps, writing principles |
| `.claude/skills/` | The commands above |
| `.claude/kb-dashboard.json` | Dashboard config — update it when you change the classification table |

Layout of the record folder ({{P_LABEL}}):

```text
{{FOLDER_TREE}}
```

<!--if:many-->
## Using it on several PCs

To keep only one side's records on a PC, clone with sparse-checkout.

```bash
git clone --filter=blob:none --sparse <remote URL>
cd <folder>
{{SPARSE_LINES}}
```

Root **files** (`README.md`, `CLAUDE.md`, `.gitignore`) are always checked out, whatever the setting.
**Leave out `.claude/` and the commands never arrive — they silently stop working.**
To get everything, run `git sparse-checkout disable`.

<!--endif-->
<!--if:sync-->
## Using it on several PCs (shared mode)

Each PC has one folder, and the dashboard (`{{CMD_DASH}}`) gathers every PC's status into one page, `{{SHARE_DIR}}/index.html`, then commits and pushes it.

To add a PC:

1. Clone this repository on that PC — `git clone <remote URL>`.
2. Run `claude` in the clone and call the knowledge base setup skill (`kb-init`). It asks for the PC name and whether it is a work or personal PC, then creates that PC's folder.
3. Call `{{CMD_DASH}}`; the dashboard is published with one more tab.

If you replaced a PC, the new one can take over the old one's folder: clone the repository on the new PC, call `kb-init` and choose **"take over the old PC's name"**. The old PC can no longer publish. If you keep an inventory, change the host name only on `pc:<old host name>` lines for things you set up again on the new PC, and delete the rest.

To keep only this PC's folder on it, clone with sparse-checkout. **Never leave out `.claude`, `{{SHARE_DIR}}` or `{{COMMON_DIR}}`.**

```bash
git clone --filter=blob:none --sparse <remote URL>
cd <folder>
git sparse-checkout set .claude {{SHARE_DIR}} {{COMMON_DIR}} <this PC's folder>
```

`{{SHARE_DIR}}/` holds the other PCs' todo and inventory lines and record **titles** (no note text). That much reaches this PC even if you do not check out their folders.

<!--endif-->
## Per-PC settings

Values that differ per PC — paths, accounts, tool names — go in `CLAUDE.local.md`. It is never committed.
Copy `CLAUDE.local.md.example` to `CLAUDE.local.md` in the same folder and fill it in.

> **Do not write passwords or tokens in `CLAUDE.local.md` either.** Write only where they are managed.
