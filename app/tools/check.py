#!/usr/bin/env python3
"""Validate lesson files: structure + run every code exercise.
Usage: python3 tools/check.py [js/lessons/L2-ngram.js ...]   (default: all)
For each exercise: the SOLUTION must pass the tests, the STARTER must NOT pass.
"""
import json, subprocess, sys, os, io, contextlib, traceback, re

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
sys.path.insert(0, os.path.join(root, 'tools'))
from sqlrun import run_sql
SUBJ = os.environ.get('SUBJECT', 'nlp')
out = subprocess.run(['node', os.path.join(root, 'tools/dump.js')] + args, capture_output=True, text=True)
if out.returncode != 0:
    print(out.stderr); sys.exit(1)
lessons = json.loads(out.stdout)
errors, warns = [], []

def err(l, m): errors.append(f'[{l}] {m}')
def warn(l, m): warns.append(f'[{l}] {m}')

def run(code, tests):
    ns = {'__name__': '__main__'}
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(code, ns)
            exec(tests, ns)
        return True, ''
    except BaseException as e:
        return False, f'{type(e).__name__}: {e}'

for L in lessons:
    lid = L.get('id', '?')
    for k in ['id', 'num', 'title', 'emoji', 'deck', 'slideCount', 'minutes', 'summary', 'objectives', 'sections', 'walkthrough', 'flashcards', 'mcq', 'quiz', 'code']:
        if k not in L: err(lid, f'missing key {k}')
    if errors and any(e.startswith(f'[{lid}] missing') for e in errors): continue
    n = L['slideCount']
    if len(os.listdir(os.path.join(root, 'subjects', SUBJ, 'slides', L['deck']))) != n:
        err(lid, f'slideCount {n} != images in slides/{L["deck"]}')
    # walkthrough must cover every slide
    covered = set()
    for w in L['walkthrough']:
        for k in ['slides', 'title', 'says', 'explain']:
            if k not in w: err(lid, f'walkthrough item missing {k}: {w.get("title")}')
        for s in w.get('slides', []):
            covered.add(s)
            if not (1 <= s <= n): err(lid, f'walkthrough slide {s} out of range')
    missing = sorted(set(range(1, n + 1)) - covered)
    if missing: err(lid, f'walkthrough does not cover slides: {missing}')
    if len(L['sections']) < 3: err(lid, 'need >=3 theory sections')
    for s in L['sections']:
        for k in ['title', 'emoji', 'body']:
            if k not in s: err(lid, f'section missing {k}')
    if len(L['flashcards']) < 8: err(lid, 'need >=8 flashcards')
    if len(L['mcq']) < 10: err(lid, 'need >=10 mcq')
    for i, q in enumerate(L['mcq']):
        if not (isinstance(q.get('options'), list) and 3 <= len(q['options']) <= 5 and isinstance(q.get('answer'), int) and 0 <= q['answer'] < len(q['options']) and q.get('q') and q.get('why')):
            err(lid, f'bad mcq #{i}')
    if len(L['quiz']) < 8: err(lid, 'need >=8 quiz items (tf/fill/match/order)')
    types = set()
    for i, q in enumerate(L['quiz']):
        t = q.get('type'); types.add(t)
        if t == 'tf' and not (isinstance(q.get('answer'), bool) and q.get('q') and q.get('why')): err(lid, f'bad tf #{i}')
        elif t == 'fill' and not (q.get('q') and '___' in q['q'] and isinstance(q.get('answers'), list) and q['answers'] and q.get('why')): err(lid, f'bad fill #{i} (needs ___ and answers[])')
        elif t == 'match' and not (isinstance(q.get('pairs'), list) and len(q['pairs']) >= 3 and q.get('q')): err(lid, f'bad match #{i}')
        elif t == 'order' and not (isinstance(q.get('items'), list) and len(q['items']) >= 3 and q.get('q')): err(lid, f'bad order #{i}')
        elif t not in ('tf', 'fill', 'match', 'order'): err(lid, f'unknown quiz type {t}')
    if len(types) < 3: err(lid, 'quiz should use >=3 different types')
    if len(L['code']) < 4: err(lid, 'need >=4 code exercises')
    levels = set()
    for c in L['code']:
        cid = f'{lid}/{c.get("id")}'
        for k in ['id', 'title', 'level', 'kind', 'prompt', 'starter', 'solution', 'tests', 'hints']:
            if k not in c: err(cid, f'code missing {k}')
        if 'solution' not in c or 'tests' not in c: continue
        levels.add(c['level'])
        if c['kind'] not in ('fill', 'implement', 'debug', 'predict'): err(cid, 'kind must be fill|implement|debug|predict')
        if c.get('lang', 'sql' if SUBJ == 'adb' else 'python') == 'sql':
            r = run_sql(c['solution'], c['tests'], c.get('setup', '')); ok, msg = r['status'] == 'pass', r['message']
            r2 = run_sql(c['starter'], c['tests'], c.get('setup', '')); ok2 = r2['status'] == 'pass'
        else:
            ok, msg = run(c['solution'], c['tests'])
            ok2, _ = run(c['starter'], c['tests'])
        if not ok: err(cid, f'SOLUTION FAILS: {msg}')
        if ok2: err(cid, 'STARTER already passes tests (must fail)')
        if len(c.get('hints', [])) < 2: warn(cid, 'give >=2 hints')
    if len(levels) < 2: err(lid, 'code exercises should span >=2 levels (easy/medium/hard)')
    print(f'{lid}: slides={n} sections={len(L["sections"])} walk={len(L["walkthrough"])} cards={len(L["flashcards"])} mcq={len(L["mcq"])} quiz={len(L["quiz"])} code={len(L["code"])}')

for w in warns: print('WARN', w)
for e in errors: print('ERROR', e)
print('OK' if not errors else f'{len(errors)} errors')
sys.exit(1 if errors else 0)
