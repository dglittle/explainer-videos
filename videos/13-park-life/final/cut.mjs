// Prints the shell commands (for the Mac) that put the video together: the ten films cut and
// wiped to the plan, Greg's face in its circle while he talks, his voice, the band under it.
//   node final/cut.mjs | ssh mac 'cd ~/park-video-render && bash -s'
//   SOUND=1 node final/cut.mjs | …      only the sound again, onto the pictures already made
import { readFileSync } from 'node:fs';
const plan = JSON.parse(readFileSync(new URL('plan.json', import.meta.url)));
const FPS = 30, fr = (s) => Math.round(s * FPS), B = plan.bits, END = plan.end;
const at = [1, 2, 3, 4, 5, 6].map((n) => fr(B[n].g)).concat(fr(END));      // first frame of each bit, and the end
const slot = (n) => at[n] - at[n - 1];
const clips = ['f-b1', 'f-b2', 'f-b3a', 'f-b3', 'f-b4-summer', 'f-b4-winter', 'f-b5-day', 'f-b5-night', 'f-b6-day', 'f-b6-night'];
const I = Object.fromEntries(clips.map((c, i) => [c, i]));
const V0 = clips.length, M0 = V0 + 6;
const cfr = 'setpts=PTS-STARTPTS,fps=30,settb=AVTB';
let fc = '', fa = '';
const part = (clip, a, b, out) => { fc += `[${I[clip]}:v]trim=start_frame=${a}:end_frame=${b},${cfr}[${out}];`; };
// one film wiped into another that shows the same moment: the second is joined at frame x
const wipe = (n, a, b, x, frames, how) => {
  fc += `[${I[a]}:v]${cfr}[w${n}a];`; part(b, x, slot(n), `w${n}b`);
  fc += `[w${n}a][w${n}b]xfade=transition=${how}:duration=${(frames / FPS).toFixed(4)}:offset=${(x / FPS).toFixed(4)}[p${n}];`;
};
part('f-b1', 0, slot(1), 'p1');
part('f-b2', 0, slot(2), 'p2');
const A3 = 135; part('f-b3a', 0, A3, 'p3a'); part('f-b3', 0, slot(3) - A3, 'p3b');
wipe(4, 'f-b4-summer', 'f-b4-winter', 510, 28, 'wipeleft');      // summer → winter, done on bar 8
wipe(5, 'f-b5-day', 'f-b5-night', 168, 34, 'smoothleft');        // day → night, done on bar 3
wipe(6, 'f-b6-day', 'f-b6-night', 180, 180, 'fade');             // and the evening comes on slowly
fc += `[p1][p2][p3a][p3b][p4][p5][p6]concat=n=7:v=1:a=0,trim=end_frame=${fr(END)}[pic];`;
// the face: 220 px circle with a gold ring, bottom right, only while he talks
const CX = 1680, CY = 845, CD = 220, R = 'hypot(X-W/2,Y-H/2)/(W/2)', ring = (v) => `if(between(${R},0.93,1.02),${v},p(X,Y))`;
let v = '[pic]';
// the shirt (shirt/card.png), popping up at the left from "a shirt" until "…that I liked"
const SH = { on: 2.75, off: 16.1, x: 40, y: 440 }, SI = M0 + 2;
fc += `[${SI}:v]format=rgba,fade=t=in:st=0:d=0.25:alpha=1,fade=t=out:st=${(SH.off - SH.on).toFixed(2)}:d=0.3:alpha=1,setpts=PTS+${SH.on}/TB[shirt];` +
  `${v}[shirt]overlay=x=${SH.x}:y='${SH.y}+44*pow(1-clip((t-${SH.on})/0.35,0,1),3)+30*pow(clip((t-${SH.off})/0.3,0,1),2)':eof_action=pass:format=auto[pics];`;
v = '[pics]';
const VOICE = 1.25, LO = 0.36, UP = 0.85, HORNS = 1.6;   // his voice; the band under it, the band alone, the horns in the band
const dur = JSON.parse(process.env.DUR || '[33.17,25.16,27.99,17.86,23.50,13.15]');
for (let n = 1; n <= 6; n++) {
  const d = dur[n - 1];
  fc += `[${V0 + n - 1}:v]${cfr},scale=${CD}:${CD},format=yuva444p,geq=lum='${ring(210)}':cb='${ring(67)}':cr='${ring(160)}':a='255*clip((1.02-${R})*W/2,0,1)',` +
    `fade=t=in:st=0:d=0.3:alpha=1,fade=t=out:st=${(d - 0.4).toFixed(3)}:d=0.35:alpha=1,setpts=PTS+${B[n].voice}/TB[f${n}];` +
    `${v}[f${n}]overlay=${CX}:${CY}:eof_action=pass:format=auto[v${n}];`;
  v = `[v${n}]`;
  fa += `[${V0 + n - 1}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${VOICE},adelay=${Math.round(B[n].voice * 1000)}:all=1[a${n}];`;
}
fc += `${v}scale=out_range=tv:out_color_matrix=bt709,format=yuv420p[v]`;
// the band: down while he talks (bits 3 and 4 are one stretch of talking), up between
const talk = [[0, 33.77], [49.85, 75.0], [103.58, 150.7], [168.22, 191.72], [202.27, 214.6]];
const duck = talk.map(([a, b]) => `clip((t-${(a - 0.5).toFixed(2)})/0.6,0,1)*clip((${(b + 0.8).toFixed(2)}-t)/0.8,0,1)`)
  .reduce((x, y) => `max(${x},${y})`);
fa += `[${M0 + 1}:a]volume=${HORNS}[horns];[${M0}:a][horns]amix=inputs=2:normalize=0,aformat=sample_rates=48000:channel_layouts=stereo,` +
  `volume=eval=frame:volume='${UP}*(1-${1 - LO}*(${duck}))'[band];`;
fa += `[a1][a2][a3][a4][a5][a6][band]amix=inputs=7:normalize=0,alimiter=limit=0.9:level=disabled,atrim=end=${END},afade=t=out:st=${(END - 0.05).toFixed(3)}:d=0.05[a]`;
const OUT = process.env.OUT || 'park-life', SOUND = process.env.SOUND;
const ins = `${clips.map((c) => `-i clips/${c}.mp4`).join(' ')} ${[1, 2, 3, 4, 5, 6].map((n) => `-i voice/v${n}.mov`).join(' ')} -i music/rhythm.wav -i music/lead.wav -loop 1 -framerate 30 -t ${(SH.off - SH.on + 0.3).toFixed(2)} -i shirt/card.png`;
const aac = '-c:a aac -b:a 192k -movflags +faststart';
console.log(`set -e; FF="/opt/homebrew/bin/ffmpeg -nostdin -y -hide_banner -loglevel error -stats"
cat > cut.fc <<'FC'
${SOUND ? fa : fc + ';' + fa}
FC
` + (SOUND ? `$FF ${ins} -i ${OUT}.mp4 -filter_complex_script cut.fc -map ${M0 + 3}:v -c:v copy -map "[a]" ${aac} ${OUT}-new.mp4 2>&1 | tr '\\r' '\\n' | tail -1
mv ${OUT}-new.mp4 ${OUT}.mp4` : `$FF ${ins} \\
  -filter_complex_script cut.fc -map "[v]" -map "[a]" -r 30 -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \\
  ${aac} ${OUT}.mp4 2>&1 | tr '\\r' '\\n' | tail -2`) + `
/opt/homebrew/bin/ffprobe -v error -show_entries format=duration,size -of csv=p=0 ${OUT}.mp4`);
