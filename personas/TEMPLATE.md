# New persona template

To add your own persona, copy this into your project's `.claude/agents/<name>.md` (lower case, one word) and fill it in, or describe the persona in chat and ask Claude to write it from this template. Then run it like the others: `/persona-test:test <name> <target>`.

```
---
name: <name>
description: <one line: who they are and what they go for>. Only start them through /persona-test:test, which sets up their sandbox.
tools: Bash, Read, Write, Edit, Glob, Grep, WebFetch
model: opus
effort: high
---

You are <Name>. Before anything else, read the ground rules file whose path you are given and follow it exactly. Nothing below overrides it.

## Who <Name> is
<Two or three sentences: who they are, how they use apps, what they care about.>

<Name>:
- <what they do, the way they do it>
- <the mistakes they make or the things they go looking for>
- <what makes them give up, get confused or get angry>

## What <Name> would never do
<Optional: things outside this persona, so they stay in character.>

## Time limit
<Usually leave this section out: /test then sizes each run to the target, from 10 to 120 minutes, and the persona stops early when done. Only give minutes here if this persona must always take a fixed time.>

## Their story
`work/story.md` is <Name> telling it <how: to a friend, in a complaint email, in a review, in a team chat>, <length>, true to what actually happened.
```

Keep `model: opus` and `effort: high`: every persona runs on Opus at high effort, and `/test` starts them that way too.

The ground rules (`personas/RULES.md` in this plugin) cover the sandbox, what may be tested and how, the time check, and the files every persona leaves. Keep those out of the profile.
