# Not included here

- **The park.** `park.html` and `lab.html` (what `shoot.mjs` films) are single-file builds of Park Life, which has its own
  repo: https://github.com/dglittle/park-life (MIT). Build them there with `python3 build.py` and copy `dist/park-life.html` to
  `park.html` and `dist/park-life-lab.html` to `lab.html`.
- **The shirt** (`shirt/frame.png`, and the card made from it): a frame of someone else's YouTube video, shown for 13 seconds
  as the thing that started it. Greg says it was a reaction
  video to Maphra; which one isn't known (he decided it wasn't worth the search). The design isn't ours, and it isn't redistributed here.
  `shirt/card.html` shows how the card was made from it.
- **The sound font** (216 MB; MIT licensed): MuseScore_General.sf2,
  https://ftp.osuosl.org/pub/musescore/soundfont/MuseScore_General/MuseScore_General.sf2 . Played with FluidSynth
  (`brew install fluid-synth`). The MIDI is regenerable: `music/band.py`.
- **Greg's recordings** (`takes/s<n>.webm`). What he said is in `takes/tr/` (whisper, with word times) and in the README.
- **Everything regenerable**: the filmed clips, the guide films, the drafts, check frames. `studio/park-life-studio.html` is
  `studio/studio.src.html` built by `studio/build.sh`.
