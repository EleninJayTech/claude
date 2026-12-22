## Records from sessions in other folders (common)

On a connected PC, Claude sessions in other folders also leave one-line records in this knowledge base. That PC's connection file (`~/.claude/rules/kb-*.md`) holds the `<knowledge base>` path, the `<target>` and the `After recording` value; the rules live in these sections. They do not apply to sessions inside this repository.

- **When**: when a unit of work is finished and when the session wraps up (with the wrap-up skill, if there is one). Not at the start.
- **What not to record**: sessions that only asked questions, small fixes finished within the session, anything the user says not to record.
- **Write lines with the commands** — `<script>` is the path in "Dashboard script". If `<target>` is `none`, leave out `--target`.
- **Finish according to `After recording`**

  | Value | Order |
  | --- | --- |
  | `files only` | Run the command only. No git commands |
  | `commit` | the command → `git -C <knowledge base> add <edited file>` → `git -C <knowledge base> commit -m "docs: <what> <title>" -- <edited file>` |
  | `commit and push` | `git -C <knowledge base> pull --ff-only` → `commit` as above → `git -C <knowledge base> push` |

  Never force. If any step fails, leave the edited file and say so in one line.
- This does not replace the notes of the repository you worked in. Never write secrets or confidential originals ("Secrets").
- Report one line: `knowledge base <todo, inventory, …>: <title>`.

<!--if:todo-->
## Todo records from other folders

These answer "what am I working on right now?". Do not copy the work itself.

| Situation | Add to the command |
| --- | --- |
| Work that will continue | `--state doing --note "<last thing done, one line>"` |
| Finished work | `--state done --note "<evidence, one line>"` |
| Stopped or postponed work | `--state hold --note "<reason, one line>"` |
| Decided to do later | `--state todo` |

`node <script> set-todo --root <knowledge base> --target <target> --title "<the work in one line>" --project "<repository folder name>" …`

- For the same work, **reuse the title of the existing line exactly** — a different title creates a new line. If you are not sure it is the same work, let it be a new line.

<!--endif-->
<!--if:inventory-->
## Inventory records from other folders

Add a line when you created a scheduled task, hook or notification channel, issued a token or certificate with an expiry date, or made a temporary fix to undo later.

`node <script> add-inventory --root <knowledge base> --target <target> --title "<name>" --kind "<kind>" [--live "task:<task name>" | --live "hook:user#<script file>"] [--field "<key>:<value>"]…`

- If it is already there the command ends with `EXISTS`. Never write values (tokens, passwords, notification topics).

<!--endif-->
<!--if:artifacts-->
## Artifact records from other folders

Add a line when you published a **new** Artifact or page. Do not record republishing the same page, or pages made as a test and deleted.

`node <script> add-artifact --root <knowledge base> --target <target> --url "<https URL>" --title "<title>" --purpose "<purpose, one line>" --project "<repository folder name>"`

<!--endif-->
