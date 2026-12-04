/* Konkur Worker: serves docs/ and two small APIs for the voice tutor.
   /api/live  WebSocket relay to the Gemini Live API (the key stays here).
   /api/draw  POST {what, page} -> {svg}: a clean diagram drawn by a Gemini text model.
   Secrets: LIVE_TOKEN (the site asks for it once), GKEY_1..GKEY_n (keys from different Google projects, used in turn). */

const LIVE_MODEL = 'gemini-4-live';
const DRAW_MODEL = 'gemini-4-hydrogen';
const GL = 'generativelanguage.googleapis.com';

function keys(env) {
  const out = [];
  for (let i = 1; i <= 9; i++) if (env['GKEY_' + i]) out.push(env['GKEY_' + i]);
  return out;
}

/* the key to start with changes every minute, so load spreads over the projects; a retry moves to the next one */
function keyOrder(env, attempt) {
  const ks = keys(env), start = Math.floor(Date.now() / 60000) % ks.length;
  return ks.map((_, i) => ks[(start + attempt + i) % ks.length]);
}

const okToken = (env, t) => !!env.LIVE_TOKEN && t === env.LIVE_TOKEN;

async function live(req, env, url) {
  if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
  if (!okToken(env, url.searchParams.get('t'))) return new Response('bad token', { status: 403 });
  const attempt = +url.searchParams.get('a') || 0;
  let upstream = null;
  for (const key of keyOrder(env, attempt)) {
    const r = await fetch(`https://${GL}/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${key}`,
      { headers: { Upgrade: 'websocket' } });
    if (r.webSocket) { upstream = r.webSocket; break; }
  }
  if (!upstream) return new Response('no upstream', { status: 502 });
  const [client, server] = Object.values(new WebSocketPair());
  upstream.accept(); server.accept();
  server.addEventListener('message', e => { try { upstream.send(e.data); } catch (_) {} });
  upstream.addEventListener('message', e => { try { server.send(e.data); } catch (_) {} });
  const close = (ws, e) => { try { ws.close(e && e.code && e.code !== 1005 && e.code !== 1006 ? e.code : 1000, (e && e.reason || '').slice(0, 120)); } catch (_) {} };
  server.addEventListener('close', e => close(upstream, e));
  upstream.addEventListener('close', e => close(server, e));
  server.addEventListener('error', () => close(upstream));
  upstream.addEventListener('error', () => close(server));
  return new Response(null, { status: 101, webSocket: client });
}

const DRAW_SYS = `You draw ONE clean technical diagram as SVG for a Persian study site (dark theme).
Reply with ONLY the <svg>...</svg> element, nothing else.
Rules: viewBox="0 0 640 400", no width/height attributes, transparent background, no <script>, no <foreignObject>, no images, no event attributes.
Colours: lines and text #eceef5, secondary #b5b9c9, highlight #a8b5ff, second highlight #45cdb7, warning #f4b350; fills only as soft tints (fill-opacity <= .25).
Text: Persian labels with font-family="Vazirmatn, sans-serif", font-size 14-18, direction="rtl" for Persian; math symbols and node names may be Latin.
Make it exactly what is asked, simple and readable: few elements, clear arrows (define a marker), aligned layout, nothing overlapping.`;

async function draw(req, env, url) {
  if (req.method !== 'POST') return new Response('POST only', { status: 405 });
  if (!okToken(env, url.searchParams.get('t'))) return new Response('bad token', { status: 403 });
  const { what = '', page = '' } = await req.json().catch(() => ({}));
  if (!what) return Response.json({ error: 'empty' }, { status: 400 });
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: DRAW_SYS }] },
    contents: [{ role: 'user', parts: [{ text: `Page the student is reading: ${String(page).slice(0, 300)}\nDraw: ${String(what).slice(0, 1500)}` }] }],
    generationConfig: { maxOutputTokens: 12000, thinkingConfig: { thinkingLevel: 'low' } },
  });
  let last = '';
  for (const key of keyOrder(env, 0)) {
    const r = await fetch(`https://${GL}/v1beta/models/${DRAW_MODEL}:generateContent?key=${key}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (r.status === 429 || r.status >= 500) { last = 'busy ' + r.status; continue; }
    const j = await r.json().catch(() => ({}));
    const text = ((j.candidates || [])[0]?.content?.parts || []).map(p => p.text || '').join('');
    const m = text.match(/<svg[\s\S]*<\/svg>/i);
    if (m) return Response.json({ svg: m[0] });
    last = 'no svg';
  }
  return Response.json({ error: last || 'failed' }, { status: 502 });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/live') return live(req, env, url);
    if (url.pathname === '/api/draw') return draw(req, env, url);
    return env.ASSETS.fetch(req);
  },
};
