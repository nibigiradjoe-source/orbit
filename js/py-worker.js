/* Runs Python off the main thread, so a stuck loop never freezes the page. One worker = one Python session. */
import { loadPyodide } from '../vendor/py/pyodide.mjs';
const BASE = new URL('../vendor/py/', import.meta.url).href;
let py = null, outLen = 0;
const LIMIT = 60000;
const say = (t, d = {}) => self.postMessage({ t, ...d });
const write = (s, err) => { if (outLen > LIMIT) return; outLen += s.length; say('out', { s: outLen > LIMIT ? s + '\n[output cut here: more than 60,000 characters]\n' : s, err }); };

const HARNESS = `
import sys, io, json, traceback, builtins, types
class _W(io.TextIOBase):
    def __init__(self, err): self.err = err
    def writable(self): return True
    def write(self, s):
        if s: _sink(s, self.err)
        return len(s)
class _Tee(io.TextIOBase):
    def __init__(self, live): self.b = io.StringIO(); self.live = live
    def writable(self): return True
    def write(self, s):
        self.b.write(s)
        if self.live: _sink(s, False)
        return len(s)
def _err_text():
    et, ev, tb = sys.exc_info()
    if et is SystemExit: return '' if ev.code in (None, 0) else str(ev.code)
    keep = [f for f in traceback.extract_tb(tb) if f.filename == 'your_code.py']
    lines = _src_now.split('\\n')
    out = []
    for f in keep:
        code = lines[f.lineno - 1].strip() if f.lineno and f.lineno <= len(lines) else ''
        out.append(f'  line {f.lineno}' + (f', in {f.name}' if f.name != '<module>' else '') + (f'\\n    {code}' if code else ''))
    if isinstance(ev, SyntaxError) and ev.filename == 'your_code.py':
        code = (ev.text or '').rstrip()
        out = [f'  line {ev.lineno}\\n    {code.strip()}' + ('\\n    ' + ' ' * max(0, (ev.offset or 1) - 1 - (len(code) - len(code.lstrip()))) + '^' if ev.offset else '')]
        return 'Traceback (most recent call last):\\n' + '\\n'.join(out) + f'\\n{et.__name__}: {ev.msg}'
    msg = ''.join(traceback.format_exception_only(et, ev)).strip()
    if _is_sql(_src_now): return 'SQL error: ' + str(ev)
    if _is_term(_src_now): return 'The practice terminal stopped: ' + msg
    return ('Traceback (most recent call last):\\n' + '\\n'.join(out) + '\\n' if out else '') + msg
def _feed(inputs, live):
    it = list(inputs)
    def _input(prompt=''):
        sys.stdout.write(str(prompt))
        if not it: raise EOFError('input() asked for more lines than were given. Add them in the box "Lines for input()".')
        v = it.pop(0); sys.stdout.write(v + '\\n'); return v
    return _input
def _exec(src, inputs=(), live=False, ns=None):
    global _src_now
    _src_now = src
    ns = {'__name__': '__main__'} if ns is None else ns
    tee = _Tee(live); so, si = sys.stdout, builtins.input
    sys.stdout = tee; builtins.input = _feed(inputs, live)
    try: _run_sql(src) if _is_sql(src) else _run_term(src) if _is_term(src) else exec(compile(src, 'your_code.py', 'exec'), ns)
    finally: sys.stdout = so; builtins.input = si
    return ns, tee.b.getvalue()
def _main(src, inputs, tests, live):
    global _con
    _con = None; _last.update(rows=None, cols=None); _last['sh'] = None
    if _is_term(src) or 'requests' in src or 'localhost:8099' in src or any('requests' in t or '_srv' in t for t in tests or ()): _net().fresh()
    if 'torch' in src or any('torch' in t for t in tests or ()): _torch()
    elif 'numpy' in sys.modules: sys.modules['numpy'].seterr(all='warn', under='ignore')
    sys.stderr = _W(True)
    res = {'ok': True, 'err': '', 'tests': []}
    ns, out = {}, ''
    try:
        ns, out = _exec(src, inputs, live)
    except BaseException:
        res['ok'] = False; res['err'] = _err_text(); 
    if tests:
        for t in tests:
            if not res['ok']: res['tests'].append({'ok': False, 'msg': ''}); continue
            env = dict(ns); env.update(_sh=_last['sh'], _git=_last['sh'].git if _last['sh'] else None, _srv=_net().server if 'orbit_shell' in sys.modules else None, _out=out, _src=src, _rows=_last['rows'] if _is_sql(src) else None, _cols=_last['cols'], _q=lambda q: _db().execute(q).fetchall(), _run=lambda *inp: _exec(src, inp)[1], _ns=ns)
            so = sys.stdout; sys.stdout = io.StringIO()
            try: exec(compile(t, 'check', 'exec'), env); res['tests'].append({'ok': True, 'msg': ''})
            except AssertionError as e: res['tests'].append({'ok': False, 'msg': str(e)})
            except BaseException as e: res['tests'].append({'ok': False, 'msg': type(e).__name__ + ': ' + str(e)})
            finally: sys.stdout = so
    return json.dumps(res)
_m = types.ModuleType('orbit')
_m.__doc__ = "Small helpers for the Lab. Charts: line(x, y), scatter(x, y), bars(labels, values), heat(matrix). Database: sql(query), db()."
def _chart(kind, **k):
    def cl(v):
        if hasattr(v, 'tolist'): v = v.tolist()
        return [cl(x) for x in v] if isinstance(v, (list, tuple, range)) or hasattr(v, '__next__') else (v if isinstance(v, (int, float, str)) or v is None else str(v))
    _plot(json.dumps({'kind': kind, **{a: cl(b) for a, b in k.items()}}))
_m.line = lambda x, y, title='', label='': _chart('line', x=x, y=y, title=title, label=label)
_m.scatter = lambda x, y, title='', group=None: _chart('scatter', x=x, y=y, title=title, group=group)
_m.bars = lambda labels, values, title='': _chart('bars', x=labels, y=values, title=title)
_m.heat = lambda m, title='': _chart('heat', m=m, title=title)
_con = None
def _db():
    global _con
    if _con is None:
        import sqlite3
        _con = sqlite3.connect(':memory:', isolation_level=None); _con.execute('PRAGMA foreign_keys = ON')
        with open('/home/pyodide/data/hotel.sql' if __import__('os').path.exists('/home/pyodide/data/hotel.sql') else 'data/hotel.sql', encoding='utf-8') as f: _con.executescript(f.read())
    return _con
def _table(cols, rows, limit):
    show = [['NULL' if v is None else (f'{v:.2f}' if isinstance(v, float) else str(v)) for v in r] for r in rows[:limit]]
    wd = [max([len(c)] + [len(r[i]) for r in show]) for i, c in enumerate(cols)]
    num = [bool(rows) and all(isinstance(r[i], (int, float)) or r[i] is None for r in rows) for i in range(len(cols))]
    fmt = lambda r: '  '.join(v.rjust(w) if n else v.ljust(w) for v, w, n in zip(r, wd, num)).rstrip()
    out = [fmt(cols), '  '.join('-' * w for w in wd)] + [fmt(r) for r in show]
    n = len(rows); return '\\n'.join(out) + f'\\n({n} row{"" if n == 1 else "s"}{"" if n <= limit else f", first {limit} shown"})'
_last = {'rows': None, 'cols': None}
def _sql_run(query, limit=30):
    cur = _db().execute(query)
    if cur.description is None: return None, (f'{cur.rowcount} row{"" if cur.rowcount == 1 else "s"} changed' if cur.rowcount >= 0 else '')
    rows = cur.fetchall(); _last.update(rows=rows, cols=[d[0] for d in cur.description])
    return rows, _table(_last['cols'], rows, limit)
def _sql(query, limit=30, show=True):
    rows, text = _sql_run(query, limit)
    if show and text: print(text)
    return rows
_m.sql, _m.db = _sql, _db
def _net():
    import os
    p = '/home/pyodide/data' if os.path.exists('/home/pyodide/data') else os.path.abspath('data')
    if 'orbit_shell' not in sys.modules:
        sys.path.insert(0, p); import orbit_shell; sys.path.remove(p)
    m = sys.modules['orbit_shell']
    if not getattr(sys.modules.get('requests'), 'orbit', False):
        q = m.make_requests(); q.orbit = True; sys.modules['requests'] = q; sys.modules['requests.exceptions'] = q.exceptions
    return m
def _torch():
    import os
    p = '/home/pyodide/data' if os.path.exists('/home/pyodide/data') else os.path.abspath('data')
    if 'orbit_torch' not in sys.modules:
        sys.path.insert(0, p); import orbit_torch; sys.path.remove(p)
    sys.modules['orbit_torch'].install()
def _is_term(src): return src.lstrip().startswith('$')
def _runpy(code, ns):
    global _src_now
    old = _src_now
    try: return _exec(code, (), False, ns)[1]
    except BaseException: raise _net().Stop(_err_text())
    finally: _src_now = old
def _run_term(src):
    sh = _last['sh'] = _net().Shell(runpy=_runpy); sh.play(src, lambda s: sys.stdout.write(s))
def _is_sql(src): return src.lstrip().startswith('--')
def _run_sql(src):
    import sqlite3
    buf, first = '', True
    for part in src.split(';'):
        buf += part + ';'
        if not sqlite3.complete_statement(buf): continue
        bare = '\\n'.join(l for l in buf.split('\\n') if not l.strip().startswith('--')).strip(' ;\\n')
        if bare:
            text = _sql_run(buf)[1]
            if text: print(text if first else '\\n' + text); first = False
        buf = ''
sys.modules['orbit'] = _m
`;
const have = new Set(), LAZY = ['orbit_torch.py', 'names.txt', 'orbit_text.txt', 'mini_gpt.npz', 'mini_gpt.py', 'terms.csv', 'topics.csv'];
async function fetchData(list) {   // files the programs can open under data/
  await Promise.all(list.filter(f => !have.has(f)).map(async f => { try { const r = await fetch(new URL(`../content/data/${f}`, import.meta.url)); if (!r.ok) return; py.FS.writeFile(`/home/pyodide/data/${f}`, new Uint8Array(await r.arrayBuffer())); have.add(f); } catch { /* the program will say the file is missing */ } }));
}
async function init() {
  if (py) return;
  say('stage', { s: 'load' });
  py = await loadPyodide({ indexURL: BASE, packageBaseUrl: BASE, stdout: s => write(s + '\n'), stderr: s => write(s + '\n', true) });
  py.globals.set('_sink', (s, err) => write(s, err));
  py.globals.set('_plot', s => say('plot', { d: JSON.parse(s) }));
  py.runPython(HARNESS);
  py.FS.mkdirTree('/home/pyodide/data');
  await fetchData(['rides.csv', 'hotels.csv', 'waste.csv', 'bookings.csv', 'hotel.sql', 'orbit_shell.py', 'noshow.csv']);
  say('stage', { s: 'ready' });
}
self.onmessage = async e => {
  const { id, src, inputs = [], tests = null, live = true, files = {} } = e.data;
  try {
    await init();
    outLen = 0;
    if (id == null) return; // warm-up only
    for (const [n, v] of Object.entries(files)) py.FS.writeFile(`/home/pyodide/${n}`, v);
    let all = src + '\n' + (tests || []).join('\n');
    if (/\btorch\b/.test(all)) all += '\nimport numpy\norbit_torch.py';
    if (/mini_gpt/.test(all)) all += '\nimport numpy\norbit_torch.py mini_gpt.npz mini_gpt.py';
    await fetchData(LAZY.filter(f => all.includes(f)));
    const need = /^\s*(?:import|from)\s+(numpy|pandas|sklearn|scipy|bs4)/m.test(all);
    if (need) { say('stage', { s: 'pkg' }); await py.loadPackagesFromImports(all.replace(/^orbit_torch.*$/gm, ''), { messageCallback: () => {}, errorCallback: () => {} }); }
    say('stage', { s: 'run' });
    const t0 = performance.now();
    const f = py.globals.get('_main'), a = py.toPy(inputs), b = py.toPy(tests || []);
    const r = JSON.parse(f(src, a, b, live)); [f, a, b].forEach(x => x.destroy?.());
    say('done', { id, ms: performance.now() - t0, ...r });
  } catch (err) { say('fail', { id, msg: String(err?.message || err) }); }
};
