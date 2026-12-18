#!/bin/bash
# Runs ON THE MAC (scp studio/clips.sh mac:park-video-render/ && ssh mac "bash park-video-render/clips.sh"): the six guide films for the studio,
# small (1280×720), from the full-size clips in ~/park-video-render/clips.
set -e
cd ~/park-video-render && mkdir -p studio
FF="/opt/homebrew/bin/ffmpeg -nostdin"
ENC="-c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p -g 60 -movflags +faststart -an"
S="scale=1280:720:flags=bicubic,hqdn3d=3:3:4:4"
one() { $FF -y -hide_banner -loglevel error -i clips/$1.mp4 -vf "$S" $ENC studio/$2.mp4; }
one open s1
one arc s2
$FF -y -hide_banner -loglevel error -i clips/lab.mp4 -i clips/lab-one.mp4 -i clips/guests.mp4 \
  -filter_complex "[0:v]$S[a];[1:v]$S[b];[2:v]$S[c];[a][b][c]concat=n=3:v=1[v]" -map "[v]" $ENC studio/s3.mp4
one winter s4
# night: the day film and the night film are the same moment; a slanted wipe goes day → night at 5 s, back at 34 s (the street), to night again at 37 s
P="clip((T-5)/1.2\,0\,1)-clip((T-34)/0.8\,0\,1)+clip((T-37)/0.8\,0\,1)"
$FF -y -hide_banner -loglevel error -i clips/night-day.mp4 -i clips/night.mp4 \
  -filter_complex "[0:v]$S,format=yuv444p[a];[1:v]$S,format=yuv444p[b];[a][b]blend=all_expr='if(lt(X+0.25*Y\,(W+0.25*H)*($P))\,B\,A)'[v]" -map "[v]" $ENC studio/s5.mp4
# the last look: day fades into night as the camera rises
$FF -y -hide_banner -loglevel error -i clips/close.mp4 -i clips/close-night.mp4 \
  -filter_complex "[0:v]$S,format=yuv444p[a];[1:v]$S,format=yuv444p[b];[a][b]blend=all_expr='A+(B-A)*clip((T-26)/30\,0\,1)'[v]" -map "[v]" $ENC studio/s6.mp4
ls -la studio
