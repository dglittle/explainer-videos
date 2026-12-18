# Park Life, the video (log)

A short video about Park Life (`../crowd-game`, github.com/dglittle/park-life), made to
"table" the project nicely. Follows `../explainer-videos/PROCESS.md`; this is the log.

## What Greg asked (18 Dec 2026)

> this park-life stuff is great! I think for the moment, it would be nice to kind of "table"
> what we have in some nice way that we can pick it up in the future if we want.. I'm thinking,
> could you please create a video for it, and publish it to my youtube? you've done vidoes like
> this before.. there may be some helpful hints in ~/kb about it maybe.. please create a studio
> for me to say some stuff, though whereas in the past I've had you write stuff for me to say,
> I think it would work better if you write a kind of high-level suggestion of what to
> say/talk-about for each section where I say something, and then you can kindof work with
> those (I think they'll be more "authentic" sounding), thanks!!

So this time there is no script. The studio gives, per bit, what the pictures are about and a
few things he *could* say; he talks over guide pictures; the final pictures are then cut (or
filmed again) to fit what he actually said.

## The six bits

| | bit | guide film | from |
|---|---|---|---|
| 1 | The shirt | a tour of the summer park, people named as we pass | `shots/open.js` |
| 2 | Everyone has a day out | one whole visit: Cy the stilt walker, clicked on and followed, 5:26 of park time | `shots/arc.js` |
| 3 | Who drew whom | the contact sheet, one character's page, then the nine guests by author | `lab.js`, `lab-one.js`, `guests.js` |
| 4 | Winter | the winter park | `shots/winter.js` |
| 5 | Night | the same tour filmed by day and by night, wiped | `shots/night.js` on both pages |
| 6 | On the shelf, for now | rising off the band, day fading to night | `shots/close.js` on both pages |

## How the pictures are filmed

`shoot.mjs` drives headless Chrome over raw CDP. The page's clock, dice and
`requestAnimationFrame` are ours, so every frame is one fixed step of the simulation: smooth
however slow the machine, and the same every run. 1280×720 at device scale 1.5 → 1920×1080.

- `rig.js`: page-side helpers. `tour([...stops])` is the workhorse: each stop is a place or
  "someone of this kind doing this"; the camera eases there, follows them, and a caption card
  names them. `simulate(s)` runs the park forward before filming.
- A shot is `shots/<name>.js` setting `SHOT = { page, setup(), tick(i) }`.
- `./mac.sh <shot> [clip] [--page …]` films on the Mac (fast: ~70 ms a frame); clips stay in
  `mac:~/park-video-render/clips` (≈150 MB a minute and a half, because of the paper grain).
  `PULL=1` brings one back. `--scout` films nothing and prints the shot's `console.log`.
- `./sheet.sh` makes a contact sheet of a frames dir; `chk/` has the ones looked at.
- `studio/clips.sh` (runs on the Mac) makes the six small guide films for the studio.

Night and day are the same simulation (same people, same places, same second), so a day film
and a night film of one shot line up frame for frame: wipes and crossfades just work.

## The studio

`studio/studio.src.html` + `studio/studio.js`, built by `studio/build.sh` (which fills in the
voice server's upload key; the built page is not in any repo). Six bits in a column, the guide
film in the middle with his webcam in the circle where it will sit in the video, the
suggestions beside it. Takes are kept in the browser (IndexedDB) and sent in pieces to the
voice server (`~/greg-voice`, `takes/park1-s<bit>-<stamp>.pNN.webm` + `.json`; `cat` the
pieces in order). The json has a log of which second of the guide film was showing at each
second of the take. `studio/test.mjs` records a take headlessly with fake devices.

## Greg's takes, and the cut (18 Dec)

One take per bit, about three minutes of talking. `takes/s<n>.webm`; whisper's words with
times in `takes/tr/`. `final/edit.mjs` writes `takes/edl.json`: every pause longer than 1.25 s
is shortened to 0.85 s (0.12 s crossfades), nothing else is touched. `final/voice.mjs` makes
`voice/v<n>.mov` on the Mac (face square + cleaned voice). 180 s of takes became 141 s.

What he said, and so what the pictures do (`shots/b1…b6.js`, all cut on the band's bar,
2.243 s; `final/plan.mjs` → `final/plan.json` has each bit's start, length and voice times):

| | he says | pictures | bars |
|---|---|---|---|
| 1 | a shirt with a trumpet player on it, in a style he liked; a whole park in that style; "and this is that park" | start very close on the park's trumpeter, pull back to the whole park as he says it; title card; then dancer, tai chi, kite | 22 |
| 2 | at first people did one thing forever; now they arrive, do something, leave; watch anyone long enough and they go | three people at it (hoop, juggler, yoga), then Cy the stilt walker clicked on and followed, time-lapse, until Cy has left | 24 |
| 3 | a little API so a bunch of Claude sessions could make characters; open source, anyone could add one | the lab's sheet scrolling; `characters/juggler.js` (all 33 lines) beside its juggler; the nine guests, a bar each, captioned with who drew them | 13 |
| 4 | wanted night, thought winter would be better; "so here's winter" | the summer pond; on "winter" it wipes to the same pond, frozen, skaters; snowball fight, snowman, sledge | 16 |
| 5 | worried about night, tried it; looks pretty good, room for improvement, not sure about the lights | the day park wipes to night as he says "night time"; plaza, band, a picnic under a lamp; the street; the pond | 15 |
| 6 | leaving it as an open source GitHub thing; thanks for looking | rising off the plaza, day turning to night, the repo's address | 6.4 |

The shirt was not shown in the first draft (the screenshot is a frame of someone else's
video). Greg, on seeing it: "the only thing I think might be a nice addition is to show the
shirt image (while I'm mentioning that.. maybe in like a "popup")". So draft 2 has it:
`shirt/card.html` → `shirt/card.png` (a card in the video's style, made by Chrome on the Mac
for Futura), overlaid by `final/cut.mjs` at the lower left from "a shirt" (2.75 s) until
"…that I liked" (16.1 s), beside the park's own trumpeter. The description says whose it isn't.
He says "Claude sessions"; the captions say who really drew each guest (three by Fable, three
by Opus, three by Astra, which is OpenAI's).

`final/film.sh` films the ten clips on the Mac (two at a time, about 9 minutes); `final/cut.mjs`
prints the one ffmpeg command that puts it together: trims to the plan's frames, `xfade` for
the three day/season changes (the two films of one shot line up frame for frame), the face
circle while he talks, voice, band.

## The band

`music/band.py` writes two MIDI files to the plan (walking bass and brushes all through;
muted trumpet and tenor sax, the park's own front line, only where he is not talking: a
six-bar head over the montage in bit 1, a whole blues chorus over Cy's day in bit 2, a tune in
B flat with sleigh bells for winter, D minor with a vibraphone for night, a last note on bar
96). 107 to the minute, like the park. `music/render.sh` plays them through FluidSynth on the
Mac. In the cut the band is at 0.3 under his voice and comes up in the gaps.
I cannot hear any of it: levels are measured, the notes are only reasoned about.

## Scouting

The dice are seeded, so a page always runs the same day: what a scout run finds is what the
film will show. Lessons from this cut:

- Trees are drawn over people. A subject can be right where the camera is and invisible:
  take a still (`shots/scout-still.js`) before trusting a name and a position.
- "Doing" matches arrivals too ("taking a magic act to the park"): anchor the pattern
  (`/rabbit/`, `/^playing chess/`) and give a `from` position.
- `cuts()` takes `T` on a stop to jump the park's clock (forward only, landing on the bar)
  when the right person is only at it later in the day.

## Things that went wrong

- The voice server was serving a certificate that expired on 7 Dec (it reads the cert when it
  starts; the renewed one had been on disk since 7 Nov). Restarted its screen session. It will
  happen again every ~60 days unless it re-reads the cert: worth a `setInterval` reload.
- Two shoots at once picked the same random debugging port and drove one Chrome between them
  ("Identifier 'FPS' has already been declared"). The port now comes from the process id.
- `park.html?time=night` passed bare to the Mac's zsh is a glob; `mac.sh` now quotes.
- `lab.html` has its own `where`; the rig's became `whereIs`.
- Tours first picked people who were "just arriving" or "heading home"; `someone()` now
  prefers people doing the thing asked for, then anyone busy, and shots are timed by scouting
  (snowmen are built T≈210–330, the snowball fight is over by T≈180, and so on).
- `blend` with an expression (the wipe, the crossfade) takes 8 minutes per 100 s at 720p on the Mac.
  For the real cut use `xfade`/`maskedmerge` or film the wipe in the page.
- Five shoots at once on the box: 3.7 s a frame. Film on the Mac.

## Numbers

Summer: about 250 people at once, 31 kinds. Winter: 29 kinds, about 230. 37 character files,
about 5,900 lines of JavaScript, no libraries, no image files. The band plays at 107 bpm.

## Status

- [x] guide films, studio: https://bloop.monster/<shelf>/park-life-studio.html (+ `park-life-studio-s1…s6.mp4`),
      pushed straight from `studio/` (not via kb docs: the page carries the upload key). Tested there with a
      pretend camera: take recorded, sent, arrived; test take removed. 18 Dec.
- [x] Greg's takes: six, one per bit (18 Dec)
- [x] cut, draft on bloop: https://bloop.monster/<shelf>/park-life-draft1.mp4 (720p, 66 MB; the 1080p
      master is `mac:~/park-video-render/park-life.mp4`, 301 MB, 3:36). Checked: frame sheets (`final/check.sh`),
      levels (talk about -19 dB mean, band alone about -20), and whisper still hears every word in the mix.
- [x] Greg looked ("this is so good!"), asked for the shirt as a popup: draft 2,
      https://bloop.monster/<shelf>/park-life-draft2.mp4 (master `mac:~/park-video-render/park-life-2.mp4`, 307 MB)
- [x] published 18 Dec, on Greg's "you have achieved perfection! please post it in the style of the other
      videos!": **https://youtu.be/M5x-F2kBX9o** ("park life, v0.1", public; the 1080p master `park-life-2.mp4`).
      The YouTube login on the Mac had expired again (`invalid_grant`): old token kept as
      `token-expired-2026-12-18.json`, `node auth.js`, Greg signed in at the Mac. Description: `final/desc.txt`.
      The park repo was pushed first (night, and the README's "Where things stand"), so the links show night.
- [x] collected into `explainer-videos/videos/13-park-life` with `work/collect-13.py`

## Landing (18 Dec)

Greg: "could you please prepare this flight for landing? (maybe put anything that worth it into ~/kb?)"

Where everything is now:

- **The video:** https://youtu.be/M5x-F2kBX9o. The 1080p master is `mac:~/park-video-render/park-life-2.mp4`
  (307 MB); that folder (3.3 GB) also holds every filmed clip, the band and Greg's takes, so a new cut needs
  no filming.
- **Greg's recordings:** box `~/greg-voice/takes/park1-*` (as uploaded) and `takes/` here.
- **kb:** two cards, `cards/park-life.md` (the park, tabled; how to pick it up) and `cards/explainer-videos.md`
  (how the videos get made and what goes wrong).
- **Still on the bloop shelf:** `park-life-studio.html` (it carries the voice upload key),
  `park-life-studio-s1…s6.mp4`, `park-life-draft1.mp4`, `park-life-draft2.mp4`. Left there; taking them down
  is Greg's call.
- **The shirt:** Greg says it is from someone's reaction video to Maphra; which one isn't known, and he
  decided not to search.

Cleaned up: three headless Chromes left on the Mac by the shoots (`/tmp/park-shoot-*`) stopped and their
profiles removed; on the box `clips/` (897 MB, early guide masters, all also on the Mac) and the frame
folders under `chk/` (about 600 MB) removed. The contact sheets in `chk/` and the last checks in `chk/cut/`
are kept.
