"""Re-solving checks for the DS patterns D7-D11 (hashing, DP, BST, divide and conquer, lower bounds) and the
cheat sheet format check. Imported by verify.py; everything here is brute force on small inputs."""
import bisect, collections, heapq, itertools, math, os, random, re
from functools import lru_cache


def _tree_hunt(n, edges):
    """fewest queries that always find a hidden vertex of a tree, when a query names the vertex or the side it lies on"""
    adj = {i: set() for i in range(n)}
    for a, b in edges: adj[a].add(b); adj[b].add(a)
    @lru_cache(None)
    def f(S):
        if len(S) == 1: return 0
        best = n
        for v in S:
            rest, worst = set(S) - {v}, 0
            while rest:
                x = rest.pop(); comp, st = {x}, [x]
                while st:
                    for z in adj[st.pop()]:
                        if z in rest: rest.discard(z); comp.add(z); st.append(z)
                worst = max(worst, f(frozenset(comp)))
            best = min(best, 1 + worst)
        return best
    return f(frozenset(range(n)))


def _lis(a):
    t = []
    for x in a:
        i = bisect.bisect_left(t, x)
        if i == len(t): t.append(x)
        else: t[i] = x
    return len(t)


def _lcs(x, y):
    c = [[0] * (len(y) + 1) for _ in range(len(x) + 1)]
    for i in range(1, len(x) + 1):
        for j in range(1, len(y) + 1):
            c[i][j] = c[i - 1][j - 1] + 1 if x[i - 1] == y[j - 1] else max(c[i - 1][j], c[i][j - 1])
    return c[len(x)][len(y)]


def _lin_table(order, h, m):
    t = [None] * m
    for k in order:
        i = h(k)
        while t[i] is not None: i = (i + 1) % m
        t[i] = k
    return t


def ds_new_checks():
    errs = []
    def ok(cond, msg):
        if not cond: errs.append('solver ds: ' + msg)
    rng = random.Random(1406)

    # ---- D7 hashing ----
    def univ2(n):  # two functions {1..n} -> {0,1}; every pair collides under at most one of them
        fs = list(itertools.product((0, 1), repeat=n))
        return any(all(not (h1[u] == h1[v] and h2[u] == h2[v]) for u in range(n) for v in range(u + 1, n)) for h1 in fs for h2 in fs)
    ok(univ2(4) and not univ2(5), '1400 Q61 largest n is not 4')
    def two_sum(a, K):
        b = sorted(a); i, j = 0, len(b) - 1
        while i < j:
            s = b[i] + b[j]
            if s == K: return True
            i, j = (i + 1, j) if s < K else (i, j - 1)
        return False
    def three_sum(a):
        b = sorted(a)
        for i in range(len(b)):
            l, r = i + 1, len(b) - 1
            while l < r:
                s = b[i] + b[l] + b[r]
                if s == 0: return True
                l, r = (l + 1, r) if s < 0 else (l, r - 1)
        return False
    for _ in range(300):
        a = rng.sample(range(-30, 30), rng.randrange(2, 9)); K = rng.randrange(-40, 40)
        ok(two_sum(a, K) == any(x + y == K for x, y in itertools.combinations(a, 2)), '1402 Q65 two pointers')
        ok(three_sum(a) == any(sum(t) == 0 for t in itertools.combinations(a, 3)), '1401 Q68 3-sum in O(n^2)')
    ok(sum(_lin_table(p, lambda k: k * k % 7, 7) == [0, 6, 4, 3, 1, 5, 2] for p in itertools.permutations(range(7))) == 21,
       'D7 review: 1398 linear probing orders != 21')
    chains = {m: max(collections.Counter(i * i % m for i in range(1, 101)).values()) for m in (7, 9, 11, 12)}
    ok(chains == {7: 29, 9: 33, 11: 19, 12: 34}, 'D7 review: square keys chains %s' % chains)
    ok(_lin_table([12, 7, 22, 3, 18], lambda k: k % 5, 5) == [3, 18, 12, 7, 22], 'D7 figure: linear probing table')
    for a, uu, us, lu, ls in ((0.5, 2, 1.386, 2.5, 1.5), (0.9, 10, 2.558, 50.5, 5.5)):
        ok(abs(1 / (1 - a) - uu) < 1e-9 and abs(math.log(1 / (1 - a)) / a - us) < 1e-3 and abs(0.5 * (1 + 1 / (1 - a) ** 2) - lu) < 1e-9
           and abs(0.5 * (1 + 1 / (1 - a)) - ls) < 1e-9, 'D7 probe table at alpha=%s' % a)
    ok(23 * 22 == 506, 'D7 universal family size p(p-1)')

    # ---- D8 dynamic programming ----
    def robber(a):
        p2 = p1 = 0
        for x in a: p2, p1 = p1, max(p1, p2 + x)
        return p1
    for _ in range(200):
        a = [rng.randrange(0, 20) for _ in range(rng.randrange(1, 10))]
        brute = max(sum(a[i] for i in range(len(a)) if m >> i & 1) for m in range(1 << len(a)) if not m & (m >> 1))
        ok(robber(a) == brute, '1404 Q61 recurrence')
    ok(robber([2, 7, 9, 3, 1]) == 12, 'D8 example 12')
    for _ in range(100):
        n = rng.randrange(1, 9); x = rng.sample(range(1, n + 1), n); y = rng.sample(range(1, n + 1), n)
        pos = {v: i for i, v in enumerate(y)}
        ok(_lcs(x, y) == _lis([pos[v] for v in x]), '1400 Q72 LCS of permutations = LIS')
    fib = [0, 1]
    for _ in range(30): fib.append(fib[-1] + fib[-2])
    @lru_cache(None)
    def calls(n): return 1 if n < 2 else 1 + calls(n - 1) + calls(n - 2)
    ok(all(calls(n) == 2 * fib[n + 1] - 1 for n in range(25)), '1403 Q63 naive Fibonacci calls')
    ok(_lcs('ABCB', 'BDCB') == 3, 'D8 figure LCS')
    def ed(s, t):
        d = [[i + j if i * j == 0 else 0 for j in range(len(t) + 1)] for i in range(len(s) + 1)]
        for i in range(1, len(s) + 1):
            for j in range(1, len(t) + 1):
                d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (s[i - 1] != t[j - 1]))
        return d[-1][-1]
    ok(ed('kitten', 'sitting') == 3, 'D8 edit distance example')
    ok((10 * 30 * 5 + 10 * 5 * 60, 30 * 5 * 60 + 10 * 30 * 60) == (4500, 27000), 'D8 matrix chain example')
    K = [0] * 6
    for w, v in ((2, 3), (3, 4), (4, 5), (5, 6)):
        for c in range(5, w - 1, -1): K[c] = max(K[c], K[c - w] + v)
    ok(K[5] == 7, 'D8 knapsack example')
    for s in ('abca', 'character', 'abcba', 'abcde'):  # deletions only: n - LCS(A, reverse A)
        best = min(len(s) - r for r in range(len(s) + 1) for q in itertools.combinations(s, r) if list(q) == list(q)[::-1])
        ok(len(s) - _lcs(s, s[::-1]) == best, 'D8 palindrome by deletions (%s)' % s)

    # ---- D9 BST and basic structures ----
    def height(t): return -1 if t is None else 1 + max(height(t[0]), height(t[2]))
    def rots(t):
        if t is None: return
        L, k, R = t
        if L is not None: yield (L[0], L[1], (L[2], k, R))
        if R is not None: yield ((L, k, R[0]), R[1], R[2])
        for x in rots(L): yield (x, k, R)
        for x in rots(R): yield (L, k, x)
    def min_rot(n, H):
        t = None
        for k in range(n, 0, -1): t = (None, k, t)
        dist, q, i = {t: 0}, [t], 0
        while i < len(q):
            t = q[i]; i += 1
            if height(t) <= H: return dist[t]
            for u in rots(t):
                if u not in dist: dist[u] = dist[t] + 1; q.append(u)
    ok(min_rot(10, 3) == 6, '1400 Q62 rotations != 6')
    cat = [1]
    for n in range(1, 9): cat.append(cat[-1] * 2 * (2 * n - 1) // (n + 1))
    ok(cat == [1, 1, 2, 5, 14, 42, 132, 429, 1430], 'D9 Catalan numbers')
    def stack_out(n):
        res = set()
        def go(nx, st, out):
            if len(out) == n: res.add(tuple(out)); return
            if nx <= n: go(nx + 1, st + [nx], out)
            if st: go(nx, st[:-1], out + [st[-1]])
        go(1, [], []); return res
    s3 = stack_out(3)
    ok(len(stack_out(5)) == 42 and (3, 1, 2) not in s3 and (2, 3, 1) in s3, 'D9 stack permutations')
    N = [1, 2]
    for _ in range(5): N.append(N[-1] + N[-2] + 1)
    ok(N == [1, 2, 4, 7, 12, 20, 33], 'D9 AVL minimum nodes')
    def orders(keys):
        ch = {}
        root = keys[0]; ch[root] = [None, None]
        for k in keys[1:]:
            c = root
            while True:
                s = 0 if k < c else 1
                if ch[c][s] is None: ch[c][s] = k; ch[k] = [None, None]; break
                c = ch[c][s]
        def pre(c): return [] if c is None else [c] + pre(ch[c][0]) + pre(ch[c][1])
        def ino(c): return [] if c is None else ino(ch[c][0]) + [c] + ino(ch[c][1])
        def post(c): return [] if c is None else post(ch[c][0]) + post(ch[c][1]) + [c]
        return ino(root), pre(root), post(root)
    ok(orders([50, 30, 70, 20, 40, 60, 80, 35]) == ([20, 30, 35, 40, 50, 60, 70, 80], [50, 30, 20, 40, 35, 70, 60, 80],
                                                   [20, 35, 40, 30, 60, 80, 70, 50]), 'D9 figure traversals')
    for n in (4, 8, 16, 100):  # 1404 Q67: options 3 and 4 end on node 3n/4 (nodes 1..n)
        lead, back = n // 4, 0
        while lead < n: lead += 1; back += 1
        slow, fast = 1, 1
        while fast + 2 <= n: slow += 1; fast += 2      # slow ends at n/2
        s2, f2 = slow, slow
        while f2 + 2 <= n: s2 += 1; f2 += 2           # again on the second half
        ok(back == 3 * n // 4 and s2 == 3 * n // 4, '1404 Q67 two-pointer options at n=%d gave %d and %d' % (n, back, s2))

    # ---- D10 divide and conquer ----
    for n, k in ((120, 6), (1000, 10), (64, 8)):
        ok(sum(i * n // k for i in range(2, k + 1)) * 2 * k == n * (k + 2) * (k - 1), '1405 Q56 sequential merge cost')
    def rot_min(a):  # rotated ascending array, binary search on the break point
        lo, hi, probes = 0, len(a) - 1, 0
        while lo < hi:
            mid = (lo + hi) // 2; probes += 1
            if a[mid] > a[hi]: lo = mid + 1
            else: hi = mid
        return a[lo], probes
    for _ in range(300):
        n = rng.randrange(1, 40); b = sorted(rng.sample(range(1000), n)); r = rng.randrange(n)
        m, pr = rot_min(b[r:] + b[:r])
        ok(m == b[0] and pr <= math.ceil(math.log2(n)) + 1 if n > 1 else m == b[0], '1405 Q57 rotated min by binary search')
    ok(rot_min([50, 40, 30, 20, 10, 80, 70, 60][::-1])[0] == 10, '1405 Q57 example (descending, read backwards)')
    ok(math.log2(16) == 4, '1405 Q63 halvings')
    ok(2.72 < math.log(20, 3) < 2.73 and round(math.log(8, 2), 9) == 3, '1402 Q64 master exponents')
    ok(sum(3 ** i for i in range(5)) == 121 and 3 ** 4 == 81 and sum(3 ** i for i in range(3)) == 13, 'D10 Karatsuba call counts')
    ok(abs(math.log2(3) - 1.585) < 1e-3 and abs(math.log2(7) - 2.807) < 1e-3, 'D10 exponents')
    def maxmin(n): return 1 if n == 2 else 2 * maxmin(n // 2) + 2
    ok(all(maxmin(2 ** k) == 3 * 2 ** k // 2 - 2 for k in range(1, 12)), 'D10 max and min together')

    # ---- D11 lower bounds and hard problems ----
    ok([math.ceil(math.log2(math.factorial(n))) for n in range(3, 9)] == [3, 5, 7, 10, 13, 16], 'D11 sorting lower bounds')
    ok(3 ** 3 >= 24 > 3 ** 2, 'D11 twelve coins')
    ok(_tree_hunt(10, [(i, i + 1) for i in range(9)]) == 3 and _tree_hunt(10, [(0, i) for i in range(1, 10)]) == 1, '1400 Q68 path and star')
    worst = 0
    for _ in range(150):  # random labelled trees (Pruefer codes)
        pr = [rng.randrange(10) for _ in range(8)]; deg = [1] * 10; E = []
        for x in pr: deg[x] += 1
        for x in pr:
            leaf = min(i for i in range(10) if deg[i] == 1); E.append((leaf, x)); deg[leaf] -= 1; deg[x] -= 1
        E.append(tuple(i for i in range(10) if deg[i] == 1)); worst = max(worst, _tree_hunt(10, E))
    ok(worst <= 3, '1400 Q68 a 10-vertex tree needed %d queries' % worst)
    for _ in range(200):  # n prefix queries (1, i) find the best interval
        a = [rng.randrange(-9, 10) for _ in range(rng.randrange(1, 9))]
        P = [sum(a[:i]) for i in range(len(a) + 1)]
        ok(max(P[j] - P[i] for i in range(len(a)) for j in range(i + 1, len(a) + 1)) ==
           max(sum(a[i:j]) for i in range(len(a)) for j in range(i + 1, len(a) + 1)), '1400 Q71 prefix queries')
    def lower_hull(pts):
        def cross(o, a, b): return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
        h = []
        for p in sorted(set(pts)):
            while len(h) >= 2 and cross(h[-2], h[-1], p) <= 0: h.pop()
            h.append(p)
        return h
    for _ in range(50):
        xs = rng.sample(range(-200, 200), 12)
        ok([p[0] for p in lower_hull([(x, x * x) for x in xs])] == sorted(xs), '1402 Q56 parabola reduction')
    for _ in range(200):  # 1404 Q59: the fractional (ratio-greedy) bound never falls below the optimum
        items = [(rng.randrange(1, 30), rng.randrange(1, 10)) for _ in range(rng.randrange(2, 8))]; T = rng.randrange(5, 25)
        opt = max(sum(p for p, d in c) for r in range(len(items) + 1) for c in itertools.combinations(items, r) if sum(d for p, d in c) <= T)
        cap, frac = T, 0.0
        for p, d in sorted(items, key=lambda x: -x[0] / x[1]):
            take = min(1.0, cap / d); frac += take * p; cap -= take * d
            if cap <= 0: break
        ok(frac >= opt - 1e-9, '1404 Q59 fractional bound below the optimum')
    ok(max(p for p, d in ((10, 2), (10, 2), (10, 2))) < 30, '1404 Q59 best single profit is not an upper bound (3 items fit in T=6)')
    errs += ['solver ds: ' + e for e in ds_freq_checks()]
    errs += ['solver ds: ' + e for e in ds_heap_bst_np_checks()]
    return errs


# ---------------- round 2: frequent topics D2 D4 D5 D6 D8 (questions added 2026-12-01) ----------------
def _dijkstra(n, adj, s):
    """textbook Dijkstra with a binary heap; a closed vertex is never changed again"""
    d, done, pq = [math.inf] * n, [False] * n, [(0, s)]
    d[s] = 0
    while pq:
        x, u = heapq.heappop(pq)
        if done[u] or x > d[u]: continue
        done[u] = True
        for v, w in adj[u]:
            if not done[v] and d[u] + w < d[v]: d[v] = d[u] + w; heapq.heappush(pq, (d[v], v))
    return d


def _simple_paths_best(n, adj, s):
    best = [math.inf] * n
    def go(u, dist, seen):
        best[u] = min(best[u], dist)
        for v, w in adj[u]:
            if v not in seen: go(v, dist + w, seen | {v})
    go(s, 0, {s}); return best


def _huff_depths(freqs):
    """depths (code lengths) of a Huffman tree, ties broken by insertion order"""
    h = [(f, i, (i,)) for i, f in enumerate(freqs)]; heapq.heapify(h); depth = [0] * len(freqs); c = len(freqs)
    while len(h) > 1:
        f1, _, a = heapq.heappop(h); f2, _, b = heapq.heappop(h)
        for x in a + b: depth[x] += 1
        heapq.heappush(h, (f1 + f2, c, a + b)); c += 1
    return depth


def _shear_phases(M, cap=20):
    def snake_ok(M):
        s = [x for i, row in enumerate(M) for x in (row if i % 2 == 0 else row[::-1])]
        return s == sorted(s)
    k = 0
    while not snake_ok(M):
        M = [sorted(r) if i % 2 == 0 else sorted(r, reverse=True) for i, r in enumerate(M)]
        cols = [sorted(M[i][j] for i in range(len(M))) for j in range(len(M[0]))]
        M = [[cols[j][i] for j in range(len(M[0]))] for i in range(len(M))]
        k += 1
        if k > cap: return None
    return k


def ds_freq_checks():
    errs = []
    def ok(cond, msg):
        if not cond: errs.append(msg)
    rng = random.Random(14061)

    # ---- D4 sorting and searching ----
    worst = {r: max(_shear_phases([list(b[i * r:(i + 1) * r]) for i in range(r)]) for b in itertools.product((0, 1), repeat=r * r)) for r in (2, 4)}
    ok(worst == {2: 2, 4: 3}, '1400 Q64 shearsort worst phases %s' % worst)
    ok(max(_shear_phases([[rng.randrange(2) for _ in range(8)] for _ in range(8)]) for _ in range(150)) <= 4 and math.log2(64) + 1 == 7,
       '1400 Q64 8x8 needs more than log r + 1 phases')
    def union_inter(A, B, C):
        B = B[::-1]; U, i, j = [], 0, 0
        while i < len(A) or j < len(B):
            if j == len(B) or (i < len(A) and A[i] < B[j]): U.append(A[i]); i += 1
            elif i == len(A) or B[j] < A[i]: U.append(B[j]); j += 1
            else: U.append(A[i]); i += 1; j += 1
        D, i, j = [], 0, 0
        while i < len(U) and j < len(C):
            if U[i] == C[j]: D.append(U[i]); i += 1; j += 1
            elif U[i] < C[j]: i += 1
            else: j += 1
        return D
    for _ in range(300):
        A, B, C = (sorted(rng.sample(range(30), rng.randrange(0, 10))) for _ in range(3))
        ok(union_inter(A, B[::-1], C) == sorted((set(A) | set(B)) & set(C)), '1401 Q65 two-pointer union and intersection')
    from fractions import Fraction as F
    for n in range(2, 60, 2):
        e = sum(F(i, 2 * n) for i in range(1, n // 2 + 1)) + sum(F(3 * i, 2 * n) for i in range(n // 2 + 1, n + 1))
        ok(e == F(5 * n, 8) + F(1, 2), '1401 Q69 average linear search at n=%d' % n)
    def mway(a, m, cnt):
        if len(a) <= 1: return a
        k = -(-len(a) // m); parts = [mway(a[i:i + k], m, cnt) for i in range(0, len(a), k)]
        out, idx = [], [0] * len(parts)
        while True:
            live = [p for p in range(len(parts)) if idx[p] < len(parts[p])]
            if not live: return out
            cnt[0] += len(live) - 1
            b = min(live, key=lambda p: parts[p][idx[p]]); out.append(parts[b][idx[b]]); idx[b] += 1
    for m in (3, 4, 5):
        a = [rng.randrange(10 ** 6) for _ in range(m ** 5)]; cnt = [0]
        ok(mway(a, m, cnt) == sorted(a) and cnt[0] <= (m - 1) * len(a) * 5, '1402 Q66 m-way mergesort (m=%d)' % m)
    for _ in range(300):
        n = rng.randrange(1, 50); b = sorted(rng.sample(range(1000), n)); r = rng.randrange(n); a = b[r:] + b[:r]
        lo, hi, probes = 0, n - 1, 0
        while lo < hi:
            mid = (lo + hi) // 2; probes += 1
            if a[mid] > a[hi]: lo = mid + 1
            else: hi = mid
        k = max(1, math.isqrt(n))
        ok(a[(lo + k - 1) % n] == b[k - 1] and probes <= math.ceil(math.log2(n)) + 1 if n > 1 else a[0] == b[0], '1403 Q62 k-th smallest in a rotated array')
    for n in (10, 50, 200):
        a, shifts, comps = list(range(n, 0, -1)), 0, 0
        for i in range(1, n):
            x, lo, hi = a[i], 0, i
            while lo < hi:
                mid = (lo + hi) // 2; comps += 1
                if a[mid] <= x: lo = mid + 1
                else: hi = mid
            shifts += i - lo; a[lo + 1:i + 1] = a[lo:i]; a[lo] = x
        ok(a == sorted(a) and shifts == n * (n - 1) // 2 and comps <= n * math.ceil(math.log2(n)), '1404 Q60 binary insertion sort shifts')
    def qsort(a, st):  # Hoare partition, random pivot
        def rec(lo, hi):
            if lo >= hi: return
            p = rng.randint(lo, hi); a[lo], a[p] = a[p], a[lo]; st['s'] += 1; piv = a[lo]; i, j = lo - 1, hi + 1
            while True:
                i += 1; st['c'] += 1
                while a[i] < piv: i += 1; st['c'] += 1
                j -= 1; st['c'] += 1
                while a[j] > piv: j -= 1; st['c'] += 1
                if i >= j: break
                a[i], a[j] = a[j], a[i]; st['s'] += 1
            rec(lo, j); rec(j + 1, hi)
        rec(0, len(a) - 1)
    def msort(a, st):
        if len(a) <= 1: return a
        L, R = msort(a[:len(a) // 2], st), msort(a[len(a) // 2:], st); out, i, j = [], 0, 0
        while i < len(L) and j < len(R):
            st['c'] += 1
            if L[i] <= R[j]: out.append(L[i]); i += 1
            else: out.append(R[j]); j += 1
        out += L[i:] + R[j:]; st['m'] += len(out); return out
    q, mg = {'c': 0, 's': 0}, {'c': 0, 'm': 0}
    for _ in range(10):
        a = rng.sample(range(10 ** 6), 1000); b = a[:]; qsort(a, q)
        ok(a == sorted(b) and msort(b, mg) == a, '1404 Q66 sorts are wrong')
    ok(q['c'] > mg['c'] and q['s'] < mg['m'], '1404 Q66 quick vs merge counts %s %s' % (q, mg))

    # ---- D5 graphs ----
    rate = {'D': {'D': 1, 'E': 1 / 1.2, 'P': 1 / 1.4, 'T': 25}, 'E': {'D': 1.2, 'E': 1, 'P': 1 / 1.1, 'T': 30},
            'P': {'D': 1.4, 'E': 1.1, 'P': 1, 'T': 35}, 'T': {'D': 1 / 25, 'E': 1 / 30, 'P': 1 / 35, 'T': 1}}
    cur = list(rate); dist = {c: 0.0 for c in cur}
    for _ in range(len(cur)):
        for u in cur:
            for v in cur:
                if u != v: dist[v] = min(dist[v], dist[u] - math.log(rate[u][v]))
    neg = any(dist[v] > dist[u] - math.log(rate[u][v]) + 1e-12 for u in cur for v in cur if u != v)
    ok(neg and 100 * rate['T']['E'] * rate['E']['P'] * rate['P']['T'] > 106, '1400 Q66 no arbitrage cycle')
    def rnd_graph(n):
        E = [(rng.randrange(v), v, rng.randrange(0, 6)) for v in range(1, n)]
        for _ in range(rng.randrange(0, 5)):
            u, v = rng.sample(range(n), 2)
            if not any({a, b} == {u, v} for a, b, _ in E): E.append((u, v, rng.randrange(0, 6)))
        return E
    def adj_of(n, E):
        adj = [[] for _ in range(n)]
        for u, v, w in E: adj[u].append((v, w)); adj[v].append((u, w))
        return adj
    def is_bridge(n, E, i):
        adj = [[] for _ in range(n)]
        for j, (u, v, _) in enumerate(E):
            if j != i: adj[u].append(v); adj[v].append(u)
        seen, st = {E[i][0]}, [E[i][0]]
        while st:
            for y in adj[st.pop()]:
                if y not in seen: seen.add(y); st.append(y)
        return E[i][1] not in seen
    for _ in range(500):
        n = rng.randrange(2, 7); E = rnd_graph(n)
        E1 = [(u, v, w - 8 if 0 in (u, v) and rng.random() < .6 else w) for u, v, w in E]
        E2 = [(u, v, w - 8 if is_bridge(n, E, i) and rng.random() < .7 else w) for i, (u, v, w) in enumerate(E)]
        for Ex, tag in ((E1, 'edges at s'), (E2, 'bridges')):
            ok(_dijkstra(n, adj_of(n, Ex), 0) == _simple_paths_best(n, adj_of(n, Ex), 0), '1400 Q69 Dijkstra wrong with negative %s' % tag)
    tri = adj_of(3, [(0, 1, 2), (0, 2, 3), (2, 1, -2)])
    ok(_dijkstra(3, tri, 0)[1] == 2 and _simple_paths_best(3, tri, 0)[1] == 1, '1400 Q69 triangle counterexample')
    for _ in range(200):  # 1401 Q61: reverse edges + virtual source = min over S
        n = rng.randrange(2, 8); E = [(rng.randrange(n), rng.randrange(n), rng.randrange(1, 9)) for _ in range(2 * n)]
        S = set(rng.sample(range(n), max(1, n // 2)))
        fw = [[0 if i == j else math.inf for j in range(n)] for i in range(n)]
        for u, v, w in E:
            if u != v: fw[u][v] = min(fw[u][v], w)
        for k in range(n):
            for i in range(n):
                for j in range(n): fw[i][j] = min(fw[i][j], fw[i][k] + fw[k][j])
        radj = [[] for _ in range(n + 1)]
        for u, v, w in E: radj[v].append((u, w))
        for s in S: radj[n].append((s, 0))
        d = _dijkstra(n + 1, radj, n)
        ok(all(d[u] == min(fw[u][s] for s in S) for u in range(n)), '1401 Q61 virtual source')
    for R, C in ((5, 7), (12, 12), (20, 30)):  # 1401 Q62: Boruvka on planar grids, linear work with de-duplication
        n = R * C; E = []
        for r in range(R):
            for c in range(C):
                if c + 1 < C: E.append((r * C + c, r * C + c + 1, rng.random()))
                if r + 1 < R: E.append((r * C + c, (r + 1) * C + c, rng.random()))
        par = list(range(n))
        def find(x):
            while par[x] != x: par[x] = par[par[x]]; x = par[x]
            return x
        kw = 0
        for u, v, w in sorted(E, key=lambda e: e[2]):
            a, b = find(u), find(v)
            if a != b: par[a] = b; kw += w
        comp, cur_e, bw, work, verts = list(range(n)), E[:], 0, 0, n
        while verts > 1:
            work += len(cur_e) + verts
            best = {}
            for u, v, w in cur_e:
                for x in (u, v):
                    if x not in best or w < best[x][2]: best[x] = (u, v, w)
            p2 = list(range(n))
            def f2(x):
                while p2[x] != x: p2[x] = p2[p2[x]]; x = p2[x]
                return x
            for u, v, w in set(best.values()):
                a, b = f2(u), f2(v)
                if a != b: p2[a] = b; bw += w
            new = {}
            for u, v, w in cur_e:
                a, b = f2(u), f2(v)
                if a != b:
                    key = (min(a, b), max(a, b))
                    if key not in new or w < new[key][2]: new[key] = (a, b, w)
            nv = len({f2(x) for x in {y for e in cur_e for y in e[:2]}}) if new else 1
            ok(nv <= verts // 2 + verts % 2, '1401 Q62 Boruvka did not halve')
            cur_e, verts = list(new.values()), nv
        ok(abs(bw - kw) < 1e-9 and work <= 8 * n, '1401 Q62 Boruvka on a %dx%d grid (work %d)' % (R, C, work))
    for _ in range(200):  # 1401 Q72: BFS path counting
        n = rng.randrange(2, 8); pairs = [(a, b) for a in range(n) for b in range(a + 1, n) if rng.random() < .45]
        adj = [[] for _ in range(n)]
        for a, b in pairs: adj[a].append(b); adj[b].append(a)
        dist, cnt, q = [None] * n, [0] * n, collections.deque([0]); dist[0] = 0; cnt[0] = 1
        while q:
            x = q.popleft()
            for y in adj[x]:
                if dist[y] is None: dist[y] = dist[x] + 1; q.append(y)
                if dist[y] == dist[x] + 1: cnt[y] += cnt[x]
        allp = collections.Counter()
        def walk(u, seen):
            allp[(u, len(seen) - 1)] += 1
            for v in adj[u]:
                if v not in seen: walk(v, seen | {v})
        walk(0, {0})
        for v in range(n):
            if dist[v] is not None: ok(cnt[v] == allp[(v, dist[v])], '1401 Q72 BFS count')
    for n in (5, 6):  # D5 review: diameter <= 2 graphs with any edge count from n-1 to n(n-1)/2
        extra = [(a, b) for a in range(1, n) for b in range(a + 1, n)]
        for k in range(len(extra) + 1):
            adj = {v: set() for v in range(n)}
            for a, b in [(0, v) for v in range(1, n)] + extra[:k]: adj[a].add(b); adj[b].add(a)
            ok(all(len(adj[u] | {u} | set().union(*(adj[x] for x in adj[u]))) == n for u in range(n)), 'D5 review diameter 2 with %d edges' % (n - 1 + k))
    for _ in range(200):  # D5 review: undirected DFS has no cross edges
        n = rng.randrange(2, 9); adj = {v: set() for v in range(n)}
        for v in range(1, n): u = rng.randrange(v); adj[u].add(v); adj[v].add(u)
        for _ in range(n):
            a, b = rng.sample(range(n), 2); adj[a].add(b); adj[b].add(a)
        par, order = {0: None}, []
        def dfs(u):
            order.append(u)
            for v in sorted(adj[u], key=lambda _: rng.random()):
                if v not in par: par[v] = u; dfs(v)
        dfs(0)
        def anc(a, b):
            while b is not None:
                if a == b: return True
                b = par[b]
            return False
        ok(all(anc(a, b) or anc(b, a) for a in range(n) for b in adj[a]), 'D5 review DFS cross edge in an undirected graph')

    # ---- D6 greedy and Huffman ----
    dp = _huff_depths([1001, 210, 100, 100])
    ok(dp == [1, 2, 3, 3] and sum(f * d for f, d in zip([1001, 210, 100, 100], dp)) == 2021, '1400 Q67 example frequencies')
    kraft = {c for c in itertools.combinations_with_replacement(range(1, 5), 4) if sum(F(1, 2 ** l) for l in c) == 1}
    ok(kraft == {(1, 2, 3, 3), (2, 2, 2, 2)}, '1400 Q67 full code length sets %s' % kraft)
    ok(set(_huff_depths([100] * 31 + [199])) == {5}, 'D6 review 31 x N and 2N-1 are all 5 bits')
    def ov(a, b): return a[0] < b[1] and b[0] < a[1]
    def iv_opt(I):
        return max(r for r in range(len(I) + 1) for c in itertools.combinations(I, r) if all(not ov(x, y) for x, y in itertools.combinations(c, 2)))
    def iv_worst(I):
        @lru_cache(None)
        def g(rem):
            if not rem: return 0
            cs = {i: sum(ov(I[i], I[j]) for j in rem if j != i) for i in rem}; m = min(cs.values())
            return min(1 + g(frozenset(j for j in rem if j != i and not ov(I[i], I[j]))) for i in rem if cs[i] == m)
        return g(frozenset(range(len(I))))
    for n in (2, 3, 4):
        ivs = [(a, b) for a in range(2 * n) for b in range(a + 1, 2 * n + 1)]
        ok(all(iv_worst(c) == iv_opt(c) for c in itertools.combinations_with_replacement(ivs, n)), 'D6 review fewest-conflicts fails with %d intervals' % n)
    ex9 = ((13, 14), (3, 5), (6, 11), (1, 4), (13, 14), (11, 13), (0, 9), (12, 14), (10, 12))
    ok(iv_worst(ex9) < iv_opt(ex9), 'D6 review 9-interval counterexample')
    sets = [{1, 2, 3, 4}, {1, 2, 5}, {3, 4, 6}]
    g1 = max(sets, key=len); g2 = max(sets, key=lambda s: len(s - g1))
    ok(len(g1 | g2) == 5 and max(len(a | b) for a, b in itertools.combinations(sets, 2)) == 6, '1404 Q62 max coverage example')

    # ---- D2 recurrences ----
    f = [1, 2, 4]
    for n in range(3, 61): f.append(f[-1] + 2 * f[-2] + f[-3])
    ok(f[3] == 9 > 2 ** 3 and all(f[n] <= 3 ** n for n in range(61)) and min(n for n in range(61) if f[n] > 2 ** (n + 1)) == 12,
       '1403 Q61 bounds')
    ok(abs(f[60] / f[59] - 2.1479) < 1e-3, '1403 Q61 growth rate 2.15')

    # ---- D8 dynamic programming ----
    def pal_dp(s):
        n = len(s); P = [[False] * n for _ in range(n)]; best = 1 if n else 0
        for L in range(1, n + 1):
            for i in range(n - L + 1):
                j = i + L - 1; P[i][j] = s[i] == s[j] and (L <= 2 or P[i + 1][j - 1])
                if P[i][j]: best = max(best, L)
        return best
    for _ in range(200):
        s = ''.join(rng.choice('ab') for _ in range(rng.randrange(1, 12)))
        ok(pal_dp(s) == max(j - i for i in range(len(s)) for j in range(i + 1, len(s) + 1) if s[i:j] == s[i:j][::-1]), '1403 Q59 palindrome DP')
    return errs


# ---------------- round 3: heap, BST and lower bounds / NP (D3 D9 D11 review claims, 2026-12-02) ----------------
def _all_min_heaps(n):
    """every min-heap (1-based array as a dict index -> key) on the keys 1..n"""
    def size(i): return 0 if i > n else 1 + size(2 * i) + size(2 * i + 1)
    def gen(i, keys):
        if i > n: yield {}; return
        keys = sorted(keys); rest = keys[1:]
        for left in itertools.combinations(rest, size(2 * i)):
            right = [x for x in rest if x not in left]
            for L in gen(2 * i, left):
                for R in gen(2 * i + 1, right):
                    d = {i: keys[0]}; d.update(L); d.update(R); yield d
    return gen(1, range(1, n + 1))


def ds_heap_bst_np_checks():
    errs = []
    def ok(cond, msg):
        if not cond: errs.append(msg)
    rng = random.Random(14062)

    # ---- D3 heap ----
    a, swaps = [2, 4, 3, 8, 5, 7, 1], 0
    i = len(a) - 1
    while i > 0 and a[(i - 1) // 2] > a[i]: a[i], a[(i - 1) // 2] = a[(i - 1) // 2], a[i]; i = (i - 1) // 2; swaps += 1
    ok(a == [1, 4, 2, 8, 5, 7, 3] and swaps == 2, 'D3 review insert example')
    for n in (7, 8, 9, 10):  # k-th smallest sits exactly where depth <= k-1 and subtree size <= n-k+1
        sz = {}
        for j in range(n, 0, -1): sz[j] = 1 + sz.get(2 * j, 0) + sz.get(2 * j + 1, 0)
        pos = collections.defaultdict(set)
        for h in _all_min_heaps(n):
            for j, v in h.items(): pos[v].add(j)
        rule = {k: {j for j in range(1, n + 1) if j.bit_length() - 1 <= k - 1 and sz[j] <= n - k + 1 and (k == 1) == (j == 1)} for k in range(1, n + 1)}
        ok(all(pos[k] == rule[k] for k in range(1, n + 1)), 'D3 review k-th smallest positions n=%d' % n)
        ok(pos[n] == set(range(n // 2 + 1, n + 1)) and pos[2] == {2, 3}, 'D3 review max in a leaf, second smallest under the root (n=%d)' % n)
    for d in (2, 3, 4, 5):
        ok(all((c - 2) // d + 1 == p for p in range(1, 60) for c in range(d * (p - 1) + 2, d * p + 2)), 'D3 review d-ary indices d=%d' % d)
    lo, hi, seen = [], [], []  # two heaps keep the running median
    for _ in range(300):
        x = rng.randrange(1000); seen.append(x)
        if not lo or x <= -lo[0]: heapq.heappush(lo, -x)
        else: heapq.heappush(hi, x)
        if len(lo) > len(hi) + 1: heapq.heappush(hi, -heapq.heappop(lo))
        elif len(hi) > len(lo): heapq.heappush(lo, -heapq.heappop(hi))
        ok(-lo[0] == sorted(seen)[(len(seen) - 1) // 2], 'D3 review two-heap median')
    # 1404 Q65: hash (key -> priority, order) + ordered structure by (priority, -order) + ordered keys; checked against a plain list
    byp, keys, where, plain, t = [], [], {}, [], 0
    for _ in range(400):
        op = rng.random()
        if op < .45 or not plain:
            x = rng.randrange(10 ** 6)
            if x in where: continue
            p = rng.randrange(8); t += 1
            where[x] = (p, t); bisect.insort(byp, (p, -t, x)); bisect.insort(keys, x); plain.append([x, p])
        elif op < .65:
            p, nt, x = byp.pop(); keys.remove(x); del where[x]
            best = max(q for _, q in plain); first = next(e for e in plain if e[1] == best)
            ok(first[0] == x, '1404 Q65 DeleteMax with leftmost tie'); plain.remove(first)
        elif op < .85:
            x = rng.choice(plain)[0]; k = rng.randrange(1, 4); p, tt = where[x]
            byp.remove((p, -tt, x)); bisect.insort(byp, (p + k, -tt, x)); where[x] = (p + k, tt)
            next(e for e in plain if e[0] == x)[1] += k
        else:
            ok(keys[(len(keys) - 1) // 2] == sorted(e[0] for e in plain)[(len(plain) - 1) // 2], '1404 Q65 FindMedian')

    # ---- D9 BST ----
    # weight balance with weight = size + 1 (child weights within a factor 2): height <= log_1.5(n+1), and above 1.5 log2(n+1) for some n
    Hw = [-1]
    for w in range(1, 700):
        Hw.append(max(1 + max(Hw[x], Hw[w - 1 - x]) for x in range(w) if 2 * (x + 1) >= w - x and 2 * (w - x) >= x + 1))
    ok(all(Hw[w] <= math.log(w + 1, 1.5) + 1e-9 for w in range(1, 700)), 'D9 review weight-balanced height above log_1.5 n')
    m = [1]
    for h in range(1, 60):
        m.append(1 + m[-1] + max(0, -(-(m[-1] + 1) // 2) - 1))
    ok(all(h <= math.log(m[h] + 1, 1.5) for h in range(60)) and any(h > 1.5 * math.log2(m[h] + 1) for h in range(60)),
       'D9 review weight-balanced: 1.5 log n should fail and log_1.5 n hold')
    for k in (10, 14, 18):  # complete tree plus a hanging path of length sqrt(n log n): total cost O(n log n)
        n = 2 ** k; L = math.isqrt(n * k); mm = n - L
        cost = sum(j.bit_length() for j in range(1, mm + 1)) + sum(mm.bit_length() + j for j in range(1, L + 1))
        ok(cost <= 2 * n * k and mm.bit_length() - 1 + L >= math.sqrt(n * k) - 1, 'D9 review sum of costs vs height k=%d' % k)
    for _ in range(200):  # any BST: total search cost >= (h+1)(h+2)/2, and more than half the nodes have depth >= log2 n - 2
        ks = rng.sample(range(100), rng.randrange(1, 30)); depth = {ks[0]: 0}; ch = {ks[0]: [None, None]}
        for x in ks[1:]:
            c = ks[0]
            while True:
                s = 0 if x < c else 1
                if ch[c][s] is None: ch[c][s] = x; ch[x] = [None, None]; depth[x] = depth[c] + 1; break
                c = ch[c][s]
        h = max(depth.values()); n = len(ks)
        ok(sum(d + 1 for d in depth.values()) >= (h + 1) * (h + 2) // 2, 'D9 review cost bound')
        ok(n < 4 or sum(1 for d in depth.values() if d >= math.log2(n) - 2) > n / 2, 'D9 review half the nodes are deep')

    # ---- D11 lower bounds and NP ----
    def tourn(a, cnt):
        players = [(x, []) for x in a]
        while len(players) > 1:
            nxt = []
            for j in range(0, len(players) - 1, 2):
                (x, bx), (y, by) = players[j], players[j + 1]; cnt[0] += 1
                nxt.append((x, bx + [y]) if x > y else (y, by + [x]))
            if len(players) % 2: nxt.append(players[-1])
            players = nxt
        beaten = players[0][1]; second = beaten[0]
        for z in beaten[1:]:
            cnt[0] += 1; second = max(second, z)
        return second
    for n in range(2, 8):
        worst = 0
        for p in itertools.permutations(range(n)):
            c = [0]; ok(tourn(list(p), c) == n - 2, 'D11 tournament wrong'); worst = max(worst, c[0])
        ok(worst == n + math.ceil(math.log2(n)) - 2, 'D11 second largest n=%d needs %d' % (n, worst))
    for n in range(2, 40, 2):
        a = rng.sample(range(1000), n); c = 0; mn = mx = None
        for j in range(0, n, 2):
            x, y = a[j], a[j + 1]; c += 1
            s, b = (x, y) if x < y else (y, x)
            if mn is None: mn, mx = s, b
            else: c += 2; mn = min(mn, s); mx = max(mx, b)
        ok(c == 3 * n // 2 - 2 and (mn, mx) == (min(a), max(a)), 'D11 min and max together n=%d' % n)
    for _ in range(150):  # 1399 Q92: on a tree longest path, colouring and max independent set are easy
        n = rng.randrange(1, 10); E = [(rng.randrange(v), v) for v in range(1, n)]
        adj = {v: set() for v in range(n)}
        for u, v in E: adj[u].add(v); adj[v].add(u)
        def far(s):
            dist, q = {s: 0}, collections.deque([s])
            while q:
                x = q.popleft()
                for y in adj[x]:
                    if y not in dist: dist[y] = dist[x] + 1; q.append(y)
            u = max(dist, key=dist.get); return u, dist[u]
        u, _ = far(0)
        ok(far(u)[1] == max(far(s)[1] for s in range(n)), '1399 Q92 two BFS diameter')
        g, rem = 0, {v: set(adj[v]) for v in adj}
        while rem:
            leaf = next(v for v in rem if len(rem[v]) <= 1); g += 1
            for v in {leaf} | rem[leaf]:
                for y in rem.pop(v, set()):
                    if y in rem: rem[y].discard(v)
        brute = max(r for r in range(n + 1) for S in itertools.combinations(range(n), r) if all(not (x in S and y in S) for x, y in E))
        ok(g == brute, '1399 Q92 greedy independent set on a tree')
        col, st = {0: 0}, [0]
        while st:
            x = st.pop()
            for y in adj[x]:
                if y not in col: col[y] = 1 - col[x]; st.append(y)
        ok(all(col[x] != col[y] for x, y in E) and len(set(col.values())) == (2 if E else 1), '1399 Q92 two colours')
    ok(all(sum(2 ** d for d in range(n + 1)) == 2 ** (n + 1) - 1 for n in range(1, 12)), '1404 Q58 subset backtracking tree')
    ok(all(math.ceil(math.log2(mm)) <= d for d in range(8) for mm in range(1, 2 ** d + 1)), '1404 Q63 depth and leaves')
    return errs


def sheet_errors(sheets, pat_ids, fig_names, review_types, content_dir):
    """content/<course>/cheatsheet.json = {course, title, sections: [{id, title, patterns, blocks}]}; blocks as in a pattern review"""
    errs = []
    for c, sh in sheets.items():
        w = sh.get('_file', c)
        if sh.get('course') != c: errs.append('%s: course field must be %s' % (w, c))
        if not sh.get('title'): errs.append('%s lacks title' % w)
        if not sh.get('sections'): errs.append('%s has no sections' % w)
        seen = set()
        for x in sh.get('sections') or []:
            sid = x.get('id')
            if not sid or sid in seen: errs.append('%s: section id missing or repeated (%s)' % (w, sid))
            seen.add(sid)
            if not x.get('title') or re.search('[؛،:—]', x.get('title', '')): errs.append('%s: section %s title missing or has ؛ ، :' % (w, sid))
            for p in x.get('patterns') or []:
                if p not in pat_ids: errs.append('%s: section %s names unknown pattern %s' % (w, sid, p))
            if not x.get('blocks'): errs.append('%s: section %s has no blocks' % (w, sid))
            for i, b in enumerate(x.get('blocks') or []):
                t = b.get('type')
                if t not in review_types: errs.append('%s: %s block %d has type %s' % (w, sid, i, t)); continue
                for f in review_types[t]:
                    if f not in b: errs.append('%s: %s block %d lacks %s' % (w, sid, i, f))
                if t == 'svg' and b.get('name') not in fig_names: errs.append('%s: %s uses unknown figure %s' % (w, sid, b.get('name')))
                if t == 'img' and not os.path.isfile(os.path.join(content_dir, *str(b.get('src', '?')).split('/'))):
                    errs.append('%s: missing image %s' % (w, b.get('src')))
                for s in (b.get('html', ''), b.get('caption', '')):
                    if s.count('$') % 2: errs.append('%s: %s block %d has an unclosed $' % (w, sid, i))
    return errs
