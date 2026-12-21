# Groups

A group is a name and a list of personas. `/persona-test:test <group> <target>` sends each one in and puts all their results in one report. Every persona is a separate run, so a group of five costs about five runs.

| Group | Personas | What for |
|---|---|---|
| everyday | maureen, clive | real users getting it wrong |
| pros | priya, gaz | breaking it on purpose |
| users | maureen, priya, clive, ollie | everyone but Gaz |
| all | gaz, maureen, priya, clive, ollie | the whole crew |

Your own personas (agents in your project's `.claude/agents/`) can be named too, on their own or in a run alongside these.
