/* The Python side of the Lab: one worker, a small code editor, and charts drawn from Python. */
(() => {
'use strict';
const O = window.Orbit, { esc, LX } = O;
let worker = null, job = null, seq = 0, stage = 'idle';
const listeners = new Set();
const setStage = s => { stage = s; listeners.forEach(f => f(s)); };
function start() {
  if (worker) return worker;
  worker = new Worker('js/py-worker.js', { type: 'module' });
  worker.onerror = () => { const j = job; job = null; stop(); setStage('failed'); j?.end({ ok: false, err: LX('Python did not load. Open this page once with a connection, then it works offline.', 'Python ne s’est pas chargé. Ouvrez cette page une fois avec une connexion, ensuite cela marche hors ligne.'), tests: [] }); };
  worker.onmessage = ({ data: d }) => {
    if (d.t === 'stage') { setStage(d.s); if (d.s === 'run') job?.arm(); return; }
    if (!job) return;
    if (d.t === 'out') job.out(d.s, d.err);
    else if (d.t === 'plot') job.plot(d.d);
    else if ((d.t === 'done' || d.t === 'fail') && d.id === job.id) { const j = job; job = null; setStage('ready'); j.end(d.t === 'done' ? d : { ok: false, err: d.msg, tests: [] }); }
  };
  return worker;
}
function stop() { worker?.terminate(); worker = null; setStage('idle'); }
/* run(src, { inputs, tests, onOut, onPlot, limit }) -> { ok, err, tests, ms } */
function run(src, { inputs = [], tests = null, onOut = () => {}, onPlot = () => {}, limit = 20, live = true, files } = {}) {
  if (job) cancel();
  return new Promise(res => {
    const id = ++seq; let tm = null;
    const end = r => { clearTimeout(tm); res(r); };
    job = { id, out: onOut, plot: onPlot, end, arm: () => { clearTimeout(tm); tm = setTimeout(() => { if (job?.id !== id) return; job = null; stop(); end({ ok: false, timeout: true, err: LX(`Stopped after ${limit} seconds. Look for a loop that never ends.`, `Arrêté après ${limit} secondes. Cherchez une boucle qui ne finit jamais.`), tests: (tests || []).map(() => ({ ok: false, msg: '' })) }); }, limit * 1000); } };
    start().postMessage({ id, src, inputs, tests, live, files });
  });
}
function cancel() { const j = job; job = null; stop(); j?.end({ ok: false, err: LX('Stopped.', 'Arrêté.'), tests: [], stopped: true }); }
const stageText = s => ({ load: LX('Starting Python. The first time it downloads about 13 MB, then it stays on this device.', 'Démarrage de Python. La première fois, environ 13 Mo sont téléchargés, puis cela reste sur cet appareil.'), pkg: LX('Loading the science libraries: up to 26 MB, once per device', 'Chargement des bibliothèques scientifiques : jusqu’à 26 Mo, une fois par appareil'), run: LX('Running', 'Exécution'), failed: LX('Python could not start', 'Python n’a pas pu démarrer') }[s] || '');

/* ------------------------------------------------ editor: a textarea over a coloured copy */
const KW = /\b(?:False|None|True|and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case)\b/;
const TOK = new RegExp(`(#[^\\n]*)|((?:[rbfuRBFU]{0,2})(?:"""[\\s\\S]*?(?:"""|$)|'''[\\s\\S]*?(?:'''|$)|"(?:\\\\.|[^"\\\\\\n])*"?|'(?:\\\\.|[^'\\\\\\n])*'?))|(\\b\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?\\b)|(${KW.source})|\\b(print|input|len|range|int|float|str|list|dict|set|sum|min|max|sorted|open|enumerate|zip|round|abs|type)(?=\\s*\\()`, 'g');
const SQLTOK = /(--[^\n]*)|('(?:[^'\n]|'')*'?)|(\b\d+(?:\.\d+)?\b)|(\b(?:SELECT|DISTINCT|FROM|WHERE|GROUP|BY|ORDER|HAVING|LIMIT|OFFSET|JOIN|LEFT|RIGHT|FULL|INNER|OUTER|CROSS|ON|USING|AS|AND|OR|NOT|IN|IS|NULL|LIKE|BETWEEN|CASE|WHEN|THEN|ELSE|END|UNION|ALL|EXISTS|WITH|RECURSIVE|OVER|PARTITION|ROWS|PRECEDING|FOLLOWING|CURRENT|ROW|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|VIEW|INDEX|DROP|ALTER|ADD|COLUMN|PRIMARY|KEY|FOREIGN|REFERENCES|UNIQUE|CHECK|DEFAULT|BEGIN|COMMIT|ROLLBACK|ASC|DESC|INTEGER|TEXT|REAL|EXPLAIN|QUERY|PLAN)\b)|\b(COUNT|SUM|AVG|MIN|MAX|ROUND|COALESCE|NULLIF|LOWER|UPPER|TRIM|SUBSTR|REPLACE|LENGTH|DATE|STRFTIME|JULIANDAY|ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|CAST|IIF|GROUP_CONCAT)(?=\s*\()/gi;
const SHTOK = /(#[^\n]*)|("(?:\\.|[^"\\\n])*"?|'[^'\n]*'?)|(\b\d{3}\b)|(^\s*\$|&&|>>?|\\$|<<\s*\w+)|\b(git|curl|echo|cat|ls|rm|cp|mv|sed|grep|touch|mkdir|python3|teammate|printf|head|tail)\b/gm;
const paint = src => { const SQL = /^\s*--/.test(src), RX = SQL ? SQLTOK : /^\s*\$/.test(src) ? SHTOK : TOK; let out = '', i = 0; src.replace(RX, (m, c, s, n, k, f, at) => { out += esc(src.slice(i, at)) + `<i class="${c ? 'c' : s ? 's' : n ? 'n' : k ? 'k' : 'f'}">${esc(m)}</i>`; i = at + m.length; return m; }); return out + esc(src.slice(i)); };
function editor(host, { code = '', label = 'Python', onChange = () => {}, onRun = null, rows = 8 } = {}) {
  host.classList.add('ed');
  host.innerHTML = `<div class="ed-in"><pre class="ed-num" aria-hidden="true"></pre><div class="ed-tx"><pre class="ed-col" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(label)}"></textarea></div></div>`;
  const ta = host.querySelector('textarea'), col = host.querySelector('.ed-col'), num = host.querySelector('.ed-num');
  const sync = () => { const n = ta.value.split('\n').length; col.innerHTML = paint(ta.value) + '\n'; num.textContent = Array.from({ length: Math.max(n, rows) }, (_, i) => (i < n ? i + 1 : '')).join('\n'); ta.style.height = 'auto'; const h = Math.max(n, rows) * 23 + 24; ta.style.height = h + 'px'; ta.style.width = 'auto'; ta.style.width = Math.max(ta.scrollWidth, ta.parentElement.parentElement.clientWidth - num.offsetWidth) + 'px'; };
  const set = v => { ta.value = v; sync(); onChange(v); };
  const ins = (t, a = ta.selectionStart, b = ta.selectionEnd) => { ta.setRangeText(t, a, b, 'end'); sync(); onChange(ta.value); };
  ta.addEventListener('input', () => { sync(); onChange(ta.value); });
  ta.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onRun?.(); return; }
    if (e.key === 'Escape') { ta.dataset.esc = '1'; return; } // Escape then Tab leaves the editor with the keyboard
    if (e.key === 'Tab' && !ta.dataset.esc) {
      e.preventDefault(); const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, ls = v.lastIndexOf('\n', a - 1) + 1;
      if (a === b && !e.shiftKey) { ins('    '.slice((a - ls) % 4)); return; }
      const block = v.slice(ls, b), nu = block.split('\n').map(l => (e.shiftKey ? l.replace(/^ {1,4}/, '') : '    ' + l)).join('\n'); ta.setRangeText(nu, ls, b, 'preserve'); sync(); onChange(ta.value); return;
    }
    delete ta.dataset.esc;
    if (e.key === 'Enter' && ta.selectionStart === ta.selectionEnd && /^\s*\$/.test(ta.value)) { const v = ta.value.slice(0, ta.selectionStart), here = v.slice(v.lastIndexOf('\n') + 1); if (/^\$ ./.test(here) && !/<<\s*\w+\s*$|\\$/.test(here)) { e.preventDefault(); ins('\n$ '); return; } }
    if (e.key === 'Enter' && ta.selectionStart === ta.selectionEnd) { const a = ta.selectionStart, ls = ta.value.lastIndexOf('\n', a - 1) + 1, line = ta.value.slice(ls, a), ind = line.match(/^ */)[0] + (/:\s*(#.*)?$/.test(line) ? '    ' : ''); if (ind) { e.preventDefault(); ins('\n' + ind); } }
    if (e.key === 'Backspace' && ta.selectionStart === ta.selectionEnd) { const a = ta.selectionStart, ls = ta.value.lastIndexOf('\n', a - 1) + 1, before = ta.value.slice(ls, a); if (before.length && /^ +$/.test(before) && before.length % 4 === 0) { e.preventDefault(); ins('', a - 4, a); } }
  });
  ta.value = code; sync(); requestAnimationFrame(sync);
  return { get: () => ta.value, set, focus: () => ta.focus(), el: ta };
}

/* ------------------------------------------------ charts */
const nice = (a, b, n = 4) => { if (a === b) { a -= 1; b += 1; } const st = 10 ** Math.floor(Math.log10((b - a) / n)), er = (b - a) / n / st, k = st * (er >= 7.5 ? 10 : er >= 3.5 ? 5 : er >= 1.5 ? 2 : 1), out = []; for (let v = Math.ceil(a / k) * k; v <= b + k * 1e-6; v += k) out.push(+v.toPrecision(10)); return out; };
const PAL = ['var(--c1)', 'var(--c2)', 'var(--c3)', 'var(--c4)', 'var(--c5)'];
const short = v => Math.abs(v) >= 1e6 ? +(v / 1e6).toPrecision(3) + 'M' : Math.abs(v) >= 1e4 ? +(v / 1e3).toPrecision(3) + 'k' : String(+v.toPrecision(3));
function chart(d) {
  const W = 640, H = 300, l = 52, r = 14, tp = 14, b = 34;
  if (d.kind === 'heat') { const m = d.m, R = m.length, C = m[0].length, s = Math.min(46, 560 / C), mx = Math.max(...m.flat().map(Math.abs)) || 1; return `<figure class="plot">${d.title ? `<figcaption>${esc(d.title)}</figcaption>` : ''}<svg viewBox="0 0 ${C * s} ${R * s}" style="max-width:${C * s}px" role="img" aria-label="${esc(d.title || 'heat map')}">${m.map((row, i) => row.map((v, j) => `<rect x="${j * s}" y="${i * s}" width="${s - 1}" height="${s - 1}" rx="3" fill="${v >= 0 ? 'var(--c1)' : 'var(--c2)'}" opacity="${(0.08 + 0.92 * Math.abs(v) / mx).toFixed(2)}"/>${s > 30 ? `<text x="${j * s + s / 2}" y="${i * s + s / 2 + 4}" text-anchor="middle" class="hv">${esc(short(v))}</text>` : ''}`).join('')).join('')}</svg></figure>`; }
  const ys = (Array.isArray(d.y?.[0]) ? d.y : [d.y]).map(a => a.map(Number)), flat = ys.flat().filter(Number.isFinite), bars = d.kind === 'bars';
  let y0 = Math.min(...flat), y1 = Math.max(...flat); if (bars) y0 = Math.min(0, y0); const pad = (y1 - y0) * .06 || 1; if (!bars) y0 -= pad; y1 += pad;
  const xs = bars ? d.x.map((_, i) => i) : d.x.map(Number), x0 = bars ? -.5 : Math.min(...xs), x1 = bars ? xs.length - .5 : Math.max(...xs);
  const X = v => l + (v - x0) / ((x1 - x0) || 1) * (W - l - r), Y = v => H - b - (v - y0) / ((y1 - y0) || 1) * (H - tp - b);
  const gy = nice(y0, y1).map(v => `<line class="g" x1="${l}" x2="${W - r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}"/><text x="${l - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${esc(short(v))}</text>`).join('');
  const gx = bars ? d.x.map((s, i) => `<text x="${X(i).toFixed(1)}" y="${H - 12}" text-anchor="middle">${esc(String(s).slice(0, Math.max(3, Math.floor(80 / d.x.length * 1.1))))}</text>`).join('') : nice(x0, x1, 6).filter(v => v >= x0 && v <= x1).map(v => `<text x="${X(v).toFixed(1)}" y="${H - 12}" text-anchor="middle">${esc(short(v))}</text>`).join('');
  let body = '';
  if (bars) { const w = Math.min(56, (W - l - r) / d.x.length * .66); body = ys[0].map((v, i) => `<rect x="${(X(i) - w / 2).toFixed(1)}" y="${Math.min(Y(v), Y(0)).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.abs(Y(v) - Y(0)).toFixed(1)}" rx="4" fill="${PAL[0]}"/>`).join(''); }
  else if (d.kind === 'scatter') { const gs = d.group ? [...new Set(d.group)] : [0]; body = ys[0].map((v, i) => Number.isFinite(v) && Number.isFinite(xs[i]) ? `<circle cx="${X(xs[i]).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4" fill="${PAL[d.group ? gs.indexOf(d.group[i]) % 5 : 0]}" opacity=".8"/>` : '').join(''); }
  else body = ys.map((a, k) => `<path d="${a.map((v, i) => `${i ? 'L' : 'M'}${X(xs[i]).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}" fill="none" stroke="${PAL[k % 5]}" stroke-width="2.5" stroke-linejoin="round"/>`).join('');
  const labs = Array.isArray(d.label) ? d.label : d.label ? [d.label] : [];
  return `<figure class="plot">${d.title ? `<figcaption>${esc(d.title)}</figcaption>` : ''}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(d.title || d.kind)}">${gy}${gx}${body}</svg>${labs.length ? `<p class="legend">${labs.map((n, i) => `<span><i style="background:${PAL[i % 5]}"></i>${esc(n)}</span>`).join('')}</p>` : ''}</figure>`;
}
/* a full runner: editor + run + output. Returns the editor API. */
function runner(host, { code, tests = null, inputs = null, onChange, onResult, limit, label, extra = '' }) {
  host.innerHTML = `<div class="ed-host"></div>${inputs !== false ? `<details class="ed-inp" ${inputs ? 'open' : ''}><summary>${esc(LX('Lines for input()', 'Lignes pour input()'))}</summary><textarea class="ed-lines" rows="2" aria-label="${esc(LX('Lines for input(), one per line', 'Lignes pour input(), une par ligne'))}">${esc((inputs || []).join('\n'))}</textarea></details>` : ''}
    <div class="row ed-bar"><button type="button" class="btn primary" data-r="run">${esc(LX('Run', 'Lancer'))}</button><button type="button" class="btn" data-r="stop" hidden>${esc(LX('Stop', 'Arrêter'))}</button>${extra}<span class="muted small ed-st" role="status"></span></div><div class="ed-out" hidden><pre tabindex="0"></pre><div class="ed-plots"></div></div>`;
  const $q = s => host.querySelector(s), out = $q('.ed-out pre'), box = $q('.ed-out'), st = $q('.ed-st'), bR = $q('[data-r="run"]'), bS = $q('[data-r="stop"]'), plots = $q('.ed-plots');
  const off = s => { st.textContent = stageText(s); }; listeners.add(off);
  const lines = () => { const v = $q('.ed-lines')?.value ?? ''; return v ? v.split('\n') : []; };
  async function go(withTests = tests) {
    box.hidden = false; out.textContent = ''; plots.innerHTML = ''; bR.disabled = true; bS.hidden = false; let buf = '', raf = 0;
    const flush = () => { raf = 0; out.textContent = buf; };
    const r = await run(ed.get(), { inputs: lines(), tests: withTests, limit, onOut: s => { buf += s; raf ||= requestAnimationFrame(flush); }, onPlot: d => plots.insertAdjacentHTML('beforeend', chart(d)) });
    cancelAnimationFrame(raf); if (!host.isConnected) return r;
    out.textContent = buf; if (r.err) { const e = document.createElement('span'); e.className = 'er'; e.textContent = (buf && !buf.endsWith('\n') ? '\n' : '') + r.err; out.append(e); }
    if (!buf && !r.err) out.textContent = LX('The program ran and printed nothing.', 'Le programme a tourné et n’a rien affiché.');
    bR.disabled = false; bS.hidden = true; st.textContent = r.ok && r.ms != null ? LX(`Finished in ${r.ms < 1000 ? Math.max(1, Math.round(r.ms)) + ' ms' : (r.ms / 1000).toFixed(1) + ' s'}`, `Terminé en ${r.ms < 1000 ? Math.max(1, Math.round(r.ms)) + ' ms' : (r.ms / 1000).toFixed(1).replace('.', ',') + ' s'}`) : '';
    onResult?.(r, buf); return r;
  }
  const ed = editor($q('.ed-host'), { code, label, onChange, onRun: () => go() });
  bR.onclick = () => go(); bS.onclick = cancel;
  O.ui.sceneCleanups.push(() => { listeners.delete(off); });
  return { ...ed, go, output: () => out.textContent, setInputs: a => { const x = $q('.ed-lines'); if (x) x.value = a.join('\n'); } };
}
O.py = { run, cancel, stop, editor, runner, chart, warm: () => start().postMessage({ id: null, src: '' }), paint, get stage() { return stage; } };
})();
