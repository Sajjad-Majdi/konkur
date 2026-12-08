// Every picture and number of the running examples is computed here, so the pictures can never disagree with the text.
// The same numbers are checked by verify.py (scratchpad) before each build.
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g,'٫').replace(/^-/,'−');
const ltr=s=>'<span class="f">'+s+'</span>';
const r2=x=>Math.round(x*100)/100;
const $$=(s,r)=>[...(r||document).querySelectorAll(s)];

// ---------- 1) The fruit-sorting robot (agent picture) ----------
function figRobot(o){
  o=o||{};const hi=o.hi||[];const H=k=>hi.includes(k);
  const box=(x,y,w,h,t,k,sub)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${H(k)?'var(--ys)':'var(--card)'}" stroke="${H(k)?'var(--y)':'var(--ink)'}" stroke-width="${H(k)?4:2}"/><text x="${x+w/2}" y="${y+h/2+(sub?-2:6)}" font-size="17" text-anchor="middle" font-weight="800">${t}</text>${sub?`<text x="${x+w/2}" y="${y+h/2+20}" font-size="13" text-anchor="middle" fill="var(--soft)">${sub}</text>`:''}`;
  let s='<svg viewBox="0 0 720 300" style="direction:ltr" role="img" aria-label="ربات میوه‌جداکن">';
  // belt = environment
  s+=`<rect x="20" y="210" width="680" height="54" rx="27" fill="${H('env')?'var(--ys)':'#e9e4d8'}" stroke="${H('env')?'var(--y)':'#cfc8b8'}" stroke-width="3"/>`;
  [80,170,260,350,440].forEach((x,i)=>{s+=`<circle cx="${x}" cy="237" r="17" fill="${i%3===1?'#c8402f':'#e0a21a'}"/>${i%3===1?`<circle cx="${x+5}" cy="232" r="4" fill="#5b2a14"/>`:''}`;});
  s+=`<text x="600" y="244" font-size="15" text-anchor="middle" fill="var(--soft)">محیط: خط بسته‌بندی</text>`;
  // sensors / program / actuator
  // reads right to left: sensors (right) → program → actuator (left)
  s+=box(510,40,170,90,'حسگرها','sen','دوربین و ترازو');
  s+=box(275,30,170,110,'برنامه عامل','prog','درک ← عمل');
  s+=box(40,40,170,90,'عملگر','act','دریچه جداکن');
  s+=`<path d="M595 205 L595 135" stroke="var(--acc)" stroke-width="3" marker-end="url(#ar)"/><path d="M508 85 L450 85" stroke="var(--acc)" stroke-width="3" marker-end="url(#ar)"/><path d="M273 85 L215 85" stroke="var(--acc)" stroke-width="3" marker-end="url(#ar)"/><path d="M125 135 L125 205" stroke="var(--acc)" stroke-width="3" marker-end="url(#ar)"/>`;
  s+=`<text x="615" y="180" font-size="13" fill="var(--acc)">درک</text><text x="105" y="180" font-size="13" fill="var(--acc)" text-anchor="end">عمل</text>`;
  if(o.perf)s+=`<rect x="215" y="156" width="290" height="36" rx="10" fill="${H('perf')?'var(--ys)':'var(--vs)'}" stroke="${H('perf')?'var(--y)':'var(--v)'}" stroke-width="2"/><text x="360" y="180" font-size="14" text-anchor="middle" font-weight="700">معیار کارایی: سهم میوه‌های درست‌جاافتاده</text>`;
  s+='<defs><marker id="ar" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9z" fill="var(--acc)"/></marker></defs>';
  return s+'</svg>';
}

// ---------- 2) Agent types ladder and the learning agent ----------
function figLadder(n){
  const rows=[['قاعده‌های شرط-عمل','واکنشی ساده: «الان چه می‌بینم؟»'],['+ حالت درونی (مدل جهان)','مدل‌محور: «جهان الان چه شکلی است؟»'],['+ هدف','هدف‌محور: «به کجا می‌خواهم برسم؟»'],['+ سودمندی','سودمندی‌محور: «کدام راه بهتر است؟»']];
  let s='<svg viewBox="0 0 720 '+(40+70*Math.min(n,4))+'" style="direction:ltr">';
  rows.slice(0,Math.min(n,4)).forEach((r,i)=>{const y=20+70*i,last=i===Math.min(n,4)-1;
    s+=`<rect x="${380-i*0}" y="${y}" width="320" height="54" rx="12" fill="${last?'var(--ys)':'var(--card)'}" stroke="${last?'var(--y)':'var(--ink)'}" stroke-width="${last?3:2}"/><text x="540" y="${y+34}" font-size="16" text-anchor="middle" font-weight="800">${r[0]}</text>`;
    s+=`<text x="360" y="${y+34}" font-size="15" text-anchor="end" fill="${last?'var(--ink)':'var(--soft)'}">${r[1]}</text>`;});
  return s+'</svg>';
}
function figLearner(hi){
  const B=(x,y,w,t,k,sub)=>`<rect x="${x}" y="${y}" width="${w}" height="62" rx="12" fill="${hi===k?'var(--ys)':'var(--card)'}" stroke="${hi===k?'var(--y)':'var(--ink)'}" stroke-width="${hi===k?4:2}"/><text x="${x+w/2}" y="${y+28}" font-size="16" text-anchor="middle" font-weight="800">${t}</text><text x="${x+w/2}" y="${y+50}" font-size="12.5" text-anchor="middle" fill="var(--soft)">${sub}</text>`;
  // environment on the left, agent on the right; percepts enter the critic, actions leave the performance element
  let s='<svg viewBox="0 0 720 340" style="direction:ltr">';
  s+=`<rect x="130" y="56" width="582" height="278" rx="16" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 5"/><text x="421" y="326" font-size="13" text-anchor="middle" fill="var(--soft)">عامل یادگیرنده</text>`;
  s+=`<rect x="8" y="56" width="104" height="278" rx="16" fill="#e9e4d8"/><text x="60" y="200" font-size="15" text-anchor="middle" fill="var(--soft)">محیط</text>`;
  s+=`<rect x="440" y="6" width="240" height="38" rx="10" fill="var(--vs)" stroke="var(--v)" stroke-width="2"/><text x="560" y="31" font-size="14" text-anchor="middle" font-weight="700">معیار کارایی (ثابت، بیرونی)</text>`;
  s+=B(450,70,220,'منتقد','critic','می‌سنجد با معیار ثابت');
  s+=B(450,160,220,'عنصر یادگیری','learn','عنصر کارایی را تغییر می‌دهد');
  s+=B(450,250,220,'مولد مسئله','gen','عمل تازه و آموزنده پیشنهاد می‌دهد');
  s+=B(160,160,220,'عنصر کارایی','perf','عمل را انتخاب می‌کند');
  const A=(d)=>`<path d="${d}" stroke="var(--acc)" stroke-width="2.5" fill="none" marker-end="url(#ar2)"/>`;
  s+=A('M560 46 L560 66')+A('M114 100 L446 100')+A('M560 134 L560 156')+A('M446 191 L384 191')+A('M560 224 L560 246')+A('M446 280 L330 226')+A('M158 205 L116 205');
  s+=`<text x="280" y="92" font-size="13" text-anchor="middle" fill="var(--acc)">درک</text><text x="137" y="198" font-size="13" text-anchor="middle" fill="var(--acc)">عمل</text><text x="415" y="183" font-size="12" text-anchor="middle" fill="var(--acc)">تغییر</text><text x="590" y="150" font-size="12" fill="var(--acc)">بازخورد</text>`;
  s+='<defs><marker id="ar2" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9z" fill="var(--acc)"/></marker></defs>';
  return s+'</svg>';
}

// ---------- 3) Rational agent: same agent, harder environment ----------
function wRational(el){
  const S={easy:{t:'خط روشن، یک نوار',best:98,agent:97},hard:{t:'نور کم، دو نوار، میوه‌های شبیه هم',best:81,agent:80}};
  let k='easy';
  el.innerHTML='<div class="ctl"><button data-k="easy">محیط ساده</button><button data-k="hard">محیط سخت</button></div><div class="svgb"></div><div class="msg"></div>';
  const draw=()=>{const v=S[k];
    $$('button',el).forEach(b=>b.classList.toggle('on',b.dataset.k===k));
    const bar=(y,w,c,t)=>`<rect x="140" y="${y}" width="${w*5}" height="30" rx="8" fill="${c}"/><text x="${150+w*5}" y="${y+21}" font-size="15">${fa(w)}٪</text><text x="130" y="${y+21}" font-size="14" text-anchor="end">${t}</text>`;
    el.querySelector('.svgb').innerHTML=`<svg viewBox="0 0 720 110" style="direction:ltr">${bar(15,v.best,'var(--t)','بهترین ممکن')}${bar(60,v.agent,'var(--acc)','همین عامل')}</svg>`;
    el.querySelector('.msg').innerHTML=`<b>${v.t}.</b> برنامه عامل عوض نشده است. ${k==='hard'?'سقف امتیاز پایین آمد، چون محیط سخت‌تر شد؛ عامل هنوز تقریباً بهترین کار ممکن را می‌کند، پس هنوز <b>عاقل</b> است.':'عامل تقریباً به سقف می‌رسد.'}`;};
  el.onclick=e=>{const b=e.target.closest('button');if(b){k=b.dataset.k;draw();}};draw();
}

// ---------- 4) Environment properties: four tasks, six switches ----------
const ENVP=[['کاملاً مشاهده‌پذیر','نیمه‌مشاهده‌پذیر','حسگر همه چیز لازم را می‌بیند؟'],['تک‌عاملی','چندعاملی','عامل دیگری هست که امتیازش به کار من گره خورده؟'],['قطعی','غیرقطعی','حالت بعد را حالت فعلی و عمل کامل تعیین می‌کند؟'],['اپیزودیک','ترتیبی','تصمیم الان روی تصمیم‌های بعد اثر دارد؟'],['ایستا','پویا','وقتی عامل فکر می‌کند، دنیا عوض می‌شود؟'],['گسسته','پیوسته','حالت‌ها و عمل‌ها شمردنی‌اند؟']];
const ENVS=[['کامل','نیمه'],['تک','چند'],['قطعی','غیرقطعی'],['اپیزودیک','ترتیبی'],['ایستا','پویا'],['گسسته','پیوسته']];
const ENVT=[['جدول کلمات متقاطع',[0,0,0,1,0,0],''],['شطرنج با ساعت',[0,1,0,1,2,0],'ستون ایستا/پویا جوابش «نیمه‌پویا» است: صفحه ثابت می‌ماند ولی ساعت امتیاز را عوض می‌کند، پس هر دو انتخاب قبول شد.'],['پوکر',[1,1,1,1,0,0],'کارت‌های حریف پنهان‌اند و ورق بر زدن تصادفی است.'],['ربات میوه‌جداکن',[1,0,1,0,1,1],'هر میوه جدا تصمیم گرفته می‌شود (اپیزودیک)، ولی نوار حرکت می‌کند (پویا) و دید دوربین ناقص است.']];
function wEnv(el){
  const pick=ENVT.map(()=>[null,null,null,null,null,null]);
  let h='<table class="envt"><tr><th>ویژگی</th>'+ENVT.map(t=>'<th>'+t[0]+'</th>').join('')+'</tr>';
  ENVP.forEach((p,i)=>{h+='<tr><th style="text-align:right">'+p[0]+' / '+p[1]+'<br><small style="color:var(--soft);font-weight:400">'+p[2]+'</small></th>'+ENVT.map((t,j)=>'<td data-i="'+i+'" data-j="'+j+'"><button data-v="0">'+ENVS[i][0]+'</button> <button data-v="1">'+ENVS[i][1]+'</button></td>').join('')+'</tr>';});
  h+='</table><div class="ctl"><button class="chk">بررسی جواب‌ها</button></div><div class="msg"></div>';
  el.innerHTML=h;
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.classList.contains('chk')){let ok=0,all=0;
      $$('td[data-i]',el).forEach(td=>{const i=+td.dataset.i,j=+td.dataset.j;let want=ENVT[j][1][i];const got=pick[j][i];
        const right=want===2?got!==null:got===want;all++;if(right)ok++;td.classList.toggle('ok',right);td.classList.toggle('no',!right);});
      el.querySelector('.msg').innerHTML='<b>'+fa(ok)+' از '+fa(all)+' درست.</b> '+ENVT.filter(t=>t[2]).map(t=>'<b>'+t[0]+':</b> '+t[2]).join(' ');return;}
    const td=b.closest('td');if(!td)return;pick[+td.dataset.j][+td.dataset.i]=+b.dataset.v;
    $$('button',td).forEach(x=>x.classList.toggle('sel',x===b));};
}

// ---------- 5) Overfitting: one slider, three models on the same points ----------
const OXT=[0,1,2,3,4,5,6,7],OYT=[2.5,2.4,3.9,2.8,3.0,1.0,1.1,0.0];
const OXS=[0.5,1.5,2.5,3.5,4.5,5.5,6.5],OYS=[2.5,3.3,3.5,2.9,1.9,0.9,0.5];
function polyfit(xs,ys,d){ // least squares on x scaled to [-1,1]
  const z=x=>(x-3.5)/3.5,n=d+1,A=[...Array(n)].map(()=>Array(n+1).fill(0));
  xs.forEach((x,k)=>{const p=[...Array(n)].map((_,i)=>z(x)**i);for(let i=0;i<n;i++){for(let j=0;j<n;j++)A[i][j]+=p[i]*p[j];A[i][n]+=p[i]*ys[k];}});
  for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];
    for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];for(let c=i;c<=n;c++)A[r][c]-=f*A[i][c];}}
  const c=A.map((row,i)=>row[n]/row[i]);return x=>c.reduce((s,ci,i)=>s+ci*z(x)**i,0);
}
const rms=(f,xs,ys)=>Math.sqrt(xs.reduce((s,x,i)=>s+(f(x)-ys[i])**2,0)/xs.length);
function wOverfit(el){
  const D=[[1,'خیلی ساده (خط)'],[3,'مناسب (درجه ۳)'],[7,'خیلی پیچیده (درجه ۷)']];let k=0;
  el.innerHTML='<div class="ctl"><span>پیچیدگی مدل:</span><input type="range" min="0" max="2" value="0" style="width:200px"><b class="lb"></b></div><div class="svgb"></div><div class="msg"></div>';
  const X=x=>40+x*85,Y=y=>250-y*45;
  const draw=()=>{const f=polyfit(OXT,OYT,D[k][0]);const tr=rms(f,OXT,OYT),te=rms(f,OXS,OYS);
    let s='<svg viewBox="0 0 720 300" style="direction:ltr"><rect x="30" y="10" width="640" height="260" fill="none" stroke="var(--line)"/>';
    let d='';for(let x=-0.1;x<=7.1;x+=0.05){const y=Math.max(-0.8,Math.min(5.6,f(x)));d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);}
    s+=`<clipPath id="ofc"><rect x="30" y="10" width="640" height="260"/></clipPath><path d="${d}" stroke="var(--acc)" stroke-width="3" fill="none" clip-path="url(#ofc)"/>`;
    OXT.forEach((x,i)=>s+=`<circle cx="${X(x)}" cy="${Y(OYT[i])}" r="7" fill="var(--ink)"/>`);
    OXS.forEach((x,i)=>s+=`<rect x="${X(x)-6}" y="${Y(OYS[i])-6}" width="12" height="12" fill="none" stroke="var(--y)" stroke-width="3"/>`);
    const bar=(y,v,c,t)=>`<text x="690" y="${y}" font-size="13" text-anchor="end">${t}</text><rect x="560" y="${y+5}" width="${Math.min(120,v*70)}" height="12" fill="${c}"/><text x="${565+Math.min(120,v*70)}" y="${y+16}" font-size="12">${fa(r2(v))}</text>`;
    s+=bar(30,tr,'var(--ink)','خطای داده آموزش')+bar(70,te,'var(--y)','خطای داده تازه');
    el.querySelector('.svgb').innerHTML=s+'</svg>';el.querySelector('.lb').textContent=D[k][1];
    el.querySelector('.msg').innerHTML=['خط ساده الگو را هم نمی‌گیرد: خطای آموزش و خطای داده تازه هر دو بالاست. این <b>کم‌برازش</b> است.','منحنی درجه ۳ شکل کلی را گرفته و نویز را رها کرده: کمترین خطا روی داده تازه. این همان مدل مناسب است.','منحنی درجه ۷ از همه نقطه‌های آموزش دقیقاً رد می‌شود (خطای آموزش صفر) ولی بین آن‌ها دیوانه‌وار بالا و پایین می‌رود و روی داده تازه بدترین است. این <b>بیش‌برازش</b> است: نویز را حفظ کرده.'][k];};
  el.querySelector('input').oninput=e=>{k=+e.target.value;draw();};draw();
}

// ---------- 6) Decision tree on the fruit table ----------
const FR=[ // [رنگ, اندازه, لکه, روز, کلاس(1 خوب)]
 ['زرد','بزرگ','ندارد','شنبه',1],['زرد','بزرگ','ندارد','یکشنبه',1],['زرد','بزرگ','ندارد','شنبه',1],['زرد','کوچک','ندارد','یکشنبه',1],['قرمز','بزرگ','ندارد','یکشنبه',1],['قرمز','کوچک','ندارد','شنبه',1],
 ['سبز','کوچک','دارد','شنبه',0],['سبز','کوچک','دارد','یکشنبه',0],['زرد','بزرگ','دارد','شنبه',0],['قرمز','کوچک','دارد','یکشنبه',0],['زرد','کوچک','ندارد','یکشنبه',0],['قرمز','بزرگ','ندارد','شنبه',0]];
const FEAT=['رنگ','اندازه','لکه','روز چیدن'];
const Bq=q=>q<=0||q>=1?0:-(q*Math.log2(q)+(1-q)*Math.log2(1-q));
function split(fi){const g={};FR.forEach(r=>{(g[r[fi]]=g[r[fi]]||[0,0])[r[4]?0:1]++;});return g;}
function gain(fi){const g=split(fi);return 1-Object.values(g).reduce((s,[p,n])=>s+(p+n)/FR.length*Bq(p/(p+n)),0);}
function wTree(el){
  let guess=null;
  el.innerHTML='<p style="margin:4px 0">اول حدس بزن: درخت کدام ویژگی را <b>اول</b> می‌پرسد؟</p><div class="ctl">'+FEAT.map((f,i)=>'<button data-f="'+i+'">'+f+'</button>').join('')+'</div><div class="out"></div><div class="msg"></div>';
  el.onclick=e=>{const b=e.target.closest('button[data-f]');if(!b)return;const fi=+b.dataset.f;if(guess===null)guess=fi;
    $$('button[data-f]',el).forEach(x=>x.classList.toggle('on',x===b));
    const g=split(fi);
    el.querySelector('.out').innerHTML='<div class="bars">'+Object.entries(g).map(([v,[p,n]])=>`<div class="gbx"><b>${v}</b><div class="dots"><span class="gd">${'●'.repeat(p)}</span><span class="bd">${'●'.repeat(n)}</span></div><small>${fa(p)} خوب، ${fa(n)} بد · آنتروپی ${fa(r2(Bq(p/(p+n))))}</small></div>`).join('')+'</div>';
    const all=FEAT.map((f,i)=>f+' '+ltr(r2(gain(i)).toFixed(2))).join('، ');
    el.querySelector('.msg').innerHTML=`بهره «${FEAT[fi]}» = ${ltr(r2(gain(fi)).toFixed(2))} بیت. `+(guess!==null?`<br>بهره همه ویژگی‌ها: ${all}. برنده «لکه» است${guess===2?' و حدست درست بود.':'؛ حدس اولت «'+FEAT[guess]+'» بود.'}`:'');};
}

// ---------- 7) The scatter: k-NN, SVM, kernel ----------
const PG=[[7,5],[5,7],[8,7],[9,5],[6,9],[9,8],[8,9]],PB=[[4,4],[1,2],[2,4],[3,1],[1,5],[5,1],[2,2]];
const STK={'7,5':9,'5,7':8,'8,7':1,'9,5':6,'6,9':2,'9,8':7,'8,9':3,'4,4':1,'1,2':5,'2,4':2,'3,1':8,'1,5':4,'5,1':0,'2,2':6};
const QP=[5,4.6],QN=2;
function maxMargin(G,Bd){let best={gap:-1e9};
  for(let a=0;a<3600;a++){const t=a*Math.PI/1800,w=[Math.cos(t),Math.sin(t)];
    const pg=G.map(p=>w[0]*p[0]+w[1]*p[1]),pb=Bd.map(p=>w[0]*p[0]+w[1]*p[1]);
    const gap=(Math.min(...pg)-Math.max(...pb))/2;if(gap>best.gap)best={gap,w,b:(Math.min(...pg)+Math.max(...pb))/2};}
  best.sv=[...G,...Bd].filter(p=>Math.abs(Math.abs(best.w[0]*p[0]+best.w[1]*p[1]-best.b)-best.gap)<1e-6);return best;}
function scSvg(o){
  const X=x=>40+x*28,Y=y=>300-y*28;let s='<svg viewBox="0 0 360 330" style="direction:ltr;max-width:420px">';
  s+=`<rect x="40" y="20" width="280" height="280" fill="none" stroke="var(--line)"/><text x="180" y="325" font-size="12" text-anchor="middle" fill="var(--soft)">وزن</text><text x="16" y="160" font-size="12" text-anchor="middle" fill="var(--soft)" transform="rotate(-90 16 160)">رسیدگی رنگ</text>`;
  if(o.line){const {w,b,gap}=o.line;const seg=(c,col,dash,wd)=>{const pts=[];[0,10].forEach(x=>{if(Math.abs(w[1])>1e-6)pts.push([x,(c-w[0]*x)/w[1]]);});[0,10].forEach(y=>{if(Math.abs(w[0])>1e-6)pts.push([(c-w[1]*y)/w[0],y]);});
      const ok=pts.filter(p=>p[0]>=-1e-6&&p[0]<=10+1e-6&&p[1]>=-1e-6&&p[1]<=10+1e-6);if(ok.length<2)return '';
      return `<line x1="${X(ok[0][0])}" y1="${Y(ok[0][1])}" x2="${X(ok[1][0])}" y2="${Y(ok[1][1])}" stroke="${col}" stroke-width="${wd}" ${dash?'stroke-dasharray="7 6"':''}/>`;};
    s+=seg(b-gap,'var(--soft)',1,2)+seg(b+gap,'var(--soft)',1,2)+seg(b,'var(--acc)',0,4);}
  (o.ring||[]).forEach(p=>s+=`<line x1="${X(o.q[0])}" y1="${Y(o.q[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="var(--y)" stroke-width="2.5"/>`);
  const svs=(o.line&&o.showSV)?o.line.sv.map(p=>p+''):[];
  (o.G||PG).forEach(p=>{s+=`<g class="pt" data-p="${p}"><circle cx="${X(p[0])}" cy="${Y(p[1])}" r="9" fill="var(--t)"/>${svs.includes(p+'')?`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="15" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`:''}${o.noise?`<text x="${X(p[0])+12}" y="${Y(p[1])-9}" font-size="12" fill="var(--v)" font-weight="800">${STK[p]}</text>`:''}</g>`;});
  (o.B||PB).forEach(p=>{s+=`<g class="pt" data-p="${p}"><rect x="${X(p[0])-8}" y="${Y(p[1])-8}" width="16" height="16" fill="var(--f)"/>${svs.includes(p+'')?`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="15" fill="none" stroke="var(--ink)" stroke-width="2.5"/>`:''}${o.noise?`<text x="${X(p[0])+12}" y="${Y(p[1])-9}" font-size="12" fill="var(--v)" font-weight="800">${STK[p]}</text>`:''}</g>`;});
  if(o.q)s+=`<text x="${X(o.q[0])}" y="${Y(o.q[1])+8}" font-size="24" text-anchor="middle" fill="var(--y)">★</text>${o.noise?`<text x="${X(o.q[0])+14}" y="${Y(o.q[1])+16}" font-size="12" fill="var(--v)" font-weight="800">${QN}</text>`:''}`;
  return s+'</svg>';
}
function knn(k,noise){const all=[...PG.map(p=>[p,1]),...PB.map(p=>[p,0])];
  const d=p=>Math.hypot(p[0]-QP[0],p[1]-QP[1],noise?STK[p]-QN:0);
  const near=all.sort((a,b)=>d(a[0])-d(b[0])).slice(0,k);const g=near.filter(x=>x[1]).length;return {near:near.map(x=>x[0]),good:g*2>k};}
function wKnn(el){let k=1,noise=false;
  el.innerHTML='<div class="ctl"><button data-k="1">k = ۱</button><button data-k="3">k = ۳</button><button class="nz">ویژگی بی‌ربط: شماره برچسب</button></div><div class="svgb"></div><div class="msg"></div>';
  const draw=()=>{const r=knn(k,noise);$$('button[data-k]',el).forEach(b=>b.classList.toggle('on',+b.dataset.k===k));el.querySelector('.nz').classList.toggle('on',noise);
    el.querySelector('.svgb').innerHTML=scSvg({q:QP,ring:r.near,noise});
    el.querySelector('.msg').innerHTML=`میوه تازه (ستاره) با ${fa(k)} همسایه نزدیک: <b>${r.good?'خوب':'بد'}</b>. `+(noise?'شماره برچسب هیچ ربطی به خوب و بد بودن میوه ندارد، ولی k-NN آن را هم‌وزن وزن و رنگ در فاصله حساب می‌کند و همسایه‌ها عوض می‌شوند.':k===1?'نزدیک‌ترین نقطه یک میوه بد است.':'دو تا از سه همسایه خوب‌اند و رأی برمی‌گردد.');};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k)k=+b.dataset.k;else noise=!noise;draw();};draw();}
function wSvm(el){let G=PG.slice(),Bd=PB.slice();
  el.innerHTML='<div class="svgb"></div><div class="ctl"><button class="rs ghost">همه نقطه‌ها برگردند</button></div><div class="msg">روی هر نقطه بزن تا حذف شود. اول یک نقطه دور از مرز را حذف کن، بعد یکی از نقطه‌های دایره‌دار را.</div>';
  const draw=(msg)=>{const L=maxMargin(G,Bd);el.querySelector('.svgb').innerHTML=scSvg({G,B:Bd,line:L,showSV:1});if(msg)el.querySelector('.msg').innerHTML=msg;};
  el.onclick=e=>{if(e.target.closest('.rs')){G=PG.slice();Bd=PB.slice();draw('همه نقطه‌ها برگشتند.');return;}
    const g=e.target.closest('.pt');if(!g)return;const p=g.dataset.p;const before=maxMargin(G,Bd);const wasSV=before.sv.map(x=>x+'').includes(p);
    const inG=G.some(x=>x+''===p);if((inG&&G.length<2)||(!inG&&Bd.length<2))return;
    G=G.filter(x=>x+''!==p);Bd=Bd.filter(x=>x+''!==p);const after=maxMargin(G,Bd);
    const moved=Math.abs(after.gap-before.gap)>1e-3||Math.abs(after.b-before.b)>1e-3;
    draw(wasSV?`نقطه ${ltr('('+p+')')} بردار پشتیبان بود. حذفش کردی و جاده ${moved?'<b>جابه‌جا و پهن‌تر شد</b>':'عوض نشد'}.`:`نقطه ${ltr('('+p+')')} دور از مرز بود. حذفش کردی و جاده <b>تکان نخورد</b>: SVM اصلاً به آن نگاه نمی‌کرد.`);};
  draw();}
const KG=[[0,0.5],[0.8,-0.6],[-0.7,0.3],[0.2,-1],[-0.4,-0.9],[1,0.3]],KB=[[2.2,0.4],[-2,1.2],[0.5,2.3],[-1.4,-1.8],[1.8,-1.5],[-2.3,-0.4],[1.2,2]];
function wKernel(el){let lift=false;
  el.innerHTML='<div class="ctl"><button class="lf">ببر به فضای تازه: f₁ = x₁² ، f₂ = x₂²</button></div><div class="svgb"></div><div class="msg"></div>';
  const draw=()=>{let s='<svg viewBox="0 0 360 330" style="direction:ltr;max-width:420px"><rect x="40" y="20" width="280" height="280" fill="none" stroke="var(--line)"/>';
    if(!lift){const X=x=>180+x*50,Y=y=>160-y*50;
      KG.forEach(p=>s+=`<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="var(--t)"/>`);KB.forEach(p=>s+=`<rect x="${X(p[0])-7}" y="${Y(p[1])-7}" width="14" height="14" fill="var(--f)"/>`);
      s+=`<text x="180" y="318" font-size="12" text-anchor="middle" fill="var(--soft)">x₁</text>`;}
    else{const X=x=>45+x*45,Y=y=>295-y*45;
      KG.forEach(p=>s+=`<circle cx="${X(p[0]**2)}" cy="${Y(p[1]**2)}" r="8" fill="var(--t)"/>`);KB.forEach(p=>s+=`<rect x="${X(p[0]**2)-7}" y="${Y(p[1]**2)-7}" width="14" height="14" fill="var(--f)"/>`);
      s+=`<line x1="${X(0)}" y1="${Y(3)}" x2="${X(3)}" y2="${Y(0)}" stroke="var(--acc)" stroke-width="4"/><text x="180" y="318" font-size="12" text-anchor="middle" fill="var(--soft)">f₁ = x₁²</text>`;}
    el.querySelector('.svgb').innerHTML=s+'</svg>';el.querySelector('.lf').classList.toggle('on',lift);
    el.querySelector('.msg').innerHTML=lift?'در فضای تازه همه میوه‌های خوب نزدیک گوشه‌اند و یک <b>خط</b> ('+ltr('f₁ + f₂ = 3')+') آن‌ها را جدا می‌کند. همین خط در فضای اول یک دایره است. این ترفند کرنل است: جداسازی در فضایی با بعد بالاتر.':'میوه‌های خوب وسط‌اند و بدها دورشان. هیچ خط راستی این دو دسته را جدا نمی‌کند.';};
  el.onclick=e=>{if(e.target.closest('.lf')){lift=!lift;draw();}};draw();}

// ---------- 8) Naive Bayes on the fruit table ----------
const NEWF={رنگ:'زرد',اندازه:'بزرگ',لکه:'دارد'};const NVALS={رنگ:3,اندازه:2,لکه:2};
function nbScore(cls,lap){const rows=FR.filter(r=>r[4]===cls);let p=rows.length/FR.length,parts=[[rows.length,FR.length]];
  ['رنگ','اندازه','لکه'].forEach(f=>{const fi=FEAT.indexOf(f);const n=rows.filter(r=>r[fi]===NEWF[f]).length;parts.push(lap?[n+1,rows.length+NVALS[f]]:[n,rows.length]);p*=lap?(n+1)/(rows.length+NVALS[f]):n/rows.length;});
  return {p,parts};}
function wNb(el){let lap=false;
  el.innerHTML='<p style="margin:4px 0">میوه تازه: <b>زرد، بزرگ، لکه دارد</b>. هر کسر از شمردن جدول بالا به دست می‌آید.</p><div class="out"></div><div class="ctl"><button class="lp">هموارسازی لاپلاس (+۱ به هر شمارش)</button></div><div class="msg"></div>';
  const draw=()=>{const g=nbScore(1,lap),b=nbScore(0,lap);const fr=([a,c])=>fa(a)+'/'+fa(c);
    const row=(t,r)=>`<div class="lbl" style="text-align:center"><b>${t}</b></div><div class="strip ${r.p===0?'grey':''}">${r.parts.map(x=>`<span class="${x[0]===0?'z':''}">${fr(x)}</span>`).join('×')} = <span>${fa(r2(r.p*1000)/1000)}</span></div>`;
    el.querySelector('.out').innerHTML=row('کلاس خوب',g)+row('کلاس بد',b);el.querySelector('.lp').classList.toggle('on',lap);
    const pb=b.p/(g.p+b.p);
    el.querySelector('.msg').innerHTML=lap?`با لاپلاس هیچ کسری صفر نیست. کلاس بد هنوز برنده است، ولی با احتمال ${ltr('≈ '+r2(pb).toFixed(2))}، نه قطعی. مخرج هر کسر «تعداد میوه‌های آن کلاس + تعداد مقدارهای آن ویژگی» است.`:'در کلاس خوب هیچ میوه لکه‌داری دیده نشده، پس کسرش صفر است و کل ضرب صفر می‌شود، هر قدر هم زرد و بزرگ بودن به میوه خوب بخورد. دسته‌بند <b>حتماً</b> می‌گوید بد (احتمال ۱).';};
  el.onclick=e=>{if(e.target.closest('.lp')){lap=!lap;draw();}};draw();}

// ---------- 9) seq2seq pictures and attention ----------
const SRC=['the','cat','sat','on','the','mat'],TGT=['گربه','روی','حصیر','نشست'];
const ATT={'گربه':[0.1,0.8,0.04,0.02,0.02,0.02],'روی':[0.03,0.05,0.07,0.75,0.05,0.05],'حصیر':[0.02,0.03,0.03,0.07,0.15,0.7],'نشست':[0.04,0.16,0.7,0.04,0.03,0.03]};
function figSeq(stage){
  let s='<svg viewBox="0 0 720 230" style="direction:ltr">';
  SRC.forEach((w,i)=>{const x=20+i*78,op=stage>=1?Math.max(0.25,0.3+0.14*i):1;
    s+=`<rect x="${x}" y="150" width="68" height="40" rx="8" fill="var(--accs)"/><text x="${x+34}" y="176" font-size="16" text-anchor="middle" opacity="${stage>=1?op:1}">${w}</text>`;
    if(stage>=1&&i<5)s+=`<path d="M${x+68} 170 L${x+78} 170" stroke="var(--acc)" stroke-width="2"/>`;});
  if(stage>=1)s+=`<rect x="490" y="70" width="70" height="70" rx="12" fill="var(--ys)" stroke="var(--y)" stroke-width="3"/><text x="525" y="110" font-size="13" text-anchor="middle" font-weight="800">بردار</text><text x="525" y="128" font-size="12" text-anchor="middle">طول ثابت</text><path d="M470 165 L500 142" stroke="var(--y)" stroke-width="3"/>`;
  if(stage>=2)TGT.forEach((w,i)=>{const x=575+(i%2)*72,y=20+Math.floor(i/2)*50;s+=`<rect x="${x}" y="${y}" width="64" height="38" rx="8" fill="var(--ts)"/><text x="${x+32}" y="${y+25}" font-size="15" text-anchor="middle">${w}</text>`;});
  if(stage>=1)s+=`<text x="230" y="215" font-size="13" text-anchor="middle" fill="var(--soft)">رمزگذار: یک واژه در هر گام، واژه‌های اول کم‌رنگ می‌شوند</text>`;
  return s+'</svg>';
}
function wAttn(el){let t='گربه';
  el.innerHTML='<div class="ctl">'+TGT.map(w=>'<button data-t="'+w+'">'+w+'</button>').join('')+'</div><div class="svgb"></div><div class="msg"></div>';
  const draw=()=>{let s='<svg viewBox="0 0 720 200" style="direction:ltr">';const tx=360;
    SRC.forEach((w,i)=>{const x=30+i*110,a=ATT[t][i];s+=`<line x1="${x+45}" y1="130" x2="${tx}" y2="48" stroke="var(--acc)" stroke-width="${1+a*14}" opacity="${0.25+a}"/><rect x="${x}" y="130" width="90" height="40" rx="8" fill="var(--accs)"/><text x="${x+45}" y="156" font-size="16" text-anchor="middle">${w}</text><text x="${x+45}" y="190" font-size="12" text-anchor="middle" fill="var(--soft)">${fa(Math.round(a*100))}٪</text>`;});
    s+=`<rect x="${tx-50}" y="10" width="100" height="40" rx="8" fill="var(--ts)" stroke="var(--t)" stroke-width="2"/><text x="${tx}" y="36" font-size="16" text-anchor="middle" font-weight="800">${t}</text>`;
    el.querySelector('.svgb').innerHTML=s+'</svg>';$$('button',el).forEach(b=>b.classList.toggle('on',b.dataset.t===t));
    el.querySelector('.msg').innerHTML=`رمزگشا برای ساختن «${t}» به <b>همه</b> واژه‌های مبدأ نگاه می‌کند و بیشترین وزن را به واژه مرتبط می‌دهد (وزن‌ها برای نمایش انتخاب شده‌اند). هیچ واژه‌ای در یک بردار ثابت گم نمی‌شود.`;};
  el.onclick=e=>{const b=e.target.closest('button');if(b){t=b.dataset.t;draw();}};draw();}

// ---------- 10) LRTA* in a corridor ----------
const LH={1:0,2:0,3:3,4:1,5:0,6:0},LSTART=2,LGOAL=6;
function lrtaRun(H0,start){const H={...H0};let s=start;const log=[{s,H:{...H}}];
  for(let k=0;k<30&&s!==LGOAL;k++){const nb=[s-1,s+1].filter(x=>x>=1&&x<=6);const c=nb.map(x=>1+H[x]);const m=Math.min(...c);const nx=nb[c.indexOf(m)];
    const old=H[s];H[s]=m;log.push({from:s,s:nx,nb,c,old,m,H:{...H}});s=nx;}
  return log;}
function figCorr(st){const X=i=>40+(i-1)*112;let s='<svg viewBox="0 0 720 250" style="direction:ltr">';
  for(let i=1;i<=6;i++){const h=st.H[i];s+=`<rect x="${X(i)}" y="40" width="96" height="60" rx="10" fill="${i===LGOAL?'var(--ts)':st.s===i?'var(--ys)':'var(--card)'}" stroke="${st.s===i?'var(--y)':'var(--ink)'}" stroke-width="${st.s===i?4:2}"/><text x="${X(i)+48}" y="78" font-size="18" text-anchor="middle" font-weight="800">${i===LGOAL?'هدف':'S'+i}</text>`;
    s+=`<rect x="${X(i)+28}" y="115" width="40" height="${h*28}" fill="${st.from===i?'var(--y)':'var(--accs)'}"/><text x="${X(i)+48}" y="${135+h*28}" font-size="15" text-anchor="middle" font-weight="800">H=${h}</text>`;}
  if(st.s)s+=`<text x="${X(st.s)+48}" y="30" font-size="22" text-anchor="middle">🤖</text>`;
  s+=`<text x="360" y="244" font-size="12" text-anchor="middle" fill="var(--soft)">ستون زیر هر خانه = تخمین H (عمق گودال). هر حرکت هزینه ۱ دارد.</text>`;
  return s+'</svg>';}
function wLrta(el){const log=lrtaRun(LH,LSTART),log2=lrtaRun(log[log.length-1].H,LSTART);let i=0,run=1;
  el.innerHTML='<div class="svgb"></div><div class="msg"></div><div class="pbar"><button class="nx">حرکت بعد ←</button> <button class="ghost rs">از اول</button> <button class="ghost r2">بار دوم با H یادگرفته</button> <span class="cnt"></span></div>';
  const L=()=>run===1?log:log2;
  const draw=()=>{const st=L()[i];el.querySelector('.svgb').innerHTML=figCorr(st);
    let m=i===0?(run===1?'ربات در S2 است. H ها همان تخمین اولیه h هستند. همسایه‌ها را با «۱ + H همسایه» مقایسه کن.':'بار دوم: H ها از بار اول مانده‌اند.'):
      `در S${st.from}: همسایه‌ها ${st.nb.map((x,k)=>ltr((x===LGOAL?'هدف':'S'+x)+': 1+'+(st.c[k]-1)+'='+st.c[k])).join(' و ')}. کمینه ${fa(st.m)} است، پس H(S${st.from}) از ${fa(st.old)} به ${fa(st.m)} ${st.m>st.old?'<b>بالا رفت</b>':'ماند'} و ربات به ${st.s===LGOAL?'هدف':'S'+st.s} رفت${st.s<st.from?' (به عقب! گودال هنوز پر نشده)':''}.`;
    if(i===L().length-1)m+=run===1?` <b>رسید، با ${fa(L().length-1)} حرکت.</b> یک بار دیگر از S2 شروع کن تا ببینی H یادگرفته چه می‌کند.`:` <b>این بار مستقیم رفت: ${fa(L().length-1)} حرکت.</b> گودال پر شده بود.`;
    el.querySelector('.msg').innerHTML=m;el.querySelector('.cnt').textContent='حرکت '+fa(i)+' از '+fa(L().length-1);};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('nx')&&i<L().length-1)i++;if(b.classList.contains('rs')){i=0;run=1;}if(b.classList.contains('r2')){i=0;run=2;}draw();};draw();}

// ---------- 11) MDP value iteration on an L-shaped grid ----------
const GR={a:[0,0],b:[1,0],c:[2,0],d:[2,1],G:[2,2]},GAM=0.5,RG=10,STEP=-1;
const MOVES={'بالا':[0,-1],'پایین':[0,1],'چپ':[-1,0],'راست':[1,0]};
function nextOf(s,m){const [x,y]=GR[s],[dx,dy]=MOVES[m];const t=Object.keys(GR).find(k=>GR[k][0]===x+dx&&GR[k][1]===y+dy);return t||s;}
function qv(V,s,m){const t=nextOf(s,m);return (t==='G'?RG:STEP)+GAM*(t==='G'?0:V[t]);}
function viRounds(){const R=[{a:0,b:0,c:0,d:0,G:0}];
  for(let k=0;k<8;k++){const V=R[R.length-1],N={G:0};['a','b','c','d'].forEach(s=>N[s]=Math.max(...Object.keys(MOVES).map(m=>qv(V,s,m))));
    if(['a','b','c','d'].every(s=>Math.abs(N[s]-V[s])<1e-9))break;R.push(N);}return R;}
function figGrid(V,prev){const X=x=>200+x*110,Y=y=>20+y*80;let s='<svg viewBox="0 0 720 270" style="direction:ltr">';
  Object.entries(GR).forEach(([k,[x,y]])=>{const ch=prev&&Math.abs(prev[k]-V[k])>1e-9;
    s+=`<rect x="${X(x)}" y="${Y(y)}" width="100" height="70" rx="10" fill="${k==='G'?'var(--ts)':ch?'var(--ys)':'var(--card)'}" stroke="${ch?'var(--y)':'var(--ink)'}" stroke-width="${ch?4:2}"/><text x="${X(x)+50}" y="${Y(y)+28}" font-size="15" text-anchor="middle" fill="var(--soft)">${k==='G'?'هدف (+۱۰)':k}</text><text x="${X(x)+50}" y="${Y(y)+56}" font-size="20" text-anchor="middle" font-weight="800">${k==='G'?'V=0':fa(V[k])}</text>`;});
  return s+'</svg>';}
function wVi(el){const R=viRounds();let i=0;
  el.innerHTML='<div class="svgb"></div><div class="msg"></div><div class="pbar"><button class="nx">دور بعد ←</button> <button class="ghost rs">از اول</button> <span class="cnt"></span></div>';
  const draw=()=>{el.querySelector('.svgb').innerHTML=figGrid(R[i],i?R[i-1]:null);
    const txt=['شروع: همه ارزش‌ها صفر.','دور ۱: فقط d می‌تواند با یک حرکت وارد هدف شود: '+ltr('10 + 0.5×0 = 10')+'. بقیه فعلاً هر کاری کنند '+ltr('−1 + 0.5×0 = −1')+' می‌گیرند.','دور ۲: خبر هدف به c رسید: '+ltr('−1 + 0.5×10 = 4')+'. خانه b هنوز خبر ندارد: '+ltr('−1 + 0.5×(−1) = −1.5')+'.','دور ۳: خبر به b رسید: '+ltr('−1 + 0.5×4 = 1')+'.','دور ۴: خبر به a رسید: '+ltr('−1 + 0.5×1 = −0.5')+'. دور بعد هیچ عددی عوض نمی‌شود؛ این‌ها همان V* هستند.'];
    el.querySelector('.msg').innerHTML=txt[i]||'';el.querySelector('.cnt').textContent='دور '+fa(i)+' از '+fa(R.length-1);
    el.querySelector('.nx').disabled=i>=R.length-1;};
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.classList.contains('nx')&&i<R.length-1)i++;if(b.classList.contains('rs'))i=0;draw();};draw();}

// ---------- static figures: <div class="svgb" data-fig="name:arg"> ----------
const FIG={robot:a=>figRobot({hi:a?a.split('+'):[],perf:!!a&&a.includes('perf')}),ladder:a=>figLadder(+a),learner:a=>figLearner(a),seq:a=>figSeq(+a),
  sc:a=>scSvg(a==='svm'?{line:maxMargin(PG,PB),showSV:1}:{}),corr:()=>figCorr({H:LH,s:LSTART}),grid:()=>figGrid(viRounds().slice(-1)[0])};
$$('[data-fig]').forEach(el=>{const [n,a]=el.dataset.fig.split(':');el.innerHTML=FIG[n](a);});
const WID={rational:wRational,env:wEnv,overfit:wOverfit,tree:wTree,knn:wKnn,svm:wSvm,kernel:wKernel,nb:wNb,attn:wAttn,lrta:wLrta,vi:wVi};
$$('.w[data-w]').forEach(el=>WID[el.dataset.w](el));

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
  const KEY='ml-agents-lesson-v1';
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
