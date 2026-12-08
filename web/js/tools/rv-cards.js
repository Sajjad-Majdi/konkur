/* tools/rv-cards: small pictures for the illustrated recap cards (reviewStyle "cards"). Each picture is the final
   frame of the matching lesson widget, so the card brings the lesson back at a glance. Site palette only. */
function cdSvg(w,h,label,body){return '<svg viewBox="0 0 '+w+' '+h+'" class="rc-svg" role="img" aria-label="'+label+'" style="direction:ltr">'+body+'</svg>';}
function cdBox(x,y,w,h,t,on){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="'+(on?'var(--amber-soft)':'var(--raised)')+'" stroke="'+(on?'var(--amber)':'var(--line-2)')+'" stroke-width="'+(on?2:1.2)+'"/>'+(t?'<text x="'+(x+w/2)+'" y="'+(y+h/2+4)+'" font-size="10.5" text-anchor="middle" fill="var(--ink)" font-weight="700">'+t+'</text>':'');}
var CD_AR='<defs><marker id="cdar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="var(--c)"/></marker></defs>';
function cdArr(x1,y1,x2,y2){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="var(--c)" stroke-width="1.6" marker-end="url(#cdar)"/>';}

regFig('figCdLoop',function(){
  return cdSvg(140,100,'عامل و محیط',CD_AR+cdBox(8,30,52,40,'عامل',1)+cdBox(84,30,48,40,'محیط')+
    '<path d="M84 40 C70 20 70 20 60 38" fill="none" stroke="var(--c)" stroke-width="1.6" marker-end="url(#cdar)"/><path d="M60 62 C70 82 70 82 84 62" fill="none" stroke="var(--c)" stroke-width="1.6" marker-end="url(#cdar)"/>'+
    '<text x="70" y="16" font-size="9.5" text-anchor="middle" fill="var(--ink-2)">درک</text><text x="70" y="96" font-size="9.5" text-anchor="middle" fill="var(--ink-2)">عمل</text>');
});
regFig('figCdLadder',function(){
  var s='';['شرط-عمل','+ مدل','+ هدف','+ سودمندی'].forEach(function(t,i){s+=cdBox(20+i*6,74-i*22,100-i*12,18,t,i===3);});
  return cdSvg(140,100,'نردبان انواع عامل',s);
});
regFig('figCdLearn',function(){
  return cdSvg(140,100,'یادگیری در عامل',CD_AR+'<rect x="4" y="4" width="96" height="92" rx="8" fill="none" stroke="var(--line-2)" stroke-dasharray="4 3"/>'+
    cdBox(10,12,40,22,'منتقد')+cdBox(56,12,40,22,'کارایی',1)+cdBox(10,44,40,22,'یادگیری')+cdBox(56,70,40,20,'مولد')+
    '<circle cx="30" cy="82" r="9" fill="var(--ai-soft)" stroke="var(--ai)"/><text x="30" y="85" font-size="8" text-anchor="middle" fill="var(--ink)">دانش</text>'+
    cdArr(136,30,102,30)+'<text x="120" y="22" font-size="8.5" text-anchor="middle" fill="var(--ink-2)">داده</text><text x="120" y="48" font-size="8" text-anchor="middle" fill="var(--ink-3)">برچسب</text><text x="120" y="60" font-size="8" text-anchor="middle" fill="var(--ink-3)">پاداش</text><text x="120" y="72" font-size="8" text-anchor="middle" fill="var(--ink-3)">هیچ</text>');
});
regFig('figCdFit',function(){
  var pts=[[10,60],[26,58],[42,34],[58,52],[74,48],[90,78],[106,76],[122,92]],s='';
  var dot=function(o){var r='';pts.forEach(function(p){r+='<circle cx="'+(p[0]/3+o)+'" cy="'+(p[1]*0.8+4)+'" r="1.8" fill="var(--ink)"/>';});return r;};
  s+=dot(0)+'<line x1="2" y1="44" x2="44" y2="80" stroke="var(--bad)" stroke-width="1.6"/>';
  s+=dot(48)+'<path d="M50 50 C62 28 70 40 78 46 S88 80 92 80" fill="none" stroke="var(--ok)" stroke-width="1.6"/>';
  s+=dot(96)+'<path d="M98 52 L103 50 L106 20 L109 46 L114 44 L117 84 L122 64 L127 80 L136 70" fill="none" stroke="var(--bad)" stroke-width="1.6"/>';
  return cdSvg(140,100,'کم‌برازش، مناسب، بیش‌برازش',s+'<text x="22" y="97" font-size="8.5" text-anchor="middle" fill="var(--ink-3)">کم</text><text x="70" y="97" font-size="8.5" text-anchor="middle" fill="var(--ok)">مناسب</text><text x="118" y="97" font-size="8.5" text-anchor="middle" fill="var(--ink-3)">بیش</text>');
});
regFig('figCdParam',function(){
  return cdSvg(140,100,'پارامتری و غیرپارامتری',cdBox(6,14,60,56,'')+'<text x="36" y="34" font-size="11" text-anchor="middle" fill="var(--ink)" font-weight="700">w₁ w₂ w₃</text><text x="36" y="56" font-size="8.5" text-anchor="middle" fill="var(--ink-3)">عدد ثابت</text>'+
    cdBox(74,14,60,56,'')+'<g fill="var(--ok)"><circle cx="86" cy="28" r="3"/><circle cx="98" cy="36" r="3"/><circle cx="112" cy="26" r="3"/><circle cx="122" cy="40" r="3"/></g><g fill="var(--bad)"><rect x="84" y="48" width="6" height="6"/><rect x="100" y="54" width="6" height="6"/><rect x="116" y="50" width="6" height="6"/></g>'+
    '<text x="36" y="88" font-size="9" text-anchor="middle" fill="var(--ink-2)">پارامتری</text><text x="104" y="88" font-size="9" text-anchor="middle" fill="var(--ink-2)">غیرپارامتری</text>');
});
regFig('figCdSplit',function(){
  return cdSvg(140,100,'شکاف با بهره',cdBox(44,4,52,22,'۶+ ۶−')+'<line x1="60" y1="26" x2="32" y2="50" stroke="var(--line-2)"/><line x1="80" y1="26" x2="108" y2="50" stroke="var(--line-2)"/>'+
    cdBox(6,50,52,22,'۰+ ۴−',1)+cdBox(82,50,52,22,'۶+ ۲−')+'<text x="32" y="88" font-size="9" text-anchor="middle" fill="var(--ok)">B = 0</text><text x="108" y="88" font-size="9" text-anchor="middle" fill="var(--ink-2)">B(1/4) ≈ 0.81</text>');
});
regFig('figCdSvm',function(){
  var X=function(x){return 10+x*12;},Y=function(y){return 92-y*8.4;},s='';
  s+='<line x1="'+X(0)+'" y1="'+Y(8)+'" x2="'+X(8)+'" y2="'+Y(0)+'" stroke="var(--line-2)" stroke-dasharray="3 3"/><line x1="'+X(2)+'" y1="'+Y(10)+'" x2="'+X(10)+'" y2="'+Y(2)+'" stroke="var(--line-2)" stroke-dasharray="3 3"/><line x1="'+X(1)+'" y1="'+Y(9)+'" x2="'+X(9)+'" y2="'+Y(1)+'" stroke="var(--c)" stroke-width="2"/>';
  [[7,5,1],[5,7,1],[8,7],[9,5],[6,9],[9,8],[8,9]].forEach(function(p){s+='<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="3" fill="var(--ok)"/>'+(p[2]?'<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="6" fill="none" stroke="var(--ink)"/>':'');});
  [[4,4,1],[1,2],[2,4],[3,1],[1,5],[5,1],[2,2]].forEach(function(p){s+='<rect x="'+(X(p[0])-3)+'" y="'+(Y(p[1])-3)+'" width="6" height="6" fill="var(--bad)"/>'+(p[2]?'<circle cx="'+X(p[0])+'" cy="'+Y(p[1])+'" r="6" fill="none" stroke="var(--ink)"/>':'');});
  return cdSvg(140,100,'پهن‌ترین جاده SVM',s);
});
regFig('figCdNb',function(){
  return cdSvg(140,100,'ضرب بیز ساده',['۶/۱۲','۴/۶','۴/۶','۰/۶'].map(function(t,i){var z=i===3;return '<rect x="'+(4+i*34)+'" y="34" width="30" height="24" rx="5" fill="'+(z?'var(--bad-soft)':'var(--raised)')+'" stroke="'+(z?'var(--bad)':'var(--line-2)')+'"/><text x="'+(19+i*34)+'" y="50" font-size="10" text-anchor="middle" fill="'+(z?'var(--bad)':'var(--ink)')+'" font-weight="700">'+t+'</text>';}).join('')+
    '<text x="70" y="82" font-size="10" text-anchor="middle" fill="var(--bad)" font-weight="700">= ۰ ← حتماً کلاس دیگر</text>');
});
regFig('figCdSeq',function(){
  var s='';['w1','w2','w3','w4','w5'].forEach(function(w,i){s+='<rect x="'+(4+i*19)+'" y="62" width="16" height="16" rx="3" fill="var(--brand-soft)"/><text x="'+(12+i*19)+'" y="73" font-size="7.5" text-anchor="middle" fill="var(--ink)" opacity="'+(0.3+i*0.17)+'">'+w+'</text>';});
  s+=cdBox(100,20,34,34,'',1)+'<text x="117" y="41" font-size="8" text-anchor="middle" fill="var(--ink)">ثابت</text><line x1="94" y1="68" x2="106" y2="56" stroke="var(--amber)" stroke-width="2"/>';
  return cdSvg(140,100,'یک بردار ثابت',s+'<text x="50" y="94" font-size="8.5" text-anchor="middle" fill="var(--ink-3)">واژه‌های اول کم‌رنگ</text>');
});
regFig('figCdPit',function(){
  var H=[4,4,2,1,1,0],s='';H.forEach(function(h,i){var x=6+i*22;s+='<rect x="'+x+'" y="10" width="19" height="18" rx="4" fill="'+(i===5?'var(--ok-soft)':'var(--raised)')+'" stroke="var(--line-2)"/><rect x="'+(x+5)+'" y="32" width="9" height="'+(h*13)+'" fill="'+(i<2?'var(--amber)':'var(--brand-soft)')+'"/>';});
  return cdSvg(140,100,'گودال پرشده LRTA*',s+'<text x="28" y="96" font-size="8.5" text-anchor="middle" fill="var(--amber)">گودال پر شد</text>');
});
regFig('figCdGrid',function(){
  var C=[['a',0,0,'−۰٫۵'],['b',1,0,'۱'],['c',2,0,'۴'],['d',2,1,'۱۰'],['G',2,2,'هدف']],s='';
  C.forEach(function(c){var x=14+c[1]*40,y=4+c[2]*32;s+='<rect x="'+x+'" y="'+y+'" width="36" height="28" rx="4" fill="'+(c[0]==='G'?'var(--ok-soft)':'var(--raised)')+'" stroke="var(--line-2)"/><text x="'+(x+18)+'" y="'+(y+18)+'" font-size="10" text-anchor="middle" fill="var(--ink)" font-weight="700">'+c[3]+'</text>';});
  return cdSvg(140,100,'ارزش خانه‌ها با γ = 0.5',s);
});
/* ---- logic and probability (A5) ---- */
function cdT(x,y,t,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+(o.s||9.5)+'" text-anchor="'+(o.a||'middle')+'" fill="'+(o.c||'var(--ink)')+'"'+(o.b?' font-weight="700"':'')+'>'+t+'</text>';}
function cdCell(x,y,on,w,h){return '<rect x="'+x+'" y="'+y+'" width="'+(w||15)+'" height="'+(h||15)+'" rx="3" fill="'+(on?'var(--ok-soft)':'var(--raised)')+'" stroke="'+(on?'var(--ok)':'var(--line-2)')+'"/>';}
function cdNode(x,y,t,k){var f=k==='on'?'var(--amber-soft)':k==='hi'?'var(--ai-soft)':'var(--raised)',st=k==='on'?'var(--amber)':k==='hi'?'var(--ai)':'var(--line-2)';
  return '<circle cx="'+x+'" cy="'+y+'" r="8" fill="'+f+'" stroke="'+st+'" stroke-width="1.4"/>'+cdT(x,y+3.5,t,{s:8.5,b:1});}
regFig('figCdTaut',function(){
  var s='',L=[['بدیهی',4],['صدق‌پذیر',2],['تناقض',0]];
  L.forEach(function(r,j){for(var i=0;i<4;i++)s+=cdCell(6+i*18,10+j*30,i<r[1]);s+=cdT(134,22+j*30,r[0],{a:'end',b:1});});
  return cdSvg(140,100,'بدیهی، صدق‌پذیر، تناقض',s);
});
regFig('figCdEntail',function(){
  return cdSvg(140,100,'نتیجه منطقی',
    '<rect x="4" y="4" width="132" height="92" rx="8" fill="var(--raised)" stroke="var(--line-2)"/>'+
    '<ellipse cx="74" cy="52" rx="56" ry="38" fill="var(--ai-soft)" stroke="var(--ai)"/>'+
    '<ellipse cx="58" cy="58" rx="26" ry="20" fill="var(--amber-soft)" stroke="var(--amber)"/>'+
    cdT(58,62,'α',{s:13,b:1})+cdT(108,40,'β',{s:13,b:1})+cdT(14,16,'همه سطرها',{a:'start',s:8,c:'var(--ink-3)'}));
});
regFig('figCdRows',function(){
  var s='',on=[0,3,6];for(var i=0;i<8;i++)s+=cdCell(10+(i%4)*22,12+Math.floor(i/4)*24,on.indexOf(i)>=0,18,18);
  return cdSvg(140,100,'سه سطر از هشت',s+cdT(112,38,'۳/۸',{s:15,b:1,c:'var(--ok)'})+cdT(54,88,'سطرهای درست ÷ همه',{s:9,c:'var(--ink-2)'}));
});
regFig('figCdRes',function(){
  var cut=function(x1,x2,y){return '<line x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'" stroke="var(--bad)" stroke-width="1.8"/>';};
  return cdSvg(140,100,'رزولوشن',CD_AR+cdBox(4,6,62,26,'')+cdBox(74,6,62,26,'')+
    cdT(26,24,'A ∨',{s:12,b:1})+cdT(50,24,'P',{s:12,b:1,c:'var(--bad)'})+cut(44,56,19)+
    cdT(94,24,'B ∨',{s:12,b:1})+cdT(120,24,'¬P',{s:12,b:1,c:'var(--bad)'})+cut(111,130,19)+
    cdArr(35,34,62,62)+cdArr(105,34,78,62)+cdBox(40,64,60,26,'',1)+cdT(70,82,'A ∨ B',{s:12,b:1}));
});
regFig('figCdSkolem',function(){
  return cdSvg(140,100,'اسکولم‌سازی',CD_AR+
    cdT(70,14,'∀x ∃y L(x,y)',{s:12.5,b:1})+cdArr(70,18,70,28)+cdT(70,40,'L(x, F(x))',{s:12.5,b:1,c:'var(--ok)'})+
    '<line x1="14" y1="50" x2="126" y2="50" stroke="var(--line-2)"/>'+
    cdT(70,64,'∃y ∀x L(x,y)',{s:12.5,b:1})+cdArr(70,68,70,78)+cdT(70,92,'L(A, x)',{s:12.5,b:1,c:'var(--ok)'}));
});
regFig('figCdUnify',function(){
  return cdSvg(140,100,'یکسان‌سازی',
    cdT(70,16,'P(x, f(y))',{s:12.5,b:1})+cdT(70,32,'P(A, f(B))',{s:12.5,b:1})+cdT(70,52,'{x/A, y/B}',{s:12.5,b:1,c:'var(--ok)'})+
    '<line x1="10" y1="64" x2="130" y2="64" stroke="var(--line-2)"/>'+cdT(70,84,'x ≟ f(x)  ✗',{s:11,b:1,c:'var(--bad)'}));
});
regFig('figCdBnet',function(){
  return cdSvg(140,100,'وزن هر سطر در شبکه بیزی',CD_AR+cdNode(40,16,'A')+cdNode(100,16,'B')+cdNode(70,52,'C','on')+cdArr(46,22,63,45)+cdArr(94,22,77,45)+
    cdT(70,86,'P(a) P(b) P(c|a,b)',{s:9.5,b:1}));
});
regFig('figCdDsep',function(){
  var s=CD_AR,g=function(cx,k){var a,b=[cx,50],c,arrows;
    if(k==='ch'){a=[cx-14,16];c=[cx+14,84];arrows=cdArr(a[0]+4,a[1]+7,b[0]-3,b[1]-7)+cdArr(b[0]+3,b[1]+7,c[0]-4,c[1]-7);}
    else if(k==='fk'){a=[cx-14,84];c=[cx+14,84];arrows=cdArr(b[0]-4,b[1]+7,a[0]+3,a[1]-7)+cdArr(b[0]+4,b[1]+7,c[0]-3,c[1]-7);}
    else{a=[cx-14,16];c=[cx+14,16];arrows=cdArr(a[0]+3,a[1]+7,b[0]-4,b[1]-7)+cdArr(c[0]-3,c[1]+7,b[0]+4,b[1]-7);}
    return arrows+cdNode(a[0],a[1],'A')+cdNode(b[0],b[1],'B','on')+cdNode(c[0],c[1],'C');};
  s+=g(22,'ch')+g(70,'fk')+g(118,'cv');
  return cdSvg(140,104,'زنجیر، چنگال، هم‌گرا',s+cdT(22,102,'بسته',{s:9,c:'var(--bad)',b:1})+cdT(70,102,'بسته',{s:9,c:'var(--bad)',b:1})+cdT(118,102,'باز',{s:9,c:'var(--ok)',b:1}));
});
regFig('figCdBlanket',function(){
  var s=CD_AR+cdArr(30,14,66,44)+cdArr(64,14,68,40)+cdArr(72,56,48,78)+cdArr(78,56,92,78)+cdArr(122,62,100,80)+cdArr(38,78,14,42);
  return cdSvg(140,100,'پوشش مارکوف',s+cdNode(26,10,'P','hi')+cdNode(64,8,'Q','hi')+cdNode(72,50,'X','on')+cdNode(44,84,'C','hi')+cdNode(96,86,'D','hi')+cdNode(126,56,'U','hi')+cdNode(10,34,'Z'));
});
/* ---- A* (A2) ---- */
regFig('figCdF',function(){
  return cdSvg(140,100,'f = g + h',CD_AR+'<line x1="14" y1="50" x2="66" y2="50" stroke="var(--amber)" stroke-width="2.4"/>'+
    '<line x1="74" y1="50" x2="124" y2="50" stroke="var(--c)" stroke-width="1.8" stroke-dasharray="4 3"/>'+
    cdNode(12,50,'S')+cdNode(70,50,'n','on')+cdNode(128,50,'G','hi')+cdT(40,40,'g',{s:12,b:1,c:'var(--amber)'})+cdT(99,40,'h',{s:12,b:1,c:'var(--c)'})+
    cdT(40,68,'خرج واقعی',{s:8.5,c:'var(--ink-3)'})+cdT(99,68,'حدس',{s:8.5,c:'var(--ink-3)'})+cdT(70,92,'f = g + h',{s:11,b:1}));
});
regFig('figCdAdm',function(){
  var s='',H=[[30,42],[18,24],[10,20]];
  H.forEach(function(v,i){var x=18+i*40;s+='<rect x="'+x+'" y="'+(84-v[1]*1.6)+'" width="22" height="'+(v[1]*1.6)+'" rx="3" fill="none" stroke="var(--ink-3)" stroke-dasharray="3 2"/>'+
    '<rect x="'+(x+4)+'" y="'+(84-v[0]*1.6)+'" width="14" height="'+(v[0]*1.6)+'" rx="2" fill="var(--amber)"/>';});
  return cdSvg(140,100,'h زیر h*',s+cdT(70,96,'h ≤ h* در همه گره‌ها',{s:9,b:1}));
});
regFig('figCdCons',function(){
  return cdSvg(140,100,'سازگاری: نابرابری مثلث',CD_AR+'<line x1="22" y1="78" x2="112" y2="78" stroke="var(--amber)" stroke-width="2"/>'+
    '<line x1="22" y1="78" x2="68" y2="18" stroke="var(--c)" stroke-dasharray="4 3" stroke-width="1.6"/><line x1="118" y1="78" x2="72" y2="18" stroke="var(--c)" stroke-dasharray="4 3" stroke-width="1.6"/>'+
    cdNode(20,78,'n','on')+cdNode(120,78,"n′")+cdNode(70,14,'G','hi')+cdT(70,94,'c',{s:11,b:1,c:'var(--amber)'})+cdT(30,44,'h(n)',{s:9,c:'var(--c)'})+cdT(112,44,"h(n′)",{s:9,c:'var(--c)'}));
});
regFig('figCdDom',function(){
  var s='',H=[[8,16,22],[10,20,24],[4,14,16]];
  H.forEach(function(v,i){var x=14+i*42;s+='<line x1="'+(x-2)+'" y1="'+(84-v[2]*2.6)+'" x2="'+(x+28)+'" y2="'+(84-v[2]*2.6)+'" stroke="var(--ink)" stroke-width="1.4"/>'+
    '<rect x="'+x+'" y="'+(84-v[0]*2.6)+'" width="11" height="'+(v[0]*2.6)+'" fill="var(--line-2)"/><rect x="'+(x+14)+'" y="'+(84-v[1]*2.6)+'" width="11" height="'+(v[1]*2.6)+'" fill="var(--amber)"/>';});
  return cdSvg(140,100,'غلبه h2 بر h1',s+cdT(36,96,'h₁',{s:9.5,c:'var(--ink-3)',b:1})+cdT(70,96,'h₂',{s:9.5,c:'var(--amber)',b:1})+cdT(106,96,'— h*',{s:9.5,b:1}));
});
regFig('figCdRelax',function(){
  var t=['',2,3,4,5,6,7,8,1],s='';t.forEach(function(v,i){var x=8+(i%3)*24,y=8+Math.floor(i/3)*24,bad=v===1;
    s+='<rect x="'+x+'" y="'+y+'" width="22" height="22" rx="3" fill="'+(v===''?'none':bad?'var(--amber-soft)':'var(--raised)')+'" stroke="'+(v===''?'var(--line-2)':bad?'var(--amber)':'var(--line-2)')+'"'+(v===''?' stroke-dasharray="3 2"':'')+'/>'+(v!==''?cdT(x+11,y+15,String(v),{s:10,b:1}):'');});
  return cdSvg(140,100,'پازل ۸',s+cdT(108,30,'h₁ = ۱',{s:10,b:1})+cdT(108,44,'نابه‌جا',{s:8,c:'var(--ink-3)'})+cdT(108,66,'h₂ = ۴',{s:10,b:1})+cdT(108,80,'منهتن',{s:8,c:'var(--ink-3)'}));
});
regFig('figCdBstar',function(){
  var s='<g stroke="var(--line-2)" stroke-width="1.2"><line x1="70" y1="14" x2="40" y2="46"/><line x1="70" y1="14" x2="100" y2="46"/>'+
    '<line x1="40" y1="46" x2="24" y2="80"/><line x1="40" y1="46" x2="56" y2="80"/><line x1="100" y1="46" x2="84" y2="80"/><line x1="100" y1="46" x2="116" y2="80"/></g>';
  [[70,14],[40,46],[100,46],[24,80],[56,80],[84,80],[116,80]].forEach(function(p,i){s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="6" fill="'+(i?'var(--raised)':'var(--amber-soft)')+'" stroke="var(--line-2)"/>';});
  return cdSvg(140,100,'درخت با b* = 2',s+cdT(70,97,'۱ + ۲ + ۴ = ۷ = N + ۱',{s:9,b:1}));
});
/* one recap card: {kind:'pic'|'formula'|'table', fig, title, rule, chips, trap, unit, f, rows} */
function cdCard(b,ls){
  var pic=b.kind==='formula'?'<div class="rc-f"><span class="f">'+b.f+'</span></div>':b.kind==='table'?'<table class="rc-t">'+b.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+rich(c)+'</td>';}).join('')+'</tr>';}).join('')+'</table>':(FIG[b.fig]?FIG[b.fig]():'');
  var rest=(b.chips?'<div class="rc-ch">'+b.chips.map(function(c){return '<span>'+rich(c)+'</span>';}).join('')+'</div>':'')+(b.rule?'<p class="rc-r">'+rich(b.rule)+'</p>':'')+
    (b.trap?'<p class="rc-tr">'+rich(b.trap)+'</p>':'')+(ls&&b.unit?'<a class="rc-why" href="'+ls.href+'#'+b.unit+'">چرا؟</a>':'');
  /* a table card reads top to bottom: title, the table (its picture), then trap and link; the table hides in self-test mode */
  if(b.kind==='table')return '<div class="rc wide" data-act="crev"><div class="rc-b"><h4>'+esc(b.title)+'</h4><div class="rc-hide">'+pic+rest+'</div></div></div>';
  return '<div class="rc" data-act="crev"><div class="rc-pic">'+pic+'</div><div class="rc-b"><h4>'+esc(b.title)+'</h4><div class="rc-hide">'+rest+'</div></div></div>';
}
function cardsHtml(rv,ls){
  return '<div class="rcgrid">'+rv.map(function(b){return b.type==='group'?'<div class="rc-g">'+esc(b.title)+'</div>':b.type==='card'?cdCard(b,ls):block(b);}).join('')+'</div>';
}
