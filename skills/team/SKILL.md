---
name: team
description: Team test - one persona captains in the Android app on a virtual phone and sets up a team or group, the others join it on the website, all at once on your test server, then one report on how it went.
argument-hint: <captain> <apk> <web address> <joiners> [minutes or name:minutes] [approved]
disable-model-invocation: true
---


Run a team test: $ARGUMENTS

One persona (the captain) uses the Android app on an emulator and sets up a team. The others join that same team on the website, each in their own browser, and all of them test in their own way at the same time. Follow the `/persona-test:test` instructions for everything this doesn't change; its steps are referred to below as "test step N". The ground rules are `${CLAUDE_PLUGIN_ROOT}/personas/RULES.md`.

1. **Who and what.** The first word is the captain persona, then the APK (a path or an attached file), the web address, and the joiners (personas, or a group from `${CLAUDE_PLUGIN_ROOT}/personas/groups.md`, never including the captain). Any persona can be written `name:minutes` (for example `gaz:60`) to give that one its own time. Then optionally a number of minutes for the rest, and the word `approved` if the owner has already approved the hosts, the time and running several at once. If anything is missing, ask for it and stop.
   - This needs a computer with an emulator: `adb devices` must list a serial starting `emulator-`. If there is none (always so in a cloud chat), stop and say a team run needs their own computer with a virtual phone running.

2. **Real sends: which hosts.** The personas must really create and join the team, so sends are let through to the test server, and only to it. The hosts are the web address's host, plus the app's own server if it is a different host (look for `apiBase` or `https://` addresses in the APK's `assets/app.config` and `assets/index.android.bundle`). Only hosts that belong to the test the owner gave you: never a third party (sign-in providers, payments, email or text services, analytics). Unless the arguments say `approved`, tell the owner the exact hosts and ask them to confirm before going on.

2b. **Check the website before anyone starts.** Fetch the web address once (for example `curl -sS -L -o /dev/null -w "%{http_code} %{content_type}" <address>`). If it doesn't answer with a web page (blocked, an error, a 404, or only a line of data), send nobody in, not even the captain: tell the owner what it returned and stop.

3. **Time and cost.** Size it as test step 3 does (or use the minutes given). Every persona gets those minutes unless written `name:minutes`. Tell the owner in one message: each persona's minutes, how long it might take (about the longest persona's minutes plus 10 to 15 for the team to form and for checking), how many run at once and that this costs that many runs at the same time, and that their computer must stay on and awake with nobody touching the virtual phone. Unless the arguments say `approved`, ask before starting and wait. After that, ask nothing more until the report, unless the run is cut short (steps 6 and 6b).

4. **Sandbox.** Work out the short name as in test step 5. Name this chat `Team-<AppName>-<run number>` (count earlier `persona-runs/*-<short name>-team` folders). Make the run folder `persona-runs/<UTC date and time as YYYYMMDD-HHMM>-<short name>-team/`, with `<persona>/target/` and `<persona>/work/` for each persona:
   - the captain's `target/` holds a copy of the APK; each joiner's `target/url.txt` holds the web address;
   - in each persona folder (next to `work/`, not inside it) write `allow-send.txt`: the hosts from step 2, one per line, and nothing else;
   - give each joiner its own browser port: 9223, 9224, 9225 and so on.

5. **Captain first.** Start the captain alone (`subagent_type: "persona-test:<captain>"`, `model: "opus"`, `effort: "high"`), with only these lines:
   ```
   Test this.
   Ground rules: ${CLAUDE_PLUGIN_ROOT}/personas/RULES.md
   Target: <absolute path to the captain's target/ folder>
   Run folder: <absolute path to the captain's persona folder>
   Time: <minutes> minutes
   Emulator: <serial>
   Real sends: <hosts from step 2, comma separated>
   Role: captain. Set up a team first, write its join code or link to work/team.txt as soon as you have it, then carry on testing.
   Focus: <only if given, see below>
   ```

   **Focus (optional).** If the owner asks for a top-up on an earlier run, or names things to concentrate on, give each persona one extra line, `Focus: <what>`, holding only that persona's own part: for a top-up, their own "Not reached" list from the earlier report (read it from that run folder), in plain words. Nothing else from the earlier run goes in: no findings, stories or other personas' results.
   Then wait for the code: check whether `<captain folder>/work/team.txt` exists once a minute (`sleep 60` between checks, nothing else), for up to 15 minutes.

6. **Joiners together.** As soon as `team.txt` has a code or link, start all the joiners at once (several Agent calls in one message), each with only these lines:
   ```
   Test this.
   Ground rules: ${CLAUDE_PLUGIN_ROOT}/personas/RULES.md
   Target: <the web address>
   Run folder: <absolute path to their persona folder>
   Time: <minutes> minutes
   Browser port: <their port>
   Real sends: <hosts from step 2, comma separated>
   Team: <the code or link from team.txt, exactly as written>
   Focus: <only if given, as in step 5>
   ```
   If no code appears within 15 minutes, don't start the joiners: the team test can't work without a team. Stop the captain (TaskStop), clean up, and tell the owner the run was cut short and why, from the captain's log. Nothing else from the captain is passed on.

6b. **Cut it short if anyone can't get in.** While they run, check once a minute (`sleep 60` between checks) for a `work/stop.txt` in any persona's folder. Each persona writes one if it can't reach its part of the test at all (see the ground rules). If one appears, stop every persona at once (TaskStop on each), clean up as in step 7 below, and tell the owner straight away in a few lines: who couldn't get in, what they saw (from their `stop.txt`), and roughly how many minutes ran. Don't write a full report and don't re-check anything; just say what findings, if any, were already recorded. The run is over: one tester locked out means the team test isn't worth finishing.

7. **Check.** When all have finished, check each one as test step 7 says. Re-check critical and high findings under the same rules: a joiner's through their own `work/browser.js` on their own port (with their `allow-send.txt` still in place), the captain's on the same emulator. Then compare their logs for the team itself, using only what they recorded: did everyone end up in the team, did the captain see the joiners (and they see the captain and each other), and did what one did show up for the others when it should. Problems found this way go in as findings with every persona involved under "Found by"; add none they didn't see.
   - **Clean up** as test step 7 says (browsers on every port, logcat, `phone.sh restore`, uninstall the app). Leave the test team and its TEST accounts on the server: tell the owner they are there, with their names, so they can delete them.

8. **Report and hand back** as test steps 8 and 9. Title the report `# <chat name>: <Captain> (captain, app) with <joiners> (website) vs <target name>`, give each persona's story its own section, and add a "How the team went" paragraph to the summary: who joined, what each could see of the others, and anything that went wrong between them. List every host that real sends went to, with a count from each persona's `work/sent.jsonl`.
