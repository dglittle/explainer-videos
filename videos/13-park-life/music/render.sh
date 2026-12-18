#!/bin/bash
# Makes the band's two tracks on the Mac (FluidSynth, MuseScore_General): music/rhythm.wav, music/lead.wav.
#   ./music/render.sh
set -e
cd "$(dirname "$0")"
python3 band.py ../final/plan.json out
ssh mac 'mkdir -p ~/park-video-render/music'
scp -q out/rhythm.mid out/lead.mid mac:park-video-render/music/
ssh mac 'export PATH=/opt/homebrew/bin:$PATH; cd ~/park-video-render/music &&
  SF=~/airport-sessions/crystal-src/sf/MuseScore_General.sf2 &&
  for m in rhythm lead; do fluidsynth -ni -q -F $m.wav -r 48000 -g 0.5 -o synth.reverb.room-size=0.5 -o synth.reverb.level=0.6 -o synth.reverb.width=20 "$SF" $m.mid; done; ls -la *.wav'
