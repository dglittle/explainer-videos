#!/bin/bash
# shirt/card.html → mac:~/park-video-render/shirt/card.png (transparent around the card), and a copy back here.
set -e
cd "$(dirname "$0")"
ssh mac 'mkdir -p ~/park-video-render/shirt'
scp -q card.html frame.png mac:park-video-render/shirt/
ssh mac 'cd ~/park-video-render/shirt && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 --window-size=740,560 --screenshot=card.png "file://$PWD/card.html" 2>/dev/null; /opt/homebrew/bin/ffprobe -v error -show_entries stream=width,height,pix_fmt -of csv=p=0 card.png'
scp -q mac:park-video-render/shirt/card.png .
