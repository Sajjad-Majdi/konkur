/* views/pattern: one pattern — refresher, method (pinned on desktop, inline on phone), table, tool, worked example, practice list */
function vPattern(r) {
  const p = PAT[r.pid], s = pst(p.id), c = COURSE[p.c], list = byRank(p.c), pos = list.indexOf(p.id);
  const exq = Q[p.ex], col = !!S.rv[p.id], rv = p.rv || [];
  const nextId = nextInPlan(p.id), np = nextId ? PAT[nextId] : null;
  const prRows = p.pr.map((qid, i) => {
    const q = Q[qid], m = ansMark(qid);
    return `<a class="pr-row tap" href="#/p/${p.id}/q/${i}"><span class="si ${m}">${m ? ic(m === 'ok' ? 'check' : 'x', 's') : fa(i + 1)}</span><span class="bd"><span class="t1">${qref(q)}</span><div class="t2">${plain(q.t)}</div></span><span class="go">${m ? (m === 'ok' ? 'دیدن دوباره' : 'دوباره حل کن') : 'حل کن'}</span></a>`;
  }).join('');
  const firstOpen = p.pr.findIndex(q => !answered(q));
  const wrongIdx = p.pr.findIndex(q => ansMark(q) === 'bad');
  const cta = firstOpen >= 0 ? `<a class="btn l tap" href="#/p/${p.id}/q/${firstOpen}">${s.ans ? 'ادامه تمرین' : 'شروع تمرین'} · ${fa(p.pr.length)} سوال${ic('arl', 's')}</a>`
    : wrongIdx >= 0 ? `<a class="btn l tap" href="#/q/${p.pr[wrongIdx]}">${ic('retry', 's')}دوباره حل کردن سوال غلط</a>` : '';
  const tab = (k, n, lbl, done, extra = '') => `<button class="stab tap ${done ? 'done' : ''} ${extra}" data-act="goto" data-sec="${k}"><span class="b">${done ? ic('check', 's') : n}</span>${lbl}</button>`;
  const prDone = s.ans === s.tot;
  const nTxt = rv.filter(b => b.type === 'text').length, nFig = rv.length - nTxt;
  /* phone top bar names where back goes (the course), not the h1 right below it */
  return `<div class="view c-${p.c}">${tb('#/c/' + p.c, esc(cShort(p.c)))}
    <div class="pgrid">
      <div>
        <nav class="crumb"><a href="#/c/${p.c}">${esc(c.name)}</a>${ic('chl')}<span>الگوی ${fa(pos + 1)} از ${fa(list.length)}</span></nav>
        <header class="p-head"><h1>${esc(p.t)}</h1><div class="en">${esc(p.en)}</div>
          <div class="meta"><span>${esc(p.f)}</span><span>${ic('clock', 's')}${hours(p.rank.hours)}</span>${sheetSecOf(p.id) ? `<a class="sh-link tap" href="#/s/${p.c}/${sheetSecOf(p.id)}">${ic('book', 's')}برگه مرور</a>` : ''}</div></header>
        ${p.ls ? `<a class="lesson-card tap" href="${p.ls.href}"><span class="lc-ic">${ic('book')}</span><span class="lc-b"><b>${esc(p.ls.title)}</b><span>${esc(p.ls.note || '')}</span></span>${ic('arl', 's')}</a>` : ''}
        <nav class="stabs" aria-label="بخش‌ها">${(p.vd || []).length ? tab('vid', ic('play', 's'), 'ویدیو', false) : ''}${tab('read', '۱', 'یادآوری', s.read)}${tab('method', ic('bolt', 's'), 'روش', false, 'mob')}${tab('ex', '۲', 'مثال حل‌شده', s.ex)}${tab('pr', '۳', `تمرین ${fa(s.ans)} از ${fa(s.tot)}`, prDone)}</nav>

        ${(p.vd || []).length ? `<section class="sec" id="s-vid"><div class="sec-hd"><h2>ویدیوی کوتاه</h2></div>${p.vd.map(v => UI.vid === v.id ? vidFrame(v) : vidCard(v)).join('')}</section>` : ''}

        <section class="sec ${col ? 'collapsed' : ''}" id="s-read">
          <div class="sec-hd"><h2>یادآوری</h2><span class="x">${rv.length ? `<button class="lnk tap" data-act="collapse">${col ? 'باز کردن' : 'بستن'}${ic('chd', 's')}</button>` : ''}</span></div>
          ${rv.length ? `<div class="collapsed-bar">${ic('book', 's')}${fa(nTxt)} بخش${nFig ? ` و ${fa(nFig)} شکل` : ''}<button class="lnk tap" data-act="collapse" style="margin-inline-start:auto">باز کردن</button></div>
          <div class="paper">${rv.map(block).join('')}</div>` : ''}
          <div class="read-f">${s.read ? `<button class="btn ghost tap" data-act="goto" data-sec="ex">برو به مثال حل‌شده${ic('arl', 's')}</button>` : `<button class="btn tap" data-act="read-done">${ic('check', 's')}خواندم · برو به مثال</button>`}</div>
        </section>

        ${methodCard(p, 'inline', 'id="s-method"')}
        ${p.tbl && TABLES[p.tbl] ? `<section class="sec"><div class="sec-hd"><h2>جدول مقایسه</h2></div>${TABLES[p.tbl]()}</section>` : ''}
        ${p.w ? `<section class="sec"><div class="card tool"><div class="wg" data-w="${p.w}"></div></div></section>` : ''}

        <section class="sec" id="s-ex">
          <div class="sec-hd"><h2>مثال حل‌شده</h2><span class="x">${qref(exq)}</span></div>
          <div class="card qc"><div class="qmeta"><span class="src">${SRCN[exq.src] || ''}</span></div><div class="qtext">${rich(exq.t)}</div>${qFig(exq)}${optsStatic(exq)}${stepsHtml(exq, exq.s.length)}</div>
          <div class="read-f">${s.ex ? '' : `<button class="btn tap" data-act="ex-done">${ic('check', 's')}فهمیدم · برو به تمرین</button>`}</div>
        </section>

        <section class="sec" id="s-pr">
          <div class="sec-hd"><h2>تمرین</h2></div>
          <div class="panel pr-list">${prRows}</div>
          ${cta ? `<div class="read-f">${cta}</div>` : ''}
        </section>
        ${np ? `<a class="nextp tap c-${np.c}" href="#/p/${np.id}"><span class="k">الگوی بعدی</span><i class="dot"></i><b>${esc(np.t)}</b><span class="c">${esc(cShort(np.c))}</span>${ic('arl', 's')}</a>` : ''}
      </div>
      ${methodCard(p, 'side-only')}
    </div></div>`;
}
const YT_EMBED = 'https://www.youtube-nocookie.com/embed/', YT_WATCH = 'https://www.youtube.com/watch?v=';
function vidCard(v) {
  return `<button class="vid tap" data-act="vid-play" data-v="${v.id}"><span class="vp">${ic('play')}</span><span class="vb"><span class="vt" dir="auto">${esc(v.title)}</span><span class="vm"><span dir="auto">${esc(v.channel)}</span><span>${fa(v.duration)}</span><span>${v.lang === 'fa' ? 'فارسی' : 'انگلیسی'}</span></span></span></button>`;
}
function vidFrame(v) {
  return `<div class="vid-f"><iframe src="${YT_EMBED}${v.id}?autoplay=1&rel=0" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
    <div class="vid-ft"><span class="vm" dir="auto">${esc(v.channel)}</span><a class="lnk tap" href="${YT_WATCH}${v.id}" target="_blank" rel="noopener">باز کردن در یوتیوب${ic('ext', 's')}</a></div>`;
}
function vPdone(r) {
  const p = PAT[r.pid], s = pst(p.id), m = heroModel();
  const nextToday = (m.kind === 'go' || m.kind === 'start') && m.pid !== p.id ? PAT[m.pid] : null;
  const wrong = p.pr.filter(q => ansMark(q) === 'bad');
  const cs = cst(p.c);
  return `<div class="view c-${p.c}">${tb(`#/p/${p.id}`, esc(p.t))}
    <div style="max-width:600px;margin:9vh auto 0"><section class="card done-card">
      <div class="big">${ic('check', 'l')}</div>
      <div class="muted" style="font-size:13px;font-weight:700">${s.done ? 'الگو تمام شد' : 'تمرین تمام شد'}</div>
      <h2>${esc(p.t)}</h2>
      <div class="muted">${fa(s.right)} از ${fa(s.tot)} سوال درست در بار اول${m.kind === 'daydone' ? ' · کار امروز تمام شد' : ''}</div>
      <a class="prow tap c-${p.c}" href="#/c/${p.c}" style="width:100%;margin-top:8px;border-bottom:0"><span class="nm"><i class="dot"></i>${esc(COURSE[p.c].name)}</span><span class="ct">${fa(cs.done)} از ${fa(cs.n)} الگو</span>${segbar(p.c)}</a>
      <div class="acts">${nextToday ? `<a class="btn l tap c-${nextToday.c}" href="#/p/${nextToday.id}">بعدی ${esc(nextToday.t)}${ic('arl', 's')}</a>` : `<a class="btn l tap" href="#/">برگشت به امروز${ic('arl', 's')}</a>`}
        ${wrong.length ? `<a class="btn l ghost tap" href="#/q/${wrong[0]}">${ic('retry', 's')}دوباره حل کردن غلط</a>` : ''}</div>
    </section></div></div>`;
}
