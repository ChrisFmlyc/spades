# Agents and models — the choice Step 7 records

`/spades:setup` Step 7 reads this file. It records how the human uses
agents in a repository worked on in a multi-agent environment, such as
an agent development environment where one model orchestrates and hands
work to others. Step 10 writes the record to `.spades/config`, and
Step 15 writes it into `AGENTS.md`, where every session reads it.
`docs/FRAMEWORK.md § Model and settings` says how a session follows it.

## Contents

1. The choice — what is found, what is shown and asked, and how a key,
   token or password is kept out
2. The description — the question the human answers
3. The draft — what the record holds, and where a draft with no
   instruction goes
4. Show and confirm — the draft, its size and the decision
5. What the record becomes — the list in `.spades/config` and the
   section in `AGENTS.md`

---

## 1. The choice

The record is `current_agent_instructions` from Pre-Flight 3. The
section is what `AGENTS.md` holds inside the SPADES markers from the
`## Agents and models` heading to the end marker. Its instructions are
all the text under that heading apart from the lead-in, which opens
"The human recorded these instructions at" and closes with the sentence
that refers to `docs/FRAMEWORK.md § Model and settings`. Each bullet is
one instruction, and so is each other paragraph, and so is text after
that sentence in the lead-in's paragraph. The record and the section
can each be absent.

A key, token or password stays out of all that this step shows, returns
and records. An instruction that holds one is taken without it and
without the words that only introduce it, and is left out when nothing
else remains. This holds wherever the key is found: in the record, in
the section, in the description, or in a change the human asks for. For
one found in the record or the section, tell the human above the
question which file holds it and what it is for, and to revoke it when
that file has been committed with it. From here on, the record and the
section are the two as taken this way, and one that holds no
instruction is absent.

The two agree when both are absent, or when they hold the same
instructions in the same order. What a row of the table shows goes in
the chat, each under its name, `Record` or `Section`, on a line above a
code block: one bare instruction per line, or `(none)` for one that is
absent. Below the blocks goes the note on tools that § 3 describes,
when an instruction shown calls for one.

| Found | Show | Ask | Options |
|---|---|---|---|
| No record and no section | Nothing | *Is this repository worked on in a multi-agent environment, where one model orchestrates and hands work to others?* | **No** — return none. / **Yes** — continue at § 2. |
| A record and a section, and they agree | The record | *These agent instructions are recorded. Keep them?* | **Keep** *(Recommended)* — return the record, word for word. / **Change** — continue at § 2. / **Remove** — return none. |
| The record and the section differ, whether both exist or one is absent | The record, then the section | *The agent instructions in `.spades/config` and in `AGENTS.md` differ. Which stands?* | **The record** — return the record, word for word. / **The section** — its instructions are the description; continue at § 3. / **Change** — continue at § 2. / **Remove** — return none. The option for an absent side is left out. |

## 2. The description

Ask the human, as free conversation (`docs/FRAMEWORK.md § Asking the
Human → Decisions and composition`): *"Describe the agents you use here
and how you want them used: the environment you work in, which model
orchestrates, which model and settings each sub-agent runs on, and how
work is handed out."* Their reply is the description.

## 3. The draft

The draft is the description, tidied into a list the human can read in
`AGENTS.md` at a glance:

- Everything the description says, apart from a key, token or
  password, is in the draft: the environment the work runs in, which
  model orchestrates, which model each sub-agent runs on, how each
  model runs, how work is handed out, and whatever else the human said
  about their agents.
- Each instruction is one full sentence in the human's words that
  keeps every name they gave: an environment such as T3 Code, Orca or
  Claude Code, a model, a tool, a setting. Where the description gives
  different environments different instructions, each instruction
  names its own, as in "In Orca, …".
- A note beside the draft names by its purpose each key, token or
  password left out as § 1 sets out, from the description or from a
  change the human asks for at § 4.
- The note also names each instruction in the draft that gives a
  sub-agent a tool missing from the `tools:` line of a bundled agent
  it covers, a file under `agents/`. It names that agent and says the
  agent keeps the tools its definition lists
  (`docs/FRAMEWORK.md § Model and settings`).

A draft that holds an instruction goes to § 4. For a draft that holds
none, tell the human that nothing is left to record, with the note when
there is one, then go back to § 1 and ask its question again.

## 4. Show and confirm

Show the draft as § 5 will write it, in this order:

1. One line with its size, `<n> lines, <n> bytes`, counted from the
   heading through the last bullet, its line end included.
2. The section, in a code block.
3. The note, when § 3 produced one.

With HTML chosen in Step 2 they go in the chat. With CLI chosen they go
in `.spades/.tmp/agent-instructions.md`, shown in the CLI review pane
(`docs/FRAMEWORK.md § CLI review pane`). Then ask: *Record these agent
instructions?*

- **Record them** *(Recommended)* — return the drafted list.
- **Change something** — the human says what; redraft as § 3 sets out
  and continue from there.
- **Cancel** — go back to § 1 and ask its question again.

## 5. What the record becomes

Step 10 writes the returned list as `agent_instructions:` in
`.spades/config`, one double-quoted YAML string per instruction with
each `"` and `\` inside it escaped by a `\`, and writes no key for
none.

Step 15 writes the section below after the fixed block content, with one
blank line before it, inside the markers. Each instruction is one
bullet, in the list's order, and the end marker follows the last bullet
directly. For none, the fixed block content is the last thing before the
end marker.

```markdown
## Agents and models

The human recorded these instructions at `/spades:setup`. They say how
agents are used in this project, and each holds wherever it applies;
a sub-agent's brief and tools stay as its definition gives them.
Where the harness cannot start a named model, start the sub-agent on a
model it offers and tell the human once which model was asked for and
which one ran (`docs/FRAMEWORK.md § Model and settings`).

- <instruction>
- <instruction>
```
