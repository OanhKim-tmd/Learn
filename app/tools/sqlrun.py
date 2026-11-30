"""Shared SQL runner (SQLite, in-memory, seeded 'classicmodels' mini DB). Used by server.py and check.py."""
import sqlite3, os, io, contextlib, traceback
SEED = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'adb_seed.sql')).read()

def split_sql(code):
    out, cur = [], ''
    for line in code.splitlines(True):
        cur += line
        if sqlite3.complete_statement(cur):
            out.append(cur.strip()); cur = ''
    if cur.strip(): out.append(cur.strip())
    return [s for s in out if s.strip(';').strip()]

def run_sql(code, tests='', setup=''):
    """returns dict(status, output, message). tests = python code with rows, cols, db, results available."""
    db = sqlite3.connect(':memory:'); db.executescript(SEED)
    if setup: db.executescript(setup)
    rows, cols, results, text = [], [], [], io.StringIO()
    try:
        for st in split_sql(code):
            cur = db.execute(st)
            if cur.description:
                cols = [d[0] for d in cur.description]; rows = cur.fetchall(); results.append((cols, rows))
                text.write(' | '.join(cols) + '\n' + '\n'.join(' | '.join('NULL' if v is None else str(v) for v in r) for r in rows[:60]) + ('\n...(%d rows)' % len(rows) if len(rows) > 60 else '\n(%d rows)' % len(rows)) + '\n\n')
            else:
                text.write('OK (%d row(s) affected)\n' % max(cur.rowcount, 0))
    except Exception as e:
        return dict(status='error', output=text.getvalue(), message='%s: %s' % (type(e).__name__, e))
    if tests:
        try:
            exec(tests, {'rows': rows, 'cols': cols, 'db': db, 'results': results, 'code': code})
        except AssertionError as e:
            return dict(status='fail', output=text.getvalue(), message=str(e) or 'A test failed')
        except Exception as e:
            return dict(status='error', output=text.getvalue(), message='%s: %s' % (type(e).__name__, e))
        return dict(status='pass', output=text.getvalue(), message='')
    return dict(status='ok', output=text.getvalue(), message='')
