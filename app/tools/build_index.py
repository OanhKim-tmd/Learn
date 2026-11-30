#!/usr/bin/env python3
"""Generate subjects/index.json (same data as /api/subjects) so the app works on static hosting (GitHub Pages)."""
import json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sd = os.path.join(ROOT, 'subjects')
out = []
for n in sorted(os.listdir(sd)):
    p = os.path.join(sd, n, 'subject.json')
    if os.path.exists(p):
        j = json.load(open(p))
        j['files'] = sorted(f for f in os.listdir(os.path.join(sd, n, 'lessons')) if f.endswith('.js'))
        pd = os.path.join(sd, n, 'paper')
        j['paper'] = sorted(f for f in os.listdir(pd) if f.endswith('.js')) if os.path.isdir(pd) else []
        out.append(j)
json.dump(out, open(os.path.join(sd, 'index.json'), 'w'), ensure_ascii=False)
print('wrote subjects/index.json with', len(out), 'subjects')
