/* views/sheet: a course cheat sheet («برگه مرور», content/<course>/cheatsheet.json) to read before solving.
   Sections in exam-frequency order, each a paper of review blocks with links to its patterns; an index that jumps
   to a section (sticky beside the text on desktop, on top on phone) and marks the one being read. */
function sheetSecOf(pid) {
  const p = PAT[pid], sh = p && SHEET[p.c];
  const s = sh ? sh.sections.find(x => (x.patterns || []).includes(pid)) : null;
  return s ? s.id : null;
}
function vSheet(r) {
  const c = COURSE[r.cid], sh = SHEET[c.id], ss = sh.sections;
  const idx = ss.map((s, i) => `<button class="shi tap" data-act="sh-go" data-sec="${esc(s.id)}"><span class="n">${fa(i + 1)}</span><span class="t">${esc(s.title)}</span></button>`).join('');
  const secs = ss.map((s, i) => {
    const pats = (s.patterns || []).filter(id => PAT[id]);
    return `<section class="sec shs" id="s-${esc(s.id)}">
      <div class="sh-hd"><span class="n">${fa(i + 1)}</span><h2>${esc(s.title)}</h2></div>
      <div class="paper">${s.blocks.map(block).join('')}</div>
      ${pats.map(id => `<a class="nextp sh-pat tap" href="#/p/${id}"><span class="k">الگو</span><i class="dot"></i><b>${esc(PAT[id].t)}</b>${ic('arl', 's')}</a>`).join('')}
    </section>`;
  }).join('');
  return `<div class="view c-${c.id}">${tb('#/c/' + c.id, esc(cShort(c.id)), undefined, 'برگه مرور')}
    <div class="shgrid">
      <header class="sh-top">
        <nav class="crumb"><a href="#/c/${c.id}">${esc(c.name)}</a>${ic('chl')}<span>برگه مرور</span></nav>
        <div class="p-head"><h1>${esc(sh.title)}</h1></div>
      </header>
      <nav class="sh-idx" aria-label="بخش‌ها"><div class="h">${ic('list', 's')}${fa(ss.length)} بخش · پرتکرارتر بالاتر</div>${idx}</nav>
      <div class="sh-main">${secs}</div>
    </div></div>`;
}
