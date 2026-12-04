/* boot/voice: spoken tutor. A mic button opens a Gemini Live session through the Worker (/api/live); the tutor gets
   the text of the page being read, answers by voice in short colloquial Persian, and can ask for a drawing (/api/draw),
   which shows in a card. The access code is asked once and kept in localStorage. Needs the internet. */
(function () {
  const MODEL = 'models/gemini-4-live';
  const TOK = 'kn-voice-token';
  const icMic = icp('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>');
  const icStop = icp('<rect x="7" y="7" width="10" height="10" rx="2"/>');
  const icX = icp('<path d="M6 6l12 12M18 6 6 18"/>');

  const box = D.createElement('div');
  box.className = 'vtu';
  box.innerHTML = `<div class="vtu-cap" hidden></div><div class="vtu-pic" hidden><button class="vtu-x" aria-label="بستن">${icX}</button><div class="vtu-svg"></div></div>
    <button class="vtu-b" aria-label="گفتگوی صوتی با معلم">${icMic}<span class="vtu-l">بپرس</span></button>`;
  D.body.appendChild(box);
  const btn = $('.vtu-b', box), cap = $('.vtu-cap', box), pic = $('.vtu-pic', box), picSvg = $('.vtu-svg', box), lbl = $('.vtu-l', box);
  $('.vtu-x', box).onclick = () => { pic.hidden = true; };

  let ws = null, st = 'idle', ctxIn = null, ctxOut = null, node = null, stream = null, nextT = 0, srcs = [], capT = 0, attempt = 0, said = '';

  function setState(s) {
    st = s;
    box.dataset.s = s;
    btn.innerHTML = (s === 'idle' ? icMic : icStop) + `<span class="vtu-l">${s === 'idle' ? 'بپرس' : s === 'wait' ? 'وصل می‌شود…' : 'گوش می‌دهم'}</span>`;
  }
  function caption(t, keep) {
    clearTimeout(capT);
    cap.textContent = t; cap.hidden = !t;
    if (t && !keep) capT = setTimeout(() => { cap.hidden = true; }, 6000);
  }

  function pageText() {
    const h = $('h1', main) || $('.tb .ttl', main);
    const title = h ? h.textContent.trim() : D.title;
    const txt = (main.innerText || '').replace(/\n{3,}/g, '\n\n').slice(0, 9000);
    return { title, txt };
  }
  function sysText() {
    const p = pageText();
    return `تو معلم خصوصی سجادی برای کنکور ارشد مهندسی کامپیوتر (هوش مصنوعی، ساختمان داده و الگوریتم و بقیه‌ی درس‌ها).
فارسی محاوره‌ای و گرم حرف بزن، عین یه آدم. کوتاه جواب بده: معمولاً دو تا چهار جمله؛ پرگویی و مقدمه‌چینی نکن، اگه بیشتر خواست بیشتر بگو.
اول شهود و «چرا» رو بگو، بعد قاعده، بعد اینکه تو تست چطور میاد. اگه مطمئن نیستی بگو مطمئن نیستم.
وقتی یه شکل یا نمودار واقعاً به فهمیدن کمک می‌کنه، ابزار draw رو صدا بزن و دقیق بگو چی کشیده بشه؛ بعد درباره‌ی همون شکل توضیح بده.
اصطلاحات فنی رو می‌تونی انگلیسی هم بگی. فرمول‌ها رو شمرده و ساده بخون.
الان سجاد این صفحه رو می‌خونه (عنوان: «${p.title}»). متن صفحه:
${p.txt}`;
  }

  async function start() {
    if (!navigator.onLine) { toast(`${ic('wifioff')}برای گفتگو اینترنت لازم است`); return; }
    let t = localStorage.getItem(TOK);
    if (!t) { t = (prompt('کد دسترسی گفتگوی صوتی را وارد کن') || '').trim(); if (!t) return; localStorage.setItem(TOK, t); }
    setState('wait');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
    } catch (e) { setState('idle'); toast(`${ic('alert')}میکروفون در دسترس نیست`); return; }
    ctxOut = new AudioContext({ sampleRate: 24000 }); nextT = 0;
    const url = (location.protocol === 'http:' ? 'ws:' : 'wss:') + '//' + location.host + '/api/live?t=' + encodeURIComponent(t) + '&a=' + attempt;
    ws = new WebSocket(url);
    let ready = false;
    ws.onopen = () => ws.send(JSON.stringify({ setup: {
      model: MODEL,
      generationConfig: { responseModalities: ['AUDIO'] },
      systemInstruction: { parts: [{ text: sysText() }] },
      tools: [{ functionDeclarations: [{ name: 'draw', description: 'یک شکل یا نمودار فنی ساده کنار صفحه نشان می‌دهد (درخت جستجو، گراف، جدول، نمودار و ...). what = توصیف دقیق شکل.',
        parameters: { type: 'OBJECT', properties: { what: { type: 'STRING', description: 'دقیقاً چه چیزی کشیده شود، با برچسب‌ها و اعداد' } }, required: ['what'] } }] }],
      inputAudioTranscription: {}, outputAudioTranscription: {},
    } }));
    ws.onmessage = async ev => {
      const m = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text());
      if (m.setupComplete) { ready = true; attempt = 0; await mic(); setState('live'); caption('بپرس، گوش می‌دهم', false); return; }
      const sc = m.serverContent;
      if (sc) {
        if (sc.interrupted) stopPlay();
        ((sc.modelTurn || {}).parts || []).forEach(p => { if (p.inlineData && p.inlineData.data) play(p.inlineData.data); });
        if (sc.outputTranscription && sc.outputTranscription.text) { said += sc.outputTranscription.text; caption(said, true); }
        if (sc.turnComplete) { said = ''; capT = setTimeout(() => { cap.hidden = true; }, 6000); }
      }
      if (m.toolCall) (m.toolCall.functionCalls || []).forEach(fc => onTool(fc, t));
      if (m.goAway) caption('جلسه رو به پایان است', false);
    };
    ws.onclose = e => {
      const wasReady = ready; stop(true);
      if (e.code === 1008 || /token/i.test(e.reason)) { localStorage.removeItem(TOK); toast(`${ic('alert')}کد دسترسی درست نبود`); return; }
      if (!wasReady && attempt < 2) { attempt++; start(); return; }   /* busy key: next project */
      if (!wasReady) toast(`${ic('alert')}وصل نشد؛ کمی بعد دوباره امتحان کن`);
    };
  }

  async function mic() {
    ctxIn = new AudioContext({ sampleRate: 16000 });
    const code = `class P extends AudioWorkletProcessor{constructor(){super();this.b=[];this.n=0}process(i){const c=i[0]&&i[0][0];if(c){this.b.push(new Float32Array(c));this.n+=c.length;if(this.n>=1600){const o=new Float32Array(this.n);let k=0;for(const a of this.b){o.set(a,k);k+=a.length}this.port.postMessage(o,[o.buffer]);this.b=[];this.n=0}}return true}}registerProcessor('p',P)`;
    const u = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
    await ctxIn.audioWorklet.addModule(u); URL.revokeObjectURL(u);
    const src = ctxIn.createMediaStreamSource(stream);
    node = new AudioWorkletNode(ctxIn, 'p');
    node.port.onmessage = e => {
      if (!ws || ws.readyState !== 1) return;
      const f = e.data, b = new Int16Array(f.length);
      for (let i = 0; i < f.length; i++) { const s = Math.max(-1, Math.min(1, f[i])); b[i] = s < 0 ? s * 0x8000 : s * 0x7fff; }
      ws.send(JSON.stringify({ realtimeInput: { audio: { data: b64(b.buffer), mimeType: 'audio/pcm;rate=16000' } } }));
    };
    src.connect(node);
  }

  function b64(buf) { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function play(data) {
    const bin = atob(data), n = bin.length / 2, f = new Float32Array(n);
    for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 0x8000) v -= 0x10000; f[i] = v / 0x8000; }
    const buf = ctxOut.createBuffer(1, n, 24000); buf.copyToChannel(f, 0);
    const s = ctxOut.createBufferSource(); s.buffer = buf; s.connect(ctxOut.destination);
    nextT = Math.max(nextT, ctxOut.currentTime + 0.05); s.start(nextT); nextT += buf.duration;
    srcs.push(s); s.onended = () => { srcs = srcs.filter(x => x !== s); };
  }
  function stopPlay() { srcs.forEach(s => { try { s.stop(); } catch (_) {} }); srcs = []; nextT = 0; }

  async function onTool(fc, t) {
    const what = (fc.args && fc.args.what) || '';
    ws && ws.readyState === 1 && ws.send(JSON.stringify({ toolResponse: { functionResponses: [{ id: fc.id, name: fc.name,
      response: { result: 'شکل داره ساخته می‌شه و چند ثانیه‌ی دیگه کنار صفحه میاد؛ تا اون موقع توضیحت رو ادامه بده.' } }] } }));
    pic.hidden = false; picSvg.innerHTML = '<p class="vtu-wait">در حال کشیدن شکل…</p>';
    try {
      const r = await fetch('/api/draw?t=' + encodeURIComponent(t), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ what, page: pageText().title }) });
      const j = await r.json();
      if (!j.svg) throw new Error(j.error || 'no svg');
      picSvg.innerHTML = clean(j.svg);
    } catch (e) { picSvg.innerHTML = '<p class="vtu-wait">شکل ساخته نشد</p>'; }
  }
  /* keep only drawing elements: no scripts, links, foreign content or event handlers */
  function clean(svg) {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), el = doc.documentElement;
    if (!el || el.nodeName.toLowerCase() !== 'svg') return '';
    el.querySelectorAll('script,foreignObject,iframe,image,a,style').forEach(n => n.remove());
    el.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (/^on/i.test(a.name) || /href/i.test(a.name) && !/^#/.test(a.value)) n.removeAttribute(a.name); }));
    el.removeAttribute('width'); el.removeAttribute('height');
    return new XMLSerializer().serializeToString(el);
  }

  function stop(quiet) {
    try { node && node.disconnect(); } catch (_) {}
    try { stream && stream.getTracks().forEach(x => x.stop()); } catch (_) {}
    try { ctxIn && ctxIn.close(); } catch (_) {}
    stopPlay();
    try { ctxOut && setTimeout(() => ctxOut && ctxOut.state !== 'closed' && !ws && ctxOut.close(), 400); } catch (_) {}
    const w = ws; ws = null; node = null; stream = null; ctxIn = null;
    if (w && w.readyState <= 1) { w.onclose = null; w.close(); }
    setState('idle');
    if (!quiet) caption('', false);
  }

  btn.onclick = () => { if (st === 'idle') start(); else stop(false); };
  /* a new page while talking: give the tutor the new page text without asking it to speak */
  addEventListener('hashchange', () => setTimeout(() => {
    if (!ws || ws.readyState !== 1 || st !== 'live') return;
    const p = pageText();
    ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: `[سجاد رفت سراغ صفحه‌ی «${p.title}». متن این صفحه:]\n${p.txt}` }] }], turnComplete: false } }));
  }, 400));
  setState('idle');
})();
