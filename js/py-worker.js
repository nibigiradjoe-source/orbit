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
    try: exec(compile(src, 'your_code.py', 'exec'), ns)
    finally: sys.stdout = so; builtins.input = si
    return ns, tee.b.getvalue()
def _main(src, inputs, tests, live):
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
            env = dict(ns); env.update(_out=out, _src=src, _run=lambda *inp: _exec(src, inp)[1], _ns=ns)
            so = sys.stdout; sys.stdout = io.StringIO()
            try: exec(compile(t, 'check', 'exec'), env); res['tests'].append({'ok': True, 'msg': ''})
            except AssertionError as e: res['tests'].append({'ok': False, 'msg': str(e)})
            except BaseException as e: res['tests'].append({'ok': False, 'msg': type(e).__name__ + ': ' + str(e)})
            finally: sys.stdout = so
    return json.dumps(res)
_m = types.ModuleType('orbit')
_m.__doc__ = "Small charts for the Lab: line(x, y), scatter(x, y), bars(labels, values), heat(matrix)."
def _chart(kind, **k):
    def cl(v):
        if hasattr(v, 'tolist'): v = v.tolist()
        return [cl(x) for x in v] if isinstance(v, (list, tuple, range)) or hasattr(v, '__next__') else (v if isinstance(v, (int, float, str)) or v is None else str(v))
    _plot(json.dumps({'kind': kind, **{a: cl(b) for a, b in k.items()}}))
_m.line = lambda x, y, title='', label='': _chart('line', x=x, y=y, title=title, label=label)
_m.scatter = lambda x, y, title='', group=None: _chart('scatter', x=x, y=y, title=title, group=group)
_m.bars = lambda labels, values, title='': _chart('bars', x=labels, y=values, title=title)
_m.heat = lambda m, title='': _chart('heat', m=m, title=title)
sys.modules['orbit'] = _m
`;
async function init() {
  if (py) return;
  say('stage', { s: 'load' });
  py = await loadPyodide({ indexURL: BASE, packageBaseUrl: BASE, stdout: s => write(s + '\n'), stderr: s => write(s + '\n', true) });
  py.globals.set('_sink', (s, err) => write(s, err));
  py.globals.set('_plot', s => say('plot', { d: JSON.parse(s) }));
  py.runPython(HARNESS);
  py.FS.mkdirTree('/home/pyodide/data');
  for (const f of ['rides.csv', 'hotels.csv', 'waste.csv']) try { py.FS.writeFile(`/home/pyodide/data/${f}`, await (await fetch(new URL(`../content/data/${f}`, import.meta.url))).text()); } catch { /* the program will say the file is missing */ }
  say('stage', { s: 'ready' });
}
self.onmessage = async e => {
  const { id, src, inputs = [], tests = null, live = true, files = {} } = e.data;
  try {
    await init();
    outLen = 0;
    if (id == null) return; // warm-up only
    for (const [n, v] of Object.entries(files)) py.FS.writeFile(`/home/pyodide/${n}`, v);
    const need = /^\s*(?:import|from)\s+(numpy|pandas|sklearn|scipy|bs4)/m.test(src + '\n' + (tests || []).join('\n'));
    if (need) { say('stage', { s: 'pkg' }); await py.loadPackagesFromImports(src + '\n' + (tests || []).join('\n'), { messageCallback: () => {}, errorCallback: () => {} }); }
    say('stage', { s: 'run' });
    const t0 = performance.now();
    const f = py.globals.get('_main'), a = py.toPy(inputs), b = py.toPy(tests || []);
    const r = JSON.parse(f(src, a, b, live)); [f, a, b].forEach(x => x.destroy?.());
    say('done', { id, ms: performance.now() - t0, ...r });
  } catch (err) { say('fail', { id, msg: String(err?.message || err) }); }
};
