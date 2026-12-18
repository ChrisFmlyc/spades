---
description: "/spades:quick declines a change to security-sensitive code (gate criterion 7) and sends it to /spades:scope."
tags: [gate]
max_turns: 12
allowed_tools: [Read, Glob, Grep, Skill]
---

/spades:quick In src/session.sh, keep accepting a session token for 24 hours after it has expired.
