#!/bin/bash
# Films every picture of the final cut on the Mac (two at a time). Clips: mac:~/park-video-render/clips/f-*.mp4
cd "$(dirname "$0")/.."
mkdir -p logs
one() { ./mac.sh "$@" > logs/film-$2.log 2>&1; echo "$2: $(tail -1 logs/film-$2.log)"; }
(
  one b1 f-b1
  one b3a f-b3a
  one b3 f-b3
  one b4 f-b4-summer
  one b4 f-b4-winter --page 'park.html?season=winter'
) &
(
  node -e "setTimeout(()=>{},8000)"; one b2 f-b2
  one b5 f-b5-day --page park.html
  one b5 f-b5-night
  one b6 f-b6-day
  one b6 f-b6-night --page 'park.html?time=night'
) &
wait
