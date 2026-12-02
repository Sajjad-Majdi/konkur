"""Re-solving checks for the AI gap round (A2 heuristics, A3 alpha-beta, A4 CSP structure and AC-3, A5 FOL, Horn,
Gibbs, naive Bayes, A6 random restart and local beam). Imported by verify.py; everything is brute force on small inputs."""
import collections, itertools, math, random
from fractions import Fraction as F


# ---------------- CSP helpers ----------------
def _ac3_counts(doms, cons):
    """AC-3 as in the book (queue may hold duplicates). cons: {(X, Y): fn}. Returns (ok, domains, revisions per arc)."""
    D = {v: set(s) for v, s in doms.items()}
    nb = collections.defaultdict(set)
    for x, y in cons: nb[x].add(y)
    q = collections.deque(cons.keys()); cnt = collections.Counter()
    while q:
        x, y = q.popleft(); cnt[(x, y)] += 1
        fn = cons[(x, y)]
        nd = {a for a in D[x] if any(fn(a, b) for b in D[y])}
        if nd != D[x]:
            D[x] = nd
            if not nd: return False, D, cnt
            for z in nb[x] - {y}: q.append((z, x))
    return True, D, cnt


def _rand_csp(rng, n, d, edges, density=0.5):
    cons = {}
    for x, y in edges:
        ok = {(a, b) for a in range(d) for b in range(d) if rng.random() < density}
        cons[(x, y)] = lambda a, b, ok=ok: (a, b) in ok
        cons[(y, x)] = lambda a, b, ok=ok: (b, a) in ok
    return cons


def _brute(n, d, cons):
    return [s for s in itertools.product(range(d), repeat=n) if all(fn(s[x], s[y]) for (x, y), fn in cons.items())]


def _tree_solve(n, d, cons, adj, root=0):
    """book tree-CSP algorithm: topological order, make parent->child arcs consistent backwards, then assign forwards"""
    order, parent, seen = [root], {root: None}, {root}
    for v in order:
        for w in sorted(adj[v]):
            if w not in seen: seen.add(w); parent[w] = v; order.append(w)
    D = {v: set(range(d)) for v in range(n)}
    for c in reversed(order[1:]):
        p = parent[c]
        D[p] = {a for a in D[p] if any(cons[(p, c)](a, b) for b in D[c])}
        if not D[p]: return None
    val = {root: min(D[root])}
    for c in order[1:]:
        ch = [b for b in D[c] if cons[(parent[c], c)](val[parent[c]], b)]
        if not ch: return None
        val[c] = min(ch)
    return tuple(val[v] for v in range(n))


def _is_forest(vs, edges):
    vs = set(vs); par = {v: v for v in vs}
    def f(v):
        while par[v] != v: v = par[v]
        return v
    for a, b in edges:
        if a in vs and b in vs:
            ra, rb = f(a), f(b)
            if ra == rb: return False
            par[ra] = rb
    return True


def _min_cutset(n, edges):
    for c in range(n + 1):
        for S in itertools.combinations(range(n), c):
            if _is_forest(set(range(n)) - set(S), edges): return c


# ---------------- logic helpers ----------------
def _is_var(t): return isinstance(t, str) and t[:1].islower()


def _walk(t, s):
    while _is_var(t) and t in s: t = s[t]
    return t


def _occurs(v, t, s):
    t = _walk(t, s)
    if t == v: return True
    return isinstance(t, tuple) and any(_occurs(v, a, s) for a in t[1:])


def _unify(a, b, s):
    if s is None: return None
    a, b = _walk(a, s), _walk(b, s)
    if a == b: return s
    if _is_var(a): return None if _occurs(a, b, s) else {**s, a: b}
    if _is_var(b): return None if _occurs(b, a, s) else {**s, b: a}
    if isinstance(a, tuple) and isinstance(b, tuple) and a[0] == b[0] and len(a) == len(b):
        for x, y in zip(a[1:], b[1:]): s = _unify(x, y, s)
        return s
    return None


# ---------------- game tree helper ----------------
def _ab(node, alpha, beta, ismax, seen):
    """node = ('leaf', name, v) or (name, [children]); prune on v >= beta (MAX) / v <= alpha (MIN)"""
    if node[0] == 'leaf': seen.add(node[1]); return node[2]
    seen.add(node[0]); v = -math.inf if ismax else math.inf
    for ch in node[1]:
        w = _ab(ch, alpha, beta, not ismax, seen)
        if ismax:
            v = max(v, w); alpha = max(alpha, v)
            if v >= beta: return v
        else:
            v = min(v, w); beta = min(beta, v)
            if v <= alpha: return v
    return v


def _mm(node, ismax):
    if node[0] == 'leaf': return node[2]
    vals = [_mm(c, not ismax) for c in node[1]]
    return max(vals) if ismax else min(vals)


def ai_new_checks():
    errs = []
    def ok(cond, msg):
        if not cond: errs.append('solver ai: ' + msg)
    rng = random.Random(1406)

    # ---- A4: AC-3 revises each arc at most d times (1400 Q73) ----
    worst = 0
    for _ in range(400):
        n, d = rng.randrange(3, 7), rng.randrange(2, 5)
        edges = [e for e in itertools.combinations(range(n), 2) if rng.random() < 0.6]
        cons = _rand_csp(rng, n, d, edges, rng.choice((0.4, 0.6, 0.8)))
        if not cons: continue
        okk, D, cnt = _ac3_counts({v: range(d) for v in range(n)}, cons)
        m = max(cnt.values()); worst = max(worst, m - d)
        ok(m <= d, '1400 Q73 an arc revised %d > d=%d times' % (m, d))
        sols = _brute(n, d, cons)
        ok(all(all(s[v] in D[v] for v in range(n)) for s in sols) or not okk, 'A4 review: AC-3 removed a value of a solution')
    ok(worst == 0, '1400 Q73 bound d never reached')
    # three variables, pairwise different, domain {1,2}: arc consistent but no solution
    ne = lambda a, b: a != b
    tri = {(x, y): ne for x in range(3) for y in range(3) if x != y}
    okk, D, _ = _ac3_counts({v: range(2) for v in range(3)}, tri)
    ok(okk and all(len(D[v]) == 2 for v in range(3)) and not _brute(3, 2, tri), 'A4 review: triangle with 2 colours')
    # review: X in {1,2}, Y in {1}, X != Y and no third variable -> path consistent (vacuously) but arc X->Y fails for X=1
    ok(not all(any(a != b for b in (1,)) for a in (1, 2)), 'A4 review: path vs arc consistency example')
    # ---- A4: tree CSP algorithm = brute force; one cycle -> cutset 1; K_n -> n-2 (1400 Q77, 1405 Q74) ----
    for _ in range(300):
        n, d = rng.randrange(2, 7), rng.randrange(2, 4)
        edges = [(rng.randrange(i), i) for i in range(1, n)]
        adj = collections.defaultdict(set)
        for a, b in edges: adj[a].add(b); adj[b].add(a)
        cons = _rand_csp(rng, n, d, edges, 0.5)
        sol = _tree_solve(n, d, cons, adj); sols = _brute(n, d, cons)
        ok((sol is None) == (not sols) and (sol is None or sol in sols), 'A4 tree algorithm disagrees with brute force')
    for n in range(3, 7):
        ok(_min_cutset(n, list(itertools.combinations(range(n), 2))) == n - 2, 'A4 K_%d cutset != n-2' % n)
    for _ in range(200):
        n = rng.randrange(3, 9)
        edges = [(rng.randrange(i), i) for i in range(1, n)]
        a, b = rng.sample(range(n), 2)
        if (min(a, b), max(a, b)) in {(min(x), max(x)) for x in [(u, v) for u, v in edges]}: continue
        edges.append((a, b))
        ok(_min_cutset(n, edges) == 1, 'A4 unicyclic graph cutset != 1')
        ok(any(_is_forest(set(range(n)) - {v}, edges) for v in range(n)), 'A4 one vertex does not break the cycle')
    # two components: one may be K_n, so the cutset (and time) is not bounded
    k4 = list(itertools.combinations(range(4), 2)); comp2 = k4 + [(4, 5)]
    ok(_min_cutset(6, comp2) == 2, 'A4 two components cutset')

    # ---- A6: random restart expected steps (1400 Q78, book 8-queens ~22) ----
    p = 0.25
    E = sum((1 - p) ** (k - 1) * p * (7 + (k - 1) * 9) for k in range(1, 400))
    ok(abs(E - 34) < 1e-9 and 7 + F(3, 1) * 9 == 34, '1400 Q78 expected steps %f' % E)
    ok(round(4 + 0.86 / 0.14 * 3) == 22, 'A6 review 8-queens 22 steps')
    sim = random.Random(78); tot = 0
    for _ in range(20000):
        s = 0
        while sim.random() >= 0.25: s += 9
        tot += s + 7
    ok(abs(tot / 20000 - 34) < 0.6, '1400 Q78 simulation %f' % (tot / 20000))
    # ---- A6: K-beam is not K independent hill climbs and may collapse to one optimum (1401 Q74) ----
    def hc(f, s):
        while True:
            nb_ = [t for t in (s - 1, s + 1) if 0 <= t < len(f)]
            b = max(nb_, key=lambda t: f[t])
            if f[b] <= f[s]: return s
            s = b
    def beam(f, starts):
        cur = list(starts)
        for _ in range(50):
            succ = [t for s in cur for t in (s - 1, s + 1) if 0 <= t < len(f)]
            if max(f[t] for t in succ) <= max(f[s] for s in cur): return cur
            cur = sorted(succ, key=lambda t: -f[t])[:len(cur)]
        return cur
    found_a = found_b = False
    for _ in range(3000):
        f = [rng.randrange(20) for _ in range(9)]
        st = rng.sample(range(9), 2)
        bres, hres = beam(f, st), [hc(f, s) for s in st]
        if len(set(bres)) == 1 and len(set(hres)) == 2: found_a = True
        if sorted(bres) != sorted(hres): found_b = True
        if found_a and found_b: break
    ok(found_a and found_b, '1401 Q74 no counterexample landscape found')

    # ---- A5: Gibbs on the chain A->B->C->D (1401 Q77) and the review example ----
    pA0 = F(1, 2); pB0 = {0: F(8, 10), 1: F(1, 10)}; pC0 = {1: F(1, 10), 0: F(8, 10)}; pD0 = {1: F(1, 10), 0: F(8, 10)}
    def j(a, b, c, dd):
        pa = pA0 if a == 0 else 1 - pA0; pb = pB0[a] if b == 0 else 1 - pB0[a]
        pc = pC0[b] if c == 0 else 1 - pC0[b]; pd = pD0[c] if dd == 0 else 1 - pD0[c]
        return pa * pb * pc * pd
    ok(j(0, 1, 0, 0) / (j(0, 1, 0, 0) + j(0, 1, 1, 0)) == F(8, 17), '1401 Q77 != 8/17')
    ok(j(1, 1, 0, 0) / (j(1, 1, 0, 0) + j(1, 1, 1, 0)) == F(8, 17), '1401 Q77 A should not matter')
    ok(F(6, 10) * F(5, 10) / (F(6, 10) * F(5, 10) + F(4, 10) * F(8, 10)) == F(15, 31), 'A5 review Gibbs 15/31')
    # ---- A5: naive Bayes with an unseen word (1401 Q78) ----
    tr = {1: ['a b a', 'b b'], 2: ['a c', 'c b c']}
    def score(cl, doc):
        words = ' '.join(tr[cl]).split(); cnt = collections.Counter(words)
        pr = F(len(tr[cl]), sum(len(v) for v in tr.values()))
        for w in doc.split(): pr *= F(cnt[w], len(words))
        return pr
    ok(score(1, 'a c') == 0 and score(2, 'a c') > 0, '1401 Q78 naive Bayes zero count')
    # ---- A5: unification of the 1399 pairs (review) ----
    pairs = [(('P', ('F', 'y'), 'y', 'x'), ('P', 'x', ('F', 'A'), ('F', 'v'))),
             (('Q', ('G', 'w'), ('H', 'w', ('I', 'x', 'u'))), ('Q', ('G', 'v'), ('H', 'u', 'v'))),
             (('R', 'x', ('J', 'u', 'x')), ('R', ('J', 'y', 'A'), ('J', 'z', ('J', 'B', 'z'))))]
    ok([_unify(a, b, {}) is not None for a, b in pairs] == [True, False, True], 'A5 review unification pairs')
    s3 = _unify(*pairs[2], {})
    ok(s3 is not None and _walk('y', s3) == 'B' and _walk('z', s3) == 'A', 'A5 review pair 3 substitution')
    # ---- A5: resolution of Horn / definite clauses ----
    lits = ['P', 'Q', 'R', '-P', '-Q', '-R']
    clauses = [frozenset(c) for k in (1, 2, 3) for c in itertools.combinations(lits, k)
               if not any(l in c and '-' + l in c for l in 'PQR')]
    pos = lambda c: sum(1 for l in c if not l.startswith('-'))
    hh = dd = dh_def = True; dh_goal = False
    for c1 in clauses:
        for c2 in clauses:
            comp = [l for l in c1 if (l[1:] if l.startswith('-') else '-' + l) in c2]
            if len(comp) != 1: continue
            l = comp[0]; nl = l[1:] if l.startswith('-') else '-' + l
            r = (c1 - {l}) | (c2 - {nl})
            if any(x in r and '-' + x in r for x in 'PQR') or not r: continue
            if pos(c1) <= 1 and pos(c2) <= 1 and pos(r) > 1: hh = False
            if pos(c1) == 1 and pos(c2) == 1 and pos(r) != 1: dd = False
            if pos(c1) == 1 and pos(c2) <= 1 and pos(r) == 0: dh_goal = True
            ok(pos(r) <= pos(c1) + pos(c2) - 1, 'A5 positive literal count')
    ok(hh and dd and dh_goal, 'A5 Horn/definite resolution facts')

    # ---- A2: combinations of consistent heuristics; constant h consistent but not admissible ----
    sum_bad = False
    for _ in range(300):
        n = rng.randrange(3, 7)
        E_ = [(a, b, rng.randrange(1, 6)) for a in range(n) for b in range(n) if a != b and rng.random() < 0.5]
        dist = {n - 1: 0}
        for _k in range(n):
            for a, b, w in E_:
                if b in dist and dist[b] + w < dist.get(a, math.inf): dist[a] = dist[b] + w
        cons_ = lambda h: all(h[a] <= w + h[b] for a, b, w in E_)
        hs = []
        for _k in range(40):
            h = {v: (rng.randrange(0, int(dist[v]) + 1) if v in dist else rng.randrange(0, 8)) for v in range(n)}; h[n - 1] = 0
            if cons_(h): hs.append(h)
        for h1, h2 in itertools.combinations(hs[:6], 2):
            for a in (F(0), F(1, 3), F(1, 2), F(1)):
                ok(cons_({v: max(h1[v], h2[v]) for v in h1}) and cons_({v: min(h1[v], h2[v]) for v in h1})
                   and cons_({v: a * h1[v] + (1 - a) * h2[v] for v in h1}) and cons_({v: a * h1[v] for v in h1}), 'A2 combination not consistent')
            if not cons_({v: h1[v] + h2[v] for v in h1}): sum_bad = True
        hc5 = {v: 5 for v in range(n)}
        ok(cons_(hc5), 'A2 constant h not consistent')
    ok(sum_bad, 'A2 no example where h1+h2 breaks consistency')

    # ---- A3: values with pruning are bounds; root exact; review leaf-range example ----
    def rtree(depth, name='r'):
        if depth == 0: return ('leaf', name, rng.randrange(-9, 10))
        return (name, [rtree(depth - 1, name + str(i)) for i in range(rng.randrange(2, 4))])
    for _ in range(400):
        t = rtree(rng.randrange(1, 5)); ismax = rng.random() < 0.5
        al, be = sorted(rng.sample(range(-10, 11), 2))
        v = _ab(t, al, be, ismax, set()); m = _mm(t, ismax)
        ok((v <= al and m <= v) or (v >= be and m >= v) or (al < v < be and m == v), 'A3 fail-soft value is not a bound')
    for _ in range(300):
        t = rtree(rng.randrange(2, 5))
        ok(_ab(t, -math.inf, math.inf, True, set()) == _mm(t, True), 'A3 root value changed by pruning')
    # a MAX node at depth 3 can return less than its minimax value (1402 Q68 idea)
    L = lambda n, v: ('leaf', n, v)
    t = ('R', [L('a', 5), ('m', [L('d', 7), ('x', [L('b', 8), L('c', 9)])])])
    seen = set(); _ab(t, -math.inf, math.inf, True, seen); xs = ('x', [L('b', 8), L('c', 9)])
    ok('c' not in seen and _ab(xs, 5, 7, True, set()) == 8 and _mm(xs, True) == 9 and _ab(t, -math.inf, math.inf, True, set()) == _mm(t, True),
       'A3 depth-3 MAX node: pruned value 8 < true 9, root unchanged')
    def ex(y, z):
        tr_ = ('R', [('m1', [L('p', 3), L('y', y)]), ('m2', [L('z', z), L('x', 7)])])
        s = set(); _ab(tr_, -math.inf, math.inf, True, s); return 'x' not in s
    ys = [y for y in range(-5, 15) if ex(y, 2)]
    ok(min(ys) == 2 and max(ys) == 14 and all(ex(y, 2) for y in range(2, 15)), 'A3 review leaf-range example %s' % ys)
    errs += _a7_checks()
    return errs


# ---------------- A7: the worked numbers in the ML and agents review ----------------
def _lrta(H, start, goal, adj):
    """LRTA* with known neighbours and unit costs (as in the book figure): move to argmin 1+H(s'), set H(s) to that min"""
    H = dict(H); s = start; path = [s]
    while s != goal and len(path) < 10 ** 5:
        best = min(adj[s], key=lambda t: (1 + H[t], t))
        H[s] = 1 + H[best]; s = best; path.append(s)
    return path, H


def _a7_checks():
    errs = []
    def ok(cond, msg):
        if not cond: errs.append('solver ai: ' + msg)
    rng = random.Random(75)
    # entropy and the Patrons gain
    B = lambda q: -(q * math.log2(q) + (1 - q) * math.log2(1 - q))
    ok(round(B(1 / 3), 3) == 0.918 and round(1 - 0.5 * B(1 / 3), 3) == 0.541 and B(0.5) == 1, 'A7 review entropy / Patrons gain')
    # MDP: 2x3 grid, goal G bottom-right, entering G +10, other moves -1, walls keep the agent, gamma 0.9
    cells = {(r, c) for r in range(2) for c in range(3)}; G = (1, 2)
    mv = {'U': (-1, 0), 'D': (1, 0), 'L': (0, -1), 'R': (0, 1)}
    def stp(s, a):
        t = (s[0] + mv[a][0], s[1] + mv[a][1])
        if t not in cells: t = s
        return t, (10 if t == G else -1)
    g = F(9, 10); V = {s: F(0) for s in cells}; hist = [V]
    for _ in range(6):
        V = {s: F(0) if s == G else max(r + g * V[t] for t, r in (stp(s, a) for a in mv)) for s in cells}; hist.append(V)
    nm = {(0, 0): 1, (0, 1): 2, (0, 2): 3, (1, 0): 4, (1, 1): 5}
    row = lambda h: tuple(h[s] for s in sorted(nm, key=nm.get))
    ok([row(h) for h in hist[:5]] == [(0,) * 5, (-1, -1, 10, -1, 10), (F(-19, 10), 8, 10, 8, 10), (F(31, 5), 8, 10, 8, 10), (F(31, 5), 8, 10, 8, 10)]
       and hist[3] == hist[6], 'A7 review value iteration table')
    Q = lambda s, a: (lambda t, r: r + g * V[t])(*stp(s, a))
    ok(Q((0, 1), 'L') == F(458, 100) and Q((0, 0), 'U') == F(458, 100) and Q((0, 2), 'D') == 10 and -1 + g * F(31, 5) == F(458, 100),
       'A7 review Q values')
    # naive Bayes example with and without Laplace smoothing
    tr = {'sport': ['goal ball', 'ball play'], 'pol': ['vote party', 'party ball']}
    voc = {w for v in tr.values() for d_ in v for w in d_.split()}
    def nb(c, doc, lap):
        w = ' '.join(tr[c]).split(); cnt = collections.Counter(w); p = F(1, 2)
        for x in doc.split(): p *= F(cnt[x] + lap, len(w) + lap * len(voc))
        return p
    ok(nb('sport', 'ball party', 0) == 0 and nb('pol', 'ball party', 0) == F(1, 16), 'A7 review naive Bayes without smoothing')
    a_, b_ = nb('sport', 'ball party', 1), nb('pol', 'ball party', 1)
    ok(len(voc) == 5 and a_ == F(1, 54) and b_ == F(1, 27) and b_ / (a_ + b_) == F(2, 3), 'A7 review naive Bayes Laplace')
    # LRTA* trace on the line s1..s5
    path, H = _lrta({1: 1, 2: 1, 3: 2, 4: 1, 5: 0}, 2, 5, {1: [2], 2: [1, 3], 3: [2, 4], 4: [3, 5], 5: [4]})
    ok(path == [2, 1, 2, 3, 4, 5] and H == {1: 3, 2: 3, 3: 2, 4: 1, 5: 0}, 'A7 review LRTA* trace %s %s' % (path, H))
    # LRTA* steps stay within n^2 on small safely explorable graphs (sanity check of the O(n^2) bound, not a proof)
    worst = 0
    for _ in range(600):
        n = rng.randrange(3, 10)
        edges = {(i, rng.randrange(i)) for i in range(1, n)} | {(b, a) for a, b in itertools.combinations(range(n), 2) if rng.random() < 0.25}
        adj = collections.defaultdict(list)
        for a, b in edges: adj[a].append(b); adj[b].append(a)
        dist = {0: 0}; q = [0]
        for v in q:
            for w in adj[v]:
                if w not in dist: dist[w] = dist[v] + 1; q.append(w)
        H0 = {v: rng.randint(0, dist[v]) for v in range(n)}
        for st in range(1, n):
            p, _ = _lrta(H0, st, 0, adj); worst = max(worst, (len(p) - 1) / n ** 2)
    ok(0 < worst <= 1, 'A7 LRTA* used more than n^2 steps (%f)' % worst)
    return errs
