#!/usr/bin/env bash
# Leave the emulator as it was found. Emulators only: it refuses any serial that is not emulator-<number>.
#
#   bash phone.sh save    <serial> <work folder>   at the very start, before touching anything
#   bash phone.sh restore <serial> <work folder>   when writing up, and after a run that was stopped early
#
# save:    notes the phone's settings in <work folder>/phone-before.txt, and first puts right anything an
#          earlier run left behind (airplane mode on, automatic time off, visible taps on, old recordings).
# restore: puts the settings back, turns airplane mode off and automatic date, time and time zone back on
#          (never a saved clock time), deletes persona recordings from the phone, then lists anything it
#          could not put back. Running it twice does no harm.
set -u
action="${1:-}"; serial="${2:-}"; work="${3:-}"

case "$serial" in
  emulator-[0-9]*) ;;
  *) echo "Refused: '$serial' is not an emulator. Personas never touch a real phone." >&2; exit 1 ;;
esac
[ -d "$work" ] || { echo "No such work folder: $work" >&2; exit 1; }
adb -s "$serial" get-state >/dev/null 2>&1 || { echo "Emulator $serial is not connected." >&2; exit 1; }

sh() { adb -s "$serial" shell "$@" </dev/null 2>/dev/null | tr -d '\r'; }
before="$work/phone-before.txt"

# Settings a persona may change. Airplane mode, automatic time and visible taps are always put back
# to normal, so they are not in this list.
KEYS="global:low_power system:font_scale system:accelerometer_rotation system:user_rotation system:screen_brightness system:screen_brightness_mode secure:accessibility_display_inversion_enabled"

normal() {
  sh cmd connectivity airplane-mode disable >/dev/null
  sh settings put global auto_time 1
  sh settings put global auto_time_zone 1
  sh settings put system show_touches 0
  sh 'rm -f /sdcard/persona-rec-*.mp4'
}

current() {
  for k in $KEYS; do echo "$k=$(sh settings get "${k%%:*}" "${k#*:}")"; done
  echo "night=$(sh cmd uimode night | sed 's/^.*: //')"
  echo "locale=$(sh getprop persist.sys.locale)"
  echo "size=$(sh wm size | tr '\n' ' ')"
  echo "density=$(sh wm density | tr '\n' ' ')"
}

case "$action" in
  save)
    left=""
    [ "$(sh settings get global airplane_mode_on)" = "1" ] && left="$left airplane-mode-on"
    [ "$(sh settings get global auto_time)" = "0" ] && left="$left automatic-time-off"
    [ "$(sh settings get system show_touches)" = "1" ] && left="$left visible-taps-on"
    normal
    current > "$before"
    if [ -n "$left" ]; then echo "Put right what an earlier run left:$left"; fi
    echo "Saved the phone's settings to $before"
    ;;
  restore)
    normal
    if [ ! -f "$before" ]; then
      echo "No $before, so only airplane mode, automatic time, visible taps and recordings were put right."
      exit 0
    fi
    while IFS='=' read -r k v; do
      case "$k" in
        global:*|system:*|secure:*)
          if [ "$v" = "null" ]; then sh settings delete "${k%%:*}" "${k#*:}" >/dev/null
          else sh settings put "${k%%:*}" "${k#*:}" "$v"; fi ;;
        night) [ -n "$v" ] && sh cmd uimode night "$v" >/dev/null ;;
        size) sh wm size reset >/dev/null ;;
        density) sh wm density reset >/dev/null ;;
      esac
    done < "$before"
    after="$work/phone-after.txt"
    current > "$after"
    if diff -q "$before" "$after" >/dev/null; then
      echo "Phone put back as it was found."
    else
      echo "Could not put these back (change them by hand in the emulator's Settings):"
      diff "$before" "$after" | grep '^[<>]'
    fi
    ;;
  *)
    echo "Usage: bash phone.sh save|restore <emulator serial> <work folder>" >&2; exit 1 ;;
esac
