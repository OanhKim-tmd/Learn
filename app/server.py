#!/usr/bin/env python3
"""NLP Cozy Campus - tiny local server (stdlib only).
Serves the static app and runs learner Python code safely-ish in a subprocess (localhost only).
Run:  python3 server.py   then open http://localhost:8765
"""
import http.server, socketserver, json, os, subprocess, sys, tempfile, textwrap
from urllib.parse import urlparse, parse_qs
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tools'))
from sqlrun import run_sql

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get('PORT', 8765))
TIMEOUT = 10

RUNNER = r'''
import sys, io, traceback, builtins
builtins.input = lambda *a, **k: (_ for _ in ()).throw(RuntimeError("input() is not available here"))
src = open(sys.argv[1]).read()
tests = open(sys.argv[2]).read() if len(sys.argv) > 2 else ""
ns = {"__name__": "__main__"}
def fail(kind, e):
    tb = traceback.extract_tb(e.__traceback__)
    line = None
    for fr in tb:
        if fr.filename in ("<learner>",): line = fr.lineno
    print("\n@@RESULT@@" + kind + "@@" + (("line %d: " % line) if line else "") + type(e).__name__ + ": " + str(e))
    sys.exit(0)
try:
    exec(compile(src, "<learner>", "exec"), ns)
except SyntaxError as e:
    print("\n@@RESULT@@error@@SyntaxError: %s (line %s)" % (e.msg, e.lineno)); sys.exit(0)
except BaseException as e:
    fail("error", e)
if tests:
    try:
        exec(compile(tests, "<tests>", "exec"), ns)
    except AssertionError as e:
        print("\n@@RESULT@@fail@@" + (str(e) or "A test failed")); sys.exit(0)
    except BaseException as e:
        fail("error", e)
print("\n@@RESULT@@pass@@")
'''


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def log_message(self, fmt, *args):
        if '/api/' in (args[0] if args else ''):
            sys.stderr.write('[run] ' + fmt % args + '\n')

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def _json(self, obj, code=200):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        if self.path.startswith('/api/subjects'):
            out = []
            sd = os.path.join(ROOT, 'subjects')
            for n in sorted(os.listdir(sd)):
                p = os.path.join(sd, n, 'subject.json')
                if os.path.exists(p):
                    j = json.load(open(p)); j['files'] = sorted(f for f in os.listdir(os.path.join(sd, n, 'lessons')) if f.endswith('.js'))
                    pd = os.path.join(sd, n, 'paper')
                    j['paper'] = sorted(f for f in os.listdir(pd) if f.endswith('.js')) if os.path.isdir(pd) else []
                    out.append(j)
            return self._json(out)
        return super().do_GET()

    def do_POST(self):
        if not self.path.startswith('/api/run'):
            return self._json({'error': 'not found'}, 404)
        n = int(self.headers.get('Content-Length', 0))
        try:
            data = json.loads(self.rfile.read(n) or b'{}')
        except Exception:
            return self._json({'error': 'bad json'}, 400)
        code, tests = data.get('code', ''), data.get('tests', '')
        if data.get('lang') == 'sql':
            return self._json(run_sql(code, tests, data.get('setup', '')))
        with tempfile.TemporaryDirectory() as td:
            for name, txt in (('code.py', code), ('tests.py', tests), ('runner.py', RUNNER)):
                with open(os.path.join(td, name), 'w') as f:
                    f.write(txt)
            try:
                p = subprocess.run([sys.executable, '-I', os.path.join(td, 'runner.py'), os.path.join(td, 'code.py')] + ([os.path.join(td, 'tests.py')] if tests else []),
                                   capture_output=True, text=True, timeout=TIMEOUT, cwd=td)
                out, err = p.stdout, p.stderr
            except subprocess.TimeoutExpired as e:
                return self._json({'status': 'error', 'output': (e.stdout or b'').decode() if isinstance(e.stdout, bytes) else (e.stdout or ''), 'message': 'Timed out after %ds - is there an infinite loop?' % TIMEOUT})
        status, message = 'ok', ''
        if '@@RESULT@@' in out:
            out, tail = out.rsplit('\n@@RESULT@@', 1)
            parts = tail.split('@@', 2)
            status, message = parts[0], (parts[1] if len(parts) > 1 else '')
        elif err:
            status, message = 'error', err.strip().splitlines()[-1]
        if len(out) > 20000:
            out = out[:20000] + '\n...(output truncated)'
        self._json({'status': status, 'output': out, 'message': message})


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


if __name__ == '__main__':
    with Server(('127.0.0.1', PORT), Handler) as s:
        print('\n  🌸 NLP Cozy Campus is running!  ->  http://localhost:%d\n  (press Ctrl+C to stop)\n' % PORT)
        try:
            s.serve_forever()
        except KeyboardInterrupt:
            print('\nbye! 👋')
