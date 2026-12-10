/* ORVANTA Orbit — live 3D globe (WebGL), tracker, directory, passes, lab, Moon scroll, Academy.
   Everything is computed in the browser. The only file it loads is orbits.json from this same site. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const fmt = (n, d = 0) => Number(n).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
const store = { get(k, d) { try { const v = localStorage.getItem('oo_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('oo_' + k, JSON.stringify(v)); } catch (e) {} } };
let W = innerWidth, H = innerHeight, mobile = W <= 860;
document.querySelectorAll('[data-c]').forEach(e => e.style.setProperty('--c', e.dataset.c));

/* ---------- satellites ---------- */
const COL = { LEO: '#86DBFF', SSO: '#3DF5FF', MEO: '#B9A8FF', GEO: '#FF8FA3' };
const SATS = CAT.map(s => ({ ...s, cls: classify(s.alt, s.inc), el: null, pos: null, live: false }));
SATS[0].col = '#FFB547';
SATS.forEach(s => { s.col = s.col || COL[s.cls]; });
let MODE = 'sim', DATA_AGE = null;
(() => { const now = Date.now(); SATS.forEach(s => { s.el = fallbackEl(s, now); }); })();
async function loadData() {
  /* same-site file, refreshed daily on GitHub's servers; visitors never contact anyone else */
  try {
    const r = await fetch('orbits.json', { cache: 'no-cache', credentials: 'omit' });
    if (!r.ok) return false;
    const list = await r.json(); if (!Array.isArray(list)) return false;
    let got = 0, ages = [];
    list.forEach(o => { const s = SATS.find(x => x.id === +o.NORAD_CAT_ID); if (!s) return; try { const el = elFromOMM(o); if (isFinite(el.a) && isFinite(el.epoch) && Date.now() - el.epoch < 12 * 864e5) { s.el = el; s.live = true; got++; ages.push(el.epoch); } } catch (e) {} });
    if (!got) return false;
    MODE = 'live'; DATA_AGE = Math.min(...ages); return true;
  } catch (e) { return false; }
}
function modeUI() {
  const b = $('modeBadge'), t = $('modeText');
  if (MODE === 'live') { b.classList.add('live'); const h = Math.max(1, Math.round((Date.now() - DATA_AGE) / 3600e3)); t.textContent = 'Live · orbits ' + (h < 48 ? h + ' h' : Math.round(h / 24) + ' days') + ' old'; $('credit').textContent = 'Orbit data: CelesTrak, refreshed daily · maths runs in your browser'; }
  else { b.classList.remove('live'); t.textContent = 'Simulation'; }
}
let simT = Date.now(), warp = 1, lastReal = performance.now();
const now = () => simT;
const ALT_VIS = a => a < 2000 ? a / RE : 2000 / RE + .55 * Math.log(1 + (a - 2000) / 6000);
/* earth-fixed render frame: x = cos(lat) sin(lon), y = sin(lat), z = cos(lat) cos(lon) */
const toV = (lat, lon, r) => [r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.cos(lon)];
function updateSats(t) { for (const s of SATS) { try { s.pos = propagate(s.el, t); s.v3 = toV(s.pos.lat, s.pos.lon, 1 + ALT_VIS(s.pos.alt)); } catch (e) { s.pos = null; } } }

/* ---------- camera ---------- */
const cam = { lon: 78 * D2R, lat: 18 * D2R, zoom: 1, tLon: null, tLat: null };
let follow = true, sel = SATS[0], hover = null;
function rotM() {
  const a = cam.lon, p = cam.lat, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(p), sp = Math.sin(p);
  /* Ry(a) then Rx(p) : row-major */
  return [ca, 0, -sa, -sp * sa, cp, -sp * ca, cp * sa, sp, cp * ca];
}
const F = 3.2;
let M = rotM(), DIST = 4, OFF = [0, 0], ASP = 1;
function camera() {
  ASP = W / H;
  const target = (mobile ? .58 : .78) * cam.zoom; /* globe radius in NDC-y units */
  const R = Math.min(target, mobile ? target * ASP / .62 : target);
  DIST = Math.sqrt((F / R) ** 2 + 1);
  OFF = mobile ? [0, -.02] : [W > 1100 ? -.18 * (1 / ASP) * 1.6 : -.08, 0];
  M = rotM();
}
function proj(v) {
  const x = M[0] * v[0] + M[1] * v[1] + M[2] * v[2], y = M[3] * v[0] + M[4] * v[1] + M[5] * v[2], z = M[6] * v[0] + M[7] * v[1] + M[8] * v[2];
  const s = F / (DIST - z);
  const nx = x * s / ASP + OFF[0], ny = y * s + OFF[1];
  /* hidden behind the globe? segment camera→point crosses the unit sphere */
  const dx = x, dy = y, dz = z - DIST, dd = dx * dx + dy * dy + dz * dz, tt = -(0 * dx + 0 * dy + DIST * dz) / dd;
  let hid = false; if (tt > 0 && tt < 1) { const cx = tt * dx, cy = tt * dy, cz = DIST + tt * dz; hid = cx * cx + cy * cy + cz * cz < 1; }
  return { x: (nx + 1) / 2 * W, y: (1 - ny) / 2 * H, hid, z };
}

/* ---------- WebGL globe ---------- */
const cv = $('globe');
const gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
let G = null;
const PROJ = `uniform mat3 M;uniform float dist,F,asp;uniform vec2 off;
vec4 P(vec3 v,out float hid){vec3 q=M*v;float s=F/(dist-q.z);
vec3 d=vec3(q.x,q.y,q.z-dist);float t=-(dist*d.z)/dot(d,d);vec3 c=vec3(0.,0.,dist)+t*d;hid=(t>0.&&t<1.&&dot(c,c)<1.)?1.:0.;
return vec4(q.x*s/asp+off.x,q.y*s+off.y,0.,1.);}`;
function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
function prog(vs, fs) { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; }
function U(p, names) { const o = {}; names.forEach(n => o[n] = gl.getUniformLocation(p, n)); return o; }
function initGL() {
  if (!gl) return null;
  try {
    const g = {};
    /* land + ocean dots, lit by the real sun */
    g.dots = prog(`precision highp float;attribute vec3 a;${PROJ}uniform vec3 sun;uniform float px,sC;varying vec3 vc;varying float va;
      void main(){vec3 v=vec3(cos(a.x)*sin(a.y),sin(a.x),cos(a.x)*cos(a.y));float h;gl_Position=P(v,h);
      vec3 q=M*v;float face=q.z*dist-1.;float day=dot(v,sun);float lit=smoothstep(-.12,.2,day);
      vec3 land=mix(vec3(1.,.66,.28)*.55,vec3(.24,.96,1.),lit);vec3 sea=mix(vec3(.05,.1,.18),vec3(.12,.32,.5),lit);
      vc=a.z>.5?land*(.55+.45*lit):sea;va=smoothstep(0.,.35,face)*(a.z>.5?1.:.55);
      float s=F/(dist-q.z);gl_PointSize=(a.z>.5?px:px*.55)*s/sC;if(face<0.)gl_Position=vec4(2.,2.,2.,1.);}`,
      `precision mediump float;varying vec3 vc;varying float va;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=smoothstep(.5,.15,r)*va;gl_FragColor=vec4(vc*a,a);}`);
    g.dU = U(g.dots, ['M', 'dist', 'F', 'asp', 'off', 'sun', 'px', 'sC']);
    const D = buildDots(mobile ? 2.2 : 1.6);
    g.dN = D.length / 3; g.dB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.dB); gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
    /* globe body + atmosphere, one screen quad */
    g.body = prog(`attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a,0.,1.);}`,
      `precision highp float;varying vec2 p;uniform vec2 c,res;uniform float R,asp;uniform vec3 sunS;
      void main(){vec2 d=(p-c);d.x*=asp;float r=length(d)/R;
      if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(d/R,z);float l=clamp(dot(n,sunS)*.5+.5,0.,1.);vec3 col=mix(vec3(.008,.02,.04),vec3(.02,.07,.13),l)+vec3(.1,.55,.8)*pow(1.-z,3.)*.55;gl_FragColor=vec4(col,1.);}
      else{float g=exp(-(r-1.)*14.)*.55+exp(-(r-1.)*3.2)*.12;gl_FragColor=vec4(vec3(.15,.75,1.)*g,g);}}`);
    g.bU = U(g.body, ['c', 'res', 'R', 'asp', 'sunS']);
    g.qB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.qB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    /* stars */
    g.stars = prog(`attribute vec3 a;uniform vec2 sh;uniform float dpr,t;varying float b;void main(){vec2 q=fract(a.xy+sh)*2.-1.;gl_Position=vec4(q,0.,1.);b=a.z*(.7+.3*sin(t*1.3+a.x*90.));gl_PointSize=(1.+a.z*1.6)*dpr;}`,
      `precision mediump float;varying float b;void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.1,r)*b*.8;gl_FragColor=vec4(vec3(.8,.9,1.)*a,a);}`);
    g.sU = U(g.stars, ['sh', 'dpr', 't']);
    const st = new Float32Array(700 * 3); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 700; i++) { st[i * 3] = rnd(); st[i * 3 + 1] = rnd(); st[i * 3 + 2] = Math.pow(rnd(), 3); }
    g.sB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.sB); gl.bufferData(gl.ARRAY_BUFFER, st, gl.STATIC_DRAW);
    /* lines (orbits, footprint, city ring): xyz + alpha */
    g.line = prog(`precision highp float;attribute vec4 a;${PROJ}varying float va;void main(){float h;gl_Position=P(a.xyz,h);va=a.w*(h>.5?.12:1.);}`,
      `precision mediump float;uniform vec3 col;varying float va;void main(){gl_FragColor=vec4(col*va,va);}`);
    g.lU = U(g.line, ['M', 'dist', 'F', 'asp', 'off', 'col']);
    g.lB = gl.createBuffer();
    /* satellites: xyz + size, colour per point */
    g.sat = prog(`precision highp float;attribute vec4 a;attribute vec3 c;${PROJ}uniform float dpr;varying vec3 vc;varying float va;
      void main(){float h;gl_Position=P(a.xyz,h);vec3 q=M*a.xyz;float s=F/(dist-q.z);gl_PointSize=a.w*dpr*(.75+s*.12);vc=c;va=h>.5?.18:1.;}`,
      `precision mediump float;varying vec3 vc;varying float va;void main(){float r=length(gl_PointCoord-.5)*2.;float core=smoothstep(.32,.18,r);float glow=exp(-r*r*5.)*.75;float a=(core+glow)*va;gl_FragColor=vec4(mix(vc,vec3(1.),core*.7)*a,a);}`);
    g.tU = U(g.sat, ['M', 'dist', 'F', 'asp', 'off', 'dpr']);
    g.tB = gl.createBuffer(); g.cB = gl.createBuffer();
    return g;
  } catch (e) { console.warn(e); return null; }
}
G = initGL();
if (!G) { cv.replaceWith(Object.assign(document.createElement('p'), { className: 'o-p', textContent: 'Your browser could not start the 3D globe. The numbers on the right still update live.' })); }
const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
let DPR = 1;
function sizeGL() {
  W = innerWidth; H = innerHeight; mobile = W <= 860;
  if (!G) return;
  DPR = Math.min(mobile ? 1.75 : 1.5, devicePixelRatio || 1);
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); gl.viewport(0, 0, cv.width, cv.height);
}
function setP(u) { gl.uniformMatrix3fv(u.M, false, [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]); gl.uniform1f(u.dist, DIST); gl.uniform1f(u.F, F); gl.uniform1f(u.asp, ASP); gl.uniform2f(u.off, OFF[0], OFF[1]); }
const lineBuf = [];
function pushOrbit(s, t, span, n, a0, a1) {
  const out = [];
  for (let i = 0; i <= n; i++) { const k = i / n, tt = t + (k - (span > 0 ? 0 : 1)) * Math.abs(span); try { const p = propagate(s.el, tt); const v = toV(p.lat, p.lon, 1 + ALT_VIS(p.alt)); out.push(v[0], v[1], v[2], a0 + (a1 - a0) * k); } catch (e) {} }
  return out;
}
function footprint(s) {
  const out = []; if (!s.pos) return out;
  const lam = Math.acos(RE / (RE + s.pos.alt)), lat0 = s.pos.lat, lon0 = s.pos.lon;
  for (let i = 0; i <= 72; i++) { const b = i / 72 * 2 * Math.PI; const la = Math.asin(Math.sin(lat0) * Math.cos(lam) + Math.cos(lat0) * Math.sin(lam) * Math.cos(b)); const lo = lon0 + Math.atan2(Math.sin(b) * Math.sin(lam) * Math.cos(lat0), Math.cos(lam) - Math.sin(lat0) * Math.sin(la)); const v = toV(la, lo, 1.002); out.push(v[0], v[1], v[2], .55); }
  return out;
}
let orbitCache = { id: -1, t: 0, d: null };
function drawGL(t, tsec) {
  const g = G; gl.clearColor(.012, .024, .047, 1); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  /* stars */
  gl.useProgram(g.stars); gl.bindBuffer(gl.ARRAY_BUFFER, g.sB); let l = gl.getAttribLocation(g.stars, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0);
  gl.uniform2f(g.sU.sh, -cam.lon * .05, cam.lat * .05); gl.uniform1f(g.sU.dpr, DPR); gl.uniform1f(g.sU.t, tsec); gl.drawArrays(gl.POINTS, 0, 700);
  /* body + atmosphere */
  const sd = sunDir(t);
  const sunR = toV(Math.asin(sd[2]), Math.atan2(sd[1], sd[0]), 1);
  const sS = [M[0] * sunR[0] + M[1] * sunR[1] + M[2] * sunR[2], M[3] * sunR[0] + M[4] * sunR[1] + M[5] * sunR[2], M[6] * sunR[0] + M[7] * sunR[1] + M[8] * sunR[2]];
  const Rn = F / Math.sqrt(DIST * DIST - 1);
  gl.useProgram(g.body); gl.bindBuffer(gl.ARRAY_BUFFER, g.qB); l = gl.getAttribLocation(g.body, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  gl.uniform2f(g.bU.c, OFF[0], OFF[1]); gl.uniform2f(g.bU.res, W, H); gl.uniform1f(g.bU.R, Rn); gl.uniform1f(g.bU.asp, ASP); gl.uniform3f(g.bU.sunS, sS[0], sS[1], sS[2]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  /* dots */
  gl.useProgram(g.dots); gl.bindBuffer(gl.ARRAY_BUFFER, g.dB); l = gl.getAttribLocation(g.dots, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 0, 0);
  setP(g.dU); gl.uniform3f(g.dU.sun, sunR[0], sunR[1], sunR[2]); const Rpx = Rn * H / 2 * DPR, step = (mobile ? 2.2 : 1.6) * D2R; gl.uniform1f(g.dU.px, Math.max(1.5, Rpx * step * .62)); gl.uniform1f(g.dU.sC, F / (DIST - 1));
  gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, g.dN);
  /* orbits */
  gl.useProgram(g.line); gl.bindBuffer(gl.ARRAY_BUFFER, g.lB); l = gl.getAttribLocation(g.line, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0); setP(g.lU);
  if (orbitCache.id !== sel.id || Math.abs(t - orbitCache.t) > 20000 * Math.max(1, warp / 20)) { const per = periodMin(sel.el.a) * 60000; orbitCache = { id: sel.id, t, d: new Float32Array(pushOrbit(sel, t - per * .5, per, 220, .05, .9)) }; }
  const draws = [];
  draws.push([orbitCache.d, hexRGB(sel.col)]);
  for (const s of SATS) if (s !== sel && s.pos && s.pos.alt < 2000) draws.push([new Float32Array(pushOrbit(s, t, -9 * 60000, 14, 0, .55)), hexRGB(s.col)]);
  draws.push([new Float32Array(footprint(sel)), hexRGB(sel.col)]);
  for (const [d, c] of draws) { if (!d || d.length < 8) continue; gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.uniform3f(g.lU.col, c[0], c[1], c[2]); gl.drawArrays(gl.LINE_STRIP, 0, d.length / 4); }
  if (city) { const v = []; const lat = city[1] * D2R, lon = city[2] * D2R, k = (tsec * .6) % 1; for (let i = 0; i <= 40; i++) { const b = i / 40 * 6.283, lam = (.008 + k * .05); const la = Math.asin(Math.sin(lat) * Math.cos(lam) + Math.cos(lat) * Math.sin(lam) * Math.cos(b)); const lo = lon + Math.atan2(Math.sin(b) * Math.sin(lam) * Math.cos(lat), Math.cos(lam) - Math.sin(lat) * Math.sin(la)); const p = toV(la, lo, 1.002); v.push(p[0], p[1], p[2], 1 - k); } gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.uniform3f(g.lU.col, 1, .71, .28); gl.drawArrays(gl.LINE_STRIP, 0, v.length / 4); }
  /* satellites */
  const pts = [], cols = [];
  for (const s of SATS) { if (!s.v3) continue; const big = s === sel ? (mobile ? 30 : 34) + 6 * Math.sin(tsec * 4) : s === hover ? 26 : 18; pts.push(s.v3[0], s.v3[1], s.v3[2], big); cols.push(...hexRGB(s.col)); }
  if (city) { const p = toV(city[1] * D2R, city[2] * D2R, 1.004); pts.push(p[0], p[1], p[2], 16); cols.push(1, .71, .28); }
  gl.useProgram(g.sat); setP(g.tU); gl.uniform1f(g.tU.dpr, DPR);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.tB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW); l = gl.getAttribLocation(g.sat, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, g.cB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cols), gl.DYNAMIC_DRAW); const lc = gl.getAttribLocation(g.sat, 'c'); gl.enableVertexAttribArray(lc); gl.vertexAttribPointer(lc, 3, gl.FLOAT, false, 0, 0);
  gl.drawArrays(gl.POINTS, 0, pts.length / 4);
  gl.disableVertexAttribArray(lc);
}

/* ---------- interaction ---------- */
let drag = null, vel = [0, 0], lastInteract = 0;
const pts = new Map();
cv && cv.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, axis: null }; } else if (pts.size === 2) { const [a, b] = [...pts.values()]; drag = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.zoom }; } });
addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse' && G) { const r = cv.getBoundingClientRect(); if (e.clientY >= r.top && e.clientY <= r.bottom) hover = pick(e.clientX - r.left, e.clientY - r.top, 22); } return; }
  pts.set(e.pointerId, [e.clientX, e.clientY]);
  if (!drag) return;
  if (drag.pinch) { const [a, b] = [...pts.values()]; cam.zoom = clamp(drag.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / drag.pinch, .55, 2.6); kick(); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.axis && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) { drag.axis = e.pointerType === 'touch' && Math.abs(e.clientY - drag.sy) > Math.abs(e.clientX - drag.sx) * 1.2 ? 'scroll' : 'rot'; if (drag.axis === 'rot') { cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); } }
  if (drag.axis !== 'rot') { drag.x = e.clientX; drag.y = e.clientY; return; }
  drag.moved = true; const k = 2.6 / (Math.min(W, H) * cam.zoom);
  cam.lon -= dx * k; cam.lat = clamp(cam.lat + (e.pointerType === 'touch' ? 0 : dy * k), -1.3, 1.3);
  vel = [dx * k, e.pointerType === 'touch' ? 0 : dy * k]; drag.x = e.clientX; drag.y = e.clientY;
  if (follow) setFollow(false); cam.tLon = null; lastInteract = performance.now(); kick();
}, { passive: true });
const up = e => {
  pts.delete(e.pointerId); cv && cv.classList.remove('drag');
  if (drag && !drag.pinch && !drag.moved && drag.axis !== 'scroll' && e.type === 'pointerup') { const r = cv.getBoundingClientRect(); const s = pick(e.clientX - r.left, e.clientY - r.top, e.pointerType === 'touch' ? 34 : 24); if (s) choose(s, true); }
  if (pts.size === 0) drag = null;
};
addEventListener('pointerup', up); addEventListener('pointercancel', up);
cv && cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(-e.deltaY * .0025), .55, 2.6); kick(); }, { passive: false });
$('zIn').addEventListener('click', () => { cam.zoom = clamp(cam.zoom * 1.25, .55, 2.6); kick(); });
$('zOut').addEventListener('click', () => { cam.zoom = clamp(cam.zoom / 1.25, .55, 2.6); kick(); });
function pick(x, y, rad) { let best = null, bd = rad; for (const s of SATS) { if (!s.v3) continue; const p = proj(s.v3); if (p.hid) continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = s; } } return best; }
function setFollow(v) { follow = v; const b = $('follow'); b.setAttribute('aria-pressed', String(v)); b.textContent = v ? 'Following' : 'Follow'; if (v) flyTo(sel); }
$('follow').addEventListener('click', () => setFollow(!follow));
function flyTo(s) { if (!s.pos) return; cam.tLon = s.pos.lon; cam.tLat = clamp(s.pos.lat, -1.1, 1.1); kick(); }
document.querySelectorAll('[data-warp]').forEach(b => b.addEventListener('click', () => { warp = +b.dataset.warp; document.querySelectorAll('[data-warp]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (warp === 1) simT = Date.now(); kick(); }));

/* ---------- selection + UI ---------- */
const chips = $('chips');
SATS.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.className = 'o-chip'; b.setAttribute('role', 'option'); b.style.setProperty('--c', s.col); const i = document.createElement('i'); b.append(i, document.createTextNode(s.name)); b.addEventListener('click', () => choose(s, true)); s.chip = b; chips.append(b); });
function choose(s, fly) {
  sel = s; SATS.forEach(x => x.chip.setAttribute('aria-selected', String(x === s)));
  $('dName').textContent = s.name; $('dFull').textContent = s.full; $('dOp').textContent = s.op; $('dCls').textContent = { LEO: 'Low orbit', SSO: 'Polar orbit', MEO: 'Navigation orbit', GEO: 'Geostationary' }[s.cls];
  $('dWhat').textContent = s.what; $('dDot').style.background = s.col; $('dDot').style.boxShadow = '0 0 8px ' + s.col;
  $('satLabel').querySelector('span').textContent = s.name;
  if (fly) { if (!follow) setFollow(true); else flyTo(s); }
  if (mobile && s.chip) s.chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: RM ? 'auto' : 'smooth' });
  kick();
}
/* rough "over" label from coordinates */
const REG = [['India', 6, 36, 68, 98], ['Indian Ocean', -45, 6, 40, 110], ['China', 18, 54, 98, 135], ['Russia', 50, 78, 30, 180], ['Europe', 36, 71, -10, 40], ['Africa', -35, 36, -18, 52], ['Middle East', 12, 40, 34, 62], ['Southeast Asia', -10, 18, 95, 140], ['Japan', 30, 46, 129, 146], ['Australia', -44, -10, 112, 154], ['North America', 15, 72, -168, -52], ['South America', -56, 12, -82, -34], ['Antarctica', -90, -62, -180, 180], ['Arctic', 72, 90, -180, 180], ['Atlantic Ocean', -60, 70, -70, 0], ['Pacific Ocean', -60, 60, -180, 180]];
const over = (la, lo) => { for (const r of REG) if (la >= r[1] && la <= r[2] && lo >= r[3] && lo <= r[4]) return r[0]; return 'Open ocean'; };
let lastUI = 0;
function ui(t) {
  const p = sel.pos; if (!p) return;
  const la = p.lat / D2R, lo = ((p.lon / D2R + 540) % 360) - 180;
  $('dLat').textContent = fmt(Math.abs(la), 2) + '° ' + (la >= 0 ? 'N' : 'S'); $('dLon').textContent = fmt(Math.abs(lo), 2) + '° ' + (lo >= 0 ? 'E' : 'W');
  $('dAlt').textContent = fmt(p.alt) + ' km'; $('dVel').textContent = fmt(p.v * 3600) + ' km/h'; $('dPer').textContent = fmtDur(periodMin(sel.el.a)); $('dOver').textContent = over(la, lo);
  const iss = SATS[0]; if (iss.pos) { $('stIss').textContent = fmt(iss.pos.v * 3600); $('stOrbits').textContent = fmt(1440 / periodMin(iss.el.a), 1); }
  $('utc').textContent = (warp > 1 ? 'Sim ' : 'UTC ') + new Date(t).toISOString().slice(11, 19);
}
const fmtDur = m => m < 120 ? fmt(m) + ' min' : m < 2880 ? fmt(m / 60, 1) + ' h' : fmt(m / 1440, 1) + ' days';

/* ---------- main loop ---------- */
let visG = true, running = false, t0 = performance.now(), lastF = 0;
const gIO = new IntersectionObserver(es => { visG = es[0].isIntersecting; if (visG) kick(); }, { rootMargin: '80px' });
cv && gIO.observe($('tracker'));
const label = $('satLabel');
function frame(nowMs) {
  running = false; if (document.hidden) return;
  const dt = Math.min(100, nowMs - lastReal); lastReal = nowMs;
  simT += dt * warp; if (warp === 1 && Math.abs(simT - Date.now()) > 2000) simT = Date.now();
  const t = now(), tsec = (nowMs - t0) / 1000;
  const interacting = drag || performance.now() - lastInteract < 1200 || (cam.tLon != null && !follow) || Math.abs(vel[0]) > 1e-4;
  if (visG && G) {
    /* 30 fps when idle saves battery; 60 fps while you touch it */
    if (!interacting && warp === 1 && nowMs - lastF < 31) { kick(); return; }
    lastF = nowMs;
    updateSats(t);
    if (!drag) { cam.lon -= vel[0]; cam.lat = clamp(cam.lat + vel[1], -1.3, 1.3); vel[0] *= .92; vel[1] *= .92; if (Math.abs(vel[0]) < 1e-5) vel[0] = 0; if (Math.abs(vel[1]) < 1e-5) vel[1] = 0; }
    if (follow && sel.pos && !drag) { cam.tLon = sel.pos.lon; cam.tLat = clamp(sel.pos.lat, -1.1, 1.1); }
    if (cam.tLon != null && !drag) {
      let d = cam.tLon - cam.lon; d = Math.atan2(Math.sin(d), Math.cos(d));
      const k = RM ? 1 : follow ? .08 : .1; cam.lon += d * k; cam.lat += (cam.tLat - cam.lat) * k;
      if (!follow && Math.abs(d) < .002 && Math.abs(cam.tLat - cam.lat) < .002) cam.tLon = null;
    } else if (!drag && !follow && !RM && Math.abs(vel[0]) < 1e-4) cam.lon -= .0006;
    camera(); drawGL(t, tsec);
    const p = sel.v3 && proj(sel.v3);
    if (p) { label.style.transform = `translate3d(${p.x}px,${p.y}px,0)`; label.classList.toggle('on', !p.hid); }
  } else if (!G) updateSats(t);
  if (nowMs - lastUI > 250) { lastUI = nowMs; ui(t); }
  if (visG || warp > 1) kick(); else setTimeout(kick, 1000);
}
function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { lastReal = performance.now(); kick(); } });
addEventListener('resize', () => { sizeGL(); camera(); kick(); labSize(); });

/* ---------- directory ---------- */
let filt = 'all', asc = true, q = '';
function cards() {
  const box = $('cards'); box.textContent = '';
  const list = SATS.filter(s => (filt === 'all' || s.cls === filt) && (!q || (s.name + ' ' + s.full + ' ' + s.op).toLowerCase().includes(q))).sort((a, b) => asc ? a.alt - b.alt : b.alt - a.alt);
  if (!list.length) { box.append(Object.assign(document.createElement('p'), { className: 'o-empty', textContent: 'No satellite matches that. Try "ISS" or "India".' })); return; }
  for (const s of list) {
    const c = document.createElement('button'); c.type = 'button'; c.className = 'o-sc'; c.style.setProperty('--c', s.col);
    const k = document.createElement('p'); k.className = 'o-k'; const i = document.createElement('i'); i.style.background = s.col; i.style.boxShadow = '0 0 8px ' + s.col; k.append(i, document.createTextNode(s.op));
    const h = document.createElement('h3'); h.textContent = s.name; const w = document.createElement('p'); w.textContent = s.what;
    const dl = document.createElement('dl'); [['Height', fmt(s.alt) + ' km'], ['Tilt', fmt(s.inc, 1) + '°'], ['Lap', fmtDur(periodMin(RE + s.alt))]].forEach(([a, b]) => { const d = document.createElement('div'); const dt = document.createElement('dt'); dt.textContent = a; const dd = document.createElement('dd'); dd.textContent = b; d.append(dt, dd); dl.append(d); });
    c.append(k, h, w, dl); c.addEventListener('click', () => { choose(s, true); $('tracker').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });
    box.append(c);
  }
}
$('search').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); cards(); });
document.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { filt = b.dataset.f; document.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); cards(); }));
$('sort').addEventListener('click', () => { asc = !asc; $('sort').textContent = asc ? 'Height ↑' : 'Height ↓'; cards(); });

/* ---------- passes (new) ---------- */
const CITIES = [['Delhi', 28.61, 77.21], ['Mumbai', 19.08, 72.88], ['Bengaluru', 12.97, 77.59], ['Kolkata', 22.57, 88.36], ['Chennai', 13.08, 80.27], ['Hyderabad', 17.39, 78.49], ['Pune', 18.52, 73.86], ['Ahmedabad', 23.02, 72.57], ['Jaipur', 26.91, 75.79], ['Lucknow', 26.85, 80.95], ['Patna', 25.59, 85.14], ['Bhubaneswar', 20.30, 85.82], ['Guwahati', 26.14, 91.74], ['Kochi', 9.93, 76.27], ['Chandigarh', 30.73, 76.78], ['Kathmandu', 27.72, 85.32], ['Dhaka', 23.81, 90.41], ['Dubai', 25.20, 55.27], ['London', 51.51, -0.13], ['New York', 40.71, -74.01], ['San Francisco', 37.77, -122.42], ['Tokyo', 35.68, 139.69], ['Sydney', -33.87, 151.21], ['Singapore', 1.35, 103.82]];
let city = null;
const citySel = $('city'), pSel = $('pSat');
CITIES.forEach((c, i) => citySel.append(new Option(c[0], i)));
SATS.filter(s => s.alt < 2000).forEach(s => pSel.append(new Option(s.name + ' · ' + s.full, s.id)));
citySel.value = String(store.get('city', 0)); city = CITIES[+citySel.value] || CITIES[0];
const ecef = (lat, lon, r) => [r * Math.cos(lat) * Math.cos(lon), r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat)];
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
function passes() {
  const s = SATS.find(x => x.id === +pSel.value) || SATS[0];
  const la = city[1] * D2R, lo = city[2] * D2R, O = ecef(la, lo, RE), up = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
  const E = [-Math.sin(lo), Math.cos(lo), 0], N = [-Math.sin(la) * Math.cos(lo), -Math.sin(la) * Math.sin(lo), Math.cos(la)];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const look = t => { const p = propagate(s.el, t); const S = ecef(p.lat, p.lon, RE + p.alt); const d = [S[0] - O[0], S[1] - O[1], S[2] - O[2]]; const r = Math.hypot(...d); const el = Math.asin(dot(d, up) / r); const az = (Math.atan2(dot(d, E), dot(d, N)) + 2 * Math.PI) % (2 * Math.PI);
    const sd = sunDir(t), sun = [sd[0], sd[1], sd[2]]; const dark = dot(up, sun) < -.1; const ss = dot(S, sun); const perp = Math.hypot(S[0] - ss * sun[0], S[1] - ss * sun[1], S[2] - ss * sun[2]); const lit = ss > 0 || perp > RE; return { el, az, vis: dark && lit }; };
  const out = []; const T0 = Date.now(), step = 20000; let cur = null;
  for (let t = T0; t < T0 + 3 * 864e5 && out.length < 6; t += step) {
    const L = look(t);
    if (L.el > 10 * D2R) { if (!cur) cur = { start: t, az0: L.az, max: L.el, tmax: t, vis: false }; if (L.el > cur.max) { cur.max = L.el; cur.tmax = t; } if (L.vis) cur.vis = true; cur.end = t; cur.az1 = L.az; }
    else if (cur) { out.push(cur); cur = null; }
  }
  const ol = $('plist'); ol.textContent = '';
  if (!out.length) { const li = document.createElement('li'); li.textContent = s.name + ' does not rise high over ' + city[0] + ' in the next 3 days. Try another satellite.'; ol.append(li); return; }
  const tf = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  for (const p of out) {
    const li = document.createElement('li'); if (p.vis) li.className = 'vis';
    const w = document.createElement('div'); w.className = 'o-when'; const b = document.createElement('b'); b.textContent = tf.format(p.start); const sp = document.createElement('span'); sp.textContent = fmt((p.end - p.start) / 60000, 0) + ' min overhead'; w.append(b, sp);
    const path = document.createElement('div'); path.className = 'o-path'; path.textContent = 'Rises in the ' + DIRS[Math.round(p.az0 / (Math.PI / 4)) % 8] + ', sets in the ' + DIRS[Math.round(p.az1 / (Math.PI / 4)) % 8] + '.';
    if (p.vis) { const tg = document.createElement('div'); tg.className = 'o-tag'; tg.textContent = 'Visible to the eye · look for a moving star'; path.append(tg); }
    const e = document.createElement('div'); e.className = 'o-el'; const eb = document.createElement('b'); eb.textContent = fmt(p.max / D2R) + '°'; e.append(eb, document.createTextNode('highest'));
    li.append(w, path, e); ol.append(li);
  }
}
citySel.addEventListener('change', () => { city = CITIES[+citySel.value]; store.set('city', +citySel.value); passes(); kick(); });
pSel.addEventListener('change', passes);
$('toPasses').addEventListener('click', () => { if (sel.alt < 2000) pSel.value = String(sel.id); passes(); $('passes').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });

/* ---------- orbit lab ---------- */
const lab = $('labCv'), lx = lab.getContext('2d'); let LW = 0, labAlt = 420, labVis = false, labA = 0;
const sl = $('alt'); const altFromS = v => Math.round(160 * Math.pow(36000 / 160, v / 1000)); const sFromAlt = a => Math.round(1000 * Math.log(a / 160) / Math.log(36000 / 160));
sl.value = sFromAlt(420);
function labSize() { const r = lab.getBoundingClientRect(); const d = Math.min(2, devicePixelRatio || 1); LW = r.width; lab.width = r.width * d; lab.height = r.width * d; lx.setTransform(d, 0, 0, d, 0, 0); }
function labCalc() {
  labAlt = altFromS(+sl.value); const r = RE + labAlt, v = Math.sqrt(MU / r), per = periodMin(r);
  $('lAlt').textContent = fmt(labAlt) + ' km'; $('lVel').textContent = fmt(v * 3600) + ' km/h'; $('lPer').textContent = fmtDur(per); $('lDay').textContent = fmt(1440 / per, 1);
  $('lCmp').textContent = fmt(v / .34, 0) + '× sound';
}
sl.addEventListener('input', () => { labCalc(); labKick(); });
[['ISS', 420], ['Hubble', 540], ['Starlink', 550], ['GPS', 20200], ['Geostationary', 35786]].forEach(([n, a]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'o-chip'; b.style.setProperty('--c', '#3DF5FF'); b.textContent = n; b.addEventListener('click', () => { sl.value = sFromAlt(a); labCalc(); labKick(); }); $('presets').append(b); });
let labRun = false;
function labDraw(ms) {
  labRun = false; if (!labVis) return;
  const w = LW, c = w / 2, Re = w * .17, r = Re * (1 + ALT_VIS(labAlt) * .55), per = periodMin(RE + labAlt);
  labA += (RM ? 0 : (2 * Math.PI) / (per * 60) * 260) / 60;
  lx.clearRect(0, 0, w, w);
  const g = lx.createRadialGradient(c - Re * .3, c - Re * .3, Re * .1, c, c, Re); g.addColorStop(0, '#2A8FC4'); g.addColorStop(.7, '#0A3B63'); g.addColorStop(1, '#041A2E');
  lx.fillStyle = g; lx.beginPath(); lx.arc(c, c, Re, 0, 7); lx.fill();
  lx.strokeStyle = 'rgba(61,245,255,.55)'; lx.lineWidth = 1.5; lx.beginPath(); lx.arc(c, c, Re + 1, 0, 7); lx.stroke();
  lx.setLineDash([3, 6]); lx.strokeStyle = 'rgba(61,245,255,.35)'; lx.lineWidth = 1; lx.beginPath(); lx.arc(c, c, r, 0, 7); lx.stroke(); lx.setLineDash([]);
  for (let i = 0; i < 24; i++) { const a = labA - i * .05; lx.fillStyle = `rgba(61,245,255,${(1 - i / 24) * .5})`; lx.beginPath(); lx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 2.2, 0, 7); lx.fill(); }
  const sx = c + Math.cos(labA) * r, sy = c + Math.sin(labA) * r; lx.shadowColor = '#3DF5FF'; lx.shadowBlur = 16; lx.fillStyle = '#fff'; lx.beginPath(); lx.arc(sx, sy, 4.5, 0, 7); lx.fill(); lx.shadowBlur = 0;
  labKick();
}
function labKick() { if (!labRun && labVis) { labRun = true; requestAnimationFrame(labDraw); } }
new IntersectionObserver(es => { labVis = es[0].isIntersecting; if (labVis) { labSize(); labKick(); } }).observe(lab);

/* ---------- to the Moon (scroll) ---------- */
const MARKS = [[0, 'Ground', 'You are on the ground. Keep scrolling.'], [8.8, 'Everest', 'Mount Everest, 8.8 km. The highest point on Earth.'], [11, 'Airliners', 'Planes cruise around 11 km.'], [100, 'Kármán line', '100 km: where space officially begins.'], [420, 'ISS', 'The International Space Station, 420 km up, lapping Earth every 92 minutes.'], [540, 'Hubble', 'Hubble Space Telescope, about 540 km.'], [2000, 'End of low orbit', 'Above 2,000 km, low Earth orbit ends.'], [20200, 'GPS', 'GPS satellites, 20,200 km. Your phone listens to them.'], [35786, 'Geostationary', '35,786 km: one lap takes exactly a day, so these satellites hang still over one spot.'], [384400, 'The Moon', 'The Moon. 384,400 km. You made it.']];
const rail = $('rail'); MARKS.forEach(m => { const li = document.createElement('li'); li.textContent = m[1]; rail.append(li); });
const railL = [...rail.children]; const moon = $('moon'), luna = $('luna'), earthA = $('earthArc'), sky = $('sky'); let lastMark = -1;
function moonScroll() {
  const r = moon.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
  const p = clamp(-r.top / Math.max(1, r.height - H));
  const alt = p < .02 ? 0 : Math.pow(10, (p - .02) / .98 * Math.log10(384401)) - 1;
  $('mAlt').textContent = fmt(alt, alt < 100 ? 1 : 0);
  let k = 0; MARKS.forEach((m, i) => { if (alt >= m[0] * .999) k = i; });
  if (k !== lastMark) { lastMark = k; $('mNow').textContent = MARKS[k][2]; railL.forEach((li, i) => li.classList.toggle('on', i <= k)); }
  const eDrop = clamp(Math.log10(1 + alt) / 4); earthA.style.transform = `translateY(${eDrop * 60}vh) scale(${1 - eDrop * .7})`;
  const lp = clamp((Math.log10(1 + alt) - 4) / 1.58); luna.style.opacity = lp; luna.style.transform = `scale(${.05 + lp * .95})`;
  sky.style.opacity = 1 - clamp(Math.log10(1 + alt) / 2.2);
}
addEventListener('scroll', () => requestAnimationFrame(moonScroll), { passive: true });

/* ---------- academy ---------- */
let prof = Object.assign({ xp: 0, best: null, badges: [] }, store.get('prof', {})); if (!Array.isArray(prof.badges)) prof.badges = [];
const lvlOf = xp => { let i = 0; LEVELS.forEach((l, k) => { if (xp >= l[0]) i = k; }); return i; };
function renderProf() {
  const i = lvlOf(prof.xp), cur = LEVELS[i], nx = LEVELS[i + 1];
  $('lvlNum').textContent = i + 1; $('lvlName').textContent = cur[1]; $('xpText').textContent = fmt(prof.xp) + ' XP';
  $('xpFill').style.width = (nx ? (prof.xp - cur[0]) / (nx[0] - cur[0]) : 1) * 100 + '%';
  $('nextLvl').textContent = nx ? fmt(nx[0] - prof.xp) + ' XP to ' + nx[1] : 'Max rank reached';
  $('best').textContent = 'Best score: ' + (prof.best == null ? '—' : prof.best + ' / 10');
  const bx = $('badges'); bx.textContent = ''; BADGES.forEach(b => { const d = document.createElement('span'); d.className = 'o-bdg' + (prof.badges.includes(b[0]) ? ' got' : ''); d.title = b[2]; d.textContent = b[1]; bx.append(d); });
}
const quiz = $('quiz'); let run = null, tmr = null; const QT = 20;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
function qHome() {
  clearInterval(tmr); quiz.textContent = '';
  quiz.append(mk('p', 'o-k', 'Mission briefing'), mk('p', 'o-q', 'Ten questions about space, satellites and India in orbit. 20 seconds each.'), mk('p', 'o-fb', 'Correct answers earn 10 XP, plus up to 10 for speed. Three in a row and your XP multiplies.'));
  const e = mk('div', 'o-qend'); const b = mk('button', 'b b1', 'Start mission'); b.type = 'button'; b.addEventListener('click', qStart); e.append(b); quiz.append(e);
}
function qStart() { run = { qs: shuffle(QS.map((q, i) => [...q, i])).slice(0, 10), i: 0, score: 0, xp: 0, streak: 0, maxStreak: 0, fast: false, india: [0, 0] }; qAsk(); }
function qAsk() {
  const q = run.qs[run.i]; quiz.textContent = '';
  const top = mk('div', 'o-qtop'); top.append(mk('span', null, 'Question ' + (run.i + 1) + ' / 10'), mk('span', null, run.xp + ' XP' + (run.streak >= 3 ? ' · streak ×' + (1 + Math.min(run.streak, 6) * .25).toFixed(2) : '')));
  const tb = mk('div', 'o-timer'); const ti = mk('i'); tb.append(ti);
  const opts = mk('div', 'o-opts'); const fb = mk('p', 'o-fb'); fb.setAttribute('aria-live', 'polite');
  q[1].forEach((o, k) => { const b = mk('button', 'o-opt', o); b.type = 'button'; b.addEventListener('click', () => qAnswer(k, opts, fb)); opts.append(b); });
  quiz.append(top, tb, mk('p', 'o-q', q[0]), opts, fb);
  run.t0 = performance.now(); clearInterval(tmr);
  tmr = setInterval(() => { const left = 1 - (performance.now() - run.t0) / (QT * 1000); ti.style.transform = `scaleX(${clamp(left)})`; if (left <= 0) qAnswer(-1, opts, fb); }, 100);
}
function qAnswer(k, opts, fb) {
  clearInterval(tmr); const q = run.qs[run.i]; const secs = (performance.now() - run.t0) / 1000; const ok = k === q[2];
  [...opts.children].forEach((b, i) => { b.disabled = true; if (i === q[2]) b.classList.add('ok'); else if (i === k) b.classList.add('no'); });
  if (INDIA_Q.includes(q[4])) { run.india[1]++; if (ok) run.india[0]++; }
  if (ok) { run.score++; run.streak++; run.maxStreak = Math.max(run.maxStreak, run.streak); if (secs < 3) run.fast = true; const gain = Math.round((10 + Math.max(0, 10 - secs / 2)) * (run.streak >= 3 ? 1 + Math.min(run.streak, 6) * .25 : 1)); run.xp += gain; fb.textContent = '+' + gain + ' XP. ' + q[3]; }
  else { run.streak = 0; fb.textContent = (k < 0 ? 'Time\'s up. ' : 'Not quite. ') + q[3]; }
  const e = mk('div', 'o-qend'); const nb = mk('button', 'b b1 sm', run.i < 9 ? 'Next question' : 'See results'); nb.type = 'button'; nb.addEventListener('click', () => { run.i++; run.i < 10 ? qAsk() : qEnd(); }); e.append(mk('span', 'o-tiny', run.score + ' correct so far'), nb); quiz.append(e); nb.focus({ preventScroll: true });
}
function qEnd() {
  const before = lvlOf(prof.xp); prof.xp += run.xp; prof.best = Math.max(prof.best || 0, run.score);
  const give = id => { if (!prof.badges.includes(id)) prof.badges.push(id); };
  give('first'); if (run.score === 10) give('perfect'); if (run.maxStreak >= 5) give('streak'); if (run.fast) give('speed'); if (run.india[1] && run.india[0] === run.india[1]) give('india'); if (prof.xp >= 1500) give('legend');
  store.set('prof', prof); renderProf();
  quiz.textContent = ''; const up = lvlOf(prof.xp) > before;
  quiz.append(mk('p', 'o-k', 'Mission complete'), mk('p', 'o-big', run.score + ' / 10'), mk('p', 'o-fb', '+' + run.xp + ' XP' + (up ? '. Promoted to ' + LEVELS[lvlOf(prof.xp)][1] + '!' : '. Your progress is saved on this device only.')));
  const e = mk('div', 'o-qend'); const b = mk('button', 'b b1', 'Fly again'); b.type = 'button'; b.addEventListener('click', qStart); e.append(b); quiz.append(e);
}

/* ---------- page chrome ---------- */
const nav = $('nav'), progBar = $('prog');
addEventListener('scroll', () => { const y = scrollY; nav.classList.toggle('solid', y > H * .6); progBar.style.transform = `scaleX(${clamp(y / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; }, { passive: true });
const rio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); } }), { threshold: .15 });
document.querySelectorAll('.rv').forEach(e => rio.observe(e));
const jump = () => { const h = location.hash.slice(1); if (h === 'stark-orbit') return; const el = h && document.getElementById(h); if (el && el.tagName === 'SECTION') setTimeout(() => el.scrollIntoView({ behavior: 'auto' }), 60); };

/* ---------- boot ---------- */
sizeGL(); camera(); labCalc(); cards(); renderProf(); qHome(); choose(SATS[0], false); passes(); modeUI(); moonScroll(); jump();
updateSats(now()); if (SATS[0].pos) { cam.lon = SATS[0].pos.lon; cam.lat = clamp(SATS[0].pos.lat, -1.1, 1.1); }
kick();
loadData().then(ok => { if (ok) { modeUI(); orbitCache.id = -1; passes(); kick(); } });
window.__orbit = { SATS, cam, proj: v => proj(v), sel: () => sel };
})();
