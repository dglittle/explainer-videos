#!/bin/bash
# contact sheet of frames:  ./sheet.sh <dir> <out.png> [cols=4] [rows=4] [width=480] [step=1] [start=0]
d=$1; out=$2; c=${3:-4}; r=${4:-4}; w=${5:-480}; st=${6:-1}; s0=${7:-0}
~/bin/ffmpeg -hide_banner -loglevel error -y -pattern_type glob -i "$d/*.jpg" -vf "select='gte(n\,$s0)*not(mod(n-$s0\,$st))',scale=$w:-1,tile=${c}x${r}:padding=4" -frames:v 1 -fps_mode vfr "$out"
