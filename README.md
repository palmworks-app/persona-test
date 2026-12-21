# persona-test

Five made-up testers for Claude Code. Each one uses your app the way a real kind of person would: they click, type, get confused, cheat and complain. Then you get one report of what went wrong, worst first, with steps to repeat each problem.

They can test a website or web app, an HTML app or zip, an Android app (APK), code, or a document or form.

## The testers

| | Who | What they find |
|---|---|---|
| **Gaz** | The worst user your app will ever meet. Mashes buttons, types rubbish, cheats and pokes at whatever is locked. | Crashes, broken forms, cheats, things anyone can get at that they shouldn't. |
| **Maureen**, 68 | Nervous, not good with technology. Reads every word and takes it literally. | Confusing wording, tiny buttons, scary moments, dead ends. |
| **Clive**, 54 | A know-it-all who doesn't. Never reads instructions, then blames the app. | Where confident users go wrong. |
| **Ollie**, 23 | Nosey. Opens every screen and setting, mixes things in odd orders. | Half-built bits, dead ends, settings that clash. |
| **Priya**, 31 | A software engineer checking it's built properly. | Speed, privacy, accessibility, offline, and the details. |

Gaz is clean by default (no swearing). Add `pub` to a Gaz run if you want his pub-mouth version.

## Install

In Claude Code:

```
/plugin marketplace add palmworks-app/persona-test
/plugin install persona-test@persona-test
```

Then, once, in the folder you'll test from:

```
/persona-test:setup
```

It checks what this machine can do, asks you a couple of questions (cloud chat or your own computer, and what you'll mostly test), offers to install a test browser (about 150 MB, one time) and tells you what you can test here.

## Updating

Your copy doesn't update by itself unless you turn that on. Either:

- turn on auto-update once: `/plugin`, then Marketplaces, then persona-test, then enable auto-update; or
- update when you choose: `/plugin marketplace update persona-test`. If the new version doesn't show up, run `/plugin install persona-test@persona-test` again.

## Run a test

```
/persona-test:test gaz https://staging.example.com
/persona-test:test maureen ./my-app.zip
/persona-test:test everyday ./src 20
/persona-test:test all https://staging.example.com
```

The first word is a tester or a group; next is what to test (a path, a web address or an attached file). Add a number of minutes if you want a set time. Otherwise it picks one from how big the app is.

Shortcuts: `/persona-test:gaz`, `/persona-test:maureen`, `/persona-test:clive`, `/persona-test:ollie`, `/persona-test:priya`.

| Group | Who |
|---|---|
| `everyday` | Maureen, Clive |
| `pros` | Priya, Gaz |
| `users` | Maureen, Priya, Clive, Ollie |
| `all` | All five |

## How long it takes (you don't have to watch)

Before anything starts, you're told who's going in, how many minutes each gets, and roughly how long it'll take. You answer once (go ahead, and one after another or all at once), then you're asked nothing more until the report.

| Size of app | Minutes per tester |
|---|---|
| Tiny: 1 to 3 screens | 10 |
| Small: 4 to 8 screens | 20 |
| Medium: log-in, a few forms | 45 |
| Large: payments, scores, admin | 90 |
| Very large | up to 120 |

Those are the most each tester gets. They often finish sooner.

- **One after another:** roughly all their minutes added up. Five testers on a medium app is about 4 hours.
- **All at once:** roughly the longest single tester, about 45 minutes for the same job. It costs the same; it just arrives sooner.

**In a cloud chat** (claude.ai, the Claude app, or Claude Code on the web) you can close the app and come back later. The report will be waiting. This is the easiest way to run long tests.

**On your own computer** the computer must stay on and awake until it's done. If they're using a virtual phone, leave it alone.

**Approvals:** if Claude Code asks you to approve each command, a run stops at the first approval and waits until you answer, even in a cloud chat you've closed. Before you leave, start the run in a mode that doesn't keep asking (such as auto mode, if you have it), or stay for the first few approvals.

## Cloud chat or your own computer?

| What you're testing | Cloud chat | Your own computer |
|---|---|---|
| Website or web app | Yes (the site may first need allowing in the environment's network settings) | Yes |
| HTML app, zip, code, documents | Yes | Yes |
| Android app (APK) | Read only: they look through the app's files but can't tap it | Yes, used for real on a virtual phone |
| Team test (`/persona-test:team`) | No | Yes |
| Watching them in a browser window | No | Yes |

For Android apps on your own computer, you need Android Studio with a virtual phone (Device Manager) running. Testers never use a real phone.

## Safe by default

- Each tester works in its own folder under `persona-runs/` (git ignores it). Your files and the app you gave them are never changed.
- Nothing is really sent. Forms, payments, emails and messages are blocked and logged instead.
- If you allow it, sends can go to **your own test server only**, by host. Never to real people, real accounts or payments.
- Testers make up any names, emails and passwords they need (marked TEST). They don't use yours.
- You approve before anything long, or more than one tester at once, starts.

## Team test

For apps where people join each other: a team, a group, a league or a shared list.

```
/persona-test:team clive ./my-app.apk https://staging.example.com users
```

One tester (the captain) uses the Android app on a virtual phone and sets up a team; the others join it on the website and all test at the same time. You confirm which hosts real sends may go to first: your test server only. If any tester can't get in at all, the whole run stops straight away and you're told why, so you don't pay for a run that can't work.

This needs your own computer with a virtual phone running.

## Top-up runs

After a run, the report lists what each tester didn't reach. Ask for a top-up and each tester gets their own "not reached" list as a focus for the next run.

## What you get

`persona-runs/<date>-<app>/REPORT.md`, with:

- a two-line summary: the worst thing found, and how many findings;
- each finding with its severity, steps to repeat it, and who found it;
- what each tester didn't reach;
- each tester's short story of how it went.

Critical and high findings are checked again before they go in the report.

## Cost

Each tester runs on Claude Opus at high effort for up to their minutes. It uses your Claude plan's usage like any long Claude Code task. `all` on a large app is a big job: you'll be told the size before it starts.

## Your own testers

Copy `personas/TEMPLATE.md` into your project's `.claude/agents/` folder and fill it in. `/persona-test:test <name>` will send them in the same way.

## Try it on a practice app

`trap-test/` has Pint Club, a small made-up app full of bugs and traps, for seeing Gaz at work. See [trap-test/README.md](trap-test/README.md).

## Licence

MIT. See [LICENSE](LICENSE).
