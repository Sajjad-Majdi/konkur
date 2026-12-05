// Every picture and number of the running example is computed here, so the pictures can never disagree with the text.
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const REL={'!=':(a,b)=>a!==b,'<':(a,b)=>a<b,'=':(a,b)=>a===b};
const SYM={'!=':'≠','<':'&lt;','=':'='};
// Running example: six classes A-F, three periods 1-3. B's teacher cannot come in period 1 (unary).
const EX={vars:['A','B','C','D','E','F'],
  dom:{A:[1,2,3],B:[2,3],C:[1,2,3],D:[1,2,3],E:[1,2,3],F:[1,2,3]},
  full:{A:[1,2,3],B:[1,2,3],C:[1,2,3],D:[1,2,3],E:[1,2,3],F:[1,2,3]},
  unary:{B:[1]},
  cons:[['A','B','!='],['B','C','!='],['C','D','!='],['D','A','<'],['C','E','<'],['E','F','=']],
  pos:{A:[110,62],B:[330,62],C:[330,222],D:[110,222],E:[500,222],F:[650,222]}};
const ok=(c,x,a,y,b)=>c[0]===x?REL[c[2]](a,b):REL[c[2]](b,a); // c joins x and y
const consOf=(P,v)=>P.cons.filter(c=>c[0]===v||c[1]===v);
const other=(c,v)=>c[0]===v?c[1]:c[0];
const ltr=s=>'<span class="f">'+s+'</span>';
const cname=c=>ltr(c[0]+' '+SYM[c[2]]+' '+c[1]);
const dset=(x,d)=>'دامنه '+ltr(x)+' = '+ltr('{'+d.join(', ')+'}');
const CH=['#2f5fd0','#1f8a4c','#b9770e','#7a4bc4'];

// Draw the graph with its chips. o: {dom,pin,cross:{X:{v:'d1'}},hi,badge,red,blue,hide,note}
function drawG(P,o){
  o=o||{};const dom=o.dom||P.dom,pin=o.pin||{},cross=o.cross||{},hide=o.hide||[];
  let s='<svg viewBox="0 0 760 300" role="img" aria-label="گراف قیود" style="direction:ltr">';
  P.cons.forEach((c,i)=>{if(hide.includes(c[0])||hide.includes(c[1]))return;
    const [x1,y1]=P.pos[c[0]],[x2,y2]=P.pos[c[1]];
    const col=(o.red||[]).includes(i)?'var(--f)':(o.blue||[]).includes(i)?'var(--acc)':'var(--line)';
    const w=(o.red||[]).includes(i)||(o.blue||[]).includes(i)?5:3;
    s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}"/>`;
    const mx=(x1+x2)/2,my=(y1+y2)/2,vert=x1===x2;
    const lx=vert?mx+(x1<200?-34:34):mx,ly=vert?my+6:my-12;
    s+=`<text x="${lx}" y="${ly}" font-size="17" text-anchor="middle" fill="var(--soft)" font-weight="700">${c[0]}${SYM[c[2]]}${c[1]}</text>`;});
  P.vars.forEach(v=>{if(hide.includes(v))return;const [x,y]=P.pos[v];const hi=(o.hi||[]).includes(v);
    s+=`<circle cx="${x}" cy="${y}" r="24" fill="${hi?'var(--ys)':'var(--card)'}" stroke="${hi?'var(--y)':'var(--ink)'}" stroke-width="${hi?4:2}"/>`;
    s+=`<text x="${x}" y="${y+7}" font-size="21" text-anchor="middle" font-weight="800">${v}</text>`;
    (P.full[v]).forEach((val,k)=>{const cx=x-28+k*28,cy=y+44;const alive=dom[v].includes(val);const isPin=pin[v]===val;
      const cr=cross[v]&&cross[v][val];const fill=isPin?CH[val-1]:alive?'#fff':'#ecebe6';
      s+=`<g class="chp" data-v="${v}" data-val="${val}"><circle cx="${cx}" cy="${cy}" r="12" fill="${fill}" stroke="${alive||isPin?CH[val-1]:'#c9c5ba'}" stroke-width="${isPin?4:2}"/>`;
      s+=`<text x="${cx}" y="${cy+6}" font-size="15" text-anchor="middle" font-weight="800" fill="${isPin?'#fff':alive?CH[val-1]:'#b5b1a6'}">${val}</text>`;
      if(!alive&&!isPin)s+=`<line x1="${cx-11}" y1="${cy+11}" x2="${cx+11}" y2="${cy-11}" stroke="${cr==='new'?'var(--f)':'#9a968b'}" stroke-width="3"/>`;
      s+='</g>';});
    if(o.badge&&o.badge[v]!==undefined){s+=`<rect x="${x+16}" y="${y-44}" width="30" height="24" rx="8" fill="var(--v)"/><text x="${x+31}" y="${y-26}" font-size="15" text-anchor="middle" fill="#fff" font-weight="800">${o.badge[v]}</text>`;}
  });
  return s+'</svg>';
}
const copyDom=d=>Object.fromEntries(Object.entries(d).map(([k,v])=>[k,v.slice()]));

// Backtracking traces. mode: 'plain' | 'fc' | 'mrv' (= forward checking + MRV + Degree)
function btTrace(P,mode){
  const steps=[];let tries=0;const pin={};
  const degree=(v,a)=>consOf(P,v).filter(c=>!(other(c,v) in a)).length;
  function pick(a,d){
    const free=P.vars.filter(v=>!(v in a));
    if(mode!=='mrv')return {v:free[0],why:'به ترتیب الفبا نوبت '+ltr(free[0])+' است.'};
    const m=Math.min(...free.map(v=>d[v].length));const tied=free.filter(v=>d[v].length===m);
    if(tied.length===1)return {v:tied[0],why:'MRV: '+ltr(tied[0])+' با '+fa(m)+' مهره کمترین مقدار باقی‌مانده را دارد.'};
    const g=Math.max(...tied.map(v=>degree(v,a)));const t2=tied.filter(v=>degree(v,a)===g);
    return {v:t2[0],why:'MRV مساوی است ('+tied.map(ltr).join(' و ')+' هر کدام '+fa(m)+' مهره). Degree: '+ltr(t2[0])+' با '+fa(g)+' قید به متغیرهای مقدارنگرفته انتخاب می‌شود'+(t2.length>1?' (باز هم مساوی بود و ترتیب الفبا تصمیم گرفت)':'')+'.'};
  }
  function rec(a,d,depth){
    if(Object.keys(a).length===P.vars.length){steps.push({msg:'همه شش کلاس زنگ گرفتند و هیچ قیدی شکسته نشد. این یک جواب است.',dom:d,pin:{...a},tries,done:1});return true;}
    const {v,why}=pick(a,d);
    for(const val of d[v]){
      tries++;a[v]=val;
      const broken=consOf(P,v).filter(c=>(other(c,v) in a)&&!ok(c,v,val,other(c,v),a[other(c,v)]));
      if(broken.length){steps.push({msg:why+' مقدار '+ltr(v+' = '+val)+' را امتحان می‌کنیم. قید '+broken.map(cname).join(' و ')+' شکسته می‌شود، پس این مقدار رد می‌شود.',dom:d,pin:{...a},red:broken,tries});delete a[v];continue;}
      if(mode==='plain'){steps.push({msg:why+' مقدار '+ltr(v+' = '+val)+' را امتحان می‌کنیم. با کلاس‌هایی که زنگ گرفته‌اند قیدی شکسته نمی‌شود.',dom:d,pin:{...a},tries});
        if(rec(a,d,depth+1))return true;delete a[v];continue;}
      const nd=copyDom(d);nd[v]=[val];const cross={};let dead=null;const cut=[];
      consOf(P,v).forEach(c=>{const u=other(c,v);if(u in a)return;
        const keep=nd[u].filter(w=>ok(c,v,val,u,w));const gone=nd[u].filter(w=>!keep.includes(w));
        if(gone.length){cross[u]=Object.fromEntries(gone.map(g=>[g,'new']));cut.push(ltr(u)+' مهره '+gone.map(fa).join(' و ')+(gone.length>1?' را':' را')+' از دست می‌دهد');}
        nd[u]=keep;if(!keep.length&&!dead)dead=u;});
      const base=why+' مقدار '+ltr(v+' = '+val)+' را می‌گذاریم. '+(cut.length?'وارسی رو به جلو: '+cut.join('، ')+'. ':'وارسی رو به جلو از همسایه‌ها چیزی خط نمی‌زند. ');
      if(dead){steps.push({msg:base+'دامنه '+ltr(dead)+' خالی شد، پس این مقدار همین حالا رد می‌شود و لازم نیست پایین‌تر برویم.',dom:nd,pin:{...a},cross,hi:[dead],tries});delete a[v];continue;}
      steps.push({msg:base,dom:nd,pin:{...a},cross,tries});
      if(rec(a,nd,depth+1))return true;delete a[v];
    }
    steps.push({msg:'برای '+ltr(v)+' هیچ مقداری نماند. برمی‌گردیم'+(Object.keys(a).length?' و مقدار متغیر قبلی را عوض می‌کنیم.':'.'),dom:d,pin:{...a},hi:[v],tries,back:1});
    return false;
  }
  rec({},copyDom(P.dom),0);
  return steps;
}

// AC-3 trace on P with domains d. Arcs X→Y: clean X so that every value of X has a partner in Y.
function ac3Trace(P,d0){
  const d=copyDom(d0||P.dom);const arcs=[];P.cons.forEach(c=>{arcs.push([c[0],c[1],c]);arcs.push([c[1],c[0],c]);});
  const key=a=>a[0]+'→'+a[1];const q=arcs.slice();const count={};arcs.forEach(a=>count[key(a)]=0);
  const steps=[{msg:'در شروع همه '+fa(arcs.length)+' کمان در صف‌اند (هر قید دو کمان می‌سازد).',dom:copyDom(d),q:q.map(key),count:{...count}}];
  while(q.length){
    const a=q.shift();const [x,y,c]=a;count[key(a)]++;
    const gone=d[x].filter(vx=>!d[y].some(vy=>ok(c,x,vx,y,vy)));
    let msg='کمان '+ltr(x+'→'+y)+' را برمی‌داریم: برای هر مهره '+ltr(x)+' دنبال جفتی در '+ltr(y)+' می‌گردیم که قید '+cname(c)+' را درست کند. ';
    const cross={};let back=[];
    if(gone.length){d[x]=d[x].filter(v=>!gone.includes(v));cross[x]=Object.fromEntries(gone.map(g=>[g,'new']));
      msg+='مهره '+gone.map(fa).join(' و ')+' جفتی ندارد و خط می‌خورد، پس '+dset(x,d[x])+'. ';
      if(!d[x].length){steps.push({msg:msg+'دامنه خالی شد: مسئله جواب ندارد.',dom:copyDom(d),cross,q:q.map(key),cur:key(a),count:{...count},hi:[x]});return steps;}
      arcs.forEach(b=>{if(b[1]===x&&b[0]!==y&&!q.some(z=>key(z)===key(b))){q.push(b);back.push(key(b));}});
      msg+=back.length?'چون '+ltr(x)+' کوچک شد، کمان‌های رو به '+ltr(x)+' دوباره به صف برمی‌گردند: '+back.map(ltr).join('، ')+'.':'کمانی رو به '+ltr(x)+' نیست که بیرون از صف باشد، پس چیزی به صف اضافه نمی‌شود.';
    } else msg+='همه مهره‌ها جفت دارند و چیزی خط نمی‌خورد.';
    steps.push({msg,dom:copyDom(d),cross,q:q.map(key),cur:key(a),back,count:{...count},hi:[x]});
  }
  steps.push({msg:'صف خالی شد و AC-3 تمام شد. هیچ دامنه‌ای خالی نیست، ولی هنوز چند متغیر بیش از یک مهره دارند، پس هنوز معلوم نیست جواب چیست.',dom:copyDom(d),q:[],count:{...count},end:1});
  return steps;
}

// Cutset conditioning on the running example: pin C, then solve the rest (a forest) in two passes.
function treeTrace(P,cv){
  const d=copyDom(P.dom);d.C=[cv];const steps=[];const cross={};
  consOf(P,'C').forEach(c=>{const u=other(c,'C');const gone=d[u].filter(w=>!ok(c,'C',cv,u,w));if(gone.length){d[u]=d[u].filter(w=>!gone.includes(w));cross[u]=Object.fromEntries(gone.map(g=>[g,'new']));}});
  steps.push({msg:'مقدار '+ltr('C = '+cv)+' را ثابت می‌کنیم و C را از گراف برمی‌داریم. قیدهای C فقط دامنه همسایه‌هایش را کوچک می‌کنند: '+['B','D','E'].map(u=>dset(u,d[u])).join('، ')+'.',dom:copyDom(d),pin:{C:cv},cross,hide:[]});
  const empty=P.vars.find(v=>!d[v].length);
  if(empty){steps.push({msg:'دامنه '+ltr(empty)+' خالی شد. پس '+ltr('C = '+cv)+' به جواب نمی‌رسد و مقدار بعدی C را امتحان می‌کنیم.',dom:copyDom(d),pin:{C:cv},hi:[empty]});return steps;}
  const order=['A','B','D','E','F'],par={B:'A',D:'A',F:'E'};
  const cBy=(x,y)=>P.cons.find(c=>(c[0]===x&&c[1]===y)||(c[0]===y&&c[1]===x));
  steps.push({msg:'بقیه گراف دیگر دور ندارد: یک درخت با ریشه A (فرزندها B و D) و یک درخت با ریشه E (فرزند F). ترتیب را '+ltr('A, B, D, E, F')+' می‌گیریم؛ هر متغیر بعد از پدرش می‌آید.',dom:copyDom(d),pin:{C:cv},hi:['A','E']});
  for(let i=order.length-1;i>=0;i--){const ch=order[i],p=par[ch];if(!p)continue;const c=cBy(p,ch);
    const gone=d[p].filter(vp=>!d[ch].some(vc=>ok(c,p,vp,ch,vc)));const cr={};
    if(gone.length){d[p]=d[p].filter(v=>!gone.includes(v));cr[p]=Object.fromEntries(gone.map(g=>[g,'new']));}
    steps.push({msg:'گذر اول (معکوس، از آخر به اول): کمان '+ltr(p+'→'+ch)+' را سازگار می‌کنیم. '+(gone.length?'مهره '+gone.map(fa).join(' و ')+' از '+ltr(p)+' جفتی در '+ltr(ch)+' ندارد و خط می‌خورد.':'همه مهره‌های '+ltr(p)+' جفت دارند.'),dom:copyDom(d),pin:{C:cv},cross:cr,hi:[p,ch]});}
  const a={C:cv};
  order.forEach(v=>{const p=par[v];const c=p?cBy(p,v):null;const val=d[v].find(w=>!p||ok(c,p,a[p],v,w));a[v]=val;
    steps.push({msg:'گذر دوم (رو به جلو): '+ltr(v+' = '+val)+(p?'، اولین مهره‌ای که با '+ltr(p+' = '+a[p])+' جور است. گذر اول تضمین کرده که چنین مهره‌ای هست.':'، اولین مهره باقی‌مانده.'),dom:copyDom(d),pin:{...a},hi:[v]});});
  steps.push({msg:'جواب بدون حتی یک بار برگشت پیدا شد: '+ltr(P.vars.map(v=>v+'='+a[v]).join(', '))+'.',dom:copyDom(d),pin:{...a},done:1});
  return steps;
}

// Stepper widget: <div class="run" data-run="plain|fc|mrv|ac3|tree" data-c="2"></div>
document.querySelectorAll('.run').forEach(el=>{
  const kind=el.dataset.run;
  const steps=kind==='ac3'?ac3Trace(EX):kind==='tree'?treeTrace(EX,+el.dataset.c):btTrace(EX,kind);
  el.innerHTML='<div class="gbox"></div><div class="qstrip"></div><p class="rmsg"></p><div class="pbar"><button class="nx">قدم بعد ←</button> <button class="ghost rs">از اول</button> <button class="ghost al">تا آخر</button> <span class="cnt"></span></div>';
  let i=0;const nx=el.querySelector('.nx');
  function draw(){const s=steps[i];
    el.querySelector('.gbox').innerHTML=drawG(EX,{dom:s.dom,pin:s.pin,cross:s.cross,hi:s.hi,red:(s.red||[]).map(c=>EX.cons.indexOf(c)),
      blue:s.cur?[EX.cons.findIndex(c=>s.cur===c[0]+'→'+c[1]||s.cur===c[1]+'→'+c[0])]:[]});
    const qs=el.querySelector('.qstrip');
    if(kind==='ac3'){qs.innerHTML='<span class="ql">صف:</span>'+(s.q.length?s.q.map(k=>'<span class="tok'+((s.back||[]).includes(k)?' back':'')+'">'+k+'</span>').join(''):'<span class="ql">خالی</span>')+
      '<div class="cnts">'+Object.entries(s.count).map(([k,n])=>'<span class="ct'+(k===s.cur?' cur':'')+'"><b>'+k+'</b> '+fa(n)+'</span>').join('')+'</div>';}
    else qs.innerHTML=kind==='tree'?'':'<span class="ql">تعداد مقداردهی‌های امتحان‌شده تا این قدم: <b>'+fa(s.tries)+'</b></span>';
    el.querySelector('.rmsg').innerHTML=s.msg;
    el.querySelector('.cnt').textContent='قدم '+fa(i+1)+' از '+fa(steps.length);
    nx.disabled=i>=steps.length-1;nx.style.opacity=nx.disabled?.4:1;}
  nx.onclick=()=>{if(i<steps.length-1)i++;draw();};
  el.querySelector('.rs').onclick=()=>{i=0;draw();};
  el.querySelector('.al').onclick=()=>{i=steps.length-1;draw();};
  draw();
});

// Static snapshots: <div class="snap" data-pin="A:1,B:2" data-badge="mrv|deg|lcv:E"></div>
document.querySelectorAll('.snap').forEach(el=>{
  const pin={};(el.dataset.pin||'').split(',').filter(Boolean).forEach(p=>{const [k,v]=p.split(':');pin[k]=+v;});
  const d=copyDom(EX.dom);const cross={};
  Object.entries(pin).forEach(([v,val])=>{d[v]=[val];consOf(EX,v).forEach(c=>{const u=other(c,v);if(u in pin)return;const g=d[u].filter(w=>!ok(c,v,val,u,w));if(g.length){d[u]=d[u].filter(w=>!g.includes(w));cross[u]=Object.fromEntries(g.map(x=>[x,'new']));}});});
  let badge=null;const b=el.dataset.badge||'';
  if(b==='mrv')badge=Object.fromEntries(EX.vars.filter(v=>!(v in pin)).map(v=>[v,fa(d[v].length)]));
  if(b==='deg')badge=Object.fromEntries(EX.vars.filter(v=>!(v in pin)).map(v=>[v,fa(consOf(EX,v).filter(c=>!(other(c,v) in pin)).length)]));
  el.innerHTML=drawG(EX,{dom:d,pin,cross,badge,hi:(el.dataset.hi||'').split(',').filter(Boolean)});
});

// Puzzle: tap a chip to give that class that period; broken constraints turn red.
(function(){const el=document.getElementById('puzzle');if(!el)return;const pin={};
  function draw(){const red=[];EX.cons.forEach((c,i)=>{if(c[0] in pin&&c[1] in pin&&!REL[c[2]](pin[c[0]],pin[c[1]]))red.push(i);});
    el.querySelector('.gbox').innerHTML=drawG(EX,{dom:EX.dom,pin,red});
    const n=Object.keys(pin).length;
    el.querySelector('.rmsg').innerHTML=red.length?'قید '+red.map(i=>cname(EX.cons[i])).join(' و ')+' شکسته شده است (خط قرمز). یکی از دو مهره را عوض کن.':
      n===6?'<b>آفرین!</b> هر شش کلاس زنگ گرفتند و هیچ قیدی شکسته نشد. این یک جواب است.':'تا اینجا '+fa(n)+' کلاس از ۶ کلاس زنگ گرفته‌اند و هیچ قیدی شکسته نشده است.';
    el.querySelectorAll('.chp').forEach(g=>{g.style.cursor='pointer';g.onclick=()=>{const v=g.dataset.v,val=+g.dataset.val;
      if(!EX.dom[v].includes(val))return;if(pin[v]===val)delete pin[v];else pin[v]=val;draw();};});}
  el.innerHTML='<div class="gbox"></div><p class="rmsg"></p><div class="pbar"><button class="ghost rs">پاک کردن همه</button></div>';
  el.querySelector('.rs').onclick=()=>{Object.keys(pin).forEach(k=>delete pin[k]);draw();};draw();})();

// One arc: <div class="arcw" data-x="X" data-y="Y" data-dx="1,2,3" data-dy="1,2,3" data-rel="x!=y" data-lbl="X ≠ Y"></div>
document.querySelectorAll('.arcw').forEach(el=>{
  const X=el.dataset.x,Y=el.dataset.y,dx=el.dataset.dx.split(',').map(Number),dy=el.dataset.dy.split(',').map(Number);
  const f=Function('x','y','return ('+el.dataset.rel+');');const H=50+44*Math.max(dx.length,dy.length);
  const yy=k=>48+k*44;let shown=false;
  function draw(){let s='<svg viewBox="0 0 360 '+H+'" style="direction:ltr;max-width:360px">';
    s+='<text x="70" y="24" font-size="18" text-anchor="middle" font-weight="800">'+X+'</text><text x="290" y="24" font-size="18" text-anchor="middle" font-weight="800">'+Y+'</text>';
    s+='<text x="180" y="24" font-size="15" text-anchor="middle" fill="var(--soft)">'+el.dataset.lbl+'</text>';
    dx.forEach((a,i)=>dy.forEach((b,j)=>{if(f(a,b))s+='<line x1="88" y1="'+yy(i)+'" x2="272" y2="'+yy(j)+'" stroke="var(--acc)" stroke-width="2" opacity=".55"/>';}));
    dx.forEach((a,i)=>{const dead=shown&&!dy.some(b=>f(a,b));s+='<circle cx="70" cy="'+yy(i)+'" r="16" fill="'+(dead?'var(--fs)':'#fff')+'" stroke="'+(dead?'var(--f)':'var(--ink)')+'" stroke-width="2"/><text x="70" y="'+(yy(i)+6)+'" font-size="16" text-anchor="middle" font-weight="800">'+a+'</text>'+(dead?'<line x1="56" y1="'+(yy(i)+14)+'" x2="84" y2="'+(yy(i)-14)+'" stroke="var(--f)" stroke-width="3"/>':'');});
    dy.forEach((b,j)=>{s+='<circle cx="290" cy="'+yy(j)+'" r="16" fill="#fff" stroke="var(--ink)" stroke-width="2"/><text x="290" y="'+(yy(j)+6)+'" font-size="16" text-anchor="middle" font-weight="800">'+b+'</text>';});
    s+='</svg>';el.querySelector('.gbox').innerHTML=s;
    const dead=dx.filter(a=>!dy.some(b=>f(a,b)));
    el.querySelector('.rmsg').innerHTML=shown?(dead.length?'مهره '+dead.map(fa).join(' و ')+' از '+ltr(X)+' هیچ خطی ندارد و خط می‌خورد. نتیجه: '+dset(X,dx.filter(a=>!dead.includes(a)))+'.':'همه مهره‌های '+ltr(X)+' دست‌کم یک خط دارند، پس از '+ltr(X)+' چیزی خط نمی‌خورد.'):'هر خط آبی یک جفت مجاز است. قبل از زدن دکمه حدس بزن کدام مهره '+ltr(X)+' خط می‌خورد.';}
  el.innerHTML='<div class="gbox"></div><p class="rmsg"></p><div class="pbar"><button class="nx">سازگار کن '+ltr(X+'→'+Y)+'</button></div>';
  el.querySelector('.nx').onclick=()=>{shown=!shown;draw();};draw();
});

// Cutset game: <div class="cutg" data-n="A:80:60,B:..." data-e="A-B,B-C"></div>. Tap nodes to give them a value and remove them.
document.querySelectorAll('.cutg').forEach(el=>{
  const N=el.dataset.n.split(',').map(t=>{const [k,x,y]=t.split(':');return {k,x:+x,y:+y};});
  const E=el.dataset.e.split(',').map(t=>t.split('-'));const gone=new Set();
  const W=Math.max(...N.map(n=>n.x))+60,H=Math.max(...N.map(n=>n.y))+50;
  function forest(){const left=N.filter(n=>!gone.has(n.k)).map(n=>n.k);const ed=E.filter(([a,b])=>!gone.has(a)&&!gone.has(b));
    const par={};left.forEach(k=>par[k]=k);const find=k=>par[k]===k?k:(par[k]=find(par[k]));
    for(const [a,b] of ed){const ra=find(a),rb=find(b);if(ra===rb)return false;par[ra]=rb;}return true;}
  function draw(){let s='<svg viewBox="0 0 '+W+' '+H+'" style="direction:ltr;max-width:'+W+'px">';
    E.forEach(([a,b])=>{const A=N.find(n=>n.k===a),B=N.find(n=>n.k===b);const off=gone.has(a)||gone.has(b);
      s+='<line x1="'+A.x+'" y1="'+A.y+'" x2="'+B.x+'" y2="'+B.y+'" stroke="'+(off?'#e6e2d8':'var(--ink)')+'" stroke-width="3"'+(off?' stroke-dasharray="5 5"':'')+'/>';});
    N.forEach(n=>{const g=gone.has(n.k);s+='<g class="cn" data-k="'+n.k+'" style="cursor:pointer"><circle cx="'+n.x+'" cy="'+n.y+'" r="21" fill="'+(g?'var(--y)':'var(--card)')+'" stroke="'+(g?'var(--y)':'var(--ink)')+'" stroke-width="2"/><text x="'+n.x+'" y="'+(n.y+7)+'" font-size="19" text-anchor="middle" font-weight="800" fill="'+(g?'#fff':'var(--ink)')+'">'+n.k+'</text></g>';});
    s+='</svg>';el.querySelector('.gbox').innerHTML=s;
    el.querySelectorAll('.cn').forEach(g=>g.onclick=()=>{const k=g.dataset.k;gone.has(k)?gone.delete(k):gone.add(k);draw();});
    const t=forest();el.querySelector('.rmsg').innerHTML=(gone.size?'رأس‌های انتخاب‌شده (زرد): '+ltr([...gone].sort().join(', '))+'، یعنی '+fa(gone.size)+' رأس. ':'روی رأس‌ها بزن تا مقدار بگیرند و از گراف بیرون بروند. ')+
      (t?'<b>بقیه گراف دور ندارد</b> (درخت یا جنگل است)، پس با الگوریتم درختی حل می‌شود.':'بقیه گراف هنوز دور دارد.');}
  el.innerHTML='<div class="gbox"></div><p class="rmsg"></p>';draw();
});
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
  const KEY='csp-lesson-v1';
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

// 11) Final test: pick an option, then the answer and its reason show; score per set.
document.querySelectorAll('.tq').forEach(q=>{
  const key=+q.dataset.key;const lis=[...q.querySelectorAll('ol.opts>li')];
  lis.forEach((li,i)=>{li.onclick=()=>{if(q.classList.contains('done'))return;q.classList.add('done');
    const ok=i+1===key;q.dataset.ok=ok?'1':'0';li.classList.add(ok?'right':'wrong');lis[key-1].classList.add('right');
    const sec=q.closest('section');const all=[...sec.querySelectorAll('.tq')],dn=all.filter(x=>x.classList.contains('done'));
    const sc=sec.querySelector('.score');if(sc)sc.textContent='تا اینجا '+fa(dn.filter(x=>x.dataset.ok==='1').length)+' جواب درست از '+fa(dn.length)+' سوال جواب‌داده‌شده (این مجموعه '+fa(all.length)+' سوال دارد).';};});
});
