#!/usr/bin/env python3
# Copies this session into explainer-videos/videos/13-park-life with collect.py's rules (same skips, same scrubbing).
# usage: python3 work/collect-13.py /path/to/explainer-videos
import os, re, sys, shutil
HOME = os.path.expanduser('~'); SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = sys.argv[1]; DST = os.path.join(REPO, 'videos', '13-park-life')
SKIP_DIRS = {'node_modules', 'chk', '.git', 'logs', 'clips', 'out', 'vtr'}
SKIP_EXT = {'.mp4', '.webm', '.mov', '.wav', '.m4a', '.mp3', '.png', '.jpg', '.jpeg', '.gif', '.log', '.zip', '.pdf', '.mid'}
SKIP_FILES = {'key.txt', 'token.json', 'client_secret.json',
              'park.html', 'lab.html',            # builds of the park (its own repo)
              'park-life-studio.html'}            # the built studio page (studio.src.html + the upload key)
SHELF = re.search(r'^D=(\w+)', open(f'{HOME}/kb/tools/personal-reports-push.sh').read(), re.M).group(1)
VOICE_KEY = open(f'{HOME}/greg-voice/key.txt').read().strip()
def scrub(t): return re.sub(r'/Users/[a-z]+/', '~/', t.replace(SHELF, '<shelf>').replace(VOICE_KEY, '<VOICE_KEY>'))
if os.path.exists(DST): shutil.rmtree(DST)
n = 0
for root, dirs, files in os.walk(SRC):
    dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS and not d.startswith('.') and not os.path.islink(os.path.join(root, d)))
    for f in sorted(files):
        p = os.path.join(root, f)
        if f in SKIP_FILES or os.path.splitext(f)[1].lower() in SKIP_EXT or f.startswith('.') or os.path.islink(p): continue
        q = os.path.join(DST, os.path.relpath(p, SRC)); os.makedirs(os.path.dirname(q), exist_ok=True)
        open(q, 'w').write(scrub(open(p, encoding='utf-8').read())); n += 1
        if os.access(p, os.X_OK): os.chmod(q, 0o755)
# the description as uploaded, where the other folders keep theirs
os.makedirs(os.path.join(DST, 'descriptions'), exist_ok=True)
shutil.copy(os.path.join(SRC, 'final', 'desc.txt'), os.path.join(DST, 'descriptions', 'desc-parklife-v01.txt')); n += 1
bad = []
for root, _, files in os.walk(DST):
    for f in files:
        t = open(os.path.join(root, f), errors='ignore').read()
        if SHELF in t or VOICE_KEY in t or re.search(r'/Users/[a-z]+/', t): bad.append(f)
print(n, 'files →', DST, '| leaks:', bad or 'none')
