#!/bin/bash
# Builds the studio page (one file, the upload key filled in):  ./build.sh  →  park-life-studio.html
cd "$(dirname "$0")"
node -e "
const fs = require('fs');
const key = fs.readFileSync(process.env.HOME + '/greg-voice/key.txt', 'utf8').trim();
const js = fs.readFileSync('studio.js', 'utf8').replace('<VOICE_KEY>', key);
if (js.includes('</script')) throw Error('script would end early');
const html = fs.readFileSync('studio.src.html', 'utf8').replace('<script src=\"park-life-studio.js\"></script>', () => '<script>\n' + js + '</script>');
if (!html.includes(key)) throw Error('key not filled in');
fs.writeFileSync('park-life-studio.html', html);
console.log('park-life-studio.html', html.length, 'bytes');
"
