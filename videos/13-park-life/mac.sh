#!/bin/bash
# Films a shot on the Mac (fast). The clip stays there (they are big) unless PULL=1:
#   ./mac.sh <shot> [clip name] [shoot.mjs args]     e.g.  ./mac.sh night night-day --page park.html
# The Mac copy lives in ~/park-video-render (same files, sent from here each time).
set -e
cd "$(dirname "$0")"
shot=$1; shift
clip=$shot; case "$1" in ""|--*) ;; *) clip=$1; shift ;; esac
q=$(printf '%q ' "$@")
tar cf - shoot.mjs rig.js park.html lab.html shots final/plan.json | ssh mac "mkdir -p ~/park-video-render/clips && tar xf - -C ~/park-video-render"
ssh mac "cd ~/park-video-render && CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' FF=/opt/homebrew/bin/ffmpeg ~/.nvm/versions/node/v22.13.1/bin/node shoot.mjs shots/$shot.js --out clips/$clip.mp4 $q"
[ -n "$PULL" ] && scp -q mac:park-video-render/clips/$clip.mp4 clips/ || true
