// Every truth value on this page is computed here from the connective definitions, so a picture can never disagree with the text.
const imp=(a,b)=>!a||b, iff=(a,b)=>a===b;
const VARS={
  p:{n:'P',on:'🌧️',off:'☀️'},
  q:{n:'Q',on:'💦',off:'🚫'},
  r:{n:'R',on:'💧',off:'🟫'},
  s:{n:'S',on:'✅',off:'❌'}
};
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
function rows(vs){ // all rows, first variable changes slowest, F before T (like a class table)
  const out=[];const n=vs.length;
  for(let i=0;i<(1<<n);i++){const o={};vs.forEach((v,k)=>o[v]=!!(i>>(n-1-k)&1));out.push(o);}
  return out;
}
function ev(expr,env){return Function('imp','iff',...Object.keys(env),'return ('+expr+');')(imp,iff,...Object.values(env));}

// 1) World cards: data-vars="pqr", data-a="expr" (+ data-b for entailment, data-c for a condition).
document.querySelectorAll('.worlds').forEach(box=>{
  const vs=box.dataset.vars.split('');const A=box.dataset.a,B=box.dataset.b,C=box.dataset.c;
  const la=box.dataset.la||'α',lb=box.dataset.lb||'β',plain=!!box.dataset.plain;const WT=box.dataset.w?box.dataset.w.split(',').map(Number):null;const unit=box.dataset.unit||'روز';let wA=0,wC=0,wAC=0,wT=0;
  let html='<div class="cards'+(vs.length===3?' c8':'')+'">';let nA=0,nB=0,nCx=0,nC=0,nAC=0;const all=rows(vs);
  all.forEach((env,ri)=>{
    const a=A?ev(A,env):false,b=B?ev(B,env):false,c=C?ev(C,env):true;const wt=WT?WT[ri]:0;wT+=wt;if(a)wA+=wt;if(c)wC+=wt;if(a&&c)wAC+=wt;
    if(a)nA++;if(b)nB++;if(c)nC++;if(c&&a)nAC++;
    const cx=B&&a&&!b;if(cx)nCx++;
    let cls='card'+(C&&!c?' off':'')+(!B&&a&&c?' lit':'')+(cx?' cx':'');
    html+='<div class="'+cls+'">';
    if(B){html+='<div class="lamps"><span class="lamp'+(a?' on':'')+'">'+la+'</span><span class="lamp b'+(b?' on':'')+'">'+lb+'</span></div>';}
    else if(A){html+='<div class="lamps"><span class="lamp'+(a&&c?' on':'')+'">'+(a?'درست':'نادرست')+'</span></div>';}
    vs.forEach(v=>{const t=env[v];html+='<div class="vr"><span class="chip '+(t?'T':'F')+'">'+VARS[v].n+'</span>'+(plain?'':'<span class="ic">'+(t?VARS[v].on:VARS[v].off)+'</span>')+'</div>';});
    if(cx)html+='<div class="cxl">مثال نقض</div>';
    if(WT)html+='<div class="wt">'+fa(wt)+' '+unit+'</div>';
    html+='</div>';
  });
  html+='</div>';
  const tot=all.length;let sum='';
  if(WT){
    if(C) sum='کارت‌هایی که با شرط جورند روی هم '+fa(wC)+' '+unit+' هستند (بقیه کم‌رنگ شده‌اند). از این‌ها، کارت‌های روشن '+fa(wAC)+' '+unit+' هستند. پس احتمال شرطی برابر '+fa(wAC)+' تقسیم بر '+fa(wC)+' است.';
    else sum='کارت‌های روشن روی هم '+fa(wA)+' '+unit+' از '+fa(wT)+' '+unit+' هستند، پس احتمال این جمله '+fa(wA)+' تقسیم بر '+fa(wT)+' است.';
  }else if(B){
    sum='جمله '+la+' در '+fa(nA)+' کارت از '+fa(tot)+' کارت درست است و جمله '+lb+' در '+fa(nB)+' کارت. ';
    sum+=nCx===0?'هیچ کارتی نیست که '+la+' در آن درست و '+lb+' نادرست باشد، پس '+la+' ⊨ '+lb+' برقرار است.'
                :fa(nCx)+' کارت پیدا شد که '+la+' در آن درست ولی '+lb+' نادرست است (کارت قرمز)، پس '+la+' ⊨ '+lb+' برقرار نیست.';
  }else if(C){
    sum='از '+fa(tot)+' کارت، فقط '+fa(nC)+' کارت با شرط جور است (بقیه کم‌رنگ شده‌اند). جمله در '+fa(nAC)+' کارت از این '+fa(nC)+' کارت درست است، پس احتمالش '+fa(nAC)+' تقسیم بر '+fa(nC)+' است.';
  }else if(A){
    sum='این جمله در '+fa(nA)+' کارت از '+fa(tot)+' کارت درست است (کارت‌های روشن).';
    if(nA===tot)sum+=' چون در همه کارت‌ها درست است، بدیهی است.';
    else if(nA===0)sum+=' چون در هیچ کارتی درست نیست، تناقض است.';
    else sum+=' چون دست‌کم در یک کارت درست است، صدق‌پذیر است، ولی بدیهی نیست.';
  }
  if(!box.dataset.nosum)html+='<p class="sum">'+sum+'</p>';
  box.innerHTML=html;
});

// 2) Predict-then-reveal truth tables: cells with data-x="expr" show "؟" until tapped.
document.querySelectorAll('table.predict').forEach(t=>{
  const vs=t.dataset.vars.split('');
  const body=t.querySelector('tbody');
  rows(vs).forEach(env=>{
    const tr=document.createElement('tr');
    vs.forEach(v=>{const td=document.createElement('td');td.className=env[v]?'T':'F';td.textContent=env[v]?'T':'F';tr.appendChild(td);});
    t.querySelectorAll('thead th[data-x]').forEach(th=>{
      const val=ev(th.dataset.x,env);const td=document.createElement('td');
      td.className='ask';td.textContent='؟';td.title='اول حدس بزن، بعد بزن';
      td.onclick=()=>{td.className=val?'T':'F';td.textContent=val?'T':'F';};
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
  const btn=t.parentElement.querySelector('.showall');
  if(btn)btn.onclick=()=>t.querySelectorAll('td.ask').forEach(td=>td.click());
});

// 3) Connective playground.
(function(){
  const box=document.getElementById('play-conn'); if(!box) return;
  const st={P:true,Q:false};
  const ops=[['¬P',(p,q)=>!p],['P ∧ Q',(p,q)=>p&&q],['P ∨ Q',(p,q)=>p||q],['P ⇒ Q',(p,q)=>!p||q],['P ⇔ Q',(p,q)=>p===q]];
  const res=box.querySelector('.res');
  function draw(){
    box.querySelectorAll('button.tv').forEach(b=>{const v=st[b.dataset.v];b.textContent=b.dataset.v+' = '+(v?'درست':'نادرست');b.className='tv '+(v?'T':'F');});
    res.innerHTML=ops.map(([n,f])=>{const v=f(st.P,st.Q);return '<span>'+n+' = <b class="'+(v?'T':'F')+'">'+(v?'T':'F')+'</b></span>';}).join('');
  }
  box.querySelectorAll('button.tv').forEach(b=>b.onclick=()=>{st[b.dataset.v]=!st[b.dataset.v];draw();});
  draw();
})();

// 4) Step players: .player holds .stp blocks; "قدم بعد" shows one more.
document.querySelectorAll('.player').forEach(pl=>{
  const items=[...pl.querySelectorAll('.stp')];let i=1;
  const bar=document.createElement('div');bar.className='pbar';
  bar.innerHTML='<button class="nx">قدم بعد ←</button> <button class="ghost rs">از اول</button> <button class="ghost al">همه قدم‌ها</button> <span class="cnt"></span>';
  pl.appendChild(bar);
  const nx=bar.querySelector('.nx'),cnt=bar.querySelector('.cnt');
  function draw(){items.forEach((it,k)=>{it.style.display=k<i?'':'none';it.classList.toggle('cur',k===i-1);});
    nx.disabled=i>=items.length;nx.style.opacity=i>=items.length?.4:1;cnt.textContent='قدم '+fa(i)+' از '+fa(items.length);}
  nx.onclick=()=>{if(i<items.length)i++;draw();};
  bar.querySelector('.rs').onclick=()=>{i=1;draw();};
  bar.querySelector('.al').onclick=()=>{i=items.length;draw();};
  draw();
});

// 5) Tap a term to see its definition again.
document.querySelectorAll('.term').forEach(t=>{
  t.onclick=e=>{e.stopPropagation();const open=t.nextElementSibling&&t.nextElementSibling.classList.contains('tip');
    document.querySelectorAll('.tip').forEach(x=>x.remove());
    if(!open){const d=document.createElement('span');d.className='tip';d.textContent=t.dataset.def;t.after(d);}};
});
document.addEventListener('click',()=>document.querySelectorAll('.tip').forEach(x=>x.remove()));

// 6) One part at a time, sidebar with progress, overscroll to the next part.
(function(){
  const parts=[...document.querySelectorAll('main section.part')];
  const KEY='manteq-ehtemal-lesson-v1';
  let st={cur:parts[0].id,done:[],pos:{}};
  try{Object.assign(st,JSON.parse(localStorage.getItem(KEY)||'{}'));}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
  const title=s=>s.dataset.short||s.querySelector('h2').textContent.replace(/^[۰-۹0-9]+/,'').trim();
  const toc=document.getElementById('tocl');const links={};
  parts.forEach((s,i)=>{
    if(s.dataset.group){const g=document.createElement('div');g.className='grp';g.textContent=s.dataset.group;toc.appendChild(g);}
    const a=document.createElement('a');a.href='#'+s.id;
    a.innerHTML='<span class="dot">'+(i===0?'•':fa(i))+'</span><span>'+title(s)+'</span><span class="mini"><i></i></span>';
    a.onclick=e=>{e.preventDefault();show(s.id,true);document.getElementById('side').classList.remove('open');};
    toc.appendChild(a);links[s.id]=a;
    if(i<parts.length-1){const n=parts[i+1];const c=document.createElement('div');c.className='nextcard';
      c.innerHTML='<div><div class="nt">بخش بعد</div><b>'+title(n)+'</b></div><button>برو به بخش بعد ←</button>';
      c.querySelector('button').onclick=()=>show(n.id,false);s.appendChild(c);}
  });
  let cur=null,opened=0;
  function paint(){
    parts.forEach(s=>{links[s.id].classList.toggle('cur',s===cur);links[s.id].classList.toggle('done',st.done.includes(s.id));});
    const n=st.done.length;document.getElementById('pct').textContent=fa(n)+' از '+fa(parts.length)+' بخش';
    document.getElementById('pfill').style.width=(100*n/parts.length)+'%';
    const i=parts.indexOf(cur);const pt=document.querySelector('#pull .pt');
    pt.textContent=i<parts.length-1?'برای رفتن به بخش بعد («'+title(parts[i+1])+'») باز هم به پایین بکش':'این آخرین بخش درس است.';
    document.querySelector('#pull .pf').style.display=i<parts.length-1?'':'none';
  }
  function show(id,fromToc){
    const s=document.getElementById(id);if(!s||!parts.includes(s))return;
    if(cur)st.pos[cur.id]=scrollY;
    parts.forEach(p=>p.classList.toggle('active',p===s));cur=s;st.cur=id;opened=Date.now();save();
    history.replaceState(null,'','#'+id);paint();
    const y=fromToc&&st.pos[id]?st.pos[id]:0;window.scrollTo({top:y,behavior:'instant'});
    links[id].scrollIntoView({block:'nearest'});acc=0;bar(0);
  }
  function atBottom(){return innerHeight+scrollY>=document.documentElement.scrollHeight-4;}
  function onScroll(){
    if(!cur)return;const h=document.documentElement.scrollHeight-innerHeight;
    const r=h<=0?1:Math.min(1,scrollY/h);
    links[cur.id].querySelector('.mini i').style.width=(100*r)+'%';
    if(atBottom()&&Date.now()-opened>4000&&!st.done.includes(cur.id)){st.done.push(cur.id);save();paint();}
    st.pos[cur.id]=scrollY;
  }
  let acc=0,tm=null;const LIM=420;
  const bar=v=>document.querySelector('#pull .pf i').style.width=Math.min(100,100*v/LIM)+'%';
  function push(d){
    const i=parts.indexOf(cur);if(i>=parts.length-1)return;
    acc=Math.max(0,acc+d);bar(acc);clearTimeout(tm);tm=setTimeout(()=>{acc=0;bar(0);},900);
    if(acc>=LIM){if(!st.done.includes(cur.id)){st.done.push(cur.id);}show(parts[i+1].id,false);}
  }
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('wheel',e=>{if(e.deltaY>0&&atBottom())push(e.deltaY);else if(e.deltaY<0){acc=0;bar(0);}},{passive:true});
  let ty=null;
  addEventListener('touchstart',e=>{ty=e.touches[0].clientY;},{passive:true});
  addEventListener('touchmove',e=>{if(ty===null)return;const dy=ty-e.touches[0].clientY;if(dy>0&&atBottom()){acc=dy*1.6;bar(acc);}},{passive:true});
  addEventListener('touchend',()=>{if(acc>=LIM){const i=parts.indexOf(cur);if(i<parts.length-1){if(!st.done.includes(cur.id))st.done.push(cur.id);show(parts[i+1].id,false);}}acc=0;bar(0);ty=null;});
  document.querySelectorAll('main a[href^="#s"]').forEach(a=>a.onclick=e=>{e.preventDefault();show(a.getAttribute('href').slice(1),false);});
  document.getElementById('menu').onclick=e=>{e.stopPropagation();document.getElementById('side').classList.toggle('open');};
  document.getElementById('resetp').onclick=()=>{if(confirm('پیشرفت خواندن پاک شود؟')){st={cur:parts[0].id,done:[],pos:{}};save();show(parts[0].id,false);}};
  const h=location.hash.slice(1);
  show(parts.some(p=>p.id===h)?h:st.cur,true);
})();


// 7) Bayes-net drawings. Net: A cloudy, B sprinkler, C rain, D wet, E slip.
const NET={pos:{A:[200,38],B:[90,128],C:[310,128],D:[200,218],E:[200,300]},
  name:{A:'ابری',B:'آب‌پاش',C:'باران',D:'زمین خیس',E:'لیز خوردن'},
  edges:[['A','B'],['A','C'],['B','D'],['C','D'],['D','E']]};
function netSVG(g,cls){ // cls: {node:'class'}
  let s='<svg viewBox="0 0 400 335" class="bn" role="img"><defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--soft)"/></marker></defs>';
  g.edges.forEach(([a,b])=>{const p=g.pos[a],q=g.pos[b],dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
    s+='<line x1="'+(p[0]+ux*30)+'" y1="'+(p[1]+uy*30)+'" x2="'+(q[0]-ux*32)+'" y2="'+(q[1]-uy*32)+'" stroke="var(--soft)" stroke-width="2.5" marker-end="url(#ar)" data-e="'+a+b+'"/>';});
  Object.keys(g.pos).forEach(k=>{const [x,y]=g.pos[k];s+='<g class="nd '+((cls&&cls[k])||'')+'" data-n="'+k+'"><circle cx="'+x+'" cy="'+y+'" r="29"/><text x="'+x+'" y="'+(y-3)+'" class="nl">'+k+'</text><text x="'+x+'" y="'+(y+15)+'" class="nn">'+g.name[k]+'</text></g>';});
  return s+'</svg>';
}
document.querySelectorAll('.bnet').forEach(el=>{const c={};(el.dataset.hl||'').split(',').filter(Boolean).forEach(x=>{const [n,k]=x.split(':');c[n]=k;});el.innerHTML=netSVG(NET,c);});

// 8) Path game: observe nodes, see which paths are open.
(function(){
  const box=document.getElementById('dsep');if(!box)return;
  const g=NET,obs=new Set();let pair=['B','C'];
  const par=n=>g.edges.filter(e=>e[1]===n).map(e=>e[0]),ch=n=>g.edges.filter(e=>e[0]===n).map(e=>e[1]);
  const desc=n=>{const out=[];const st=[...ch(n)];while(st.length){const x=st.pop();if(!out.includes(x)){out.push(x);st.push(...ch(x));}}return out;};
  const nb=n=>[...par(n),...ch(n)];
  function paths(x,y){const res=[];(function go(p){const l=p[p.length-1];if(l===y){res.push(p.slice());return;}nb(l).forEach(n=>{if(!p.includes(n)){p.push(n);go(p);p.pop();}});})([x]);return res;}
  const isEdge=(a,b)=>g.edges.some(e=>e[0]===a&&e[1]===b);
  function judge(p){
    for(let i=1;i<p.length-1;i++){const a=p[i-1],n=p[i],b=p[i+1];const col=isEdge(a,n)&&isEdge(b,n);
      if(col){if(!obs.has(n)&&!desc(n).some(d=>obs.has(d)))return [false,'در '+g.name[n]+' ('+n+') دو فلش به هم می‌رسند و نه خودش دیده شده و نه هیچ‌کدام از نوادگانش، پس این مسیر بسته است.'];}
      else if(obs.has(n))return [false,g.name[n]+' ('+n+') دیده شده و فلش‌ها در آن به هم نمی‌رسند، پس این مسیر را می‌بندد.'];}
    let why='هیچ گرهی این مسیر را نمی‌بندد، پس اطلاعات از آن رد می‌شود.';
    for(let i=1;i<p.length-1;i++){const a=p[i-1],n=p[i],b=p[i+1];if(isEdge(a,n)&&isEdge(b,n))why='در '+g.name[n]+' ('+n+') دو فلش به هم می‌رسند و '+(obs.has(n)?'خودش':'یکی از نوادگانش')+' دیده شده، پس این گره مسیر را باز کرده است.';}
    return [true,why];
  }
  function draw(){
    const cls={};obs.forEach(n=>cls[n]='obs');pair.forEach(n=>cls[n]=(cls[n]||'')+' end');
    box.querySelector('.g').innerHTML=netSVG(g,cls);
    box.querySelectorAll('.nd').forEach(nd=>nd.onclick=()=>{const n=nd.dataset.n;if(pair.includes(n))return;obs.has(n)?obs.delete(n):obs.add(n);draw();});
    const ps=paths(pair[0],pair[1]);let open=0;
    let h='<p><b>مسیرهای بین '+g.name[pair[0]]+' و '+g.name[pair[1]]+':</b></p><ul class="paths">';
    ps.forEach(p=>{const [o,w]=judge(p);if(o)open++;h+='<li class="'+(o?'op':'cl')+'"><span class="f">'+p.join(' – ')+'</span> '+(o?'باز است.':'بسته است.')+' '+w+'</li>';});
    h+='</ul><p class="verdict '+(open?'dep':'ind')+'">'+(open?'دست‌کم یک مسیر باز است، پس با این دانسته‌ها '+g.name[pair[0]]+' و '+g.name[pair[1]]+' روی هم اثر می‌گذارند (مستقل نیستند).':'همه مسیرها بسته‌اند، پس با این دانسته‌ها '+g.name[pair[0]]+' و '+g.name[pair[1]]+' از هم مستقل‌اند.')+'</p>';
    box.querySelector('.out').innerHTML=h;
    box.querySelectorAll('.pairs button').forEach(b=>b.classList.toggle('ghost',b.dataset.p!==pair.join('')));
  }
  box.querySelectorAll('.pairs button').forEach(b=>b.onclick=()=>{pair=b.dataset.p.split('');pair.forEach(n=>obs.delete(n));draw();});
  draw();
})();

// 9) Markov blanket picker.
(function(){
  const box=document.getElementById('mblanket');if(!box)return;const g=NET;
  const par=n=>g.edges.filter(e=>e[1]===n).map(e=>e[0]),ch=n=>g.edges.filter(e=>e[0]===n).map(e=>e[1]);
  function draw(n){const P=par(n),C=ch(n),S=[...new Set(C.flatMap(par))].filter(x=>x!==n&&!P.includes(x));
    const cls={};Object.keys(g.pos).forEach(k=>cls[k]='fade');cls[n]='me';P.forEach(k=>cls[k]='mp');C.forEach(k=>cls[k]='mc');S.forEach(k=>cls[k]='ms');
    box.querySelector('.g').innerHTML=netSVG(g,cls);
    box.querySelectorAll('.nd').forEach(nd=>nd.onclick=()=>draw(nd.dataset.n));
    const nm=a=>a.length?a.map(k=>g.name[k]+' ('+k+')').join(' و '):'ندارد';
    box.querySelector('.out').innerHTML='<p>پوشش مارکوف <b>'+g.name[n]+' ('+n+')</b>: والدها: '+nm(P)+'. فرزندها: '+nm(C)+'. والدهای دیگر فرزندها: '+nm(S)+'.</p>';}
  draw(box.dataset.start||'C');
})();

// 10) Sampler on the running net: estimate P(C=1 | B=1, D=1) (exact 1/2).
(function(){
  const box=document.getElementById('sampler');if(!box)return;
  const pB={1:.1,0:.2},pC={1:.8,0:.1},pD={'11':1,'10':.5,'01':.9,'00':0};
  const r=Math.random;
  function rej(n){let kept=0,c1=0;for(let i=0;i<n;i++){const a=r()<.5?1:0,b=r()<pB[a]?1:0,c=r()<pC[a]?1:0,d=r()<pD[''+b+c]?1:0;if(b===1&&d===1){kept++;if(c)c1++;}}return {kept,c1};}
  function lw(n){let w1=0,wt=0;for(let i=0;i<n;i++){const a=r()<.5?1:0,c=r()<pC[a]?1:0;const w=pB[a]*pD['1'+c];wt+=w;if(c)w1+=w;}return {w1,wt};}
  box.querySelector('.rj').onclick=()=>{const x=rej(1000);box.querySelector('.o1').innerHTML='از ۱۰۰۰ نمونه فقط '+fa(x.kept)+' نمونه با شاهد جور بود و بقیه دور ریخته شد. در '+fa(x.c1)+' تا از این‌ها باران آمده، پس تخمین <span class="f">'+(x.kept?(x.c1/x.kept).toFixed(2):'—')+'</span> است.';};
  box.querySelector('.lw').onclick=()=>{const x=lw(1000);box.querySelector('.o2').innerHTML='هر ۱۰۰۰ نمونه نگه داشته شد. جمع وزن همه نمونه‌ها '+x.wt.toFixed(1)+' و جمع وزن نمونه‌های بارانی '+x.w1.toFixed(1)+' است، پس تخمین <span class="f">'+(x.w1/x.wt).toFixed(2)+'</span> است.';};
})();

// 11) Final test: pick an option, then the answer and its reason show; score per set.
document.querySelectorAll('.tq').forEach(q=>{
  const key=+q.dataset.key;const lis=[...q.querySelectorAll('ol.opts>li')];
  lis.forEach((li,i)=>{li.onclick=()=>{if(q.classList.contains('done'))return;q.classList.add('done');
    const ok=i+1===key;q.dataset.ok=ok?'1':'0';li.classList.add(ok?'right':'wrong');lis[key-1].classList.add('right');
    const sec=q.closest('section');const all=[...sec.querySelectorAll('.tq')],dn=all.filter(x=>x.classList.contains('done'));
    const sc=sec.querySelector('.score');if(sc)sc.textContent='تا اینجا '+fa(dn.filter(x=>x.dataset.ok==='1').length)+' جواب درست از '+fa(dn.length)+' سوال جواب‌داده‌شده (این مجموعه '+fa(all.length)+' سوال دارد).';};});
});
