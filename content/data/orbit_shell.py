"""Orbit's practice terminal: a small Git, a few shell commands, curl, and a practice web server. Everything lives in memory and
starts fresh on every run. Object IDs are computed as Git computes them, so they are real Git IDs. Nothing here touches the internet."""
import difflib, fnmatch, hashlib, json, re, shlex, sys, types
from urllib.parse import parse_qs, urlsplit, urlencode

WHO, T0, ZONE = 'You <you@example.com>', 1767250800, '+0200'
class Stop(Exception): pass

# ---------- text helpers ----------
def lines(t): return t.splitlines(keepends=True)
def hunks(a, b, ctx=3):
    A, B = lines(a), lines(b); out = []
    for g in difflib.SequenceMatcher(None, A, B, autojunk=False).get_grouped_opcodes(ctx):
        i1, i2, j1, j2 = g[0][1], g[-1][2], g[0][3], g[-1][4]
        r = lambda s, e: f'{s + 1 if e > s else s},{e - s}' if e - s != 1 else f'{s + 1}'
        head = next((A[k].rstrip('\n') for k in range(i1 - 1, -1, -1) if re.match(r'[A-Za-z_$]', A[k])), '')
        out.append(f'@@ -{r(i1, i2)} +{r(j1, j2)} @@' + (' ' + head if head else ''))
        for tag, x1, x2, y1, y2 in g:
            if tag == 'equal': rows = [(' ', l) for l in A[x1:x2]]
            else: rows = [('-', l) for l in A[x1:x2]] + [('+', l) for l in B[y1:y2]]
            for s, l in rows:
                out.append(s + l.rstrip('\n'))
                if not l.endswith('\n'): out.append('\\ No newline at end of file')
    return out
def count(a, b):
    p = m = 0
    for tag, x1, x2, y1, y2 in difflib.SequenceMatcher(None, lines(a), lines(b), autojunk=False).get_opcodes():
        if tag != 'equal': m += x2 - x1; p += y2 - y1
    return p, m
def merge3(base, a, b, la, lb):
    """line merge of two changed copies; returns text, conflict?"""
    O, A, B = lines(base), lines(a), lines(b)
    def match(X):
        d = {}
        for i, j, n in difflib.SequenceMatcher(None, O, X, autojunk=False).get_matching_blocks():
            for k in range(n): d[i + k] = j + k
        return d
    ma, mb = match(A), match(B); out, bad = [], False; o = x = y = 0
    keep = [i for i in range(len(O)) if i in ma and i in mb] + [len(O)]
    ma[len(O)], mb[len(O)] = len(A), len(B)
    for k in keep:
        so, sa, sb = O[o:k], A[x:ma[k]], B[y:mb[k]]
        if sa == sb or sb == so: out += sa
        elif sa == so: out += sb
        else:
            bad = True; pre = 0
            while pre < min(len(sa), len(sb)) and sa[pre] == sb[pre]: pre += 1
            out += sa[:pre]; sa, sb = sa[pre:], sb[pre:]; post = 0
            while post < min(len(sa), len(sb)) and sa[-1 - post] == sb[-1 - post]: post += 1
            tail = sa[len(sa) - post:] if post else []
            nl = lambda s: [l if l.endswith('\n') else l + '\n' for l in s]
            out += [f'<<<<<<< {la}\n'] + nl(sa[:len(sa) - post]) + ['=======\n'] + nl(sb[:len(sb) - post]) + [f'>>>>>>> {lb}\n'] + tail
        if k < len(O): out.append(O[k]); o, x, y = k + 1, ma[k] + 1, mb[k] + 1
    return ''.join(out), bad

# ---------- objects ----------
def sha(kind, body): return hashlib.sha1(f'{kind} {len(body)}\0'.encode() + body).hexdigest()
def blob(t): return sha('blob', t.encode())
def tree(files):
    here, sub = {}, {}
    for p, t in files.items():
        d, _, rest = p.partition('/')
        if rest: sub.setdefault(d, {})[rest] = t
        else: here[d] = t
    rows = [(n.encode(), b'100644 ' + n.encode() + b'\0' + bytes.fromhex(blob(t))) for n, t in here.items()]
    rows += [(n.encode() + b'/', b'40000 ' + n.encode() + b'\0' + bytes.fromhex(tree(f))) for n, f in sub.items()]
    return sha('tree', b''.join(r for _, r in sorted(rows)))
class Commit:
    def __init__(s, files, parents, msg, n, made=None):
        s.files, s.parents, s.msg, s.when = dict(files), list(parents), msg, T0 + 60 * n; s.made = made or s.when
        body = f'tree {tree(files)}\n' + ''.join(f'parent {p}\n' for p in parents) + f'author {WHO} {s.made} {ZONE}\ncommitter {WHO} {s.when} {ZONE}\n\n{msg}\n'
        s.id = sha('commit', body.encode())
    @property
    def title(s): return s.msg.split('\n')[0]

class Repo:
    def __init__(s, sh): s.sh, s.commits, s.heads, s.tags, s.head, s.index, s.n = sh, {}, {}, {}, 'main', {}, 0; s.merging = None; s.remotes, s.track, s.seen, s.stash = {}, {}, {}, []
    # state
    @property
    def tip(s): return s.heads.get(s.head) if s.head in s.heads or not s.detached else s.head
    detached = False
    def files(s, c=None):
        c = c or s.tip; return s.commits[c].files if c else {}
    def name(s): return f'HEAD detached at {s.head[:7]}' if s.detached else f'On branch {s.head}'
    def ignored(s, p):
        r = False
        for raw in s.sh.fs.get('.gitignore', '').split('\n'):
            g = raw.strip()
            if not g or g.startswith('#'): continue
            no = g.startswith('!'); g = g.lstrip('!'); d = g.endswith('/'); g = g.strip('/')
            parts = p.split('/'); hit = any(fnmatch.fnmatch(q, g) for q in (parts[:-1] if d else parts)) or (not d and fnmatch.fnmatch(p, g)) or p.startswith(g + '/')
            if hit: r = not no
        return r
    def states(s):
        H, I, W = s.files(), s.index, s.sh.fs
        staged = [(('new file' if p not in H else 'deleted' if p not in I else 'modified'), p) for p in sorted(set(H) | set(I)) if H.get(p) != I.get(p)]
        work = [(('deleted' if p not in W else 'modified'), p) for p in sorted(I) if W.get(p) != I[p]]
        new = sorted(p for p in W if p not in I and not s.ignored(p)); return staged, work, new
    def save(s, msg, parents, files=None, made=None):
        c = Commit(s.index if files is None else files, parents, msg, s.n, made); s.n += 1; s.commits[c.id] = c; return c
    def move(s, cid):
        if s.detached: s.head = cid
        else: s.heads[s.head] = cid
    def load(s, files):
        for p in list(s.index):
            if p not in files: s.sh.fs.pop(p, None)
        s.sh.fs.update(files); s.index = dict(files)
    def find(s, r):
        m = re.fullmatch(r'(.+?)((?:~\d*|\^)*)', r); base, up = m[1], m[2]
        c = s.tip if base in ('HEAD', '@') else s.heads.get(base) or s.tags.get(base) or s.seen.get(base) or next((i for i in s.commits if len(base) >= 4 and i.startswith(base)), None)
        if not c: raise Stop(f"fatal: ambiguous argument '{r}': unknown revision or path not in the working tree.")
        for t in re.findall(r'~\d*|\^', up):
            for _ in range(int(t[1:] or 1) if t[0] == '~' else 1):
                if not s.commits[c].parents: raise Stop(f"fatal: ambiguous argument '{r}': unknown revision or path not in the working tree.")
                c = s.commits[c].parents[0]
        return c
    def past(s, c):
        seen, todo = set(), [c] if c else []
        while todo:
            x = todo.pop()
            if x not in seen: seen.add(x); todo += s.commits[x].parents
        return seen
    def base(s, a, b):
        both = s.past(a) & s.past(b); best = [c for c in both if not any(c in s.commits[o].parents or c in s.past(o) - {o} for o in both if o != c)]
        return max(best, key=lambda c: s.commits[c].when) if best else None
    def order(s, tips, graph=False):
        """newest first, children before parents; for the graph one line of work is finished before the next"""
        allc = set().union(*[s.past(t) for t in tips]) if tips else set(); kids = {c: 0 for c in allc}
        for c in allc:
            for p in s.commits[c].parents: kids[p] += 1
        ready, out = sorted((c for c in allc if not kids[c]), key=lambda c: s.commits[c].when), []
        while ready:
            if not graph: ready.sort(key=lambda c: s.commits[c].when)
            c = ready.pop(); out.append(c)
            for p in s.commits[c].parents:
                kids[p] -= 1
                if not kids[p]: ready.append(p)
        return out
    def stat(s, a, b, table=True):
        rows = []; P = M = 0
        for p in sorted(set(a) | set(b)):
            if a.get(p) == b.get(p): continue
            q, m = count(a.get(p, ''), b.get(p, '')); P += q; M += m; rows.append((p, q, m))
        out = []
        if table and rows:
            w = max(len(r[0]) for r in rows); d = max(len(str(r[1] + r[2])) for r in rows); big = max(r[1] + r[2] for r in rows); k = min(1, (80 - w - d - 6) / big) if big else 1
            out = [f' {p:<{w}} | {q + m:>{d}} ' + '+' * round(q * k) + '-' * round(m * k) for p, q, m in rows]; out = [r.rstrip() for r in out]
        n = len(rows); t = f' {n} file{"" if n == 1 else "s"} changed'
        if P or not M: t += f', {P} insertion{"" if P == 1 else "s"}(+)'
        if M or not P: t += f', {M} deletion{"" if M == 1 else "s"}(-)'
        modes = [f' {"delete" if p in a else "create"} mode 100644 {p}' for p in sorted(set(b) ^ set(a))]
        return (out + [t] if rows else []) + modes
    def patch(s, a, b, only=None):
        out = []
        for p in sorted(set(a) | set(b)):
            if a.get(p) == b.get(p) or only and not s.under(p, only): continue
            out.append(f'diff --git a/{p} b/{p}'); ha, hb = blob(a[p])[:7] if p in a else '0000000', blob(b[p])[:7] if p in b else '0000000'
            if p not in a: out.append('new file mode 100644')
            if p not in b: out.append('deleted file mode 100644')
            out += [f'index {ha}..{hb}' + (' 100644' if p in a and p in b else ''), '--- ' + (f'a/{p}' if p in a else '/dev/null'), '+++ ' + (f'b/{p}' if p in b else '/dev/null')] + hunks(a.get(p, ''), b.get(p, ''))
        return out
    @staticmethod
    def under(p, specs): return any(q in ('.', './') or p == q or p.startswith(q.rstrip('/') + '/') or fnmatch.fnmatch(p, q) for q in specs)

    # commands
    def run(s, a):
        if not a: return ['usage: git <command>. Try git status.']
        c, a = a[0], a[1:]; f = getattr(s, 'c_' + c.replace('-', '_'), None)
        if not f:
            near = difflib.get_close_matches(c, [n[2:] for n in dir(s) if n.startswith('c_')], 1)
            raise Stop(f"git: '{c}' is not a git command. See 'git --help'." + (f"\n\nThe most similar command is\n\t{near[0]}" if near else ''))
        return f(a) or []
    def c_config(s, a): pass
    def c_status(s, a):
        S, W, N = s.states(); U = sorted(s.merging['bad']) if s.merging else []
        if U: S = [x for x in S if x[1] not in U]; W = [x for x in W if x[1] not in U]
        if '-s' in a or '--short' in a:
            I = {p: k[0].upper() if k != 'new file' else 'A' for k, p in S}; K = {p: k[0].upper() for k, p in W}
            return [f'{I.get(p, " ")}{K.get(p, " ")} {p}' if p not in U else f'UU {p}' for p in sorted(set(I) | set(K) | set(U))] + [f'?? {p}' for p in s.fold(N)]
        o = [s.name()]; up = s.track.get(s.head)
        if up in s.seen and s.tip:
            me, it = s.past(s.tip), s.past(s.seen[up]); x, y = len(me - it), len(it - me); cm = lambda n: f'{n} commit{"" if n == 1 else "s"}'
            if not x and not y: o.append(f"Your branch is up to date with '{up}'.")
            elif not y: o += [f"Your branch is ahead of '{up}' by {cm(x)}.", '  (use "git push" to publish your local commits)']
            elif not x: o += [f"Your branch is behind '{up}' by {cm(y)}, and can be fast-forwarded.", '  (use "git pull" to update your local branch)']
            else: o += [f"Your branch and '{up}' have diverged,", f'and have {x} and {y} different commits each, respectively.', '  (use "git pull" if you want to integrate the remote branch with yours)']
            o.append('')
        if not s.tip: o += ['', 'No commits yet', '']
        if s.merging: o += (['You have unmerged paths.', '  (fix conflicts and run "git commit")', '  (use "git merge --abort" to abort the merge)', ''] if U else ['All conflicts fixed but you are still merging.', '  (use "git commit" to conclude merge)', ''])
        lab = lambda k: f'{k + ":":<12}'
        if S: o += ['Changes to be committed:'] + (['  (use "git restore --staged <file>..." to unstage)'] if s.tip and not s.merging else [] if s.merging else ['  (use "git rm --cached <file>..." to unstage)']) + [f'\t{lab(k)}{p}' for k, p in S] + ['']
        if U: o += ['Unmerged paths:', '  (use "git add <file>..." to mark resolution)'] + [f'\tboth modified:   {p}' for p in U] + ['']
        if W: o += ['Changes not staged for commit:', f'  (use "git add{"/rm" if any(k == "deleted" for k, _ in W) else ""} <file>..." to update what will be committed)', '  (use "git restore <file>..." to discard changes in working directory)'] + [f'\t{lab(k)}{p}' for k, p in W] + ['']
        if N: o += ['Untracked files:', '  (use "git add <file>..." to include in what will be committed)'] + [f'\t{p}' for p in s.fold(N)] + ['']
        if not S: 
            if W or U: o.append('no changes added to commit (use "git add" and/or "git commit -a")')
            elif N: o.append('nothing added to commit but untracked files present (use "git add" to track)')
            elif not s.merging: o.append('nothing to commit, working tree clean' if s.tip else 'nothing to commit (create/copy files and use "git add" to track)')
        while o and o[-1] == '' and not (S and not W and not N and not U): o.pop()
        return o
    def fold(s, N):
        out = []
        for p in N:
            d = p.split('/')[0] + '/'
            q = d if '/' in p and not any(i.startswith(d) for i in s.index) else p
            if q not in out: out.append(q)
        return out
    def c_add(s, a):
        ps = [x for x in a if not x.startswith('-')] or (['.'] if {'-A', '--all', '-u'} & set(a) else [])
        if not ps: raise Stop("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?")
        W = s.sh.fs
        for q in ps:
            hit = [p for p in set(W) | set(s.index) if s.under(p, [q])]
            if not hit and q != '.': raise Stop(f"fatal: pathspec '{q}' did not match any files")
            if q in W and q not in s.index and s.ignored(q) and '-f' not in a: raise Stop(f'The following paths are ignored by one of your .gitignore files:\n{q}\nhint: Use -f if you really want to add them.')
            for p in hit:
                if p not in W: s.index.pop(p, None)
                elif p in s.index or not s.ignored(p) or '-f' in a: s.index[p] = W[p]
                if s.merging: s.merging['bad'].discard(p)
    def c_commit(s, a):
        msg, amend = [], '--amend' in a; i = 0
        while i < len(a):
            if a[i] in ('-m', '-am', '--message'): 
                if i + 1 >= len(a): raise Stop("error: switch `m' requires a value")
                msg.append(a[i + 1]); i += 1
            elif a[i].startswith('--message='): msg.append(a[i][10:])
            i += 1
        if any(re.fullmatch(r'-a\w*|--all', x) for x in a):
            for p in list(s.index):
                if p in s.sh.fs: s.index[p] = s.sh.fs[p]
                else: s.index.pop(p)
                if s.merging: s.merging['bad'].discard(p)
        if s.merging and s.merging['bad']: raise Stop(''.join(f"U\t{p}\n" for p in sorted(s.merging["bad"])) + "error: Committing is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.")
        old = s.commits.get(s.tip)
        if amend and not old: raise Stop('fatal: You have nothing to amend.')
        if s.merging and not msg: msg = [s.merging['msg']]
        if amend and not msg: msg = [old.msg]
        if not msg: raise Stop('Aborting commit due to empty commit message.\n(In this terminal write the message on the line: git commit -m "Say what changes")')
        if not s.merging and not amend and s.index == s.files() and '--allow-empty' not in a: raise Stop('\n'.join(s.c_status([])))
        par = old.parents if amend else ([s.tip] if s.tip else []) + ([s.merging['other']] if s.merging else [])
        before = s.commits[par[0]].files if par else {}
        c = s.save('\n\n'.join(msg), par, None, old.made if amend else None); was = s.merging; s.merging = None; s.move(c.id)
        where = 'detached HEAD' if s.detached else s.head
        o = [f'[{where}{" (root-commit)" if not par and not amend else ""} {c.id[:7]}] {c.title}']
        if amend: o.append(' Date: ' + stamp(c.made))
        return o + ([] if was else s.stat(before, c.files, False))
    def c_log(s, a):
        if not s.tip: raise Stop(f"fatal: your current branch '{s.head}' does not have any commits yet")
        n = next((int(x[1:]) for x in a if re.fullmatch(r'-\d+', x)), None)
        if '-n' in a: n = int(a[a.index('-n') + 1])
        names = [x for x in a if not x.startswith('-') and not x.isdigit()]
        tips = list(s.heads.values()) + list(s.seen.values()) if '--all' in a else [s.find(x) for x in names] or [s.tip]
        L = s.order(tips, '--graph' in a); one = '--oneline' in a; cols = []; out = []
        def deco(c):
            own = [n for n, i in s.heads.items() if i == c]; d = [f'HEAD -> {n}' for n in own if n == s.head and not s.detached]
            d += [f'tag: {t}' for t, i in s.tags.items() if i == c] + [r for r, i in s.seen.items() if i == c] + [n for n in own if n != s.head or s.detached]
            if s.detached and s.head == c: d.insert(0, 'HEAD')
            return f' ({", ".join(d)})' if d and '--decorate' in a else ''
        if '--graph' not in a:
            for c in L[:n]:
                k = s.commits[c]
                if one: out.append(f'{c[:7]}{deco(c)} {k.title}')
                else: out += ([''] if out else []) + [f'commit {c}{deco(c)}'] + ([f'Merge: {" ".join(p[:7] for p in k.parents)}'] if len(k.parents) > 1 else []) + [f'Author: {WHO}', f'Date:   {stamp(k.made)}', ''] + ['    ' + x if x else '' for x in k.msg.split('\n')]
            return out
        for c in L[:n]:
            if c not in cols: cols.append(c)
            i = cols.index(c); k = s.commits[c]; body = [f'{c[:7]}{deco(c)} {k.title}'] if one else [f'commit {c}', f'Date:   {stamp(k.made)}', '', '    ' + k.title, '']
            ps = k.parents; out.append(' '.join('*' if j == i else '|' for j in range(len(cols))) + (' ' * (3 if len(ps) > 1 else 1)) + body[0])
            def rail(m): return ' '.join('|' for _ in range(m))
            if len(ps) > 1:
                cols[i:i + 1] = [ps[0]] + [p for p in ps[1:]]
                out.append((rail(i) + ' ' if i else '') + '|\\  ' + ''.join('\\ ' for _ in cols[i + 2:]))
            elif ps: cols[i] = ps[0]
            else: cols.pop(i)
            for b in body[1:]: out.append((rail(len(cols)) + ' ' + b).rstrip())
            nxt = next((x for x in L[L.index(c) + 1:]), None)
            while len(cols) != len(set(cols)) and nxt in [x for x in cols if cols.count(x) > 1]:
                x = next(x for x in cols if cols.count(x) > 1); p = cols.index(x); q = len(cols) - 1 - cols[::-1].index(x); cols.pop(q)
                out.append((rail(q - 1) + ' ' if q > 1 else '') + '|/  ' + ''.join('/ ' for _ in cols[q:]))
        return [l.rstrip() if l.endswith('/ ') and False else l for l in out]
    def c_diff(s, a):
        ps = [x for x in a if not x.startswith('-')]
        if '--staged' in a or '--cached' in a: A, B = s.files(), s.index
        elif ps and (ps[0] in s.heads or re.match(r'HEAD', ps[0]) or re.fullmatch(r'[0-9a-f]{5,40}', ps[0]) or '..' in ps[0]):
            r = ps.pop(0).split('..') if '..' in ps[0] else [ps.pop(0)] + ([ps.pop(0)] if ps and (ps[0] in s.heads or re.fullmatch(r'[0-9a-f]{5,40}|HEAD\S*', ps[0])) else [])
            A = s.files(s.find(r[0])); B = s.files(s.find(r[1])) if len(r) > 1 else {p: s.sh.fs[p] for p in s.index if p in s.sh.fs}
        else: A, B = s.index, {p: s.sh.fs[p] for p in s.index if p in s.sh.fs}
        return s.stat({p: t for p, t in A.items()}, B) if '--stat' in a else s.patch(A, B, ps or None)
    def c_show(s, a):
        c = s.commits[s.find(next((x for x in a if not x.startswith('-')), 'HEAD'))]
        return [f'commit {c.id}', f'Author: {WHO}', f'Date:   {stamp(c.made)}', ''] + ['    ' + x for x in c.msg.split('\n')] + [''] + s.patch(s.files(c.parents[0]) if c.parents else {}, c.files)
    def c_restore(s, a):
        ps = [x for x in a if not x.startswith('-')]; src = next((x.split('=', 1)[1] for x in a if x.startswith('--source=')), None)
        if not ps: raise Stop('fatal: you must specify path(s) to restore')
        F = s.files(s.find(src)) if src else s.files() if '--staged' in a or '-S' in a else s.index
        for q in ps:
            hit = [p for p in set(F) | set(s.index) if s.under(p, [q])]
            if not hit: raise Stop(f"error: pathspec '{q}' did not match any file(s) known to git")
            for p in hit:
                if '--staged' in a or '-S' in a:
                    if p in F: s.index[p] = F[p]
                    else: s.index.pop(p, None)
                elif p in F: s.sh.fs[p] = F[p]
    def c_rm(s, a):
        o = []
        for q in [x for x in a if not x.startswith('-')]:
            hit = [p for p in list(s.index) if s.under(p, [q])]
            if not hit: raise Stop(f"fatal: pathspec '{q}' did not match any files")
            for p in hit:
                s.index.pop(p); o.append(f"rm '{p}'")
                if '--cached' not in a: s.sh.fs.pop(p, None)
        return o
    def c_mv(s, a):
        x, y = a; s.sh.fs[y] = s.sh.fs.pop(x); s.index[y] = s.index.pop(x)
    def c_branch(s, a):
        ps = [x for x in a if not x.startswith('-')]
        if '-d' in a or '-D' in a:
            o = []
            for b in ps:
                if b not in s.heads: raise Stop(f"error: branch '{b}' not found")
                if b == s.head: raise Stop(f"error: cannot delete branch '{b}' used by worktree at '/home/you/project'")
                if '-d' in a and s.heads[b] not in s.past(s.tip): raise Stop(f"error: the branch '{b}' is not fully merged.\nIf you are sure you want to delete it, run 'git branch -D {b}'")
                o.append(f'Deleted branch {b} (was {s.heads.pop(b)[:7]}).')
            return o
        if '-m' in a or '-M' in a:
            new = ps[-1]; old = ps[0] if len(ps) > 1 else s.head
            if old in s.heads: s.heads[new] = s.heads.pop(old)
            if s.head == old: s.head = new
            return
        if ps:
            if not s.tip: raise Stop(f"fatal: not a valid object name: '{s.head}'")
            if ps[0] in s.heads: raise Stop(f"fatal: a branch named '{ps[0]}' already exists")
            s.heads[ps[0]] = s.find(ps[1]) if len(ps) > 1 else s.tip; return
        o = ([f'* (HEAD detached at {s.head[:7]})'] if s.detached else []) + [('* ' if b == s.head else '  ') + b + (f' {s.heads[b][:7]} {s.commits[s.heads[b]].title}' if '-v' in a else '') for b in sorted(s.heads)]
        return o + (['  remotes/' + r for r in sorted(s.seen)] if '-a' in a else [])
    def go(s, files):
        S, W, _ = s.states(); H = s.files(); bad = sorted({p for _, p in S + W if H.get(p) != files.get(p)}); new = sorted(p for p in files if p not in s.index and p in s.sh.fs and s.sh.fs[p] != files[p])
        if bad: raise Stop('error: Your local changes to the following files would be overwritten by checkout:\n' + '\n'.join('\t' + p for p in bad) + '\nPlease commit your changes or stash them before you switch branches.\nAborting')
        if new: raise Stop('error: The following untracked working tree files would be overwritten by checkout:\n' + '\n'.join('\t' + p for p in new) + '\nPlease move or remove them before you switch branches.\nAborting')
        carry = {p: (s.index.get(p), s.sh.fs.get(p)) for _, p in S + W}
        s.load(files)
        for p, (i, w) in carry.items():
            for d, v in ((s.index, i), (s.sh.fs, w)):
                if v is None: d.pop(p, None)
                else: d[p] = v
        return [('D' if w is None else 'A' if p not in files else 'M') + '\t' + p for p, (i, w) in sorted(carry.items())]
    def c_switch(s, a):
        new = '-c' in a or '-b' in a; ps = [x for x in a if not x.startswith('-')] or ([getattr(s, 'last', 'main')] if '-' in a else [])
        if not ps: raise Stop('fatal: missing branch or commit argument')
        b = ps[0]
        s.last, last = (s.head if not s.detached else 'main'), None
        if new:
            if b in s.heads: raise Stop(f"fatal: a branch named '{b}' already exists")
            to = s.find(ps[1]) if len(ps) > 1 else s.tip
            o = s.go(s.files(to)) if len(ps) > 1 else []
            if to: s.heads[b] = to
            s.head, s.detached = b, False; return o + [f"Switched to a new branch '{b}'"]
        if b not in s.heads and f'origin/{b}' in s.seen: s.heads[b] = s.seen[f'origin/{b}']; s.track[b] = f'origin/{b}'; o = s.go(s.files(s.heads[b])); s.head = b; return o + [f"branch '{b}' set up to track 'origin/{b}'.", f"Switched to a new branch '{b}'"]
        if '--detach' in a: c = s.find(b); o = s.go(s.files(c)); s.head, s.detached = c, True; return o + [f'HEAD is now at {c[:7]} {s.commits[c].title}']
        if b not in s.heads: raise Stop(f'fatal: invalid reference: {b}')
        if s.merging: raise Stop('fatal: cannot switch branch while merging\nConsider "git merge --quit" or "git worktree add".')
        if b == s.head: return [f"Already on '{b}'"]
        o = s.go(s.files(s.heads[b])); s.head, s.detached = b, False; o.append(f"Switched to branch '{b}'"); up = s.track.get(b)
        if up in s.seen and s.seen[up] == s.heads[b]: o.append(f"Your branch is up to date with '{up}'.")
        return o
    def c_checkout(s, a):
        ps = [x for x in a if not x.startswith('-')]
        if '-b' in a or ps and ps[0] in s.heads: return s.c_switch(a)
        if '--' in a or ps and ps[0] in s.index: return s.c_restore(ps)
        o = s.c_switch(['--detach'] + ps)
        return [f"Note: switching to '{ps[0]}'.", '', "You are in 'detached HEAD' state. You can look around, make experimental", 'changes and commit them, and you can discard any commits you make in this', 'state without impacting any branches by switching back to a branch.', '', 'If you want to create a new branch to retain commits you create, you may', 'do so (now or later) by using -c with the switch command. Example:', '', '  git switch -c <new-branch-name>', '', 'Or undo this operation with:', '', '  git switch -', '', 'Turn off this advice by setting config variable advice.detachedHead to false', ''] + o
    def c_merge(s, a):
        if '--abort' in a:
            if not s.merging: raise Stop('fatal: There is no merge to abort (MERGE_HEAD missing).')
            s.merging = None; s.load(s.files()); return
        if '--continue' in a: return s.c_commit([])
        ps = [x for x in a if not x.startswith('-')]; msg = a[a.index('-m') + 1] if '-m' in a else None
        if msg in ps: ps.remove(msg)
        if not ps: raise Stop('fatal: No remote for the current branch.')
        if s.merging: raise Stop('fatal: You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.')
        try: o = s.find(ps[0])
        except Stop: raise Stop(f'merge: {ps[0]} - not something we can merge')
        return s.join(o, ps[0], msg or f"Merge {'remote-tracking branch' if ps[0] in s.seen else 'branch'} '{ps[0]}'" + ('' if s.head in ('main', 'master') else f' into {s.head}'), '--no-ff' in a)
    def join(s, o, label, msg, noff=False, pull=False):
        me = s.tip; S, W, _ = s.states(); H = s.files()
        if o in s.past(me): return ['Already up to date.']
        dirty = sorted({p for _, p in S + W if s.files(o).get(p) != H.get(p)})
        if dirty: raise Stop('error: Your local changes to the following files would be overwritten by merge:\n' + '\n'.join('\t' + p for p in dirty) + '\nPlease commit your changes or stash them before you merge.\nAborting')
        if (me is None or me in s.past(o)) and not noff:
            st = s.stat(H, s.files(o)); s.go(s.files(o)); s.move(o); return ([f'Updating {me[:7]}..{o[:7]}'] if me else []) + ['Fast-forward'] + st
        b = s.base(me, o); B, O = s.files(b) if b else {}, s.files(o); res, bad, out = {}, set(), []
        for p in sorted(set(B) | set(H) | set(O)):
            x, y, z = B.get(p), H.get(p), O.get(p)
            if y == z or z == x: r = y
            elif y == x: r = z
            elif y is None or z is None: r = y if z is None else z; bad.add(p); out.append(f'CONFLICT (modify/delete): {p} deleted in {label if z is None else "HEAD"} and modified in {"HEAD" if z is None else label}.  Version {"HEAD" if z is None else label} of {p} left in tree.')
            else:
                out.append(f'Auto-merging {p}'); r, c = merge3(x or '', y, z, 'HEAD', label)
                if c: bad.add(p); out.append(f'CONFLICT ({"content" if x is not None else "add/add"}): Merge conflict in {p}')
            if r is not None: res[p] = r
        if bad:
            clean = {p: (H.get(p) if p in bad else t) for p, t in res.items()}; s.load({p: t for p, t in res.items()}); s.index = {p: t for p, t in clean.items() if t is not None}
            s.merging = {'other': o, 'msg': msg, 'bad': bad}; raise Stop('\n'.join(out + ['Automatic merge failed; fix conflicts and then commit the result.']))
        s.go(res) if not (S or W) else s.go(res); c = s.save(msg, [me, o], res); s.move(c.id)
        return out + ["Merge made by the 'ort' strategy."] + s.stat(H, res)
    def c_revert(s, a):
        r = next((x for x in a if not x.startswith('-')), None)
        if not r: raise Stop('usage: git revert [--no-edit] <commit>')
        c = s.commits[s.find(r)]; par = s.files(c.parents[0]) if c.parents else {}; H = dict(s.files()); S, W, _ = s.states()
        if S or W: raise Stop('error: your local changes would be overwritten by revert.\nhint: commit your changes or stash them to proceed.\nfatal: revert failed')
        for p in set(c.files) | set(par):
            x, y, z = c.files.get(p), H.get(p), par.get(p)
            if x == z: continue
            if y == x: r = z
            else:
                r, bad = merge3(x or '', y or '', z or '', 'HEAD', f'parent of {c.id[:7]} ({c.title})')
                if bad: raise Stop(f'Auto-merging {p}\nCONFLICT (content): Merge conflict in {p}\nerror: could not revert {c.id[:7]}... {c.title}\n(This practice terminal undoes the attempt. Revert the newer change to the same lines first.)')
            if r is None: H.pop(p, None)
            else: H[p] = r
        old = s.files(); t = re.fullmatch(r'Revert "(.*)"', c.title); t = f'Reapply "{t[1]}"' if t and not t[1].startswith('Revert "') else f'Revert "{c.title}"'; k = s.save(f'{t}\n\nThis reverts commit {c.id}.', [s.tip], H); s.load(H); s.move(k.id)
        return [f'[{s.head} {k.id[:7]}] {k.title}', ' Date: ' + stamp(k.when)] + s.stat(old, H, False)
    def c_reset(s, a):
        ps = [x for x in a if not x.startswith('-')]
        if ps and ps[0] in s.index: s.c_restore(['--staged'] + ps); return ['Unstaged changes after reset:'] + [f'M\t{p}' for k, p in s.states()[1]] if s.states()[1] else []
        c = s.find(ps[0]) if ps else s.tip; s.merging = None; s.move(c)
        if '--hard' in a: s.load(s.files(c)); return [f'HEAD is now at {c[:7]} {s.commits[c].title}']
        if '--soft' in a: return
        s.index = dict(s.files(c)); W = s.states()[1]; return (['Unstaged changes after reset:'] + [f'{k[0].upper()}\t{p}' for k, p in W]) if W else []
    def c_stash(s, a):
        w = a[0] if a else 'push'
        if w == 'list': return [f'stash@{{{i}}}: WIP on {x[2]}' for i, x in enumerate(s.stash)]
        if w == 'pop':
            if not s.stash: raise Stop('No stash entries found.')
            f, i, t = s.stash.pop(0); s.sh.fs.update(f); return s.c_status([]) + [f'Dropped refs/stash@{{0}} ({hashlib.sha1(t.encode()).hexdigest()})']
        S, W, _ = s.states()
        if not (S or W): return ['No local changes to save']
        t = f'{s.head}: {s.tip[:7]} {s.commits[s.tip].title}'; s.stash.insert(0, ({p: s.sh.fs[p] for _, p in S + W if p in s.sh.fs}, 0, t)); s.load(s.files()); return [f'Saved working directory and index state WIP on {t}']
    def c_tag(s, a):
        ps = [x for x in a if not x.startswith('-')]
        if not ps: return sorted(s.tags)
        s.tags[ps[0]] = s.find(ps[1]) if len(ps) > 1 else s.tip
    # remotes: one other copy, kept in memory
    def c_remote(s, a):
        if a[:1] == ['add']:
            if a[1] in s.remotes: raise Stop(f'error: remote {a[1]} already exists.')
            s.remotes[a[1]] = s.sh.hub.setdefault(a[2], {}); s.remotes[a[1] + ' url'] = a[2]; return
        if a[:1] == ['-v']: return [f'{r}\t{s.remotes[r + " url"]} ({k})' for r in s.remotes if ' ' not in r for k in ('fetch', 'push')]
        return [r for r in s.remotes if ' ' not in r]
    def far(s, r='origin'):
        if r not in s.remotes: raise Stop(f"fatal: '{r}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.")
        return s.remotes[r], s.remotes[r + ' url']
    def c_push(s, a):
        ps = [x for x in a if not x.startswith('-')]; r = ps[0] if ps else 'origin'; b = ps[1] if len(ps) > 1 else s.head
        if not ps and s.head not in s.track:
            if 'origin' not in s.remotes: raise Stop('fatal: No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>')
            raise Stop(f'fatal: The current branch {s.head} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin {s.head}')
        R, url = s.far(r)
        if b not in s.heads: raise Stop(f"error: src refspec {b} does not match any\nerror: failed to push some refs to '{url}'")
        new, old = s.heads[b], R.get(b); force = '--force' in a or '-f' in a
        if old == new: o = ['Everything up-to-date']
        elif old and (old not in s.commits or old not in s.past(new)) and not force:
            raise Stop(f"To {url}\n ! [rejected]        {b} -> {b} ({'fetch first' if old not in s.commits or s.seen.get(f'{r}/{b}') != old else 'non-fast-forward'})\nerror: failed to push some refs to '{url}'\nhint: Updates were rejected because the remote contains work that you do not\nhint: have locally. Run 'git pull' before pushing again.")
        else:
            o = [f'To {url}', f' * [new branch]      {b} -> {b}' if not old else f' {"+" if force and old not in s.past(new) else " "} {old[:7]}{"..." if force and old not in s.past(new) else ".."}{new[:7]}  {b} -> {b}{" (forced update)" if force and old not in s.past(new) else ""}']
            R[b] = new; R.setdefault('_', {}).update(s.commits)
        s.seen[f'{r}/{b}'] = new
        if '-u' in a or '--set-upstream' in a: s.track[b] = f'{r}/{b}'; o.append(f"branch '{b}' set up to track '{r}/{b}'.")
        return o
    def c_fetch(s, a):
        R, url = s.far(); o = []
        for b, c in R.items():
            if b == '_': continue
            old = s.seen.get(f'origin/{b}'); s.commits.update(R.get('_', {}))
            if old != c: o.append(f' * [new branch]      {b:<10} -> origin/{b}' if not old else f'   {old[:7]}..{c[:7]}  {b:<10} -> origin/{b}'); s.seen[f'origin/{b}'] = c
        return ([f'From {url}'] if o else []) + o
    def c_pull(s, a):
        o = s.c_fetch([]); up = s.track.get(s.head) or f'origin/{s.head}'
        if up not in s.seen: raise Stop('There is no tracking information for the current branch.\nPlease specify which branch you want to merge with.')
        t, url = s.seen[up], s.far()[1]
        if s.tip and t not in s.past(s.tip) and s.tip not in s.past(t) and not {'--no-rebase', '--rebase'} & set(a):
            raise Stop('\n'.join(o + ['hint: You have divergent branches and need to specify how to reconcile them.', 'hint: Use  git pull --no-rebase  to merge.', 'fatal: Need to specify how to reconcile divergent branches.']))
        try: return o + s.join(t, t, f"Merge branch '{s.head}' of {url}")
        except Stop as e: raise Stop('\n'.join(o + [str(e)]))
def stamp(t):
    import datetime as d
    x = d.datetime.fromtimestamp(t, d.timezone(d.timedelta(hours=2))); return x.strftime('%a %b ') + str(x.day) + x.strftime(' %H:%M:%S %Y ') + ZONE

# ---------- practice web server ----------
class Reply:
    def __init__(s, code, body=None, **h):
        s.code = code; s.body = '' if body is None else body if isinstance(body, str) else json.dumps(body, ensure_ascii=False)
        s.headers = {}
        if s.body: s.headers['Content-Type'] = 'text/html' if s.body.startswith('<') else 'application/json'
        s.headers.update({k.replace('_', '-'): str(v) for k, v in h.items()})
        if s.body: s.headers['Content-Length'] = str(len(s.body.encode()))
NAMES = {200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 409: 'Conflict', 415: 'Unsupported Media Type', 422: 'Unprocessable Entity', 429: 'Too Many Requests', 500: 'Internal Server Error', 503: 'Service Unavailable'}
class Server:
    """Skyline, an invented travel agency. Key for /bookings: demo-key"""
    def __init__(s):
        s.flights = [{'id': 7, 'to': 'NBO', 'price': 310}, {'id': 8, 'to': 'KGL', 'price': 145}, {'id': 9, 'to': 'BRU', 'price': 890}, {'id': 10, 'to': 'EBB', 'price': 275}, {'id': 11, 'to': 'DXB', 'price': 640}]
        s.bookings = {1: {'id': 1, 'flight': 8, 'name': 'Aline'}, 2: {'id': 2, 'flight': 7, 'name': 'Eric'}, 3: {'id': 3, 'flight': 9, 'name': 'Diane'}}
        s.next, s.keys, s.hits, s.log = 42, {}, {}, []
    def ask(s, method, url, headers=None, body=None):
        u = urlsplit(url); q = {k: v[-1] for k, v in parse_qs(u.query, keep_blank_values=True).items()}; h = {k.lower(): str(v) for k, v in (headers or {}).items()}
        r = s.route(method, u.path.rstrip('/') or '/', q, h, body); s.log.append((method, u.path + ('?' + u.query if u.query else ''), r.code)); return r
    def route(s, m, p, q, h, body):
        n = s.hits[p] = s.hits.get(p, 0) + 1
        if p == '/': return Reply(200, {'service': 'Skyline practice API', 'paths': ['/flights', '/flights/7', '/bookings', '/weather', '/busy', '/page', '/slow']})
        if p == '/page': return Reply(200, '<h1>Skyline</h1><p>This page is for people, not for programs.</p>')
        if p == '/old-flights': return Reply(301, None, Location='/flights')
        if p == '/weather':
            if m != 'GET': return Reply(405, {'error': 'only GET works here'}, Allow='GET')
            c = q.get('city')
            if not c: return Reply(400, {'error': 'say which city: /weather?city=Bujumbura'})
            if c.lower() not in ('bujumbura', 'gitega'): return Reply(404, {'error': f'no forecast for {c}'})
            t = [29, 30, 28, 27, 29] if c.lower() == 'bujumbura' else [24, 25, 23, 22, 24]
            return Reply(200, {'city': c.title(), 'unit': 'C', 'days': [{'day': d, 'max': x, 'rain_mm': w} for d, x, w in zip(('Mon', 'Tue', 'Wed', 'Thu', 'Fri'), t, (0, 4.5, 12.0, None, 1.2))]}, X_RateLimit_Remaining=max(0, 60 - n))
        if p == '/busy':
            if n == 1: return Reply(503, {'error': 'overloaded, try again'})
            if n == 2: return Reply(429, {'error': 'too many requests'}, Retry_After=2)
            return Reply(200, {'ok': True, 'tries': n})
        if p == '/v1/messages':
            if m != 'POST': return Reply(405, {'error': 'only POST works here'}, Allow='POST')
            if h.get('authorization') != 'Bearer demo-key' and h.get('x-api-key') != 'demo-key': return Reply(401, {'type': 'error', 'error': {'type': 'authentication_error', 'message': 'invalid key'}})
            try: d = json.loads(body or '')
            except ValueError: return Reply(400, {'type': 'error', 'error': {'type': 'invalid_request_error', 'message': 'the body is not valid JSON'}})
            miss = [f for f in ('model', 'max_tokens', 'messages') if not d.get(f)]
            if miss: return Reply(400, {'type': 'error', 'error': {'type': 'invalid_request_error', 'message': f'{miss[0]}: field required'}})
            t = lambda c: c if isinstance(c, str) else ' '.join(b.get('text', '') for b in c)
            sent = ' '.join(t(x['content']) for x in d['messages']); last = t(d['messages'][-1]['content']); w = f'(practice reply, no AI here) I received {len(d["messages"])} message{"" if len(d["messages"]) == 1 else "s"}. The last one has {len(last.split())} words.'.split()
            cut = int(d['max_tokens']) < len(w); w = w[:int(d['max_tokens'])]
            return Reply(200, {'type': 'message', 'role': 'assistant', 'model': d['model'], 'content': [{'type': 'text', 'text': ' '.join(w)}], 'stop_reason': 'max_tokens' if cut else 'end_turn', 'usage': {'input_tokens': len(sent) // 4 + 8, 'output_tokens': len(w)}})
        if p == '/down': return Reply(503, {'error': 'down for maintenance'})
        if p == '/flights':
            if m != 'GET': return Reply(405, {'error': 'only GET works here'}, Allow='GET')
            r = [f for f in s.flights if ('to' not in q or f['to'] == q['to'].upper())]
            if 'max_price' in q:
                if not q['max_price'].isdigit(): return Reply(400, {'error': 'max_price must be a whole number'})
                r = [f for f in r if f['price'] <= int(q['max_price'])]
            if q.get('sort') == 'price': r = sorted(r, key=lambda f: f['price'])
            if 'page' in q: k = max(1, int(q['page'] or 1)); r = r[2 * k - 2:2 * k]
            return Reply(200, r)
        x = re.fullmatch(r'/flights/(\d+)', p)
        if x: f = next((f for f in s.flights if f['id'] == int(x[1])), None); return Reply(200, f) if f else Reply(404, {'error': f'no flight {x[1]}'})
        if p.startswith('/bookings'):
            k = h.get('authorization', '')
            if k == 'Bearer read-only' and m != 'GET': return Reply(403, {'error': 'this key may only read'})
            if k not in ('Bearer demo-key', 'Bearer read-only'): return Reply(401, {'error': 'missing or invalid key'})
            x = re.fullmatch(r'/bookings/(\d+)', p); data = None
            if m in ('POST', 'PATCH', 'PUT'):
                if 'json' not in h.get('content-type', ''): return Reply(415, {'error': 'send Content-Type: application/json'})
                try: data = json.loads(body or '')
                except ValueError as e: return Reply(400, {'error': f'the body is not valid JSON: {e}'})
                if not isinstance(data, dict): return Reply(400, {'error': 'send one JSON object'})
            if p == '/bookings' and m == 'GET': return Reply(200, list(s.bookings.values()))
            if p == '/bookings' and m == 'POST':
                miss = [f for f in ('flight', 'name') if not data.get(f)]
                if miss: return Reply(422, {'error': 'missing field: ' + ', '.join(miss)})
                if not any(f['id'] == data['flight'] for f in s.flights): return Reply(422, {'error': f"no flight {data['flight']}"})
                ik = h.get('idempotency-key')
                if ik and ik in s.keys: return Reply(200, s.keys[ik])
                b = {'id': s.next, 'flight': data['flight'], 'name': data['name']}; s.bookings[s.next] = b; s.next += 1
                if ik: s.keys[ik] = dict(b)
                return Reply(201, b, Location=f"/bookings/{b['id']}")
            if x:
                i = int(x[1])
                if i not in s.bookings: return Reply(404, {'error': f'no booking {i}'})
                if m == 'GET': return Reply(200, s.bookings[i])
                if m == 'PATCH': s.bookings[i].update({k: v for k, v in data.items() if k in ('flight', 'name')}); return Reply(200, s.bookings[i])
                if m == 'PUT':
                    if not data.get('flight') or not data.get('name'): return Reply(422, {'error': 'PUT replaces everything: send flight and name'})
                    s.bookings[i] = {'id': i, 'flight': data['flight'], 'name': data['name']}; return Reply(200, s.bookings[i])
                if m == 'DELETE': del s.bookings[i]; return Reply(204)
            return Reply(405, {'error': f'{m} does not work here'})
        return Reply(404, {'error': f'nothing at {p}'})

server = Server()
HOST = 'http://localhost:8099'
def local(url): return re.match(r'(https?://)?(localhost|127\.0\.0\.1):8099(?=/|\?|$)', url)

# ---------- shell ----------
class Shell:
    def __init__(s, fs=None, runpy=None): s.fs = dict(fs or {}); s.git = None; s.hub = {}; s.runpy = runpy; s.code = 0; s.env = {'HOME': '/home/you', 'USER': 'you'}
    def commands(s, src):
        L = src.replace('\r', '').split('\n'); i = 0
        while i < len(L):
            raw = L[i]; t = re.sub(r'^\s*\$ ?', '', raw).rstrip(); i += 1
            if not t.strip(): continue
            shown = [t]
            while t.endswith('\\') and i < len(L): t = t[:-1] + ' ' + L[i].strip(); shown.append(L[i].rstrip()); i += 1
            m = re.search(r'<<-?\s*[\'"]?(\w+)[\'"]?', t); doc = None
            if m:
                doc = []
                while i < len(L) and L[i].strip() != m[1]: doc.append(L[i]); i += 1
                shown += doc + [m[1]]; i += 1; t = t.replace(m[0], ''); doc = ''.join(x + '\n' for x in doc)
            yield t.strip(), doc, shown
    def play(s, src, put):
        for t, doc, shown in s.commands(src):
            put('\n'.join((x if t.startswith('#') else '$ ' + x) if k == 0 else x for k, x in enumerate(shown)) + '\n')
            if t.startswith('#'): continue
            for part, glue in s.parts(t):
                if glue == '&&' and s.code: continue
                if glue == '||' and not s.code: continue
                try: out = s.one(part, doc); s.code = 0
                except Stop as e: out = str(e); s.code = 1
                if out: put(out if out.endswith('\n') else out + '\n')
    @staticmethod
    def parts(t):
        lex = shlex.shlex(t, posix=False, punctuation_chars='&|;'); lex.whitespace_split = True; lex.commenters = ''
        cur, glue, out = [], ';', []
        try: toks = list(lex)
        except ValueError: return [(t, ';')]
        for k in toks:
            if k in ('&&', '||', ';'): out.append((' '.join(cur), glue)); cur, glue = [], k
            else: cur.append(k)
        return [x for x in out + [(' '.join(cur), glue)] if x[0]] if any(k in ('&&', '||', ';') for k in toks) else [(t, ';')]
    def one(s, t, doc=None):
        try: a = shlex.split(t)
        except ValueError: raise Stop('bash: a quote is opened but never closed')
        while a and re.fullmatch(r'\w+=.*', a[0]): k, v = a.pop(0).split('=', 1); s.env[k] = v
        if a[:1] == ['export']: s.env.update(x.split('=', 1) for x in a[1:] if '=' in x); return ''
        if not a: return ''
        a = [x if "'" in t and f"'{x}'" in t else re.sub(r'\$\{?(\w+)\}?', lambda m: s.env.get(m[1], ''), x) for x in a]
        to = mode = None
        for k, x in enumerate(a):
            m = re.fullmatch(r'(>>?)(.*)', x)
            if m and a[0] != 'curl' or m and a[0] == 'curl' and k > 1: mode = m[1]; to = m[2] or (a[k + 1] if k + 1 < len(a) else None); a = a[:k] + a[k + (1 if m[2] else 2):]; break
        if mode and not to: raise Stop("bash: syntax error near unexpected token `newline'")
        out = s.call(a, doc)
        if to:
            to = s.path(to); s.fs[to] = (s.fs.get(to, '') if mode == '>>' else '') + out; return ''
        return out
    def path(s, p): return re.sub(r'^(\./)+', '', p)
    def read(s, c, p):
        q = s.path(p)
        if q not in s.fs: raise Stop(f'{c}: {p}: No such file or directory')
        return s.fs[q]
    def call(s, a, doc):
        c, r = a[0], a[1:]; ps = [x for x in r if not x.startswith('-')]
        if c == 'git':
            if r[:1] == ['--version']: return 'git version 2.47.0 (Orbit practice terminal)\n'
            if r[:1] == ['init']:
                if s.git: return 'Reinitialized existing Git repository in /home/you/project/.git/\n'
                s.git = Repo(s); return 'Initialized empty Git repository in /home/you/project/.git/\n'
            if r[:1] == ['config']: return ''
            if r[:1] == ['clone']: return s.clone(r[1:])
            if not s.git: raise Stop('fatal: not a git repository (or any of the parent directories): .git')
            o = s.git.run(r); return ''.join(x + '\n' for x in o)
        if c == 'echo': return ' '.join(r[1:] if r[:1] == ['-n'] else [x for x in (r[1:] if r[:1] == ['-e'] else r)]) .replace('\\n', '\n' if r[:1] == ['-e'] else '\\n') + ('' if r[:1] == ['-n'] else '\n')
        if c == 'printf': return (r[0] if r else '').replace('\\n', '\n').replace('\\t', '\t')
        if c == 'cat': return doc if doc is not None and not ps else ''.join(s.read('cat', p) for p in ps)
        if c in ('head', 'tail'):
            n = next((int(x[1:]) for x in r if re.fullmatch(r'-\d+', x)), int(r[r.index('-n') + 1]) if '-n' in r else 10); f = ps[-1]; L = lines(s.read(c, f)); return ''.join(L[:n] if c == 'head' else L[-n:])
        if c == 'ls':
            al = any('a' in x for x in r if x.startswith('-')); d = s.path(ps[0]).rstrip('/') + '/' if ps and ps[0] != '.' else ''
            if d and s.path(ps[0]) in s.fs: return s.path(ps[0]) + '\n'
            n = sorted({p[len(d):].split('/')[0] for p in s.fs if p.startswith(d)} | ({'.git'} if al and s.git and not d else set()))
            if d and not n: raise Stop(f"ls: cannot access '{ps[0]}': No such file or directory")
            n = [x for x in n if al or not x.startswith('.')]; return '\n'.join(n) + '\n' if n else ''
        if c == 'pwd': return '/home/you/project\n'
        if c in ('mkdir', 'cd', 'clear', 'chmod', 'sleep'): return ''
        if c == 'touch':
            for p in ps: s.fs.setdefault(s.path(p), '')
            return ''
        if c == 'rm':
            if '.git' in ps: s.git = None; return ''
            for p in ps:
                q = s.path(p).rstrip('/'); hit = [f for f in s.fs if f == q or f.startswith(q + '/') or fnmatch.fnmatch(f, q)]
                if not hit and '-f' not in r: raise Stop(f"rm: cannot remove '{p}': No such file or directory")
                for f in hit: del s.fs[f]
            return ''
        if c in ('cp', 'mv'): t = s.read(c, ps[0]); s.fs[s.path(ps[1])] = t; c == 'mv' and s.fs.pop(s.path(ps[0])); return ''
        if c == 'sed':
            if '-i' not in r: raise Stop('sed: here only this form works: sed -i "s/old/new/" file')
            m = re.fullmatch(r's(.)(.*?)\1(.*?)\1(g?)', ps[0])
            if not m: raise Stop(f'sed: -e expression #1: unknown command: `{ps[0][:1]}\'')
            for p in ps[1:]: s.fs[s.path(p)] = ''.join(l.replace(m[2], m[3], -1 if m[4] else 1) for l in lines(s.read('sed', p)))
            return ''
        if c == 'grep':
            o = [(f'{p}:' if len(ps) > 2 else '') + (f'{i}:' if '-n' in r else '') + l.rstrip('\n') for p in ps[1:] for i, l in enumerate(lines(s.read('grep', p)), 1) if re.search(ps[0], l)]
            if not o: raise Stop('')
            return '\n'.join(o) + '\n'
        if c == 'wc': return f"{s.read('wc', ps[0]).count(chr(10))} {ps[0]}\n"
        if c in ('python3', 'python'):
            if r[:2] == ['-m', 'json.tool']:
                try: return json.dumps(json.loads(s.read('python3', r[2])), indent=4, ensure_ascii=False) + '\n'
                except json.JSONDecodeError as e: raise Stop(str(e))
            if not ps: raise Stop('python3: give the name of a file')
            if s.path(ps[0]) not in s.fs: raise Stop(f"python3: can't open file '/home/you/project/{ps[0]}': [Errno 2] No such file or directory")
            import builtins, importlib.abc, importlib.util, io
            fs, seen = s.fs, set()
            class Find(importlib.abc.MetaPathFinder, importlib.abc.Loader):
                def find_spec(f, name, path=None, target=None): return importlib.util.spec_from_loader(name, f) if name + '.py' in fs else None
                def create_module(f, spec): return None
                def exec_module(f, m): seen.add(m.__name__); exec(compile(fs[m.__name__ + '.py'], m.__name__ + '.py', 'exec'), m.__dict__)
            def opener(p, mode='r', *a, **k):
                q = s.path(str(p))
                if 'r' in mode and '+' not in mode and q in fs: return io.StringIO(fs[q])
                if 'w' in mode or 'a' in mode:
                    class Out(io.StringIO):
                        def close(x):
                            if not x.closed: fs[q] = x.getvalue()
                            super().close()
                    b = Out(fs.get(q, '') if 'a' in mode else ''); b.seek(0, 2); return b
                return builtins.open(p, mode, *a, **k)
            f = Find(); sys.meta_path.insert(0, f)
            try: return s.runpy(s.fs[s.path(ps[0])], {'__name__': '__main__', '__file__': ps[0], 'open': opener})
            finally:
                sys.meta_path.remove(f)
                for m in seen: sys.modules.pop(m, None)
        if c == 'teammate': return s.teammate(r)
        if c == 'curl': return s.curl(r)
        raise Stop(f'bash: {c}: command not found\n(This practice terminal knows: git, echo, cat, ls, touch, mkdir, rm, cp, mv, sed -i, grep, head, tail, wc, python3, curl, teammate.)')
    def teammate(s, a):
        """teammate FILE "TEXT" ["MESSAGE"]: Orbit's helper. A colleague adds a line to FILE in the remote's main branch and pushes."""
        if len(a) < 2: raise Stop('usage: teammate <file> "<new line>" ["<message>"]   (a helper of this terminal, not a real command)')
        R = next((r for r in s.hub.values() if r.get('main')), None)
        if not R: raise Stop('teammate: there is no remote with a main branch yet. Push first.')
        f = dict(R['_'][R['main']].files); f[a[0]] = f.get(a[0], '') + a[1] + '\n'; g = s.git; c = Commit(f, [R['main']], a[2] if len(a) > 2 else f'Add to {a[0]}', g.n); g.n += 1
        R['_'][c.id] = c; R['main'] = c.id; return f'(your teammate pushed {c.id[:7]} {c.title})\n'
    def clone(s, a):
        u = a[0] if a else ''; R = s.hub.get(u)
        if not R: raise Stop(f"fatal: repository '{u}' does not exist")
        old = s.git; s.fs = {}; g = s.git = Repo(s); g.n = old.n if old else 0; g.commits = dict(R['_']); g.remotes = {'origin': R, 'origin url': u}
        for b, c in R.items():
            if b != '_': g.seen[f'origin/{b}'] = c
        g.heads['main'] = R['main']; g.track['main'] = 'origin/main'; g.load(g.files()); return f"Cloning into '{u.rstrip('/').split('/')[-1].removesuffix('.git')}'...\ndone.\n(The terminal is now inside this fresh copy.)\n"
    def curl(s, a):
        m, h, b, url, inc, sil, only = None, {}, None, None, False, False, False; i = 0
        while i < len(a):
            x = a[i]
            if x in ('-X', '--request'): i += 1; m = a[i]
            elif x in ('-H', '--header'): i += 1; k, _, v = a[i].partition(':'); h[k.strip()] = v.strip()
            elif x in ('-d', '--data', '--json'):
                i += 1; b = a[i]
                if b.startswith('@'): b = s.read('curl', b[1:])
                if x == '--json': h.setdefault('Content-Type', 'application/json')
            elif x == '-I' or x == '--head': only = True
            elif x in ('-m', '--max-time', '-o', '-u'): i += 1
            elif re.fullmatch(r'-[isSLfv]+', x): inc |= 'i' in x; sil |= 'L' in x
            elif not x.startswith('-'): url = x
            i += 1
        if not url: raise Stop("curl: (2) no URL specified")
        if not local(url): raise Stop(f'curl: (6) Could not resolve host: {re.sub(r"^https?://", "", url).split("/")[0]}\n(The lab has no internet. The practice server answers at {HOST})')
        if '/slow' in url: raise Stop('curl: (28) Operation timed out after 10000 milliseconds with 0 bytes received')
        if b is not None: h.setdefault('Content-Type', 'application/x-www-form-urlencoded')
        r = server.ask(m or ('POST' if b is not None else 'GET'), url, h, b)
        while sil and r.code == 301: r = server.ask('GET', HOST + r.headers['Location'], h)
        head = f'HTTP/1.1 {r.code} {NAMES.get(r.code, "")}\n' + ''.join(f'{k}: {v}\n' for k, v in r.headers.items()) + '\n'
        return head if only else (head if inc else '') + (r.body + '\n' if r.body else '')

# ---------- a small stand-in for the requests library ----------
def make_requests():
    q = types.ModuleType('requests'); q.__doc__ = 'A small stand-in for the requests library inside the Orbit lab. It talks only to the practice server at ' + HOST
    class RequestException(IOError): pass
    class ConnectionError(RequestException): pass
    class Timeout(RequestException): pass
    class HTTPError(RequestException):
        def __init__(s, msg, response=None): super().__init__(msg); s.response = response
    class JSONDecodeError(RequestException, ValueError): pass
    class CI(dict):
        def _k(s, k): return next((x for x in s if x.lower() == str(k).lower()), k)
        def __getitem__(s, k): return dict.__getitem__(s, s._k(k))
        def get(s, k, d=None): return dict.get(s, s._k(k), d)
        def __contains__(s, k): return any(x.lower() == str(k).lower() for x in s.keys())
    class Response:
        def __init__(s, r, url): s.status_code, s.text, s.headers, s.url, s.reason = r.code, r.body, CI(r.headers), url, NAMES.get(r.code, ''); s.content = s.text.encode()
        @property
        def ok(s): return s.status_code < 400
        def json(s):
            try: return json.loads(s.text)
            except ValueError as e: raise JSONDecodeError(str(e)) from None
        def raise_for_status(s):
            if s.status_code >= 400: raise HTTPError(f'{s.status_code} {"Client" if s.status_code < 500 else "Server"} Error: {s.reason} for url: {s.url}', s)
        def __repr__(s): return f'<Response [{s.status_code}]>'
    def request(method, url, params=None, headers=None, json=None, data=None, timeout=None, **_):
        if params: url += ('&' if '?' in url else '?') + urlencode({k: v for k, v in dict(params).items() if v is not None})
        if not local(url): raise ConnectionError(f'The lab has no internet. The practice server answers at {HOST}')
        if '/slow' in url:
            if timeout is None: raise Timeout('This server never answers. Without timeout= your program would wait here for ever.')
            raise Timeout(f'Read timed out. (read timeout={timeout})')
        h, body = dict(headers or {}), data
        if json is not None: body = globals()['json'].dumps(json); h.setdefault('Content-Type', 'application/json')
        r = server.ask(method.upper(), url, h, body)
        if r.code == 301: r = server.ask('GET', HOST + r.headers['Location'], h)
        return Response(r, url)
    for n in ('get', 'post', 'put', 'patch', 'delete', 'head'): setattr(q, n, (lambda n: lambda url, **k: request(n, url, **k))(n))
    class Session:
        def __init__(s): s.headers = {}
        def request(s, m, url, **k): k['headers'] = {**s.headers, **(k.get('headers') or {})}; return request(m, url, **k)
        def __enter__(s): return s
        def __exit__(s, *a): pass
    for n in ('get', 'post', 'put', 'patch', 'delete'): setattr(Session, n, (lambda n: lambda s, url, **k: s.request(n, url, **k))(n))
    q.request, q.Response, q.Session = request, Response, Session
    ex = types.ModuleType('requests.exceptions')
    for e in (RequestException, ConnectionError, Timeout, HTTPError, JSONDecodeError): e.__module__, e.__qualname__ = 'requests.exceptions', e.__name__; setattr(q, e.__name__, e); setattr(ex, e.__name__, e)
    q.exceptions = ex; return q
def fresh():
    global server
    server = Server(); return server
