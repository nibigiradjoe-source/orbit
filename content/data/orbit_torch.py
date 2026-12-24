"""Orbit's practice PyTorch: the parts of PyTorch that the courses use, rebuilt on NumPy.

It keeps PyTorch's names, shapes and gradients, so the programs you write here also run
with the real library. It is far slower, has no GPU, and its random numbers differ.
"""
import math, sys, types, pickle
import numpy as np

_on = True
_rng = np.random.default_rng(0)


class dtype:
    def __init__(s, name, np_): s.name, s.np = name, np.dtype(np_)
    def __repr__(s): return 'torch.' + s.name


float32, float64, float16, bfloat16 = dtype('float32', 'f4'), dtype('float64', 'f8'), dtype('float16', 'f2'), dtype('bfloat16', 'f4')
int64, int32, uint8, int8, bool_ = dtype('int64', 'i8'), dtype('int32', 'i4'), dtype('uint8', 'u1'), dtype('int8', 'i1'), dtype('bool', '?')
_types = {d.np: d for d in (bfloat16, float32, float64, float16, int64, int32, uint8, int8, bool_)}


class Size(tuple):
    def __repr__(s): return f'torch.Size([{", ".join(map(str, s))}])'
    def numel(s): return int(np.prod(s)) if s else 1


def _np(d): return d.np if isinstance(d, dtype) else {float: np.dtype('f4'), int: np.dtype('i8'), bool: np.dtype('?')}.get(d, d)
def _a(x): return x.a if isinstance(x, Tensor) else x


def _shrink(g, shape):
    """undo broadcasting: sum the gradient over the axes that were stretched"""
    if g.shape == shape: return g
    while g.ndim > len(shape): g = g.sum(0)
    for i, n in enumerate(shape):
        if n == 1 and g.shape[i] != 1: g = g.sum(i, keepdims=True)
    return g


def _op(a, parents, back, name):
    t = Tensor(a)
    if _on and any(p.requires_grad for p in parents):
        t.requires_grad, t._p, t._b, t._n = True, parents, back, name
    return t


def _wrap(x, like=None):
    if isinstance(x, Tensor): return x
    a = np.asarray(x)
    if like is not None and a.ndim == 0:
        a = a.astype(like.a.dtype if like.a.dtype.kind == 'f' or a.dtype.kind != 'f' else 'f4')
    elif a.dtype == np.float64: a = a.astype('f4')
    return Tensor(a)


def _shape(s): return tuple(int(v) for v in (s[0] if len(s) == 1 and isinstance(s[0], (tuple, list)) else s))


class Tensor:
    __array_priority__ = 1000

    def __init__(s, a):
        s.a = a if isinstance(a, np.ndarray) else np.asarray(a)
        s.requires_grad, s._g, s._p, s._b, s._n, s._keep = False, None, (), None, None, False

    # facts
    shape = property(lambda s: Size(s.a.shape))
    ndim = property(lambda s: s.a.ndim)
    dtype = property(lambda s: _types[s.a.dtype])
    device = property(lambda s: device('cpu'))
    is_leaf = property(lambda s: s._b is None)
    grad_fn = property(lambda s: f'<{s._n}Backward0>' if s._n else None)
    data = property(lambda s: Tensor(s.a), lambda s, v: setattr(s, 'a', _a(v)))
    T = property(lambda s: s.permute(*range(s.a.ndim)[::-1]))
    mT = property(lambda s: s.transpose(-2, -1))

    @property
    def grad(s): return s._g
    @grad.setter
    def grad(s, v): s._g = v

    def size(s, d=None): return s.shape if d is None else s.a.shape[d]
    def dim(s): return s.a.ndim
    def numel(s): return int(s.a.size)
    nelement = numel
    def item(s):
        if s.a.size != 1: raise RuntimeError(f'a Tensor with {s.a.size} elements cannot be converted to Scalar')
        return s.a.reshape(-1)[0].item()
    def tolist(s): return s.a.tolist()
    def numpy(s):
        if s.requires_grad: raise RuntimeError("Can't call numpy() on Tensor that requires grad. Use tensor.detach().numpy() instead.")
        return s.a
    def __array__(s, dtype=None, copy=None): return s.a if dtype is None else s.a.astype(dtype)
    def __len__(s): return len(s.a)
    def __iter__(s): return (s[i] for i in range(len(s.a)))
    def __bool__(s): return bool(s.item())
    def __int__(s): return int(s.item())
    __index__ = __int__
    def __float__(s): return float(s.item())
    def __hash__(s): return id(s)
    def __format__(s, f): return format(s.item(), f) if f else repr(s)

    def __repr__(s):
        a = s.a
        if a.dtype.kind == 'f':
            fin = a[np.isfinite(a)]
            whole = fin.size == 0 or (fin == np.round(fin)).all() and np.abs(fin).max(initial=0) < 1e6
            big = fin.size and not whole and (np.abs(fin).max() >= 1e4 or np.abs(fin[fin != 0]).min(initial=1) < 1e-4)
            f = {'float_kind': lambda v: ('nan' if v != v else ('-inf' if v < 0 else 'inf') if abs(v) == math.inf else f'{v:.0f}.' if whole else f'{v:.4e}' if big else f'{v:.4f}')}
        else: f = None
        w = max((len(x) for x in np.array2string(a, formatter=f, separator=' ', threshold=60).replace('[', ' ').replace(']', ' ').split()), default=0) if a.size else 0
        if f: g = f['float_kind']; f = {'float_kind': lambda v: g(v).rjust(w)}
        t = np.array2string(a, formatter=f, separator=', ', prefix='tensor(', threshold=1000, max_line_width=88)
        x = ''
        if a.dtype not in (np.dtype('f4'), np.dtype('i8'), np.dtype('?')): x += f', dtype={s.dtype}'
        if s._n: x += f', grad_fn={s.grad_fn}'
        elif s.requires_grad: x += ', requires_grad=True'
        return f'tensor({t}{x})'

    # gradients
    def requires_grad_(s, v=True): s.requires_grad = v; return s
    def retain_grad(s): s._keep = True
    def detach(s): return Tensor(s.a)
    def clone(s): return _op(s.a.copy(), (s,), lambda g: (g,), 'Clone')

    def backward(s, gradient=None):
        if not s.requires_grad: raise RuntimeError('element 0 of tensors does not require grad and does not have a grad_fn')
        if gradient is None and s.a.size != 1: raise RuntimeError('grad can be implicitly created only for scalar outputs')
        order, seen, todo = [], set(), [(s, False)]
        while todo:                                    # parents first, without recursion
            t, done = todo.pop()
            if done: order.append(t); continue
            if id(t) in seen: continue
            seen.add(id(t)); todo.append((t, True))
            todo += [(p, False) for p in t._p if p.requires_grad and id(p) not in seen]
        G = {id(s): np.ones_like(s.a) if gradient is None else np.asarray(_a(gradient), s.a.dtype)}
        for t in reversed(order):
            g = G.pop(id(t), None)
            if g is None: continue
            if t._b is None or t._keep:
                t._g = Tensor(g.astype(t.a.dtype, copy=True)) if t._g is None else Tensor(t._g.a + g)
            if t._b is None: continue
            if t._b == 'used': raise RuntimeError('Trying to backward through the graph a second time')
            for p, gp in zip(t._p, t._b(g)):
                if p.requires_grad and gp is not None:
                    gp = _shrink(np.asarray(gp), p.a.shape)
                    G[id(p)] = G[id(p)] + gp if id(p) in G else gp
            t._b = 'used'

    # arithmetic
    def __add__(s, o): o = _wrap(o, s); return _op(s.a + o.a, (s, o), lambda g: (g, g), 'Add')
    def __sub__(s, o): o = _wrap(o, s); return _op(s.a - o.a, (s, o), lambda g: (g, -g), 'Sub')
    def __mul__(s, o): o = _wrap(o, s); x, y = s.a, o.a; return _op(x * y, (s, o), lambda g: (g * y, g * x), 'Mul')
    def __truediv__(s, o):
        o = _wrap(o, s); x, y = s.a, o.a
        if x.dtype.kind != 'f' and y.dtype.kind != 'f': x = x.astype('f4')
        with np.errstate(all='ignore'): r = x / y
        if r.dtype == np.float64 and 'f8' not in (x.dtype.str[1:], y.dtype.str[1:]): r = r.astype('f4')
        return _op(r, (s, o), lambda g: (g / y, -g * x / (y * y)), 'Div')
    def __pow__(s, o):
        o = _wrap(o, s); x, y = s.a, o.a; r = x ** y
        return _op(r, (s, o), lambda g: (g * y * x ** (y - 1), g * r * np.log(np.where(x > 0, x, 1)) if o.requires_grad else None), 'Pow')
    __radd__ = __add__
    __rmul__ = __mul__
    def __rsub__(s, o): return _wrap(o, s) - s
    def __rtruediv__(s, o): return _wrap(o, s) / s
    def __rpow__(s, o): return _wrap(o, s) ** s
    def __neg__(s): return _op(-s.a, (s,), lambda g: (-g,), 'Neg')
    def __mod__(s, o): return Tensor(s.a % _a(o))
    def __floordiv__(s, o): return Tensor(s.a // _a(o))
    def __matmul__(s, o):
        x, y = s.a, o.a
        if x.ndim and y.ndim and x.shape[-1] != y.shape[-2 if y.ndim > 1 else 0]:
            raise RuntimeError(f'mat1 and mat2 shapes cannot be multiplied ({"x".join(map(str, x.shape))} and {"x".join(map(str, y.shape))})')
        def back(g):
            if x.ndim == 1 and y.ndim == 1: return g * y, g * x
            if y.ndim == 1: return g[..., None] * y, np.tensordot(g, x, (tuple(range(g.ndim)), tuple(range(g.ndim))))
            if x.ndim == 1: return (y @ g[..., None])[..., 0], x[:, None] * g[..., None, :]
            return g @ y.swapaxes(-1, -2), x.swapaxes(-1, -2) @ g
        return _op(x @ y, (s, o), back, 'Mm' if x.ndim == 2 else 'Matmul')
    matmul = mm = bmm = __matmul__
    def dot(s, o): return s @ o

    # in place: only allowed on values that no gradient depends on
    def _in(s, a):
        if _on and s.requires_grad and s.is_leaf: raise RuntimeError('a leaf Variable that requires grad is being used in an in-place operation.')
        s.a[...] = a; return s
    def __iadd__(s, o): return s + o if s._n else s._in(s.a + _a(o))
    def __isub__(s, o): return s - o if s._n else s._in(s.a - _a(o))
    def __imul__(s, o): return s * o if s._n else s._in(s.a * _a(o))
    def __itruediv__(s, o): return s / o if s._n else s._in(s.a / _a(o))
    def add_(s, o, alpha=1): return s._in(s.a + alpha * _a(o))
    def sub_(s, o): return s._in(s.a - _a(o))
    def mul_(s, o): return s._in(s.a * _a(o))
    def zero_(s): return s._in(0)
    def fill_(s, v): return s._in(v)
    def copy_(s, o): return s._in(_a(o))
    def normal_(s, mean=0, std=1, generator=None): return s._in((generator or _gen).r.normal(mean, std, s.a.shape))
    def __setitem__(s, k, v): 
        if _on and s.requires_grad and s.is_leaf: raise RuntimeError('a leaf Variable that requires grad is being used in an in-place operation.')
        s.a[_key(k)] = _a(v)

    # comparisons
    def __eq__(s, o): return Tensor(s.a == _a(o))
    def __ne__(s, o): return Tensor(s.a != _a(o))
    def __lt__(s, o): return Tensor(s.a < _a(o))
    def __le__(s, o): return Tensor(s.a <= _a(o))
    def __gt__(s, o): return Tensor(s.a > _a(o))
    def __ge__(s, o): return Tensor(s.a >= _a(o))
    def __and__(s, o): return Tensor(s.a & _a(o))
    def __or__(s, o): return Tensor(s.a | _a(o))
    def __invert__(s): return Tensor(~s.a)
    def all(s, dim=None): return Tensor(s.a.all(dim))
    def any(s, dim=None): return Tensor(s.a.any(dim))
    def isnan(s): return Tensor(np.isnan(s.a))

    # one value at a time
    def exp(s): r = np.exp(s.a); return _op(r, (s,), lambda g: (g * r,), 'Exp')
    def log(s):
        with np.errstate(all='ignore'): r = np.log(_fl(s.a))
        return _op(r, (s,), lambda g: (g / s.a,), 'Log')
    def log2(s): return s.log() / math.log(2)
    def sqrt(s): r = np.sqrt(_fl(s.a)); return _op(r, (s,), lambda g: (g / (2 * r),), 'Sqrt')
    def tanh(s): r = np.tanh(s.a); return _op(r, (s,), lambda g: (g * (1 - r * r),), 'Tanh')
    def sigmoid(s): r = 1 / (1 + np.exp(-np.clip(s.a, -80, 80))); return _op(r, (s,), lambda g: (g * r * (1 - r),), 'Sigmoid')
    def relu(s): m = s.a > 0; return _op(s.a * m, (s,), lambda g: (g * m,), 'Relu')
    def abs(s): m = np.sign(s.a); return _op(np.abs(s.a), (s,), lambda g: (g * m,), 'Abs')
    def sin(s): return _op(np.sin(s.a), (s,), lambda g: (g * np.cos(s.a),), 'Sin')
    def cos(s): return _op(np.cos(s.a), (s,), lambda g: (-g * np.sin(s.a),), 'Cos')
    def square(s): return s * s
    def clamp(s, min=None, max=None):
        r = np.clip(s.a, min, max); m = r == s.a; return _op(r, (s,), lambda g: (g * m,), 'Clamp')
    clip = clamp
    def round(s, decimals=0): return Tensor(np.round(s.a, decimals))
    def masked_fill(s, mask, v): m = _a(mask); return _op(np.where(m, np.asarray(v, s.a.dtype), s.a), (s,), lambda g: (np.where(m, 0, g),), 'MaskedFill')

    # summaries
    def sum(s, dim=None, keepdim=False, axis=None, keepdims=False):
        d, k = _dim(dim if axis is None else axis), keepdim or keepdims
        a = s.a.sum(d, keepdims=k); 
        if s.a.dtype.kind == 'b': a = np.asarray(a, 'i8')
        return _op(np.asarray(a), (s,), lambda g: (np.broadcast_to(g if k or d is None else np.expand_dims(g, d), s.a.shape),), 'Sum')
    def mean(s, dim=None, keepdim=False, axis=None, keepdims=False):
        if s.a.dtype.kind != 'f': raise RuntimeError('mean(): could not infer output dtype. Input dtype must be either a floating point or complex dtype. Use .float() first.')
        d = _dim(dim if axis is None else axis); n = s.a.size if d is None else int(np.prod([s.a.shape[i] for i in (d if isinstance(d, tuple) else (d,))]))
        t = s.sum(d, keepdim or keepdims) / n
        if t._n: t._n = 'Mean'
        return t
    def var(s, dim=None, unbiased=True, keepdim=False, correction=None):
        d = _dim(dim); n = s.a.size if d is None else int(np.prod([s.a.shape[i] for i in (d if isinstance(d, tuple) else (d,))]))
        c = correction if correction is not None else int(unbiased)
        return ((s - s.mean(d, True)) ** 2).sum(d, keepdim) / (n - c)
    def std(s, dim=None, unbiased=True, keepdim=False, correction=None): return s.var(dim, unbiased, keepdim, correction).sqrt()
    def norm(s, dim=None, keepdim=False): return (s * s).sum(dim, keepdim).sqrt()
    def _ext(s, f, af, dim, keepdim, name):
        if dim is None:
            r = np.asarray(f(s.a)); m = s.a == r; return _op(r, (s,), lambda g: (g * m / m.sum(),), name)
        i = np.expand_dims(af(s.a, dim), dim); v = np.take_along_axis(s.a, i, dim)
        def back(g): z = np.zeros_like(s.a); np.put_along_axis(z, i, g.reshape(i.shape), dim); return (z,)
        sq = (lambda x: x) if keepdim else (lambda x: x.squeeze(dim))
        return _Pair(_op(sq(v), (s,), back, name), Tensor(sq(i)))
    def max(s, dim=None, keepdim=False): return s._ext(np.max, np.argmax, dim, keepdim, 'Max')
    def min(s, dim=None, keepdim=False): return s._ext(np.min, np.argmin, dim, keepdim, 'Min')
    def argmax(s, dim=None, keepdim=False): r = Tensor(np.asarray(s.a.argmax(dim))); return r.unsqueeze(dim) if keepdim and dim is not None else r
    def argmin(s, dim=None): return Tensor(np.asarray(s.a.argmin(dim)))
    def cumsum(s, dim): return _op(s.a.cumsum(dim), (s,), lambda g: (np.flip(np.flip(g, dim).cumsum(dim), dim),), 'Cumsum')
    def softmax(s, dim=-1):
        x = s.a - s.a.max(dim, keepdims=True); r = np.exp(x); r = r / r.sum(dim, keepdims=True)
        return _op(r, (s,), lambda g: (r * (g - (g * r).sum(dim, keepdims=True)),), 'Softmax')
    def log_softmax(s, dim=-1):
        x = s.a - s.a.max(dim, keepdims=True); r = x - np.log(np.exp(x).sum(dim, keepdims=True))
        return _op(r, (s,), lambda g: (g - np.exp(r) * g.sum(dim, keepdims=True),), 'LogSoftmax')
    def logsumexp(s, dim, keepdim=False):
        m = s.a.max(dim, keepdims=True); r = m + np.log(np.exp(s.a - m).sum(dim, keepdims=True)); p = np.exp(s.a - r)
        return _op(r if keepdim else r.squeeze(dim), (s,), lambda g: ((g if keepdim else np.expand_dims(g, dim)) * p,), 'Logsumexp')

    # shape
    def view(s, *n):
        if len(n) == 1 and isinstance(n[0], dtype): return s.to(n[0])
        n = _shape(n)
        try: r = s.a.reshape(n)
        except ValueError: raise RuntimeError(f"shape '{list(n)}' is invalid for input of size {s.a.size}") from None
        return _op(r, (s,), lambda g: (g.reshape(s.a.shape),), 'View')
    reshape = view
    def flatten(s, start_dim=0, end_dim=-1):
        n = s.a.shape; e = end_dim % len(n); return s.view(*n[:start_dim], -1, *n[e + 1:])
    def transpose(s, a, b): return _op(s.a.swapaxes(a, b), (s,), lambda g: (g.swapaxes(a, b),), 'Transpose')
    def t(s): return s.T
    def permute(s, *d): d = _shape(d); inv = np.argsort(d); return _op(s.a.transpose(d), (s,), lambda g: (g.transpose(inv),), 'Permute')
    def unsqueeze(s, d): return _op(np.expand_dims(s.a, d), (s,), lambda g: (g.reshape(s.a.shape),), 'Unsqueeze')
    def squeeze(s, d=None):
        r = s.a.squeeze() if d is None else s.a.squeeze(d) if s.a.shape[d] == 1 else s.a
        return _op(r, (s,), lambda g: (g.reshape(s.a.shape),), 'Squeeze')
    def expand(s, *n):
        n = _shape(n); k = len(n) - s.a.ndim; n = tuple(s.a.shape[i - k] if v == -1 else v for i, v in enumerate(n))
        return _op(np.broadcast_to(s.a, n), (s,), lambda g: (g,), 'Expand')
    def repeat(s, *n):
        n = _shape(n); x = s.a.reshape((1,) * (len(n) - s.a.ndim) + s.a.shape)
        def back(g):
            g = g.reshape(sum(((r, d) for r, d in zip(n, x.shape)), ())); return (g.sum(tuple(range(0, 2 * len(n), 2))).reshape(s.a.shape),)
        return _op(np.tile(x, n), (s,), back, 'Repeat')
    def repeat_interleave(s, r, dim): 
        n = s.a.shape; d = dim % len(n)
        return _op(np.repeat(s.a, r, d), (s,), lambda g: (g.reshape(n[:d + 1] + (r,) + n[d + 1:]).sum(d + 1),), 'RepeatInterleave')
    def split(s, n, dim=0):
        L = s.a.shape[dim]; n = [n] * (L // n) + ([L % n] if L % n else []) if isinstance(n, int) else n; out, i = [], 0
        for k in n: ix = [slice(None)] * s.a.ndim; ix[dim] = slice(i, i + k); out.append(s[tuple(ix)]); i += k
        return tuple(out)
    def chunk(s, k, dim=0): return s.split(-(-s.a.shape[dim] // k), dim)
    def unbind(s, dim=0): return tuple(s.transpose(0, dim)[i] if dim else s[i] for i in range(s.a.shape[dim]))
    def contiguous(s): return s
    def __getitem__(s, k):
        k = _key(k); r = s.a[k]
        adv = any(isinstance(x, (np.ndarray, list)) for x in (k if isinstance(k, tuple) else (k,)))
        def back(g):
            z = np.zeros_like(s.a)
            if not adv: z[k] = g
            elif isinstance(k, np.ndarray) and k.dtype.kind == 'i' and s.a.ndim == 2: _addrows(z, k, g)
            else: np.add.at(z, k, g)
            return (z,)
        return _op(np.asarray(r), (s,), back, 'Index' if adv else 'Select')
    def gather(s, dim, index):
        i = _a(index)
        def back(g): z = np.zeros_like(s.a); ix = list(np.indices(i.shape)); ix[dim] = i; np.add.at(z, tuple(ix), g); return (z,)
        return _op(np.take_along_axis(s.a, i, dim), (s,), back, 'Gather')
    def index_add(s, dim, idx, src):
        j = _a(idx).astype(int); k = tuple([slice(None)] * dim + [j]); r = s.a.copy(); np.add.at(r, k, src.a)
        return _op(r, (s, src), lambda g: (g, g[k]), 'IndexAdd')
    def topk(s, k, dim=-1): i = np.flip(np.argsort(s.a, dim, kind='stable'), dim).take(range(k), dim); return _Pair(s.gather(dim, Tensor(i)), Tensor(i))
    def sort(s, dim=-1, descending=False):
        i = np.argsort(-s.a if descending else s.a, dim, kind='stable'); return _Pair(s.gather(dim, Tensor(i)), Tensor(i))
    def argsort(s, dim=-1, descending=False): return s.sort(dim, descending)[1]
    def tril(s, diagonal=0): return _op(np.tril(s.a, diagonal), (s,), lambda g: (np.tril(g, diagonal),), 'Tril')
    def triu(s, diagonal=0): return _op(np.triu(s.a, diagonal), (s,), lambda g: (np.triu(g, diagonal),), 'Triu')

    # types
    def to(s, *w, **kw):
        for d in list(w) + list(kw.values()):
            if isinstance(d, dtype): return _op(s.a.astype(d.np), (s,), lambda g: (g.astype(s.a.dtype),), 'ToCopy')
        return s
    type = to
    def float(s): return s if s.a.dtype == np.float32 else s.to(float32)
    def double(s): return s.to(float64)
    def half(s): return s.to(float16)
    def long(s): return Tensor(s.a.astype('i8'))
    int = long
    def bool(s): return Tensor(s.a.astype('?'))
    def cpu(s): return s


def _addrows(z, k, g):
    """sum rows of g into z[k]: much faster than np.add.at for embeddings"""
    k = k.reshape(-1); g = g.reshape(-1, z.shape[1])
    if len(k) < 4 * z.shape[1] * 8:
        o = np.argsort(k, kind='stable'); ks = k[o]; st = np.flatnonzero(np.r_[True, ks[1:] != ks[:-1]]); z[ks[st]] += np.add.reduceat(g[o], st, axis=0)
    else:
        for j in range(z.shape[1]): z[:, j] += np.bincount(k, g[:, j], len(z)).astype(z.dtype)


class _Pair(tuple):
    def __new__(c, v, i): return tuple.__new__(c, (v, i))
    values = property(lambda s: s[0]); indices = property(lambda s: s[1])
    def __repr__(s): return f'torch.return_types(\nvalues={s[0]!r},\nindices={s[1]!r})'


def _fl(a): return a if a.dtype.kind == 'f' else a.astype('f4')
def _dim(d): return tuple(d) if isinstance(d, list) else d
def _key(k): return tuple(_a(x) for x in k) if isinstance(k, tuple) else _a(k)


class Generator:
    def __init__(s, device=None): s.r = _rng
    def manual_seed(s, n): s.r = np.random.default_rng(n); return s


_gen = Generator()
def manual_seed(n): _gen.manual_seed(n); return _gen
def _new(a, requires_grad=False): t = Tensor(a); t.requires_grad = requires_grad; return t


def tensor(x, dtype=None, requires_grad=False, device=None):
    if isinstance(x, (list, tuple)) and x and isinstance(x[0], Tensor): x = [_a(v) for v in x]
    a = np.array(_a(x)); 
    if dtype is not None: a = a.astype(_np(dtype))
    elif a.dtype == np.float64: a = a.astype('f4')
    elif a.dtype.kind in 'iu': a = a.astype('i8')
    if requires_grad and a.dtype.kind != 'f': raise RuntimeError('Only Tensors of floating point and complex dtype can require gradients')
    return _new(a, requires_grad)


as_tensor = tensor
def from_numpy(a): return Tensor(a)
def _make(f):
    def g(*n, dtype=None, requires_grad=False, generator=None, device=None, **kw): return _new(np.asarray(f(generator or _gen, _shape(n), **kw)).astype(_np(dtype) if dtype else 'f4'), requires_grad)
    return g
zeros, ones = _make(lambda G, n: np.zeros(n)), _make(lambda G, n: np.ones(n))
empty = zeros
randn, rand = _make(lambda G, n: G.r.normal(size=n)), _make(lambda G, n: G.r.random(n))
def full(n, v, dtype=None): a = np.full(n, v); return Tensor(a.astype(_np(dtype) if dtype else 'f4' if a.dtype.kind == 'f' else a.dtype))
def full_like(x, v, dtype=None): return Tensor(np.full_like(x.a, v, _np(dtype) if dtype else None))
def zeros_like(x, dtype=None): return Tensor(np.zeros_like(x.a, _np(dtype) if dtype else None))
def ones_like(x, dtype=None): return Tensor(np.ones_like(x.a, _np(dtype) if dtype else None))
def randn_like(x): return Tensor(_gen.r.normal(size=x.a.shape).astype(x.a.dtype))
def rand_like(x): return Tensor(_gen.r.random(x.a.shape).astype(x.a.dtype))
def normal(mean, std, size, generator=None): return Tensor((generator or _gen).r.normal(mean, std, size).astype('f4'))
def randint(low, high=None, size=None, generator=None, device=None):
    if size is None: low, high, size = 0, low, high
    return Tensor((generator or _gen).r.integers(low, high, size))
def randperm(n, generator=None): return Tensor((generator or _gen).r.permutation(n))
def arange(*n, dtype=None, device=None): a = np.arange(*n); return Tensor(a.astype(_np(dtype) if dtype else 'f4' if a.dtype.kind == 'f' else 'i8'))
def linspace(a, b, n): return Tensor(np.linspace(a, b, n).astype('f4'))
def eye(n): return Tensor(np.eye(n, dtype='f4'))
def tril(x, diagonal=0): return x.tril(diagonal)
def triu(x, diagonal=0): return x.triu(diagonal)
def cat(L, dim=0):
    L = list(L); cuts = np.cumsum([t.a.shape[dim] for t in L])[:-1]
    return _op(np.concatenate([t.a for t in L], dim), tuple(L), lambda g: np.split(g, cuts, dim), 'Cat')
concat = cat
def stack(L, dim=0):
    L = [_wrap(t) for t in L]; return _op(np.stack([t.a for t in L], dim), tuple(L), lambda g: tuple(np.moveaxis(g, dim, 0)), 'Stack')
def where(c, x=None, y=None):
    if x is None: return tuple(Tensor(i) for i in np.nonzero(_a(c)))
    x, y = _wrap(x), _wrap(y); m = _a(c); r = np.where(m, x.a, y.a)
    return _op(r.astype('f4') if r.dtype == np.float64 else r, (x, y), lambda g: (np.where(m, g, 0), np.where(m, 0, g)), 'Where')
def maximum(x, y): return where(x > y, x, y)
def outer(x, y): return x.view(-1, 1) * y.view(1, -1)
def einsum(eq, *T):
    ins, out = eq.replace(' ', '').split('->'); ins = ins.split(',')
    def back(g):
        L = []
        for i, t in enumerate(T):
            rest = [out] + [ins[j] for j in range(len(T)) if j != i]
            L.append(np.einsum(','.join(rest) + '->' + ins[i], g, *[T[j].a for j in range(len(T)) if j != i], optimize=True))
        return L
    return _op(np.einsum(eq.replace(' ', ''), *[t.a for t in T], optimize=True), T, back, 'Einsum')
def multinomial(p, num_samples, replacement=False, generator=None):
    r, a = (generator or _gen).r, np.atleast_2d(p.a).astype('f8')
    if (a < 0).any() or not np.isfinite(a).all(): raise RuntimeError('probability tensor contains either `inf`, `nan` or element < 0')
    a = a / a.sum(1, keepdims=True)
    if replacement or num_samples == 1: o = np.stack([np.minimum((c := q.cumsum()).searchsorted(r.random(num_samples) * c[-1], 'right'), len(q) - 1) for q in a])
    else: o = np.stack([r.choice(len(q), num_samples, False, q) for q in a])
    return Tensor(o if p.a.ndim > 1 else o[0])
def allclose(a, b, rtol=1e-5, atol=1e-8): return bool(np.allclose(_a(a), _a(b), rtol, atol))
def equal(a, b): return bool(np.array_equal(_a(a), _a(b)))
def isnan(x): return x.isnan()
def is_tensor(x): return isinstance(x, Tensor)
def numel(x): return x.numel()
def set_printoptions(**k): pass
def bincount(x, minlength=0): return Tensor(np.bincount(_a(x), minlength=minlength))
def save(x, f): pickle.dump({k: v.a for k, v in x.items()} if isinstance(x, dict) and all(isinstance(v, Tensor) for v in x.values()) else x, open(f, 'wb'))
def load(f, **k): x = pickle.load(open(f, 'rb')); return {k: Tensor(v) if isinstance(v, np.ndarray) else v for k, v in x.items()} if isinstance(x, dict) else x


class device:
    def __init__(s, n='cpu'): s.type = str(n).split(':')[0]
    def __repr__(s): return f"device(type='{s.type}')"
    __str__ = lambda s: s.type


class no_grad:
    def __enter__(s): global _on; s.was, _on = _on, False
    def __exit__(s, *e): global _on; _on = s.was
    def __call__(s, f):
        def g(*a, **k):
            with no_grad(): return f(*a, **k)
        g.__name__ = getattr(f, '__name__', 'f'); return g
inference_mode = no_grad
def is_grad_enabled(): return _on


# torch.nn.functional ---------------------------------------------------------------------------
def _erf(x):
    t = 1 / (1 + .5 * np.abs(x))
    y = t * np.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277)))))))))
    return np.where(x >= 0, 1 - y, y - 1)
def gelu(x, approximate='none'):
    a = x.a
    if approximate == 'tanh': k = math.sqrt(2 / math.pi); return x * .5 * ((k * (x + .044715 * x ** 3)).tanh() + 1)
    P = (.5 * (1 + _erf(a.astype('f8') / math.sqrt(2)))).astype(a.dtype)
    return _op(a * P, (x,), lambda g: (g * (P + a * np.exp(-a * a / 2) / math.sqrt(2 * math.pi)),), 'Gelu')
def relu(x): return x.relu()
def silu(x): return x * x.sigmoid()
def leaky_relu(x, s=.01): m = np.where(x.a > 0, 1, s).astype(x.a.dtype); return _op(x.a * m, (x,), lambda g: (g * m,), 'LeakyRelu')
def softplus(x): return _op(np.logaddexp(0, x.a), (x,), lambda g: (g / (1 + np.exp(-x.a)),), 'Softplus')
def softmax(x, dim=-1): return x.softmax(dim)
def log_softmax(x, dim=-1): return x.log_softmax(dim)
def one_hot(x, num_classes=-1): n = int(x.a.max()) + 1 if num_classes < 0 else num_classes; return Tensor(np.eye(n, dtype='i8')[x.a])
def cross_entropy(x, y, ignore_index=-100, reduction='mean', weight=None):
    if x.a.ndim > 2: x, y = x.transpose(1, -1).contiguous().view(-1, x.a.shape[1]), Tensor(_a(y).reshape(-1))
    if x.a.ndim == 1: x, y = x.view(1, -1), Tensor(np.asarray(_a(y)).reshape(1))
    if y.a.dtype.kind == 'f': L = -(y * x.log_softmax(-1)).sum(-1); return L.mean() if reduction == 'mean' else L.sum() if reduction == 'sum' else L
    t = y.a
    if len(t) != len(x.a): raise ValueError(f'Expected input batch_size ({len(x.a)}) to match target batch_size ({len(t)}).')
    keep = t != ignore_index; tt = np.where(keep, t, 0); row = np.arange(len(t))
    if tt.size and (tt.min() < 0 or tt.max() >= x.a.shape[1]): raise IndexError(f'Target {int(tt.max())} is out of bounds.')
    m = x.a - x.a.max(-1, keepdims=True); lp = m - np.log(np.exp(m).sum(-1, keepdims=True)); w = keep.astype(x.a.dtype)
    if weight is not None: w = w * _a(weight)[tt]
    L = -lp[row, tt] * w; n = w.sum() if reduction == 'mean' else 1
    def back(g):
        p = np.exp(lp); p[row, tt] -= 1; return (p * (w * (g if reduction == 'none' else g / n))[:, None],)
    return _op(np.asarray(L if reduction == 'none' else L.sum() / n, x.a.dtype), (x,), back, 'NllLoss')
def nll_loss(lp, y): return -lp[arange(len(y.a)), y].mean()
def mse_loss(x, y, reduction='mean'): L = (x - y) ** 2; return L.mean() if reduction == 'mean' else L.sum() if reduction == 'sum' else L
def l1_loss(x, y): return (x - y).abs().mean()
def binary_cross_entropy_with_logits(x, y): return (softplus(x) - x * y).mean()
def dropout(x, p=.5, training=True):
    if not training or p == 0: return x
    m = (_gen.r.random(x.a.shape) >= p).astype(x.a.dtype) / (1 - p); return _op(x.a * m, (x,), lambda g: (g * m,), 'Dropout')
def embedding(i, w): return w[i]
def linear(x, w, b=None): return x @ w.T if b is None else x @ w.T + b
def layer_norm(x, shape, weight=None, bias=None, eps=1e-5):
    d = tuple(range(-len(shape), 0)); a = x.a; m = a.mean(d, keepdims=True); c = a - m; v = (c * c).mean(d, keepdims=True); s = 1 / np.sqrt(v + eps); r = c * s
    def back(g): return (s * (g - g.mean(d, keepdims=True) - r * (g * r).mean(d, keepdims=True)),)
    y = _op(r, (x,), back, 'LayerNorm'); y = y if weight is None else y * weight; return y if bias is None else y + bias
def normalize(x, dim=-1, eps=1e-12): return x / x.norm(dim, True).clamp(min=eps)
def cosine_similarity(x, y, dim=-1): return (normalize(x, dim) * normalize(y, dim)).sum(dim)
def scaled_dot_product_attention(q, k, v, attn_mask=None, dropout_p=0., is_causal=False):
    w = q @ k.transpose(-2, -1) / math.sqrt(q.a.shape[-1]); T, S = w.a.shape[-2:]
    if is_causal: w = w.masked_fill(~np.tril(np.ones((T, S), bool)), -math.inf)
    if attn_mask is not None: w = w.masked_fill(~attn_mask.a, -math.inf) if attn_mask.a.dtype.kind == 'b' else w + attn_mask
    return dropout(w.softmax(-1), dropout_p, dropout_p > 0) @ v
def conv2d(x, w, b=None, stride=1, padding=0):
    a = np.pad(x.a, ((0, 0), (0, 0), (padding,) * 2, (padding,) * 2)); k = w.a.shape[2:]
    win = np.lib.stride_tricks.sliding_window_view(a, k, (2, 3))[:, :, ::stride, ::stride]
    r = np.einsum('nchwij,ocij->nohw', win, w.a, optimize=True)
    def back(g):
        z = np.zeros_like(a); H, W = g.shape[2:]
        for i in range(k[0]):
            for j in range(k[1]): z[:, :, i:i + H * stride:stride, j:j + W * stride:stride] += np.einsum('nohw,oc->nchw', g, w.a[:, :, i, j], optimize=True)
        gx = z[:, :, padding:z.shape[2] - padding or None, padding:z.shape[3] - padding or None]
        return (gx, np.einsum('nchwij,nohw->ocij', win, g, optimize=True))
    y = _op(r, (x, w), back, 'Convolution'); return y if b is None else y + b.view(1, -1, 1, 1)
def max_pool2d(x, k):
    n, c, h, w = x.a.shape; return x[:, :, :h // k * k, :w // k * k].view(n, c, h // k, k, w // k, k).permute(0, 1, 2, 4, 3, 5).reshape(n, c, h // k, w // k, k * k).max(-1)[0]
def avg_pool2d(x, k): n, c, h, w = x.a.shape; return x.view(n, c, h // k, k, w // k, k).mean((3, 5))
def clip_grad_norm_(P, max_norm):
    P = [p for p in P if p._g is not None]; n = math.sqrt(sum(float((p._g.a.astype('f8') ** 2).sum()) for p in P))
    if n > max_norm:
        for p in P: p._g.a *= max_norm / (n + 1e-6)
    return tensor(n)


# torch.nn --------------------------------------------------------------------------------------
class Parameter(Tensor):
    def __init__(s, t, requires_grad=True): super().__init__(_a(t)); s.requires_grad = requires_grad
    def __repr__(s): return 'Parameter containing:\n' + super().__repr__()


class Module:
    training = True
    def __init__(s): s.__dict__.setdefault('_buf', [])
    def __call__(s, *a, **k): return s.forward(*a, **k)
    def register_buffer(s, n, t, persistent=True): s.__dict__.setdefault('_buf', []).append(n); setattr(s, n, t)
    def _kids(s): return [(k, v) for k, v in s.__dict__.items() if isinstance(v, Module)]
    def children(s): return [v for _, v in s._kids()]
    named_children = _kids
    def named_modules(s, p=''):
        yield p, s
        for k, v in s._kids(): yield from v.named_modules(f'{p}.{k}' if p else k)
    def modules(s): return (m for _, m in s.named_modules())
    def named_parameters(s):
        seen = set()
        for p, m in s.named_modules():
            for k, v in m.__dict__.items():
                if isinstance(v, Parameter) and id(v) not in seen: seen.add(id(v)); yield (f'{p}.{k}' if p else k), v
    def parameters(s): return (v for _, v in s.named_parameters())
    def state_dict(s):
        d = {}
        for p, m in s.named_modules():
            for k, v in m.__dict__.items():
                if isinstance(v, Parameter) or k in m.__dict__.get('_buf', ()): d[f'{p}.{k}' if p else k] = Tensor(v.a)
        return d
    def load_state_dict(s, d, strict=True):
        me = s.state_dict(); miss = [k for k in me if k not in d]
        if strict and (miss or set(d) - set(me)): raise RuntimeError(f'Error(s) in loading state_dict: missing {miss}, unexpected {sorted(set(d) - set(me))}')
        for k, v in d.items():
            if k in me:
                if me[k].a.shape != _a(v).shape: raise RuntimeError(f'size mismatch for {k}: {tuple(_a(v).shape)} against {me[k].a.shape}')
                me[k].a[...] = _a(v)
        return '<All keys matched successfully>'
    def train(s, mode=True):
        for m in s.modules(): m.training = mode
        return s
    def eval(s): return s.train(False)
    def zero_grad(s, set_to_none=True):
        for p in s.parameters(): p._g = None
    def requires_grad_(s, v=True):
        for p in s.parameters(): p.requires_grad = v
        return s
    def apply(s, f):
        for m in s.modules(): f(m)
        return s
    def to(s, *a, **k): return s
    def extra_repr(s): return ''
    def __repr__(s):
        k = s._kids(); n = type(s).__name__
        if not k: return f'{n}({s.extra_repr()})'
        return n + '(\n' + '\n'.join('  ' + f'({a}): {b!r}'.replace('\n', '\n  ') for a, b in k) + '\n)'


class Linear(Module):
    def __init__(s, n, m, bias=True, device=None):
        super().__init__(); s.in_features, s.out_features = n, m; b = 1 / math.sqrt(n)
        s.weight = Parameter(_gen.r.uniform(-b, b, (m, n)).astype('f4')); s.bias = Parameter(_gen.r.uniform(-b, b, m).astype('f4')) if bias else None
    def forward(s, x):
        if x.a.shape[-1] != s.in_features: raise RuntimeError(f'mat1 and mat2 shapes cannot be multiplied ({x.a.size // x.a.shape[-1]}x{x.a.shape[-1]} and {s.in_features}x{s.out_features})')
        return linear(x, s.weight, s.bias)
    def extra_repr(s): return f'in_features={s.in_features}, out_features={s.out_features}, bias={s.bias is not None}'
class Embedding(Module):
    def __init__(s, n, d): super().__init__(); s.num_embeddings, s.embedding_dim = n, d; s.weight = Parameter(_gen.r.normal(size=(n, d)).astype('f4'))
    def forward(s, i):
        if i.a.size and i.a.max() >= s.num_embeddings: raise IndexError('index out of range in self')
        return s.weight[i]
    def extra_repr(s): return f'{s.num_embeddings}, {s.embedding_dim}'
class LayerNorm(Module):
    def __init__(s, n, eps=1e-5, bias=True):
        super().__init__(); s.shape = (n,) if isinstance(n, int) else tuple(n); s.eps = eps; s.weight = Parameter(np.ones(s.shape, 'f4')); s.bias = Parameter(np.zeros(s.shape, 'f4')) if bias else None
    def forward(s, x): return layer_norm(x, s.shape, s.weight, s.bias, s.eps)
    def extra_repr(s): return f'{s.shape}, eps={s.eps}'
class RMSNorm(Module):
    def __init__(s, n, eps=1e-6): super().__init__(); s.n, s.eps = n, eps; s.weight = Parameter(np.ones(n, 'f4'))
    def forward(s, x): return x * ((x * x).mean(-1, True) + s.eps) ** -.5 * s.weight
    def extra_repr(s): return f'({s.n},), eps={s.eps}'
class BatchNorm1d(Module):
    def __init__(s, n, eps=1e-5, momentum=.1):
        super().__init__(); s.eps, s.momentum, s.n = eps, momentum, n; s.weight, s.bias = Parameter(np.ones(n, 'f4')), Parameter(np.zeros(n, 'f4'))
        s.register_buffer('running_mean', zeros(n)); s.register_buffer('running_var', ones(n))
    def forward(s, x):
        if s.training:
            d = tuple(range(x.a.ndim - 1)) if x.a.ndim == 2 else (0, 2); m, v = x.mean(d, True), x.var(d, True, True)
            v0 = x.var(d, False, True)
            s.running_mean.a[...] = (1 - s.momentum) * s.running_mean.a + s.momentum * m.a.reshape(-1); s.running_var.a[...] = (1 - s.momentum) * s.running_var.a + s.momentum * v.a.reshape(-1)
            v = v0
        else: m, v = (t if x.a.ndim == 2 else t.view(1, -1, 1) for t in (s.running_mean, s.running_var))
        w, b = (s.weight, s.bias) if x.a.ndim == 2 else (s.weight.view(1, -1, 1), s.bias.view(1, -1, 1))
        return (x - m) / (v + s.eps).sqrt() * w + b
    def extra_repr(s): return f'{s.n}, eps={s.eps}, momentum={s.momentum}'
class Conv2d(Module):
    def __init__(s, i, o, kernel_size, stride=1, padding=0):
        super().__init__(); k = kernel_size; b = 1 / math.sqrt(i * k * k); s.arg = (i, o, k); s.stride, s.padding = stride, padding
        s.weight, s.bias = Parameter(_gen.r.uniform(-b, b, (o, i, k, k)).astype('f4')), Parameter(_gen.r.uniform(-b, b, o).astype('f4'))
    def forward(s, x): return conv2d(x, s.weight, s.bias, s.stride, s.padding)
    def extra_repr(s): return f'{s.arg[0]}, {s.arg[1]}, kernel_size=({s.arg[2]}, {s.arg[2]}), stride=({s.stride}, {s.stride})' + (f', padding=({s.padding}, {s.padding})' if s.padding else '')
class Dropout(Module):
    def __init__(s, p=.5): super().__init__(); s.p = p
    def forward(s, x): return dropout(x, s.p, s.training)
    def extra_repr(s): return f'p={s.p}'
def _act(name, f): return type(name, (Module,), {'forward': lambda s, x: f(x)})
Tanh, ReLU, GELU, SiLU, Sigmoid, Identity = (_act(n, f) for n, f in (('Tanh', Tensor.tanh), ('ReLU', Tensor.relu), ('GELU', gelu), ('SiLU', silu), ('Sigmoid', Tensor.sigmoid), ('Identity', lambda x: x)))
class Flatten(Module):
    def forward(s, x): return x.flatten(1)
class MaxPool2d(Module):
    def __init__(s, k): super().__init__(); s.k = k
    def forward(s, x): return max_pool2d(x, s.k)
class ModuleList(Module):
    def __init__(s, L=()):
        super().__init__(); s._len = 0
        for m in L: s.append(m)
    def append(s, m): setattr(s, str(s._len), m); s._len += 1; return s
    def __len__(s): return s._len
    def __iter__(s): return iter(s.children())
    def __getitem__(s, i): return s.children()[i]
class Sequential(ModuleList):
    def __init__(s, *L): super().__init__(L)
    def forward(s, x):
        for m in s: x = m(x)
        return x
class ModuleDict(Module):
    def __init__(s, d):
        super().__init__()
        for k, v in d.items(): setattr(s, k, v)
    def __getitem__(s, k): return getattr(s, k)
class CrossEntropyLoss(Module):
    def __init__(s, ignore_index=-100): super().__init__(); s.i = ignore_index
    def forward(s, x, y): return cross_entropy(x, y, s.i)
class MSELoss(Module):
    def forward(s, x, y): return mse_loss(x, y)
class BCEWithLogitsLoss(Module):
    def forward(s, x, y): return binary_cross_entropy_with_logits(x, y)


def _init(f):
    def g(t, *a, **k): t.a[...] = f(t.a.shape, *a, **k); return t
    return g
def _gain(n): return {'tanh': 5 / 3, 'relu': math.sqrt(2), 'linear': 1., 'sigmoid': 1.}[n]


# torch.optim -----------------------------------------------------------------------------------
class Optimizer:
    def __init__(s, P, **d):
        P = list(P); s.param_groups = [{**d, **(g if isinstance(g, dict) else {'params': g})} for g in (P if P and isinstance(P[0], dict) else [P])]
        for g in s.param_groups: g['params'] = list(g['params'])
        s.state = {}; s.t = 0
    def zero_grad(s, set_to_none=True):
        for g in s.param_groups:
            for p in g['params']: p._g = None
    def step(s):
        s.t += 1
        for g in s.param_groups:
            for p in g['params']:
                if p._g is not None: s._one(p, p._g.a, g)
class SGD(Optimizer):
    def __init__(s, P, lr=1e-3, momentum=0, weight_decay=0): super().__init__(P, lr=lr, momentum=momentum, weight_decay=weight_decay)
    def _one(s, p, g, o):
        if o['weight_decay']: g = g + o['weight_decay'] * p.a
        if o['momentum']: g = s.state[id(p)] = o['momentum'] * s.state[id(p)] + g if id(p) in s.state else g.copy()
        p.a -= (o['lr'] * g).astype(p.a.dtype)
class Adam(Optimizer):
    dec = False
    def __init__(s, P, lr=1e-3, betas=(.9, .999), eps=1e-8, weight_decay=None): super().__init__(P, lr=lr, betas=betas, eps=eps, weight_decay=(.01 if s.dec else 0) if weight_decay is None else weight_decay)
    def _one(s, p, g, o):
        b1, b2 = o['betas']; w = o['weight_decay']
        if w and s.dec: p.a *= 1 - o['lr'] * w
        elif w: g = g + w * p.a
        m, v = s.state.setdefault(id(p), [np.zeros_like(p.a), np.zeros_like(p.a)])
        m *= b1; m += (1 - b1) * g; v *= b2; v += (1 - b2) * g * g
        p.a -= (o['lr'] / (1 - b1 ** s.t) * m / (np.sqrt(v / (1 - b2 ** s.t)) + o['eps'])).astype(p.a.dtype)
class AdamW(Adam): dec = True
class LambdaLR:
    def __init__(s, opt, f): s.o, s.f, s.k, s.b = opt, f, 0, [g['lr'] for g in opt.param_groups]; s._set()
    def _set(s):
        for g, b in zip(s.o.param_groups, s.b): g['lr'] = b * s.f(s.k)
    def step(s): s.k += 1; s._set()
    def get_last_lr(s): return [g['lr'] for g in s.o.param_groups]
class CosineAnnealingLR(LambdaLR):
    def __init__(s, opt, T_max, eta_min=0): super().__init__(opt, lambda k: eta_min / opt.param_groups[0]['initial_lr'] if False else (1 + math.cos(math.pi * k / T_max)) / 2)


# torch.utils.data ------------------------------------------------------------------------------
class Dataset: pass
class TensorDataset(Dataset):
    def __init__(s, *T): s.tensors = T
    def __len__(s): return len(s.tensors[0])
    def __getitem__(s, i): return tuple(t[i] for t in s.tensors)
class DataLoader:
    def __init__(s, d, batch_size=1, shuffle=False, drop_last=False, collate_fn=None, num_workers=0): s.dataset, s.n, s.sh, s.dl, s.c = d, batch_size, shuffle, drop_last, collate_fn
    def __len__(s): return len(s.dataset) // s.n if s.dl else -(-len(s.dataset) // s.n)
    def __iter__(s):
        o = _gen.r.permutation(len(s.dataset)) if s.sh else np.arange(len(s.dataset))
        for i in range(len(s)):
            L = [s.dataset[int(j)] for j in o[i * s.n:(i + 1) * s.n]]
            yield s.c(L) if s.c else tuple(stack(list(c)) if isinstance(c[0], Tensor) else tensor(list(c)) for c in zip(*L)) if isinstance(L[0], tuple) else stack(L)


def install():
    """register the pieces under PyTorch's module names"""
    G = globals()
    def _reg(n, k): m = types.ModuleType(n); m.__dict__.update(k); m.orbit = True; sys.modules[n] = m; return m
    pick = lambda s: {k: G[k] for k in s.split()}
    F = _reg('torch.nn.functional', pick('gelu relu silu leaky_relu softplus softmax log_softmax one_hot cross_entropy nll_loss mse_loss l1_loss binary_cross_entropy_with_logits dropout embedding linear layer_norm normalize cosine_similarity scaled_dot_product_attention conv2d max_pool2d avg_pool2d') | {'tanh': Tensor.tanh, 'sigmoid': Tensor.sigmoid})
    init = _reg('torch.nn.init', {'normal_': _init(lambda n, mean=0, std=1: _gen.r.normal(mean, std, n)), 'zeros_': _init(lambda n: 0), 'ones_': _init(lambda n: 1), 'constant_': _init(lambda n, v: v), 'uniform_': _init(lambda n, a=0, b=1: _gen.r.uniform(a, b, n)), 'calculate_gain': _gain,
        'kaiming_normal_': _init(lambda n, a=0, mode='fan_in', nonlinearity='relu': _gen.r.normal(0, _gain(nonlinearity) / math.sqrt(n[1]), n)), 'xavier_normal_': _init(lambda n, gain=1: _gen.r.normal(0, gain * math.sqrt(2 / (n[0] + n[1])), n)), 'xavier_uniform_': _init(lambda n, gain=1: _gen.r.uniform(-1, 1, n) * gain * math.sqrt(6 / (n[0] + n[1])))})
    utils = _reg('torch.nn.utils', {'clip_grad_norm_': clip_grad_norm_})
    nn = _reg('torch.nn', pick('Parameter Module Linear Embedding LayerNorm RMSNorm BatchNorm1d Conv2d Dropout Tanh ReLU GELU SiLU Sigmoid Identity Flatten MaxPool2d ModuleList ModuleDict Sequential CrossEntropyLoss MSELoss BCEWithLogitsLoss') | {'functional': F, 'init': init, 'utils': utils})
    sched = _reg('torch.optim.lr_scheduler', pick('LambdaLR CosineAnnealingLR')); optim = _reg('torch.optim', pick('SGD Adam AdamW') | {'lr_scheduler': sched})
    data = _reg('torch.utils.data', pick('Dataset TensorDataset DataLoader')); ut = _reg('torch.utils', {'data': data})
    un = {n: (lambda n: lambda x, *a, **k: getattr(x, n)(*a, **k))(n) for n in 'exp log log2 sqrt tanh sigmoid relu abs sin cos sum mean var std max min argmax argmin cumsum softmax log_softmax logsumexp topk sort argsort transpose permute reshape flatten unsqueeze squeeze matmul bmm mm dot clamp round norm split chunk masked_fill gather square any all repeat_interleave'.split()}
    t = _reg('torch', un | pick('Tensor Size Generator manual_seed tensor as_tensor from_numpy zeros ones empty randn rand full full_like zeros_like ones_like randn_like rand_like normal randint randperm arange linspace eye tril triu cat concat stack where maximum outer einsum multinomial allclose equal isnan is_tensor numel set_printoptions bincount save load device no_grad inference_mode is_grad_enabled float32 float64 float16 bfloat16 int64 int32 uint8 int8 dtype') | {'float': float32, 'double': float64, 'long': int64, 'int': int32, 'bool': bool_, 'half': float16, 'nn': nn, 'optim': optim, 'utils': ut, 'inf': math.inf, 'pi': math.pi, '__version__': 'orbit practice version', '__doc__': __doc__,
        'cuda': types.SimpleNamespace(is_available=lambda: False), 'backends': types.SimpleNamespace(mps=types.SimpleNamespace(is_available=lambda: False))})
    global _on; _on = True; _gen.manual_seed(0); np.seterr(all='ignore')
    return t
