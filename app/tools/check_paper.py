#!/usr/bin/env python3
"""Validate paper-exam files. Usage: python3 tools/check_paper.py [subjects/adb/paper/x.js ...]
Items with run:true must have an `answer` that executes on the seeded SQLite DB without error (and returns rows if `expectRows` is set)."""
import json, subprocess, sys, os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(root, 'tools'))
from sqlrun import run_sql
js = r'''
const fs=require('fs');global.window={PAPER:[]};
for(const f of process.argv.slice(1)){try{eval(fs.readFileSync(f,'utf8'))}catch(e){console.error('ERROR in '+f+': '+e.message);process.exit(2)}}
console.log(JSON.stringify(window.PAPER));'''
files = sys.argv[1:] or [os.path.join(root,'subjects/adb/paper',f) for f in sorted(os.listdir(os.path.join(root,'subjects/adb/paper'))) if f.endswith('.js')]
o = subprocess.run(['node','-e',js]+files,capture_output=True,text=True)
if o.returncode: print(o.stderr); sys.exit(1)
TYPES={'write','complete','trace','debug','explain','design','short','calc','convert'}
errs=[]
for P in json.loads(o.stdout):
    lid=P.get('lesson','?'); items=P.get('items',[]); types=set()
    for it in items:
        iid=f'{lid}/{it.get("id")}'
        for k in ['id','title','type','marks','level','prompt','answer','rubric']:
            if k not in it: errs.append(f'{iid}: missing {k}')
        if it.get('type') not in TYPES: errs.append(f'{iid}: bad type {it.get("type")}')
        types.add(it.get('type'))
        if not isinstance(it.get('rubric'),list) or len(it.get('rubric',[]))<2: errs.append(f'{iid}: rubric needs >=2 points')
        if it.get('run'):
            r=run_sql(it.get('setup','')+'\n'+it['answer'] if False else it['answer'],'',it.get('setup',''))
            if r['status']!='ok': errs.append(f'{iid}: run:true answer fails: {r["message"]}')
            elif it.get('expectRows') is not None and f'({it["expectRows"]} rows)' not in r['output']: errs.append(f'{iid}: expected {it["expectRows"]} rows, output tail: {r["output"][-60:]!r}')
    print(f'{lid}: {len(items)} items, {sum(i.get("marks",0) for i in items)} marks, types={sorted(types)}')
    if len(items)<14: errs.append(f'{lid}: need >=14 items')
    if len(types)<5: errs.append(f'{lid}: need >=5 different types')
for e in errs: print('ERROR',e)
print('OK' if not errs else f'{len(errs)} errors'); sys.exit(1 if errs else 0)
