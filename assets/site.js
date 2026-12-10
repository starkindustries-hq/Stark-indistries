/* ORVANTA HQ v2 — one scroll loop, living art (WebGL), no outside requests */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
let W = innerWidth, H = innerHeight, mobile = W <= 860;

/* neon colours from data-c (inline styles are blocked by the security policy) */
document.querySelectorAll('[data-c]').forEach(el => el.style.setProperty('--c', el.dataset.c));

/* ---------- downloads (same flow as the original site) ---------- */
const SITE = 'https://starkindustries-hq.github.io/Stark-indistries/';
const ON_SITE = /github\.io$/i.test(location.hostname);
const BASE = ON_SITE ? '' : SITE;
const APPS = {
  jarvis: { json: 'jarvis-app.json', file: 'Jarvis.apk', version: '1.0.196', size: '92MB',
    sha256: 'c7b7182b107857d92cec790d6dacd586ea784b96f1ad1a2819f3182a0be4680a',
    notes: 'Android 8 or newer (64-bit). English + Hindi. Includes offline voice.',
    art: ['bh-gold', 'swirl', '0.72,0.78', '0.62,0.7'],
    eye: 'Android app', h: 'Jarvis <span>The one that does the work</span>',
    p: 'The Jarvis on this website is a simple guide. It only knows this site. For your personal work, get the Jarvis app.',
    feats: [['Always listening, offline', 'Say “Jarvis” anytime. No beep, no internet needed'], ['Instant calls by name', '“Jarvis, call Mom” dials immediately'], ['Controls any app', '“Tap subscribe”, “type hello”, multi-step tasks by AI'], ['Reads your messages', '“Who messaged me?” and hands-free read-outs'], ['Busy Mode', 'Rejects calls and texts the caller you\'re busy'], ['Live AI brain', 'News, weather, scores via Google. Remembers what you tell it'], ['English + हिंदी', 'One app, offline Hindi voice too. Owner PIN protected'], ['Offline brain', 'Thinks on your phone with no internet, no key, no limits']],
    safeH: 'Stay safe', safeT: 'Only download Jarvis from this page. Copies shared on social media may be modified. The real app checks its own signature and refuses to run if someone has tampered with it.',
    hash: '#app', alt: ['Want the savage upgrade?', 'Get Ultron app →', 'ultron'] },
  ultron: { json: 'ultron-app.json', file: 'Ultron.apk', version: '1.0.160', size: '92MB',
    sha256: '496081c3cd6342f6d83cf5fd8b0bd36f46c4e0a84f453f40dba9327b222eef43',
    notes: 'Android 8 or newer (64-bit). English + Hindi. Includes offline voice.',
    art: ['ultron', 'flow', '0.5,0.5', '0.5,0.62'],
    eye: 'Android app', h: 'Ultron <span>The savage upgrade</span>',
    p: 'Everything the Jarvis app does, plus 22 powers Jarvis can\'t touch. It roasts you, then does the job. Installs next to Jarvis.',
    feats: [['Wake word “Ultron”', 'Hands-free, offline. Answers “What now, boss?”'], ['Savage personality', 'A sharp roast first, the right answer every time'], ['Never runs out of AI', 'Switches AI model and backup key by itself when a limit hits'], ['Find my phone + SOS', '“Find my phone” screams at full volume. “SOS” alerts your emergency contact'], ['Fake call escape', '“Fake call in 10 seconds” rings your phone to get you out of anything'], ['Money + habits', '“I spent 200 on food”, “I did my workout”: expenses and streaks tracked'], ['Focus timer + notes', 'Pomodoro focus mode, voice notes, password generator'], ['Plus all of Jarvis', 'Calls, apps, messages, Busy Mode, live news, English + हिंदी, update alerts']],
    safeH: 'Install it like Jarvis', safeT: 'Same steps as the Jarvis tutorial: download, turn off Play Protect scanning, open Ultron.apk, Install. Only download Ultron from this page; the real app refuses to run if someone has tampered with it.',
    hash: '#ultron-app', alt: ['Prefer the original?', 'Get Jarvis app →', 'jarvis'] }
};
const meta = () => {
  const j = APPS.jarvis, u = APPS.ultron;
  $('sideVer').textContent = 'Jarvis ' + j.version;
  $('jvMeta').textContent = `Version ${j.version} · ${(j.size || '').replace('MB', ' MB')} · Android 8 or newer`;
  $('ulMeta').textContent = `Version ${u.version} · ${(u.size || '').replace('MB', ' MB')} · Android 8 or newer`;
  $('shaJ').textContent = 'Jarvis SHA-256 ' + j.sha256; $('shaU').textContent = 'Ultron SHA-256 ' + u.sha256;
};
if (ON_SITE && window.fetch) ['jarvis', 'ultron'].forEach(k => {
  fetch(APPS[k].json + '?' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
    if (j && j.file && /^[\w.-]+\.apk$/.test(j.file) && /^[0-9a-f]{64}$/i.test(j.sha256 || '')) { Object.assign(APPS[k], { file: j.file, version: String(j.version), size: String(j.size || ''), sha256: j.sha256, notes: String(j.notes || '') }); meta(); }
  }).catch(() => {});
});

let lastFocus = null;
const scrim = $('scrim');
function openPanel(id) {
  document.querySelectorAll('.sheet.on').forEach(s => { s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); });
  const sh = $(id); lastFocus = lastFocus || document.activeElement;
  sh.classList.add('on'); sh.setAttribute('aria-hidden', 'false'); scrim.classList.add('on');
  document.documentElement.style.overflow = 'hidden';
  sh.querySelector('.sh-scroll').scrollTop = 0;
  setTimeout(() => sh.querySelector('.sh-x').focus(), 60);
  kick();
}
function closePanels() {
  document.querySelectorAll('.sheet.on').forEach(s => { s.classList.remove('on'); s.setAttribute('aria-hidden', 'true'); });
  scrim.classList.remove('on'); document.documentElement.style.overflow = '';
  if (/^#(app|ultron-app|faq)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
  if (lastFocus && lastFocus.focus) lastFocus.focus(); lastFocus = null;
}
function openSheet(k) {
  const a = APPS[k], sh = $('sheet');
  sh.classList.toggle('ultron', k === 'ultron');
  const art = $('shArt'); if (art.dataset.art !== a.art[0]) { Living.drop(art); art.dataset.art = a.art[0]; art.dataset.mode = a.art[1]; art.dataset.center = a.art[2]; art.dataset.focus = a.art[3]; Living.prep(art); }
  $('shEye').textContent = a.eye; $('shH').innerHTML = a.h; $('shP').textContent = a.p;
  const ul = $('shF'); ul.textContent = '';
  a.feats.forEach(([b, t]) => { const li = document.createElement('li'), x = document.createElement('b'), y = document.createElement('span'); x.textContent = b; y.textContent = t; li.append(x, y); ul.append(li); });
  $('dlName').textContent = a.file; $('dlVer').textContent = 'Version ' + (a.version || '1.0');
  $('dlNote').textContent = (a.notes || 'Android 8 or newer.') + (a.size ? ' · ' + a.size : '');
  const btn = $('dlBtn'); btn.textContent = 'Download ' + a.file; btn.href = BASE + a.file + '?v=' + encodeURIComponent(a.version || '1'); btn.setAttribute('download', a.file);
  $('dlFile').textContent = a.file; $('safeH').textContent = a.safeH; $('safeT').textContent = a.safeT; $('dlSha').textContent = a.sha256 ? 'SHA-256 ' + a.sha256 : '';
  $('altT').textContent = a.alt[0]; $('altB').textContent = a.alt[1]; $('altB').onclick = () => openSheet(a.alt[2]);
  try {
    const ua = navigator.userAgent || '', n = $('inApp'); n.classList.remove('show');
    if (/Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|Twitter/i.test(ua)) {
      n.classList.add('show');
      const page = ON_SITE ? location.href.split('#')[0] : SITE, url = page.replace(/^https?:\/\//, ''), c = $('inChrome');
      if (/Android/i.test(ua)) c.href = 'intent://' + url + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(page + a.hash) + ';end';
      else { c.href = page + a.hash; c.textContent = 'Copy the link and open it in Safari'; c.onclick = e => { e.preventDefault(); try { navigator.clipboard.writeText(page + a.hash); c.textContent = 'Link copied'; } catch (_) {} }; }
    }
  } catch (e) {}
  if (location.hash !== a.hash) history.replaceState(null, '', a.hash);
  openPanel('sheet');
}
const openFaq = () => { if (location.hash !== '#faq') history.replaceState(null, '', '#faq'); openPanel('faqSheet'); };
document.addEventListener('click', e => {
  const t = e.target.closest('[data-app],[data-close],[data-faq],#getJ,#getU,#footFaq,#menuBtn');
  if (!t) return;
  if (t.dataset.app) { e.preventDefault(); openSheet(t.dataset.app); }
  else if (t.id === 'getJ') openSheet('jarvis');
  else if (t.id === 'getU') openSheet('ultron');
  else if (t.id === 'footFaq' || t.hasAttribute('data-faq')) openFaq();
  else if (t.id === 'menuBtn') openPanel('menuSheet');
  else if (t.hasAttribute('data-close')) closePanels();
});
scrim.addEventListener('click', closePanels);
addEventListener('keydown', e => { if (e.key === 'Escape') closePanels(); });
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
  const hi = b.dataset.lang === 'hi'; $('guideEn').hidden = hi; $('guideHi').hidden = !hi;
  document.querySelectorAll('[data-lang]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
}));

/* ---------- Living art: WebGL flow-map animation of still images ---------- */
const Living = (() => {
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision mediump float;
uniform sampler2D T;uniform vec2 res,img,c,fo;uniform float t,mode,amp,zoom,fx,py;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec2 cover(vec2 u){float ra=res.x/res.y,ia=img.x/img.y;vec2 s=(ra>ia?vec2(1.,ia/ra):vec2(ra/ia,1.))/zoom;vec2 m=clamp(fo+vec2(0.,py),s*.5,1.-s*.5);return (u-.5)*s+m;}
vec2 field(vec2 u){
  if(mode<.5){float a=n(u*3.+vec2(t*.03,0.))*6.283;return vec2(cos(a),sin(a))*.012*amp;}
  vec2 d=u-c;d.x*=img.x/img.y;float r=length(d)+.02;vec2 tg=vec2(-d.y,d.x)/r;tg.x/=img.x/img.y;
  return tg*.035*amp/(r*3.+.35)+vec2(n(u*4.+t*.05)-.5)*.006*amp;}
vec3 flowS(vec2 u){vec2 f=field(u);float sp=.12;float p0=fract(t*sp),p1=fract(t*sp+.5);float w=abs(p0*2.-1.);
  return mix(texture2D(T,u-f*p0*4.).rgb,texture2D(T,u-f*p1*4.).rgb,w);}
void main(){vec2 u=gl_FragCoord.xy/res;u.y=1.-u.y;u=cover(u);vec3 col;
  if(mode<1.5){col=flowS(u);}
  else if(mode<2.5){vec2 w=u+vec2(sin(u.y*9.+t*.8),cos(u.x*8.+t*.7))*.0025*amp;col=texture2D(T,w).rgb;
    float lum=dot(col,vec3(.3,.6,.1));float band=u.x*.8+u.y*.6-fract(t*.12)*3.+.6;float sh=exp(-band*band*90.);
    col+=vec3(.85,.92,1.)*sh*smoothstep(.35,.8,lum)*1.6;col*=1.+.08*sin(t*1.7);}
  else{vec2 d=u-c;vec3 a=vec3(0.);float s=.035+fx*.14+.02*sin(t*2.);for(int i=0;i<10;i++){float k=float(i)/9.;a+=texture2D(T,c+d*(1.-s*k)).rgb;}
    col=mix(texture2D(T,u).rgb,a/10.,.75)*(.85+fx*.25);float r=length(d*vec2(img.x/img.y,1.));col+=vec3(1.,.8,.55)*exp(-r*r*60.)*(.12+fx*.35)*(.85+.15*sin(t*5.));}
  vec2 e=step(vec2(0.),u)*step(u,vec2(1.));gl_FragColor=vec4(col*e.x*e.y,1.);}`;
  const MODES = { flow: 0, swirl: 1, shine: 2, burst: 3 };
  const all = new Set();
  const src = el => `assets/art/${el.dataset.art}${W <= 860 ? '-m' : ''}.webp`;
  function prep(el) {
    if (!el.dataset.art) return;
    el.querySelector('img')?.remove(); el.querySelector('canvas')?.remove(); el.classList.remove('gl');
    const im = document.createElement('img'); im.alt = ''; im.decoding = 'async'; im.loading = 'lazy'; im.src = src(el); el.prepend(im);
    el._s = { el, im, gl: null, vis: false, fx: 0, py: 0, zoom: 1 };
    all.add(el._s);
    if (!el._io) { el._io = true; io.observe(el); }
  }
  function drop(el) { if (el._s) { kill(el._s); all.delete(el._s); el._s = null; } }
  function start(s) {
    if (s.gl || RM) return;
    const cv = document.createElement('canvas'); const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (tp, code) => { const x = gl.createShader(tp); gl.shaderSource(x, code); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    try {
      const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      const U = {}; ['T', 'res', 'img', 'c', 'fo', 't', 'mode', 'amp', 'zoom', 'fx', 'py'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const go = () => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, s.im); s.ready = true; s.el.classList.add('gl'); kick(); };
      s.gl = gl; s.U = U; s.cv = cv; s.ready = false;
      const c = (s.el.dataset.center || '0.5,0.5').split(',').map(Number);
      const fo = (s.el.dataset.focus || s.el.dataset.center || '0.5,0.5').split(',').map(Number);
      s.cfg = { mode: MODES[s.el.dataset.mode] ?? 0, amp: +(s.el.dataset.amp || 1), c, fo };
      s.el.append(cv);
      if (s.im.complete && s.im.naturalWidth) go(); else s.im.addEventListener('load', go, { once: true });
    } catch (e) { s.gl = null; cv.remove(); }
  }
  function kill(s) { if (!s.gl) return; try { s.gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch (e) {} s.cv.remove(); s.gl = null; s.el.classList.remove('gl'); }
  const io = new IntersectionObserver(es => es.forEach(en => { const s = en.target._s; if (!s) return; s.vis = en.isIntersecting; if (s.vis) { start(s); kick(); } }), { rootMargin: '25% 25%' });
  // free GPU memory for art far away
  const far = new IntersectionObserver(es => es.forEach(en => { const s = en.target._s; if (s && !en.isIntersecting) kill(s); }), { rootMargin: '220% 220%' });
  /* read phase: called before any style writes in the frame */
  function measure() { for (const s of all) s.r = (s.vis && s.gl && s.ready) ? s.el.getBoundingClientRect() : null; }
  /* soft painterly art: render at ~55-70% of CSS pixels, the GPU upscales for free */
  const Q = () => (W <= 860 ? .55 : .7) * Math.min(1.5, devicePixelRatio || 1);
  function draw(t) {
    let any = false; const q = Q();
    for (const s of all) {
      const r = s.r; if (!r || !s.gl) continue;
      if (r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
      any = true;
      const gl = s.gl, cv = s.cv, w = Math.max(2, Math.round(r.width * q)), h = Math.max(2, Math.round(r.height * q));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      const U = s.U;
      gl.uniform1i(U.T, 0); gl.uniform2f(U.res, w, h); gl.uniform2f(U.img, s.im.naturalWidth, s.im.naturalHeight);
      gl.uniform2f(U.c, s.cfg.c[0], s.cfg.c[1]); gl.uniform2f(U.fo, s.cfg.fo[0], s.cfg.fo[1]); gl.uniform1f(U.t, t); gl.uniform1f(U.mode, s.cfg.mode); gl.uniform1f(U.amp, s.cfg.amp * (s.ampMul || 1));
      gl.uniform1f(U.zoom, s.zoom); gl.uniform1f(U.fx, s.fx); gl.uniform1f(U.py, s.py);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return any;
  }
  return { prep, drop, draw, measure, observeFar: el => far.observe(el) };
})();
document.querySelectorAll('.living[data-art]').forEach(el => { Living.prep(el); Living.observeFar(el); });

/* ---------- text: split headings into masked words ---------- */
document.querySelectorAll('.split').forEach(el => {
  const words = el.textContent.trim().split(/\s+/); el.textContent = '';
  words.forEach((w, i) => { const o = document.createElement('span'); o.className = 'sw'; const s = document.createElement('span'); s.textContent = w; s.style.transitionDelay = (i * .06) + 's'; o.append(s); el.append(o, document.createTextNode(' ')); });
});
document.querySelectorAll('.chars').forEach(el => {
  const words = el.textContent.trim().split(/\s+/); el.textContent = ''; let k = 0;
  words.forEach((w, wi) => { const ww = document.createElement('span'); ww.className = 'chw'; [...w].forEach(ch => { const c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; c.style.transitionDelay = (k++ * .035) + 's'; ww.append(c); }); el.append(ww); if (wi < words.length - 1) el.append(document.createTextNode(' ')); });
});
const letters = (el, word) => { [...word].forEach(ch => { const w = document.createElement('span'); w.className = 'L'; const s = document.createElement('span'); s.textContent = ch; w.append(s); el.append(w); }); return [...el.children]; };
const bigL = letters($('big'), 'ORVANTA');
const jvL = letters($('jvL'), 'JARVIS');

/* ---------- reveal on view ---------- */
const rio = new IntersectionObserver(es => es.forEach(en => {
  if (!en.isIntersecting) return; const el = en.target; el.classList.add('in'); rio.unobserve(el);
  if (el.id === 'jarvis') jvL.forEach((w, i) => { const s = w.firstChild; s.style.transition = RM ? 'none' : `transform 1.1s cubic-bezier(.2,.7,.1,1) ${.1 + i * .08}s`; s.style.transform = 'translateY(0) scaleY(1.5)'; });
}), { threshold: .2, rootMargin: '0px 0px -6% 0px' });
document.querySelectorAll('.rv,.split,#jarvis,#founders,#trust').forEach((el, i) => { if (el.classList.contains('rv')) el.style.transitionDelay = ((i % 3) * .08) + 's'; rio.observe(el); });

function flicker(set) {
  if (RM) { set(1); return; }
  [[0, 1], [60, 0], [140, .8], [190, 0], [340, 1], [400, .15], [460, 1]].forEach(([ms, v]) => setTimeout(() => { set(v); kick(); }, ms));
}

/* ---------- scroll scenes, one rAF loop ---------- */
const nav = $('nav'), prog = $('prog');
const hero = $('hero'), statue = $('statue'), halo = $('halo'), rim = $('rim'), sweep = $('sweep'), copy = $('copy'), side = $('side');
const gal = $('hq'), track = $('track'), panels = [...track.children], galbar = $('galbar');
const fall = $('ultron'), fallArt = $('fallArt'), redwash = $('redwash'), bars = [...$('bars').children], ubig = $('ubig'), ulH = $('ulH'), ulLow = $('ulLow');
const fin = $('finale'), finArt = $('finArt'), flash = $('flash'), finBtns = $('finBtns'), finH = $('finH');
const sts = [...document.querySelectorAll('.trust .st')];
bars.forEach((b, i) => { b.style.left = (mobile ? ['1.5%', '98.5%', '-10%'] : ['18%', '56%', '84%'])[i]; });
const cv = $('dust'), cx = cv.getContext('2d');
let DPR = 1;
const size = () => { W = innerWidth; H = innerHeight; mobile = W <= 860; DPR = 1; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0); };
let docH = 1; const measureDoc = () => { docH = Math.max(1, document.documentElement.scrollHeight - H); };
size(); measureDoc(); addEventListener('resize', () => { size(); measureDoc(); kick(); }, { passive: true }); addEventListener('load', measureDoc);
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const dust = Array.from({ length: 46 }, () => ({ x: R(), y: R(), r: .6 + R() * 2.2, v: 8 + R() * 20, a: .15 + R() * .5, ph: R() * 6.28, bl: R() < .22 }));
let px = 0, py = 0, tx = 0, ty = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / W - .5; ty = e.clientY / H - .5; kick(); } }, { passive: true });
const sm = { hero: 0, gal: 0, fall: 0, fin: 0 };
let haloOn = 0, barsOn = false, start = performance.now(), running = false;

document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });

/* opening sequence: wait for the statue, then start the hero choreography */
const intro = $('intro'), heroImg = statue.querySelector('img');
const endIntro = () => { if (intro.classList.contains('done')) return; intro.classList.add('done'); start = performance.now(); setTimeout(() => flicker(v => { haloOn = v; }), RM ? 0 : 2500); kick(); };
if (RM) endIntro(); else { const t0 = performance.now(); const ready = () => setTimeout(endIntro, Math.max(0, 1150 - (performance.now() - t0))); if (heroImg.complete) ready(); else heroImg.addEventListener('load', ready, { once: true }); setTimeout(endIntro, 2600); }
/* phone tilt moves the statue (Android; no permission prompt needed) */
addEventListener('deviceorientation', e => { if (!mobile || e.gamma == null) return; tx = clamp(e.gamma / 35, -1, 1) * .5; ty = clamp((e.beta - 50) / 35, -1, 1) * .35; kick(); }, { passive: true });
/* cursor glow + magnetic buttons (mouse only) + neon tap ripple (all) */
const cur = $('cursor'); let cx0 = W / 2, cy0 = H / 2, cxs = cx0, cys = cy0;
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; cx0 = e.clientX; cy0 = e.clientY; cur.classList.add('on'); }, { passive: true });
document.querySelectorAll('.b').forEach(b => {
  b.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || RM) return; const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
  b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  b.addEventListener('pointerdown', e => { if (RM) return; const r = b.getBoundingClientRect(), d = document.createElement('span'); d.className = 'rip'; d.style.left = (e.clientX - r.left) + 'px'; d.style.top = (e.clientY - r.top) + 'px'; b.append(d); setTimeout(() => d.remove(), 750); });
});
/* marquee + Jarvis voice wave */
const mq = $('mq'), rows = [...mq.querySelectorAll('.row')], mqo = [0, 0];
let rowHalf = [1, 1]; const measureRows = () => { rowHalf = rows.map(r => r.scrollWidth / 2); }; measureRows();
addEventListener('resize', measureRows, { passive: true }); document.fonts && document.fonts.ready.then(() => { measureRows(); measureDoc(); });
/* smooth wheel scrolling on PC (touch keeps native scrolling, which is already smooth) */
const SMOOTH = matchMedia('(hover:hover) and (pointer:fine)').matches && !RM;
let sTarget = scrollY, sCur = scrollY, sActive = false;
const smoothOn = () => SMOOTH && sActive;
addEventListener('wheel', e => {
  if (!SMOOTH || e.ctrlKey || e.defaultPrevented) return;
  if (e.target.closest && e.target.closest('.sheet,.faq,.menu,[data-scroll]')) return;
  e.preventDefault();
  if (!sActive) { sTarget = sCur = scrollY; sActive = true; }
  const k = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? H : 1;
  sTarget = clamp(sTarget + e.deltaY * k, 0, docH); kick();
}, { passive: false });
/* keyboard, scrollbar or anchor jumps: hand control back to the browser */
['keydown', 'pointerdown', 'touchstart'].forEach(ev => addEventListener(ev, () => { sActive = false; }, { passive: true }));
function stepSmooth() {
  sCur += (sTarget - sCur) * .11;
  if (Math.abs(sTarget - sCur) < .5) { sCur = sTarget; sActive = false; }
  scrollTo(0, sCur); return sActive;
}
const wave = $('wave'), wx = wave.getContext('2d'), jvSec = $('jarvis');
let lastY = scrollY, vel = 0;
const prog01 = el => { const r = el.getBoundingClientRect(); return { r, p: clamp(-r.top / Math.max(1, r.height - H)), vis: r.bottom > 0 && r.top < H }; };
const ease = (k, v) => { sm[k] += (v - sm[k]) * (RM ? 1 : .12); return Math.abs(v - sm[k]) > .0005; };

function frame(now) {
  running = false;
  if (document.hidden) return;
  const t = (now - start) / 1000;
  let busy = false;
  /* ---- READ phase (no layout reads after this block) ---- */
  if (smoothOn()) { busy = stepSmooth() || busy; }
  const Y = scrollY;
  const mr = mq.getBoundingClientRect(), jr = jvSec.getBoundingClientRect();
  const h = prog01(hero), g = prog01(gal), f = prog01(fall), fi = prog01(fin);
  const stR = sts.map(x => x.getBoundingClientRect());
  const ww = wave.clientWidth, wh = wave.clientHeight;
  Living.measure();
  /* ---- WRITE phase ---- */
  prog.style.transform = `scaleX(${clamp(Y / docH)})`;
  nav.classList.toggle('solid', Y > H * .9);

  const dy = Y - lastY; lastY = Y; vel += (dy - vel) * .15;
  if (Math.abs(vel) > .05) busy = true;
  cxs += (cx0 - cxs) * .14; cys += (cy0 - cys) * .14; cur.style.transform = `translate3d(${cxs}px,${cys}px,0)`; if (Math.abs(cx0 - cxs) + Math.abs(cy0 - cys) > .5) busy = true;
  if (mr.bottom > 0 && mr.top < H && !RM) {
    busy = true;
    rows.forEach((r, i) => { const half = rowHalf[i] || 1; mqo[i] = (mqo[i] + (i ? -1 : 1) * (.6 + Math.min(14, Math.abs(vel)) * .9)) % half; const x = i ? -half + ((mqo[i] % half) + half) % half : -(((mqo[i] % half) + half) % half); r.style.transform = `translate3d(${x}px,0,0) skewX(${clamp(vel * -.25, -8, 8)}deg)`; });
  }
  if (jr.bottom > 0 && jr.top < H) {
    busy = true;
    const d = Math.min(1.5, devicePixelRatio || 1);
    if (wave.width !== ww * d) { wave.width = ww * d; wave.height = wh * d; }
    wx.setTransform(d, 0, 0, d, 0, 0); wx.clearRect(0, 0, ww, wh); wx.fillStyle = '#0B0B0C';
    const nb = 42, bw = ww / nb;
    for (let i = 0; i < nb; i++) { const k = i / nb, env = Math.sin(k * Math.PI), a = RM ? .4 : (.35 + .65 * Math.abs(Math.sin(t * 3.1 + i * .55) * Math.cos(t * 1.7 + i * .23))); const bh = Math.max(3, wh * env * a); wx.fillRect(i * bw + bw * .3, (wh - bh) / 2, bw * .4, bh); }
  }

  /* hero */
  if (h.vis) {
    busy = ease('hero', h.p) || true;
    const sc = eio(sm.hero);
    bigL.forEach((w, i) => { const p = RM ? 1 : eo(seg(t, .3 + i * .09, 1.2 + i * .09)); w.firstChild.style.transform = `translateY(${(1 - p) * 105}%) scaleY(1.3)`; w.style.transform = `translateX(${(i - 3) * sc * (mobile ? 9 : 14)}vw)`; w.style.opacity = 1 - sc * .85; });
    const sIn = RM ? 1 : eo(seg(t, .6, 2.6));
    px += (tx - px) * .06; py += (ty - py) * .06;
    const br = RM ? 0 : Math.sin(t * .9);
    statue.style.transform = `translateY(${(1 - sIn) * 50 - sc * (mobile ? 22 : 46)}vh) rotateY(${br * 2.6 + px * 9 + (1 - sIn) * -8}deg) rotateX(${(RM ? 0 : Math.cos(t * .7) * 1.4) - py * 6}deg) scale(${(1.12 - .12 * sIn) * (1 + sc * (mobile ? .45 : .8))})`;
    statue.style.opacity = sIn * (1 - eo(seg(sm.hero, .72, 1)));
    const sw = RM ? 1 : seg(t, 1.5, 3.3);
    sweep.style.opacity = sw > 0 && sw < 1 ? 1 : 0; sweep.style.backgroundPosition = `${100 - sw * 100}% 0`;
    const hum = RM ? 1 : 1 - .05 * Math.max(0, Math.sin(t * 37)) * Math.max(0, Math.sin(t * 3.1));
    const on = haloOn * hum * (1 - eo(seg(sm.hero, .6, .9)));
    halo.style.opacity = on; rim.style.opacity = on * .8;
    halo.style.transform = `translateY(${(1 - sIn) * 50 - sc * (mobile ? 18 : 40)}vh) translateX(${px * 18}px) rotateX(64deg) scale(${1 + sc * .6})`;
    const cIn = RM ? 1 : eo(seg(t, 2.2, 3.2)), cOut = eo(seg(sm.hero, .05, .3));
    copy.style.opacity = cIn * (1 - cOut); copy.style.transform = `translateY(${(1 - cIn) * 24 - cOut * 60}px)`; side.style.opacity = cIn * (1 - cOut);
    cx.clearRect(0, 0, W, H);
    const hv = sIn * (1 - eo(seg(sm.hero, .7, 1)));
    if (hv > .01) {
      cx.fillStyle = '#E9CF98';
      for (const d of dust) {
        const y = ((d.y * H - t * d.v) % H + H) % H - sc * H * .3, x = d.x * W + Math.sin(t * .6 + d.ph) * 14 + px * 30 * d.r;
        cx.globalAlpha = d.a * hv * (.6 + .4 * Math.sin(t * 2 + d.ph)); const rr = d.bl ? d.r * 2.4 : d.r;
        cx.beginPath(); cx.arc(x, y, rr, 0, 6.283); cx.fill();
      }
      cx.globalAlpha = 1;
    }
  }

  /* gallery: vertical scroll → horizontal ride */
  if (g.vis) {
    busy = ease('gal', g.p) || busy;
    const n = panels.length, gp = eio(seg(sm.gal, .05, .95)), x = gp * (n - 1);
    track.style.transform = `translate3d(${-x * 100}vw,0,0)`;
    galbar.style.transform = `scaleX(${gp})`;
    const ai = Math.round(x); const sk = clamp(vel * -.12, -6, 6); panels.forEach((p, i) => { const it = p.querySelector('.in-txt'); if (it) it.style.transform = `${mobile ? '' : 'translateY(-42%) '}skewX(${sk}deg) translateX(${(i - x) * 18}vw)`; p.classList.toggle('on', i === ai); const lv = p.querySelector('.living'); if (lv && lv._s) { lv._s.py = (i - x) * -.04; } });
    galbar.style.background = panels[ai].dataset.c; galbar.style.boxShadow = `0 0 10px ${panels[ai].dataset.c}`;
  }

  /* ultron: the fall */
  if (f.vis) {
    busy = ease('fall', f.p) || busy; const p = sm.fall;
    fallArt.style.transform = `translateY(${-p * 6}vh) scale(${1.04 + p * .12})`;
    if (fallArt._s) fallArt._s.ampMul = 1 + p * 2.5;
    redwash.style.opacity = eo(seg(p, .3, .7)) * .28;
    if (p > .08) ulH.classList.add('in');
    if (p > .32 && !barsOn) { barsOn = true; bars.forEach((b, i) => setTimeout(() => flicker(v => { b.style.opacity = v; }), i * 180)); }
    ubig.style.opacity = eo(seg(p, .35, .7)); ubig.style.transform = `translateY(${(1 - eo(seg(p, .35, .8))) * 12}vh)`;
    const lo = eo(seg(p, .45, .7)); ulLow.style.opacity = lo; ulLow.style.transform = `translateY(${(1 - lo) * 30}px)`;
  }

  /* trust: statements light up as they pass the middle */
  sts.forEach((s, i) => { const r = stR[i]; s.classList.toggle('lit', r.top < H * .62 && r.bottom > H * .12); });

  /* finale: the burst */
  if (fi.vis) {
    busy = ease('fin', fi.p) || busy; const p = sm.fin;
    if (finArt._s) { finArt._s.fx = eo(seg(p, .1, .7)); finArt._s.zoom = 1 + eio(p) * .55; }
    flash.style.opacity = Math.max(0, 1 - Math.abs(p - .3) * 6) * .35;
    if (p > .35) finH.classList.add('in');
    const b = eo(seg(p, .55, .8)); finBtns.style.opacity = b; finBtns.style.transform = `translateY(${(1 - b) * 24}px)`;
  }

  const anyArt = Living.draw(t);
  if (h.vis || anyArt || busy) kick();
}
function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
addEventListener('scroll', kick, { passive: true });

/* old links keep working (tutorial, Instagram bio, Google) */
const route = () => {
  const hs = location.hash;
  if (hs === '#app') setTimeout(() => openSheet('jarvis'), 500);
  else if (hs === '#ultron-app') setTimeout(() => openSheet('ultron'), 500);
  else if (hs === '#faq') setTimeout(openFaq, 500);
  else if (/^#(stark-orbit|network)$/.test(hs)) location.replace('orbit.html#tracker');
};
route(); addEventListener('hashchange', route);
window.ORV = { sheet: openSheet, faq: openFaq };
meta(); kick();
})();
