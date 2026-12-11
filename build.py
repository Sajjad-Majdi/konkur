"""Build the study site from content/ and web/.

Outputs
  ../Executables/konkur-notebook.html   one offline file (fonts and images inlined)
  docs/                                 GitHub Pages: index.html, manifest, icons, sw.js, img/

Usage: python build.py            (fails on any content or answer-key error)
"""
import base64, glob, hashlib, io, json, os, re, shutil, struct, sys, zlib
try:
    sys.stdout.reconfigure(encoding="utf-8"); sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import verify  # noqa: E402

WEB = os.path.join(ROOT, 'web')
FONTS = os.path.join(ROOT, 'fonts')
LESSONS = os.path.join(ROOT, 'lessons')
VIDEOS = os.path.join(ROOT, 'videos')   # our code videos: one offline HTML each, served as lessons/<name>
DOCS = os.path.join(ROOT, 'docs')
EXE_DIR = os.path.normpath(os.path.join(ROOT, '..', 'Executables'))
EXE = os.path.join(EXE_DIR, 'konkur-notebook.html')
JS_ORDER = ['core', 'components', 'tools', 'views', 'boot']   # concatenation order; files sorted by name inside each
FONT_FILES = [(400, 'Vazirmatn-Regular.ttf'), (500, 'Vazirmatn-Medium.ttf'), (700, 'Vazirmatn-Bold.ttf'), (800, 'Vazirmatn-ExtraBold.ttf')]
MIME = {'webp': 'image/webp', 'png': 'image/png', 'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'svg': 'image/svg+xml'}
SVG_NS = 'http://www.w3.org/2000/svg'


def rd(path, mode='r'):
    if mode == 'rb':
        with open(path, 'rb') as f: return f.read()
    with io.open(path, encoding='utf-8') as f: return f.read()


def wr(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if isinstance(data, bytes):
        with open(path, 'wb') as f: f.write(data)
    else:
        with io.open(path, 'w', encoding='utf-8', newline='\n') as f: f.write(data)


def js_sources():
    files = []
    for d in JS_ORDER:
        files += sorted(glob.glob(os.path.join(WEB, 'js', d, '*.js')))
    return files


# ---------------- runtime data ----------------
def runtime_data(A, img_url):
    """compact runtime shape (same field names the v1 code used)"""
    def q(o):
        r = {'y': o['year'], 'n': o['number'], 'src': o['src'], 'key': o['key']}
        if o.get('figure'): r['fig'] = o['figure']
        r.update({'t': o['text'], 'o': o['options'], 's': o['steps']})
        return r
    # plan.json "hidden": rare patterns and self-test questions kept in content/ but left off the site
    # (Sajjad, 2026-12-01: study only the high-frequency topics). Their questions stay in Q so old
    # saved answers and wrong-answer lists still resolve.
    hid = A['plan'].get('hidden', {})
    hp, hq = set(hid.get('patterns', [])), set(hid.get('selftest', []))
    Q, pats = {}, []
    for p in A['patterns']:
        for x in p['questions']: Q[x['id']] = q(x)
        if p['id'] in hp: continue
        r = {'id': p['id'], 'c': p['course'], 't': p['title'], 'en': p['en'], 'f': p['frequency'],
             'ex': p['example'], 'pr': p['practice']}
        if p.get('table'): r['tbl'] = p['table']
        if p.get('tool'): r['w'] = p['tool']
        if p.get('rank'): r['rank'] = p['rank']
        if p.get('lesson'): r['ls'] = p['lesson']
        if p.get('reviewStyle') == 'cheat': r['rvc'] = 1
        if p.get('reviewStyle') == 'cards': r['rvk'] = 1
        if p.get('lessonVideo'): r['lv'] = p['lessonVideo']
        if p.get('review'):
            r['rv'] = [dict(b, src=img_url(b['src'])) if b['type'] == 'img' else b for b in p['review']]
        if p.get('reviewFull'):
            r['rvf'] = [dict(b, src=img_url(b['src'])) if b['type'] == 'img' else b for b in p['reviewFull']]
        pats.append(r)
    st = {}
    for c, s in A['selftests'].items():
        for x in s.get('questions', []): Q[x['id']] = q(x)
        st[c] = [i for i in s['ids'] if i not in hq]
    def day(d):
        r = {'id': d['id']}
        if d.get('patterns'): r['p'] = [x for x in d['patterns'] if x not in hp]
        if d.get('extra'): r['x'] = d['extra']
        if d.get('text'): r['t'] = d['text']
        if d.get('tests'): r['ts'] = d['tests']
        return r
    plan = {'start': A['plan']['start'], 'phases': []}
    for ph in A['plan']['phases']:
        r = {k: ph[k] for k in ('id', 'name', 'short', 'courses', 'soon', 'final') if k in ph}
        if ph.get('days'):
            # a day whose patterns are all hidden is dropped, so the plan gets shorter
            r['days'] = [day(d) for d in ph['days'] if not d.get('patterns') or any(x not in hp for x in d['patterns'])]
        plan['phases'].append(r)
    sheets = {c: {'title': s['title'], 'sections': [
        {'id': x['id'], 'title': x['title'], 'patterns': [p for p in x.get('patterns', []) if p not in hp],
         'blocks': [dict(b, src=img_url(b['src'])) if b['type'] == 'img' else b for b in x['blocks']]}
        for x in s['sections'] if not x.get('patterns') or any(p not in hp for p in x['patterns'])]}
        for c, s in A['sheets'].items()}
    # cheat-sheet sections follow the course study order (rank.order of their first-studied pattern)
    rk = {p['id']: p['rank'].get('order', 999) for p in A['patterns']}
    for s in sheets.values():
        if all(x['patterns'] for x in s['sections']):
            s['sections'].sort(key=lambda x: min(rk.get(p, 999) for p in x['patterns']))
    return {'site': A['site'], 'exam': A['reg']['exam'], 'groups': A['reg']['groups'], 'courses': A['courses'],
            'patterns': pats, 'q': Q, 'selftest': st, 'plan': plan, 'sheets': sheets}


def course_css(courses):
    """per-course accent: --c-<id> tokens and .c-<id> { --c, --cs } (generated from content/courses.json; the site is dark only)"""
    toks, rules = [], []
    for c in courses:
        col, i = c.get('color'), c['id']
        if not col: continue
        toks.append('--c-%s:%s;--c-%s-soft:%s' % (i, col['dark'], i, col['darkSoft']))
        rules.append('.c-%s{--c:var(--c-%s);--cs:var(--c-%s-soft)}' % (i, i, i))
    if not toks: return ''
    return '\n:root{%s}\n%s\n' % (';'.join(toks), ''.join(rules))


def min_css(css):
    """small safe minifier: comments, line breaks and spaces around { } ; , > and after a colon"""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = re.sub(r'\s+', ' ', css)
    css = re.sub(r'\s*([{};,>])\s*', r'\1', css)
    css = css.replace(': ', ':').replace(';}', '}')
    return css.strip()


def font_faces():
    out = []
    for w, name in FONT_FILES:
        b = base64.b64encode(rd(os.path.join(FONTS, name), 'rb')).decode('ascii')
        out.append("@font-face{font-family:Vaz;src:url(data:font/ttf;base64,%s) format('truetype');font-weight:%d;font-style:normal;font-display:swap}" % (b, w))
    return '\n'.join(out)


def check_js_syntax(js):
    """A JS syntax error must fail the build, not show up later in the browser (needs Node; skipped without it)."""
    import shutil, subprocess, tempfile
    node = shutil.which('node')
    if not node:
        print('warning: node not found, JS syntax not checked')
        return
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
        f.write(js)
        tmp = f.name
    try:
        r = subprocess.run([node, '--check', tmp], capture_output=True, text=True, encoding='utf-8')
        if r.returncode != 0:
            sys.exit('JS syntax error:\n' + (r.stderr or r.stdout)[-2000:])
    finally:
        os.remove(tmp)


def page(A, head, img_url):
    data = json.dumps(runtime_data(A, img_url), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    js = '(function(){\n\'use strict\';\nvar KN_DATA=' + data + ';\n' + '\n'.join(rd(f) for f in js_sources()) + '\n})();'
    assert '</script' not in js.lower()
    check_js_syntax(js)
    brand = A['site']['brand']
    tpl = rd(os.path.join(WEB, 'template.html'))
    html = tpl.replace('<!--HEAD-->', head).replace('{{TITLE}}', brand)
    css = min_css(rd(os.path.join(WEB, 'style.css')) + course_css(A['courses']))
    return html.replace('/*FONTS*/', font_faces()).replace('/*CSS*/', css).replace('/*JS*/', js)


def assert_offline(name, text, allowed_links):
    """no external resources: the only http(s) URLs allowed are outbound links listed in content (opened by the user)"""
    t = text
    for u in allowed_links: t = t.replace(u, '')
    t = t.replace(SVG_NS, '')
    for bad in ('http://', 'https://', '<link rel="stylesheet', 'src="http', '@import', 'url(http', 'src="//', "url(//"):
        assert bad not in t, '%s: external reference %s' % (name, bad)


# ---------------- illustrated lessons (lessons/<name>/: shell.html + bodyA..D.html + app.js, one offline page each) ----------------
def lesson_pages():
    out = {}
    if not os.path.isdir(LESSONS): return out
    font = base64.b64encode(rd(os.path.join(LESSONS, 'vazirmatn-var.woff2'), 'rb')).decode('ascii')
    for name in sorted(os.listdir(LESSONS)):
        d = os.path.join(LESSONS, name)
        if not os.path.isfile(os.path.join(d, 'shell.html')): continue
        body = ''.join(rd(f) for f in sorted(glob.glob(os.path.join(d, 'body*.html'))))
        html = rd(os.path.join(d, 'shell.html')).replace('/*FONT*/', font).replace('<!--BODY-->', body).replace('/*JS*/', rd(os.path.join(d, 'app.js')))
        out['lessons/%s.html' % name] = html.encode('utf-8')
    return out


# ---------------- code videos (videos/<name>.html: a timed page with its audio inside, ~10 MB each) ----------------
def video_pages():
    out = {}
    for f in sorted(glob.glob(os.path.join(VIDEOS, '*.html'))):
        out['lessons/' + os.path.basename(f)] = rd(f, 'rb')
    return out


# ---------------- icons (PNG written with zlib only) ----------------
def _png(w, h, px):
    raw = b''.join(b'\x00' + bytes(px[y * w * 4:(y + 1) * w * 4]) for y in range(h))
    def chunk(tag, data):
        return struct.pack('>I', len(data)) + tag + data + struct.pack('>I', zlib.crc32(tag + data) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b'')


def _seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return ((px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2) ** 0.5


def icon_png(size, maskable=False):
    """the header logo: gradient disc with a 3-node tree; maskable = full-bleed square, glyph in the safe zone"""
    c0, c1, white = (0x6a, 0x5a, 0xe0), (0x14, 0xa0, 0x8d), (0xfb, 0xf8, 0xf1)
    k = size / 32.0                      # logo units -> px
    g = 0.72 if maskable else 1.0        # glyph scale
    nodes = [(16, 9.5), (10, 21.5), (22, 21.5)]
    segs = [(14.8, 11.6, 11.2, 19.4), (17.2, 11.6, 20.8, 19.4)]
    px = bytearray(size * size * 4)
    for y in range(size):
        for x in range(size):
            ux, uy = (x + 0.5) / k, (y + 0.5) / k              # logo units
            t = (ux + uy) / 64.0
            bg = [c0[i] + (c1[i] - c0[i]) * t for i in range(3)]
            if maskable:
                a_bg = 1.0
            else:
                d = ((ux - 16) ** 2 + (uy - 16) ** 2) ** 0.5 - 16
                a_bg = max(0.0, min(1.0, 0.5 - d * k))
            gx, gy = 16 + (ux - 16) / g, 16 + (uy - 16) / g    # glyph space
            dg = min([((gx - nx) ** 2 + (gy - ny) ** 2) ** 0.5 - 3.4 for nx, ny in nodes] +
                     [_seg_dist(gx, gy, *s) - 1.0 for s in segs])
            a_fg = max(0.0, min(1.0, 0.5 - dg * g * k)) * (1.0 if a_bg > 0 else 0)
            col = [bg[i] * (1 - a_fg) + white[i] * a_fg for i in range(3)]
            o = (y * size + x) * 4
            px[o:o + 4] = bytes([int(round(col[0])), int(round(col[1])), int(round(col[2])), int(round(255 * a_bg))])
    return _png(size, size, px)


ICON_SVG = ('<svg xmlns="%s" viewBox="0 0 32 32"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a5ae0"/>'
            '<stop offset="1" stop-color="#14a08d"/></linearGradient></defs><circle cx="16" cy="16" r="16" fill="url(#lg)"/><g fill="none" stroke="#fbf8f1" '
            'stroke-width="2" stroke-linecap="round"><circle cx="16" cy="9.5" r="2.4" fill="#fbf8f1"/><circle cx="10" cy="21.5" r="2.4" fill="#fbf8f1"/>'
            '<circle cx="22" cy="21.5" r="2.4" fill="#fbf8f1"/><path d="M14.8 11.6 11.2 19.4M17.2 11.6l3.6 7.8"/></g></svg>\n' % SVG_NS)


SW = r"""/* service worker: page network-first, assets cache-first; offline after the first visit. Generated by build.py */
var CACHE='kn-%(hash)s';
var ASSETS=%(assets)s;
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS.map(function(u){return new Request(u,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('kn-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);if(u.origin!==self.location.origin)return;
  if(r.mode==='navigate'&&!/\/(index\.html)?$/.test(u.pathname)){
    /* other pages (lessons/*): network-first under their own URL, never stored as the app page */
    e.respondWith(caches.open(CACHE).then(function(c){
      return fetch(r).then(function(res){if(res&&res.ok&&!res.redirected)c.put(r,res.clone());return res;})
        .catch(function(){return c.match(r,{ignoreSearch:true}).then(function(m){return m||c.match('./index.html');});});
    }));
    return;
  }
  if(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){
    e.respondWith(caches.open(CACHE).then(function(c){
      return fetch(r,{cache:'no-cache'}).then(function(res){if(res&&res.ok)c.put('./index.html',res.clone());return res;})
        .catch(function(){return c.match('./index.html');});
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function(c){
    return c.match(r,{ignoreSearch:true}).then(function(m){
      if(m)return m;
      if(r.mode==='navigate')return c.match('./index.html').then(function(i){return i||fetch(r);});
      return fetch(r).then(function(res){if(res&&res.ok&&res.type==='basic')c.put(r,res.clone());return res;});
    });
  }));
});
"""


def split_sheets(A):
    """content/<course>/cheatsheet.json is a course cheat sheet («برگه مرور»), not a pattern: move it out of A['patterns']
    into A['sheets'] and return its images (the docs/ copy and the inlined single file need them)"""
    A['sheets'], imgs = {}, {}
    for p in [p for p in A['patterns'] if os.path.basename(p['_file']) == 'cheatsheet.json']:
        A['patterns'].remove(p)
        A['sheets'][os.path.basename(os.path.dirname(p['_file']))] = p
        for x in p['sections']:
            for b in x['blocks']:
                if b['type'] == 'img':
                    imgs[b['src']] = os.path.getsize(os.path.join(verify.CONTENT, *b['src'].split('/')))
    return imgs


def main():
    A = verify.load_all()
    # plan.json "order": study order per course by exam value (Sajjad, 2026-12-02); it overrides rank.order
    for c, (base, ids) in {c: v for c, v in A['plan'].get('order', {}).items() if not c.startswith('_')}.items():
        for i, pid in enumerate(ids):
            for p in A['patterns']:
                if p.get('id') == pid: p['rank'] = dict(p['rank'], order=base + i)
    sheet_imgs = split_sheets(A)
    js_all = ''.join(rd(f) for f in js_sources())
    reg = verify.js_registry(js_all)
    questions, errs, warns, images = verify.check_content(A, reg)
    errs += verify.solver_checks()
    for w in warns: print('WARN', w)
    if errs:
        print('ERRORS'); [print(' ', e) for e in errs]; sys.exit(1)
    images.update(sheet_imgs)
    links = [A['reg']['exam']['registration']['url']] if A['reg']['exam'].get('registration', {}).get('url') else []

    # ---- single offline file ----
    def data_uri(src):
        ext = src.rsplit('.', 1)[1].lower()
        return 'data:%s;base64,%s' % (MIME[ext], base64.b64encode(rd(os.path.join(verify.CONTENT, *src.split('/')), 'rb')).decode('ascii'))
    single = page(A, '<link rel="icon" href="data:,">', data_uri)
    assert_offline('single html', single, links)
    wr(EXE, single)

    # ---- docs/ for GitHub Pages ----
    keep = {'CNAME'}
    if os.path.isdir(DOCS):
        for n in os.listdir(DOCS):
            if n in keep: continue
            p = os.path.join(DOCS, n)
            shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    head = ('<link rel="icon" href="icon.svg" type="image/svg+xml">\n<link rel="manifest" href="manifest.webmanifest">\n'
            '<link rel="apple-touch-icon" href="icon-192.png">')
    files = {'index.html': page(A, head, lambda s: s).encode('utf-8')}
    site = A['site']
    files['manifest.webmanifest'] = json.dumps({
        'name': site['brand'], 'short_name': 'کنکور ارشد', 'lang': 'fa', 'dir': 'rtl', 'start_url': './', 'scope': './',
        'display': 'standalone', 'background_color': '#e9eef7', 'theme_color': '#e9eef7',
        'icons': [{'src': 'icon.svg', 'sizes': 'any', 'type': 'image/svg+xml'},
                  {'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
                  {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'},
                  {'src': 'icon-maskable-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
        ensure_ascii=False, indent=1).encode('utf-8')
    files['icon.svg'] = ICON_SVG.encode('utf-8')
    files['icon-192.png'] = icon_png(192)
    files['icon-512.png'] = icon_png(512)
    files['icon-maskable-512.png'] = icon_png(512, maskable=True)
    for src in sorted(images): files[src] = rd(os.path.join(verify.CONTENT, *src.split('/')), 'rb')
    files.update(lesson_pages())
    vids = video_pages()   # big: cached only when opened, never precached
    files.update(vids)
    files['.nojekyll'] = b''
    h = hashlib.sha256(SW.encode('utf-8'))   # a change to the worker code also renames the cache
    for n in sorted(files): h.update(n.encode()); h.update(files[n])
    digest = h.hexdigest()[:12]
    # lesson pages are served at their clean URL (the host redirects *.html there; a redirected response cannot answer a navigation)
    assets = ['./'] + [n[:-5] if n.startswith('lessons/') else n for n in sorted(files) if n != '.nojekyll' and n not in vids]
    files['sw.js'] = (SW % {'hash': digest, 'assets': json.dumps(['./' + a if a != './' else a for a in assets])}).encode('utf-8')
    for n, b in files.items():
        if not n.endswith('.png') and not n.endswith('.webp') and not n.endswith('.jpg'):
            assert_offline('docs/' + n, b.decode('utf-8'), links)
        wr(os.path.join(DOCS, *n.split('/')), b)

    # ---- summary ----
    live = [c for c in A['courses'] if c.get('hasContent')]
    print('courses: %d in the 1406 registry (%d with content: %s; %d coming soon)' % (
        len(A['courses']), len(live), ', '.join(c['id'] for c in live), len(A['courses']) - len(live)))
    print('patterns: %d  (%s)' % (len(A['patterns']), ', '.join('%s %d' % (c['id'], sum(1 for p in A['patterns'] if p['course'] == c['id'])) for c in live)))
    by_c = {c['id']: sum(1 for q in questions if q.startswith(c['id'] + '-')) for c in live}
    years = sorted({q['year'] for q in questions.values()})
    print('questions: %d  per course %s  per year %s' % (len(questions), by_c, {y: sum(1 for q in questions.values() if q['year'] == y) for y in years}))
    print('self-tests: %s' % {c: len(s['ids']) for c, s in A['selftests'].items()})
    print('plan: start %s, %s' % (A['plan']['start'], ', '.join('%s %d' % (ph['short'], len(ph['days']) if ph.get('days') else ph['soon']) for ph in A['plan']['phases'])))
    print('answer keys: all %d match keys/answer-keys.json and the official 1405 key; solver checks pass' % len(questions))
    print('tools: %d %s  figures: %d  tables: %d' % (len(reg['tool']), sorted(reg['tool']), len(reg['fig']), len(reg['table'])))
    rvb = [b for p in A['patterns'] for b in (p.get('review') or [])]
    print('reviews: %d of %d patterns, %d blocks (text %d, svg %d, img %d)' % (
        sum(1 for p in A['patterns'] if p.get('review')), len(A['patterns']), len(rvb),
        *(sum(1 for b in rvb if b['type'] == t) for t in ('text', 'svg', 'img'))))  # recap cards are counted as none of these
    print('cheat sheets: %s' % (', '.join('%s %d sections %d blocks' % (c, len(s['sections']), sum(len(x['blocks']) for x in s['sections']))
                                          for c, s in A['sheets'].items()) or 'none'))
    print('review images: %d, %d KB total' % (len(images), sum(images.values()) // 1024))
    print('wrote %s (%d KB)' % (EXE, os.path.getsize(EXE) // 1024))
    print('wrote docs/ (%d files, cache kn-%s): %s' % (len(files), digest, ', '.join(sorted(files))))


if __name__ == '__main__':
    main()
