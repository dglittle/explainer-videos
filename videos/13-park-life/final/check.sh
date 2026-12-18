#!/bin/bash
# Looks at a cut on the Mac: a sheet of frames (one every N seconds), a close look at the
# joins, and how loud each stretch is.   ./final/check.sh [name] [every]
set -e
cd "$(dirname "$0")/.."
NAME=${1:-park-life}; EVERY=${2:-6}
mkdir -p chk/cut
ssh mac 'bash -s' <<SH
cd ~/park-video-render; FF="/opt/homebrew/bin/ffmpeg -nostdin -y -hide_banner -loglevel error"
\$FF -i $NAME.mp4 -vf "fps=1/$EVERY,scale=480:-1,tile=6x6" -frames:v 1 -q:v 4 /tmp/cut-sheet.jpg
i=0; for t in 0.5 33.2 34.5 49.2 49.5 103.1 103.4 107.5 108 112.2 132.2 132.5 149.6 150 150.3 168.1 168.4 173.9 174.5 175.2 201.7 202 208 213 216.1; do
  \$FF -ss \$t -i $NAME.mp4 -frames:v 1 -vf scale=480:-1 /tmp/cut-j\$(printf %02d \$i).png; i=\$((i+1)); done
\$FF -pattern_type glob -i '/tmp/cut-j*.png' -vf tile=5x5 -frames:v 1 -q:v 4 /tmp/cut-joins.jpg; rm /tmp/cut-j*.png
for r in "5 25 talk" "36 12 head" "55 18 talk" "78 24 chorus" "106 24 talk" "152 15 winter" "172 18 night-talk" "193 8 night-horns" "204 10 talk" "215 1.2 end"; do set -- \$r
  echo "\$3 @\$1+\$2: \$(/opt/homebrew/bin/ffmpeg -nostdin -hide_banner -ss \$1 -t \$2 -i $NAME.mp4 -vn -af volumedetect -f null - 2>&1 | grep -E "mean_volume|max_volume" | sed "s/.*] //" | tr "\n" " ")"; done
/opt/homebrew/bin/ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration:format=size -of csv=p=0 $NAME.mp4
SH
scp -q mac:/tmp/cut-sheet.jpg mac:/tmp/cut-joins.jpg chk/cut/
