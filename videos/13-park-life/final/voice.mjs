// Prints the shell commands (for the Mac) that cut Greg's takes to takes/edl.json:
// each bit becomes voice/v<n>.mov, his face (a 440 px square, 30 fps) and his cleaned-up voice.
//   node final/voice.mjs | ssh mac 'cd ~/park-video-render && bash -s'
import { readFileSync } from 'node:fs';
const edl = JSON.parse(readFileSync('takes/edl.json'));
const FACE = 'crop=600:600:340:80,scale=440:440'; // where his face is in the 1280×720 webcam picture
console.log('set -e; mkdir -p voice; FF="/opt/homebrew/bin/ffmpeg -nostdin -y -hide_banner -loglevel error"');
for (const [n, { keeps, X }] of Object.entries(edl)) {
  const N = keeps.length;
  let fc = `[0:v]fps=30,${FACE},split=${N}${keeps.map((_, i) => `[sv${i}]`).join('')};[0:a]highpass=f=80,afftdn=nr=8:nf=-45,asplit=${N}${keeps.map((_, i) => `[sa${i}]`).join('')};`;
  keeps.forEach(([a, b], i) => {
    fc += `[sv${i}]trim=start=${a}:end=${b},setpts=PTS-STARTPTS,fps=30,settb=AVTB[v${i}];[sa${i}]atrim=start=${a}:end=${b},asetpts=PTS-STARTPTS[a${i}];`;
  });
  let v = '[v0]', a = '[a0]', len = keeps[0][1] - keeps[0][0];
  for (let i = 1; i < N; i++) {
    fc += `${v}[v${i}]xfade=transition=fade:duration=${X}:offset=${(len - X).toFixed(3)}[xv${i}];${a}[a${i}]acrossfade=d=${X}:c1=tri:c2=tri[xa${i}];`;
    v = `[xv${i}]`; a = `[xa${i}]`; len += keeps[i][1] - keeps[i][0] - X;
  }
  fc += `${v}format=yuv420p[v];${a}acompressor=threshold=-22dB:ratio=3:attack=8:release=180:makeup=3,loudnorm=I=-17:TP=-2:LRA=9,aresample=48000[a]`;
  console.log(`$FF -i takes/s${n}.webm -filter_complex "${fc}" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 12 -c:a pcm_s16le voice/v${n}.mov && echo "bit ${n}: ${len.toFixed(2)} s"`);
}
console.log('for n in 1 2 3 4 5 6; do /opt/homebrew/bin/ffprobe -v error -show_entries format=duration -of csv=p=0 voice/v$n.mov; done');
