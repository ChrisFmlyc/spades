# Agents and models — the choice Step 7 records

`/spades:setup` Step 7 reads this file. It records how the human uses
agents in a repository worked on in a multi-agent environment, such as
an agent development environment where one model orchestrates and hands
work to others. Step 10 writes the record to `.spades/config`, and
Step 15 writes it into `AGENTS.md`, where every session reads it.
`docs/FRAMEWORK.md § Model and settings` says how a session follows it.

---

## 1. The choice

The current record is `current_agent_instructions` from Pre-Flight 3.

**No current record.** Ask: *Is this repository worked on in a
multi-agent environment, where one model orchestrates and hands work to
others?*

- **No** — return none.
- **Yes** — continue at § 2.

**A current record.** Show it in a code block, one instruction per
line, and ask: *These agent instructions are recorded. Keep them?*

- **Keep** *(Recommended)* — return the current record, word for word.
- **Change** — continue at § 2; the confirmed draft replaces the record.
- **Remove** — return none.

## 2. The description

Ask the human, as free conversation (`docs/FRAMEWORK.md § Asking the
Human → Decisions and composition`): *"Describe the agents you use here
and how you want them used: which model orchestrates, and which model
and settings each sub-agent runs on."* Their reply is the description.

## 3. The draft

Draft the record from the description:

- Each instruction is one sentence, with the model names, settings and
  roles as the human gave them.
- The record holds what the description says about agents, models and
  their settings. A note beside the draft names every other part of the
  description and says that it belongs in the human's own part of
  `AGENTS.md`, outside the SPADES markers.
- A key, token or password in the description stays out of the record,
  and the note says which value was left out.

Show the section as § 4 will write it, with its size in lines and
bytes, in a code block in the chat. With CLI chosen in Step 2, write it
to `.spades/.tmp/agent-instructions.md` and show it in the CLI review
pane. Then ask: *Record these agent instructions?*

- **Record them** *(Recommended)* — return the drafted list.
- **Change something** — the human says what; redraft, show the
  section again and ask again.
- **Cancel** — return the current record, or none where there is none.

## 4. What the record becomes

Step 10 writes the returned list as `agent_instructions:` in
`.spades/config`, one item per instruction, and writes no key for none.

Step 15 writes the section below after the fixed block content, with one
blank line before it, inside the markers. Each instruction is one
bullet, in the list's order. For none, the fixed block content is the
last thing before the end marker.

```markdown
## Agents and models

The human recorded these instructions at `/spades:setup`. They set the
model and settings of each sub-agent a session starts in this project.
Where the harness cannot start a named model, start the sub-agent on a
model it offers and tell the human once which model was asked for and
which one ran (`docs/FRAMEWORK.md § Model and settings`).

- <instruction>
- <instruction>
```
