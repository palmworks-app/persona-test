---
name: setup
description: Check what this cloud chat or computer can test with, ask what isn't clear, get it ready, and say what can be tested here. Run once before the first test.
disable-model-invocation: true
---

Get this machine ready for persona tests, and tell the person plainly what they can test here.

## 1. Look first, without asking
Run these in one go and note the results (a missing command is a result, not an error):
- `node -v` and `npm -v`
- whether Playwright is there: `node -e "require.resolve('playwright', {paths: ['persona-runs', process.cwd()]})"`, or globally `node -e "require('playwright')"`
- `adb version`, `adb devices` (serials starting `emulator-` are virtual phones), and `emulator -list-avds` (saved virtual phones that aren't running)
- the operating system, and whether there's a screen (Windows and macOS have one; on Linux, `DISPLAY` or `WAYLAND_DISPLAY` is set)

## 2. Ask what you can't tell
In one message (with a question tool if you have one), ask only what's still unclear:
1. **Where is this running?** A cloud chat (claude.ai, the Claude app, or Claude Code on the web), or Claude Code on their own computer? A Linux machine with no screen and no `adb` is probably a cloud chat, but ask.
2. **What will they mostly test?** Websites or web apps, Android apps (APKs), code, documents or forms. Several can apply.
3. **Only if they'll test Android apps on their own computer and no virtual phone was found:** do they have Android Studio with a virtual phone set up?

## 3. Fix what you can (with their OK)
- **Node missing:** you can't install it for them. Tell them to install the LTS version from nodejs.org, then run `/persona-test:setup` again. Without Node, only code and documents can be tested.
- **Playwright missing:** offer to install it for every run: `npm i playwright --prefix persona-runs`, then `npx --prefix persona-runs playwright install chromium`. It's a one-off download of about 150 MB.
- **Run folder:** make `persona-runs/` in the current folder if it isn't there, with a `.gitignore` inside holding `*`, so test runs never end up in their git.
- **Android on their own computer, no virtual phone:** don't install anything. Tell them: install Android Studio, open Device Manager, create a virtual phone and start it, and check `adb devices` lists it in a terminal. Then run `/persona-test:setup` again.

## 4. Write it down
Write `persona-runs/setup.md`: the date, where it runs (cloud chat or own computer), the operating system, and one line each for web pages, files and code, documents, Android apps (used on a virtual phone, or read only), and watching live (a visible browser window: only with a screen). `/persona-test:test` reads this, so the person isn't asked again.

## 5. Tell them
A short table of what they can test here, then a line on anything that needs their own computer. For example, in a cloud chat:

| What | Here? |
|---|---|
| Websites and web apps | Yes (a site may first need allowing in the chat's network settings) |
| HTML apps, zips, code, documents | Yes |
| Android apps | Read only: needs your own computer with a virtual phone to tap through it |
| Watching them work | No: the browser is hidden |

End with how to start: `/persona-test:test gaz <what to test>`, or `/persona-test:test all <what to test>` for the whole crew.
