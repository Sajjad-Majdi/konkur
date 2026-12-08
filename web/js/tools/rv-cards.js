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
