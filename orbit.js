/* Critical Orbit: the memory black hole scene. Every lesson you have learnt is a star; the better you remember it, the brighter and further out it sits.
   Fading stars sink toward the horizon. One full-screen shader for the black hole, one Points object for the stars, 2D canvas fallback.
   three.js (MIT licence) from vendor/three.min.js, loaded lazily. Code: Copyright (c) u23bodwells-cmyk. All rights reserved. */
(function () {
'use strict';
if (window.CRIT_ORBIT) return;

var RI = 1.5, RO = 2.9, K_ORB = 0.55, SINK_R = 2.2;
var BASES = [3.0, 3.8, 4.6, 5.4, 6.2, 7.0];
var AMBER = '#e8a33d';

function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
function hashStr(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function bandBase(i) { return i < BASES.length ? BASES[i] : 3.0 + 0.8 * i; }
/* The one orbit formula. The vertex shader below is a line-for-line copy; picking uses this. */
function orbR(base, s, seed) { var r = base + (s - 0.5) * 0.7 + seed * 0.16, w = clamp(1 - s / 0.15, 0, 1); return r + (SINK_R - r) * w; }
function orbPos(r, ph, inc, t) { var a = ph + t * K_ORB * Math.pow(r, -1.5), z = r * Math.sin(a); return [r * Math.cos(a), z * Math.sin(inc), z * Math.cos(inc)]; }

/* ---------------------------------------------------------------- shaders ---------------------------------------------------------------- */
var OCC = [
'float holeVis(vec3 mv) {',
'  vec3 hv = (viewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float hd = length(hv);',
'  float angH = asin(min(1.0 / hd, 0.999));',
'  float ang = acos(clamp(dot(normalize(mv), normalize(hv)), -1.0, 1.0));',
'  float behind = step(hd, dot(mv, hv / hd));',
'  return 1.0 - behind * (1.0 - smoothstep(angH * 0.97, angH * 1.1, ang));',
'}'
].join('\n');

var ORBIT_GLSL = [
'float orbR(float base, float s, float seed) { float r = base + (s - 0.5) * 0.7 + seed * 0.16; float w = clamp(1.0 - s / 0.15, 0.0, 1.0); return r + (' + SINK_R.toFixed(2) + ' - r) * w; }',
'vec3 orbPos(float r, float ph, float inc, float t) { float a = ph + t * ' + K_ORB.toFixed(3) + ' * pow(r, -1.5); float z = r * sin(a); return vec3(r * cos(a), z * sin(inc), z * cos(inc)); }'
].join('\n');

var STAR_VS = [
'attribute float aRadius, aPhase, aInc, aStr, aSel, aDim, aSeed;',
'uniform float uTime, uPR, uDist, uNext, uDust;',
'varying vec4 vC; varying float vS;',
OCC, ORBIT_GLSL,
'void main() {',
'  float r = orbR(aRadius, aStr, aSeed);',
'  vec3 P = orbPos(r, aPhase, aInc, uTime);',
'  vec4 mv = viewMatrix * vec4(P, 1.0);',
'  float vis = holeVis(mv.xyz);',
'  float s = clamp(aStr, 0.0, 1.0);',
'  float persp = clamp(11.0 / max(-mv.z, 1.0), 0.55, 2.2);',
'  vec3 col; float size, alpha;',
'  if (uDust > 0.5) {',
'    float nx = aSel;',
'    col = mix(vec3(0.30, 0.33, 0.31), vec3(0.91, 0.64, 0.24), nx);',
'    size = (1.9 + nx * 2.6) * persp; alpha = mix(0.8, 0.30 + 0.70 * (0.5 + 0.5 * sin(uTime * 4.2)), nx);',
'    if (nx > 0.5 && uNext < 0.5) alpha = 0.95;',
'    vS = 0.0;',
'  } else {',
'    vec3 cRed = vec3(0.353, 0.102, 0.055), cMid = vec3(0.72, 0.36, 0.12), cAmb = vec3(0.91, 0.64, 0.24);',
'    col = s < 0.5 ? mix(cRed, cMid, s / 0.5) : mix(cMid, cAmb, (s - 0.5) / 0.5);',
'    size = (4.6 + 9.5 * s) * persp * (1.0 + aSel * 0.45);',
'    alpha = (0.6 + 0.4 * s) * (0.92 + 0.08 * sin(uTime * 1.3 + aPhase * 7.0));',
'    vS = s;',
'  }',
'  gl_Position = projectionMatrix * mv;',
'  gl_PointSize = max(1.5, size * uPR);',
'  vC = vec4(col, alpha * vis * aDim);',
'}'
].join('\n');
var STAR_FS = [
'varying vec4 vC; varying float vS; uniform float uDust;',
'void main() {',
'  vec2 d = gl_PointCoord - 0.5; float q = dot(d, d) * 4.0;',
'  if (q > 1.0) discard;',
'  float core, halo;',
'  if (uDust > 0.5) { core = smoothstep(1.0, 0.25, q); halo = 0.0; }',
'  else { core = exp(-q * 11.0); halo = exp(-q * 3.2) * 0.42; }',
'  float a = vC.a * (core + halo);',
'  vec3 c = mix(vC.rgb, vec3(1.0, 0.94, 0.80), core * vS * vS * 0.55);',
'  gl_FragColor = vec4(c, a);',
'}'
].join('\n');

var BG_VS = [
'attribute float aB; attribute float aCol; attribute float aTw; uniform float uPR, uAspect, uTanV, uTime; varying float vB; varying float vCol; varying float vTw;',
'void main() {',
'  vec4 mv = viewMatrix * vec4(position, 1.0);',
'  vec4 cp = projectionMatrix * mv;',
'  vec3 hv = (viewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; float hd = length(hv);',
'  vec4 hc = projectionMatrix * vec4(hv, 1.0); vec2 hn = hc.xy / hc.w; vec2 ndc = cp.xy / cp.w;',
'  vec2 d = (ndc - hn) * vec2(uAspect, 1.0); float len = max(length(d), 1e-5);',
'  float rh = (1.0 / sqrt(max(hd * hd - 1.0, 0.01))) / uTanV; float te = rh * 1.32;',
'  float nl = 0.5 * (len + sqrt(len * len + 4.0 * te * te));',
'  vec2 nn = hn + d / len * nl / vec2(uAspect, 1.0);',
'  gl_Position = vec4(nn * cp.w, cp.z, cp.w);',
'  float big = step(0.97, aB);',
'  gl_PointSize = max(1.0, mix(0.9 + aB * 1.5, 3.0 + (aB - 0.97) / 0.03 * 7.0, big) * uPR);',
'  vB = aB; vCol = aCol;',
'  vTw = 1.0 + 0.3 * sin(uTime * (1.0 + aTw * 3.0) + aTw * 40.0) * aB;',
'}',
].join('\n');
var BG_FS = [
'varying float vB; varying float vCol; varying float vTw;',
'void main() { vec2 d = gl_PointCoord - 0.5; float q = dot(d, d) * 4.0; if (q > 1.0) discard;',
'  float core = exp(-q * 5.0);',
'  float a = (0.16 + 0.60 * vB * vB) * mix(smoothstep(1.0, 0.0, q), core, step(0.97, vB) * 0.7 + 0.2) * vTw;',
'  vec3 c = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.75, 0.5), vCol);',
'  c = mix(c, vec3(1.0), vB * vB * 0.5);',
'  gl_FragColor = vec4(c, a * 1.25); }',
].join('\n');

var RING_VS = [
'attribute float aAng; uniform float uR; varying float vV;',
OCC,
'void main() { vec3 P = vec3(uR * cos(aAng), 0.0, uR * sin(aAng)); vec4 mv = viewMatrix * vec4(P, 1.0); vV = holeVis(mv.xyz); gl_Position = projectionMatrix * mv; }'
].join('\n');
var RING_FS = 'varying float vV; uniform float uA; void main() { gl_FragColor = vec4(0.91, 0.64, 0.24, uA * vV); }';

var BH_FS = [
'#ifndef Q',
'#define Q 0',
'#endif',
'precision highp float;',
'uniform vec3 uCam, uRight, uUp, uFwd; uniform float uTanV, uAspect, uTime, uPxW, uLens, uExposure; uniform vec2 uRes;',
'const float RI = ' + RI.toFixed(2) + ', RO = 4.4, PI = 3.14159265;',
'float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
'float h11(float x) { return fract(sin(x * 127.1) * 43758.5453); }',
'float h31(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
'float vn1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }',
'float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
'  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),',
'             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }',
'float fbm(vec3 p) { float s = 0.5 * vn3(p); p = p * 2.03 + 7.1; s += 0.25 * vn3(p);',
'#if Q < 2',
'  p = p * 2.03 + 3.3; s += 0.125 * vn3(p);',
'#endif',
'#if Q < 1',
'  p = p * 2.03 + 1.7; s += 0.0625 * vn3(p);',
'#endif',
'  return s / (Q < 1 ? 0.9375 : (Q < 2 ? 0.875 : 0.75)); }',
'float vnP(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
'  float x0 = mod(i.x, per), x1 = mod(i.x + 1.0, per);',
'  return mix(mix(h21(vec2(x0, i.y)), h21(vec2(x1, i.y)), f.x), mix(h21(vec2(x0, i.y + 1.0)), h21(vec2(x1, i.y + 1.0)), f.x), f.y); }',
'vec3 ramp(float x) {',
'  vec3 c = mix(vec3(0.0), vec3(0.20, 0.05, 0.02), smoothstep(0.0, 0.12, x));',
'  c = mix(c, vec3(0.85, 0.30, 0.06), smoothstep(0.12, 0.45, x));',
'  c = mix(c, vec3(1.0, 0.62, 0.22), smoothstep(0.45, 0.9, x));',
'  return mix(c, vec3(1.25, 1.10, 0.95), smoothstep(0.9, 1.5, x)); }',
'vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }',
'float ns(float ang, float R, float off) { float a = fract(ang - off);',
'  return 0.62 * vnP(vec2(a * 36.0, R * 26.0), 36.0) + 0.38 * vnP(vec2(a * 110.0, R * 70.0 + 7.0), 110.0); }',
'vec4 disc(vec2 xz, float t, vec3 vd) {',
'  float R = length(xz);',
'  float inner = smoothstep(RI - 0.06, RI + 0.08, R), outer = 1.0 - smoothstep(RO * 0.4, RO, R); outer *= outer;',
'  float rr = R * 40.0;',
'  float fw = fwidth(rr); float f1 = 1.0 - smoothstep(0.25, 0.8, fw), f2 = 1.0 - smoothstep(0.1, 0.4, fw);',
'  float n = 0.55 * mix(0.5, vn1(rr), 1.0 - smoothstep(0.6, 1.5, fw)) + 0.30 * mix(0.5, vn1(rr * 2.7 + 3.1), f1);',
'#if Q < 2',
'  n += 0.15 * mix(0.5, vn1(rr * 7.3), f2);',
'#else',
'  n += 0.15 * 0.5;',
'#endif',
'  float rings = pow(smoothstep(0.18, 0.85, n), 1.6);',
'  float ang = atan(xz.y, xz.x) / (2.0 * PI) + 0.5;',
'  float om = 0.42 * pow(R, -0.5) / (2.0 * PI);',
'  float T0 = 34.0, p0 = fract(t / T0), p1 = fract(t / T0 + 0.5), w0 = abs(1.0 - 2.0 * p0), w1 = 1.0 - w0;',
'  float sn = (w0 * ns(ang, R, om * p0 * T0) + w1 * ns(ang, R, om * p1 * T0));',
'  sn = 0.5 + (sn - 0.5) / max(sqrt(w0 * w0 + w1 * w1), 0.7);',
'  float streak = smoothstep(0.2, 0.85, sn);',
'  float dens = rings * (0.55 + 0.45 * streak);',
'  float prof = pow(RI / R, 1.7);',
'  vec3 vel = normalize(vec3(-xz.y, 0.0, xz.x));',
'  float beta = 0.5 / sqrt(R);',
'  float D = 1.0 / (1.0 - beta * dot(vel, vd));',
'  float Tm = pow(RI / R, 0.9);',
'  float inten = clamp(pow(D, 3.0), 0.25, 3.0);',
'  vec3 col = ramp(Tm * D * (0.55 + 0.75 * dens)) * inten * (0.4 + 1.3 * dens) * (0.6 + 2.2 * prof);',
'  float al = inner * outer * clamp((0.05 + dens) * prof * 3.2, 0.0, 1.0);',
'  return vec4(col, al); }',
'void main() {',
'  vec2 uv = gl_FragCoord.xy / uRes * 2.0 - 1.0;',
'  vec3 ro = uCam; vec3 rd = normalize(uFwd + uRight * (uv.x * uTanV * uAspect) + uUp * (uv.y * uTanV));',
'  float tc = -dot(ro, rd); vec3 q = ro + rd * tc; float b = length(q);',
'  float pw = uPxW;',
'  float alpha = min(uLens / max(b - 0.86, 0.04), 2.6);',
'  vec3 rd2 = normalize(rd * cos(alpha) - (q / max(b, 1e-4)) * sin(alpha));',
'  bool cap = b < 1.0;',
'  vec3 col = vec3(0.0);',
'  if (!cap) {',
'    vec3 dir = rd2;',
'    float f = fbm(dir * 2.2);',
'    vec3 Nb = normalize(vec3(0.3, 0.85, 0.4));',
'    float bd = dot(dir, Nb) / 0.32; float band = exp(-bd * bd);',
'    float neb = band * (0.35 + 0.65 * f) + 0.15 * f * f;',
'    float m2 = vn3(dir * 3.7 + 11.0);',
'    col += mix(vec3(0.16, 0.11, 0.08), vec3(0.05, 0.07, 0.12), m2) * neb * 6.4;',
'  }',
'  if (!cap && abs(rd2.y) > 1e-4) {',
'    float t2 = -q.y / rd2.y;',
'    if (t2 > 0.0) { vec3 h = q + rd2 * t2; float R = length(h.xz);',
'      if (R > RI - 0.08 && R < RO) { vec4 dc = disc(h.xz, uTime, -rd2); col += dc.rgb * dc.a * 0.75 * exp(-(b - 1.0) * 1.2); } }',
'  }',
'  col += vec3(0.91, 0.50, 0.18) * 0.12 * exp(-(b - 1.0) * 3.0) * smoothstep(0.98, 1.1, b) * 0.6;',
'  vec3 qn = q / max(b, 1e-4);',
'  vec3 vel = normalize(vec3(-qn.z, 0.0, qn.x) + vec3(1e-4, 0.0, 0.0)); float cosA = dot(vel, normalize(ro - qn));',
'  float bo = clamp(0.62 + 0.9 * cosA, 0.25, 1.45);',
'  float ex = (b - 1.02) / (0.004 + pw);',
'  float ring = 2.2 * exp(-ex * ex) + 0.25 * exp(-pow((b - 1.05) / 0.05, 2.0));',
'  vec3 base = col * smoothstep(1.0 - pw, 1.0 + pw, b);',
'  col = base + vec3(1.0, 0.93, 0.80) * ring * bo;',
'  { vec3 qn2 = q / max(b, 1e-4); float ll = clamp(dot(qn2, normalize(-uRight - uUp)) * 0.5 + 0.5, 0.0, 1.0); col += vec3(1.0, 0.62, 0.28) * 0.35 * ll * ll * exp(-abs(b - 1.0) * 14.0) * step(b, 1.0); }',
'  {',
'    vec3 ax = vec3(0.0, 1.0, 0.0); float B = dot(rd, ax), dd = dot(rd, ro), e = ro.y; float den = 1.0 - B * B;',
'    if (abs(B) < 0.999) {',
'      float s = (e - B * dd) / den, tj = (B * e - dd) / den;',
'      if (tj > 0.0 && !(cap && tj > tc)) {',
'        float dj = length(ro + rd * tj - ax * s); float w = 0.016 + 0.008 * abs(s);',
'        float I = exp(-pow(dj / w, 2.0)) * smoothstep(1.05, 1.6, abs(s)) * exp(-abs(s) / 14.0) * (0.75 + 0.25 * vn1(abs(s) * 3.0 - uTime * 4.0));',
'        float gl = exp(-pow(dj / (w * 5.0), 2.0)) * smoothstep(1.05, 1.6, abs(s)) * exp(-abs(s) / 14.0); col += vec3(0.55, 0.72, 1.0) * (0.3 * I + 0.1 * gl);',
'      }',
'    }',
'  }',
'  if (abs(rd.y) > 1e-4) {',
'    float t = -ro.y / rd.y;',
'    if (t > 0.0 && t < tc) { vec3 h = ro + rd * t; float R = length(h.xz);',
'      if (R > RI - 0.08 && R < RO) { vec4 dc = disc(h.xz, uTime, -rd); col = mix(col, dc.rgb, dc.a); } }',
'  }',
'  col *= 1.0 - 0.38 * pow(length(uv * vec2(0.8, 1.0)), 2.3);',
'  col = aces(col * uExposure);',
'  col += (h21(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0 * 1.6;',
'  gl_FragColor = vec4(col, 1.0);',
'}',
].join('\n');

var COMP_FS = 'uniform sampler2D tex; uniform vec2 uRes; void main() { gl_FragColor = vec4(texture2D(tex, gl_FragCoord.xy / uRes).rgb, 1.0); }';

/* ---------------------------------------------------------------- three.js loading ---------------------------------------------------------------- */
var ready = new Promise(function (resolve, reject) {
  if (window.THREE && THREE.WebGLRenderer) { resolve(); return; }
  var s = document.createElement('script'); s.src = 'vendor/three.min.js?v=160';
  s.onload = function () { if (window.THREE && THREE.WebGLRenderer) resolve(); else reject(new Error('three.js did not load')); };
  s.onerror = function () { reject(new Error('could not load vendor/three.min.js')); };
  document.head.appendChild(s);
});
ready.catch(function () {});

/* ---------------------------------------------------------------- mount ---------------------------------------------------------------- */
function mount(container, opts) {
  opts = opts || {};
  var subjects = opts.subjects || ['GCSE', 'Maths', 'Theory', 'Calculus', 'Quantum', 'A-level'];
  var calm = !!opts.calm;
  var coarse = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  var lowCpu = (navigator.hardwareConcurrency || 4) <= 4;
  var S = { yaw: 0.55, pitch: 0.26, dist: 11, distT: 11, tgt: [0, 0, 0], time: 0, vy: 0, vp: 0, idle: 0, sel: null, selBlend: 0, selK: null, selFrom: 0, tween: null, w: 1, h: 1,
    stars: [], dust: [], byLid: {}, filt: { subject: null, ids: null }, strTween: null, hoverLid: null, dragging: false, fresh: true, quality: 0, slowFor: 0, lastSelPos: null, dirty: false };
  var paused = false, inView = true, pageVis = !document.hidden, destroyed = false, raf = 0, lastT = 0, mode = '2d';
  var handle = {};
  var canvas, renderer, bhMat, bgGeo;
  var overlay, xh, labelEls = [], g2 = null;
  var bgDirs = [], r0 = rng(77);
  for (var bi = 0; bi < 600; bi++) { var u = r0() * 2 - 1, ph = r0() * Math.PI * 2, sq = Math.sqrt(1 - u * u); bgDirs.push([sq * Math.cos(ph), u, sq * Math.sin(ph), Math.pow(r0(), 3)]); }
  function defaults() { var land = (container.clientWidth || 1) / (container.clientHeight || 1) >= 0.8; S.dist = S.distT = land ? 11 : 13; S.yaw = 0.55; S.pitch = 0.26; S.tgt = [0, 0, 0]; }
  if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
  container.style.overflow = 'hidden'; container.style.background = '#000';
  overlay = document.createElement('div'); overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;font:500 10px/1 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.09em;text-transform:uppercase';
  xh = document.createElement('div'); xh.style.cssText = 'position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;display:none;will-change:transform';
  xh.innerHTML = '<svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="' + AMBER + '" stroke-width="1.25" stroke-linecap="square"><circle cx="22" cy="22" r="11"/><path d="M22 2v12M22 30v12M2 22h12M30 22h12"/></svg>';
  overlay.appendChild(xh);
  subjects.forEach(function (n) { var e = document.createElement('div'); e.textContent = n; e.style.cssText = 'position:absolute;left:0;top:0;color:#7d838b;white-space:nowrap;will-change:transform;transition:color .2s'; overlay.appendChild(e); labelEls.push(e); });

  /* ---- camera maths (also drives the THREE camera, so picking matches the shader exactly) ---- */
  function norm(v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function camState() {
    var cp = Math.cos(S.pitch), sp = Math.sin(S.pitch), t = S.tgt;
    var C = [t[0] + S.dist * cp * Math.sin(S.yaw), t[1] + S.dist * sp, t[2] + S.dist * cp * Math.cos(S.yaw)];
    var fwd = norm([t[0] - C[0], t[1] - C[1], t[2] - C[2]]), right = norm([-fwd[2], 0, fwd[0]]);
    var up = [right[1] * fwd[2] - right[2] * fwd[1], right[2] * fwd[0] - right[0] * fwd[2], right[0] * fwd[1] - right[1] * fwd[0]];
    var aspect = S.w / S.h;
    return { C: C, fwd: fwd, right: right, up: up, aspect: aspect, tanV: Math.max(0.364, 0.32 / aspect), hd: Math.sqrt(C[0] * C[0] + C[1] * C[1] + C[2] * C[2]) };
  }
  function proj(P, c) {
    var v = [P[0] - c.C[0], P[1] - c.C[1], P[2] - c.C[2]], z = dot(v, c.fwd);
    if (z < 0.05) return null;
    return [(dot(v, c.right) / (z * c.tanV * c.aspect) * 0.5 + 0.5) * S.w, (0.5 - dot(v, c.up) / (z * c.tanV) * 0.5) * S.h, z];
  }
  function occluded(P, c) {
    var v = [P[0] - c.C[0], P[1] - c.C[1], P[2] - c.C[2]], hv = [-c.C[0], -c.C[1], -c.C[2]], hd = c.hd;
    if (dot(v, hv) / hd <= hd) return false;
    var ang = Math.acos(clamp(dot(v, hv) / (Math.sqrt(dot(v, v)) * hd), -1, 1));
    return ang < Math.asin(Math.min(1 / hd, 0.999)) * 1.03;
  }
  function starPos(s, t) { return orbPos(orbR(s.base, s.str, s.seed), s.phase, s.inc, t); }

  /* ---- data ---- */
  var A = null;
  function subjIdx(n) { var i = subjects.indexOf(n); return i < 0 ? 0 : i; }
  function setData(d) {
    d = d || {};
    var st = d.stars || [], du = d.dust || [];
    S.stars = st.map(function (o) {
      var h = rng(hashStr(o.lid)), si = subjIdx(o.subject);
      return { lid: o.lid, subject: o.subject, title: o.title, si: si, base: bandBase(si), str: clamp(o.strength == null ? 0.5 : o.strength, 0, 1), phase: h() * 6.2832, inc: (h() - 0.5) * 0.4, seed: h() * 2 - 1, dim: 1, lit: 1, next: !!o.next };
    });
    S.dust = du.map(function (o) {
      var h = rng(hashStr('d' + o.lid)), si = subjIdx(o.subject);
      return { lid: o.lid, subject: o.subject, si: si, base: bandBase(si), str: 0.5, phase: h() * 6.2832, inc: (h() - 0.5) * 0.12, seed: (h() * 2 - 1) * 2.5, dim: 1, lit: 1, next: !!o.next };
    });
    S.byLid = {}; S.stars.forEach(function (s) { S.byLid[s.lid] = s; });
    S.strTween = null;
    if (S.sel && !S.byLid[S.sel]) S.sel = null;
    applyFilter(true); buildPoints(); labelAria();
  }
  function labelAria() {
    var f = S.stars.filter(function (s) { return s.str < 0.35; }).length;
    if (canvas) canvas.setAttribute('aria-label', 'Orbit: ' + S.stars.length + ' lessons in orbit as stars, ' + f + ' fading. Arrow keys move between stars, Enter opens one, Escape closes.');
  }
  function buildGeo(n) {
    var geo = new THREE.BufferGeometry(), a = { aRadius: new Float32Array(n), aPhase: new Float32Array(n), aInc: new Float32Array(n), aStr: new Float32Array(n), aSel: new Float32Array(n), aDim: new Float32Array(n), aSeed: new Float32Array(n) };
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (var k in a) geo.setAttribute(k, new THREE.BufferAttribute(a[k], 1));
    geo.attrs = a; return geo;
  }
  function fillGeo(geo, list, dust) {
    var a = geo.attrs;
    for (var i = 0; i < list.length; i++) { var s = list[i]; a.aRadius[i] = s.base; a.aPhase[i] = s.phase; a.aInc[i] = s.inc; a.aStr[i] = s.str; a.aSeed[i] = s.seed; a.aDim[i] = s.dim; a.aSel[i] = dust ? (s.next ? 1 : 0) : (s.lid === S.sel ? 1 : 0); }
  }
  function buildPoints() {
    if (mode !== 'webgl' || !A) return;
    ['stars', 'dust'].forEach(function (k) { if (A[k]) { A.main.remove(A[k]); A[k].geometry.dispose(); A[k] = null; } });
    var mk = function (list, dust, order) {
      var geo = buildGeo(list.length); fillGeo(geo, list, dust);
      var m = new THREE.Points(geo, A.mats[dust ? 'dust' : 'star']); m.frustumCulled = false; m.renderOrder = order; A.main.add(m); return m;
    };
    A.dust = mk(S.dust, true, 3); A.stars = mk(S.stars, false, 5);
  }
  function syncAttrs(which) {
    if (mode !== 'webgl' || !A) return;
    var list = which === 'dust' ? S.dust : S.stars, m = A[which]; if (!m) return;
    var a = m.geometry.attrs;
    for (var i = 0; i < list.length; i++) { a.aStr[i] = list[i].str; a.aDim[i] = list[i].dim; if (which === 'stars') a.aSel[i] = list[i].lid === S.sel ? 1 : 0; }
    m.geometry.getAttribute('aStr').needsUpdate = true; m.geometry.getAttribute('aDim').needsUpdate = true; m.geometry.getAttribute('aSel').needsUpdate = true;
  }
  function applyFilter(instant) {
    var f = S.filt;
    S.stars.forEach(function (s) { s.lit = (!f.subject || s.subject === f.subject) && (!f.ids || f.ids.has(s.lid)) ? 1 : 0; if (instant || calm) s.dim = s.lit ? 1 : 0.15; });
    S.dust.forEach(function (s) { s.lit = (!f.subject || s.subject === f.subject) && !f.ids ? 1 : 0; if (instant || calm) s.dim = s.lit ? 1 : 0.15; });
    labelEls.forEach(function (e, i) { e.style.color = f.subject && subjects[i] === f.subject ? AMBER : '#7d838b'; });
    if (A && A.rings) A.rings.forEach(function (r, i) { r.material.uniforms.uA.value = f.subject ? (subjects[i] === f.subject ? 0.28 : 0.04) : 0.10; });
    syncAttrs('stars'); syncAttrs('dust');
  }

  /* ---- backends ---- */
  function newCanvas() {
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    canvas = document.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none';
    canvas.setAttribute('role', 'img'); canvas.tabIndex = 0;
    container.insertBefore(canvas, overlay);
    bindEvents(); labelAria();
  }
  function initWebGL() {
    if (!window.THREE || !THREE.WebGLRenderer) return false;
    try {
      newCanvas();
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, powerPreference: 'low-power', stencil: false, depth: false });
      if (!renderer.getContext()) throw new Error('no gl');
      renderer.autoClear = false; renderer.setClearColor(0x000000, 1);
      var main = new THREE.Scene(), bhs = new THREE.Scene(), cps = new THREE.Scene(), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
      var quad = new THREE.PlaneGeometry(2, 2), qvs = 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }';
      var bhU = { uCam: { value: new THREE.Vector3() }, uRight: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3() }, uTanV: { value: 0.36 }, uAspect: { value: 1 }, uTime: { value: 0 }, uPxW: { value: 0.003 }, uLens: { value: 0.27 }, uExposure: { value: 1.1 }, uRes: { value: new THREE.Vector2(1, 1) } };
      bhMat = new THREE.ShaderMaterial({ uniforms: bhU, vertexShader: qvs, fragmentShader: BH_FS, depthTest: false, depthWrite: false }); bhMat.defines = { Q: tier() };
      var bhm = new THREE.Mesh(quad, bhMat);
      bhm.frustumCulled = false; bhs.add(bhm);
      var cU = { tex: { value: null }, uRes: { value: new THREE.Vector2(1, 1) } };
      var cm = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: cU, vertexShader: qvs, fragmentShader: COMP_FS, depthTest: false, depthWrite: false }));
      cm.frustumCulled = false; cps.add(cm);
      var common = function () { return { uTime: { value: 0 }, uPR: { value: 1 }, uDist: { value: 11 }, uAspect: { value: 1 }, uTanV: { value: 0.36 } }; };
      var mkMat = function (vs, fs, u) { return new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }); };
      var us = common(); us.uDust = { value: 0 }; us.uNext = { value: calm ? 0 : 1 };
      var ud = common(); ud.uDust = { value: 1 }; ud.uNext = { value: calm ? 0 : 1 };
      var ub = common();
      var mats = { star: mkMat(STAR_VS, STAR_FS, us), dust: mkMat(STAR_VS, STAR_FS, ud), bg: mkMat(BG_VS, BG_FS, ub) };
      var BGN = 4000, bgPos = new Float32Array(BGN * 3), bgB = new Float32Array(BGN), bgC = new Float32Array(BGN), bgT = new Float32Array(BGN), r1 = rng(78);
      for (var si = 0; si < BGN; si++) { var su = r1() * 2 - 1, sph = r1() * Math.PI * 2, ssq = Math.sqrt(1 - su * su); bgPos[si * 3] = ssq * Math.cos(sph) * 90; bgPos[si * 3 + 1] = su * 90; bgPos[si * 3 + 2] = ssq * Math.sin(sph) * 90;
        var sr = r1(); bgB[si] = sr < 0.03 ? 0.97 + 0.03 * r1() : Math.pow(r1(), 3) * 0.95; bgC[si] = r1() < 0.35 ? 1 : r1() * 0.3; bgT[si] = r1(); }
      bgGeo = new THREE.BufferGeometry(); bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3)); bgGeo.setAttribute('aB', new THREE.BufferAttribute(bgB, 1)); bgGeo.setAttribute('aCol', new THREE.BufferAttribute(bgC, 1)); bgGeo.setAttribute('aTw', new THREE.BufferAttribute(bgT, 1));
      var bg = new THREE.Points(bgGeo, mats.bg); bg.frustumCulled = false; bg.renderOrder = 1; main.add(bg);
      var rings = [];
      for (var i = 0; i < subjects.length; i++) {
        var N = 220, ang = new Float32Array(N + 1), pos = new Float32Array((N + 1) * 3);
        for (var j = 0; j <= N; j++) ang[j] = j / N * Math.PI * 2;
        var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aAng', new THREE.BufferAttribute(ang, 1));
        var ln = new THREE.Line(g, mkMat(RING_VS, RING_FS, { uR: { value: bandBase(i) }, uA: { value: 0.10 } })); ln.frustumCulled = false; ln.renderOrder = 2; main.add(ln); rings.push(ln);
      }
      A = { main: main, bhs: bhs, cps: cps, oc: oc, cam: cam, bhU: bhU, cU: cU, mats: mats, rings: rings, rt: null, us: us, ud: ud, ub: ub, stars: null, dust: null };
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); toFallback(); });
      mode = 'webgl'; handle.mode = mode; buildPoints(); applyFilter(true); resize(); return true;
    } catch (e) { try { if (renderer) renderer.dispose(); } catch (x) {} renderer = null; A = null; return false; }
  }
  function init2D() {
    newCanvas(); g2 = canvas.getContext('2d');
    if (!g2) { mode = 'list'; handle.mode = 'list'; if (canvas.parentNode) canvas.parentNode.removeChild(canvas); return; }
    mode = '2d'; handle.mode = mode; resize();
  }
  function toFallback() { if (destroyed || mode !== 'webgl') return; try { renderer.dispose(); } catch (e) {} renderer = null; A = null; init2D(); wake(); }

  /* ---- sizing / quality ---- */
  function tier() { return Math.max(S.quality, (coarse || lowCpu) ? 1 : 0); }
  function halfRes() { return tier() >= 1; }
  function resize() {
    var w = Math.max(2, container.clientWidth), h = Math.max(2, container.clientHeight); S.w = w; S.h = h;
    if (mode === 'webgl' && A) {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (tier() >= 2 ? 0.7 : 1);
      if (bhMat && bhMat.defines.Q !== tier()) { bhMat.defines.Q = tier(); bhMat.needsUpdate = true; }
      if (bgGeo) bgGeo.setDrawRange(0, [4000, 2500, 1500][Math.min(tier(), 2)]);
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      var bw = Math.max(2, Math.round(w * dpr)), bh = Math.max(2, Math.round(h * dpr));
      if (A.rt) { A.rt.dispose(); A.rt = null; }
      if (halfRes()) { A.rt = new THREE.WebGLRenderTarget(Math.max(2, Math.round(bw * 0.5)), Math.max(2, Math.round(bh * 0.5)), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false }); A.cU.tex.value = A.rt.texture; A.cU.uRes.value.set(bw, bh); A.bhU.uRes.value.set(A.rt.width, A.rt.height); }
      else A.bhU.uRes.value.set(bw, bh);
    } else if (mode === '2d' && canvas) { var d2 = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.round(w * d2); canvas.height = Math.round(h * d2); }
    if (S.fresh && w > 10) { defaults(); S.fresh = false; }
    S.dirty = true; schedule();
  }

  /* ---- selection / camera tweens ---- */
  function easeIO(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function select(lid) {
    lid = lid && S.byLid[lid] ? lid : null;
    S.sel = lid; syncAttrs('stars'); S.selFrom = S.selBlend; S.selK = 0;
    if (lid) S.distT = Math.min(S.distT, 9.5);
    if (calm) { S.selBlend = lid ? 1 : 0; S.selK = null; S.dist = S.distT; }
    S.dirty = true; schedule();
  }
  function resetCam() {
    var d = S.w / S.h >= 0.8 ? 11 : 13;
    S.sel = null; syncAttrs('stars'); S.selFrom = S.selBlend; S.selK = 0; S.vy = S.vp = 0;
    if (calm) { S.yaw = 0.55; S.pitch = 0.26; S.dist = S.distT = d; S.selBlend = 0; S.selK = null; }
    else S.tween = { k: 0, yaw: S.yaw, pitch: S.pitch, dist: S.dist, ty: 0.55, tp: 0.26, td: d };
    S.distT = d; S.dirty = true; schedule();
  }

  function step(dt) {
    var dt60 = dt * 60;
    if (!calm) S.time += dt;
    S.idle += dt;
    if (S.tween) {
      var T = S.tween; T.k = Math.min(1, T.k + dt / 0.7); var e = easeIO(T.k);
      var dy = ((T.ty - T.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      S.yaw = T.yaw + dy * e; S.pitch = T.pitch + (T.tp - T.pitch) * e; S.dist = T.dist + (T.td - T.dist) * e;
      if (T.k >= 1) S.tween = null;
    } else if (!S.dragging) {
      if (!calm) {
        if (Math.abs(S.vy) > 1e-5 || Math.abs(S.vp) > 1e-5) { S.yaw += S.vy * dt60; S.pitch += S.vp * dt60; var f = Math.pow(0.92, dt60); S.vy *= f; S.vp *= f; S.idle = 0; }
        else if (S.idle > 2.5) S.yaw += 0.02 * dt;
      }
      S.dist += (S.distT - S.dist) * (calm ? 1 : Math.min(1, dt * 9));
    }
    S.pitch = clamp(S.pitch, 0.1396, 1.2217); S.distT = clamp(S.distT, 6, 18); S.dist = clamp(S.dist, 6, 18);
    var want = S.sel ? 1 : 0;
    if (calm) S.selBlend = want; else if (S.selK != null) { S.selK = Math.min(1, S.selK + dt / 0.6); S.selBlend = S.selFrom + (want - S.selFrom) * easeIO(S.selK); if (S.selK >= 1) S.selK = null; }
    var ls = S.sel ? S.byLid[S.sel] : null;
    if (ls) S.lastSelPos = starPos(ls, S.time);
    if (S.lastSelPos) { var b = S.selBlend * 0.42; S.tgt = [S.lastSelPos[0] * b, S.lastSelPos[1] * b, S.lastSelPos[2] * b]; if (!want && S.selBlend <= 0.001) { S.lastSelPos = null; S.tgt = [0, 0, 0]; } }
    if (S.strTween) {
      var T2 = S.strTween; T2.k = Math.min(1, T2.k + dt / T2.dur); var ee = 1 - Math.pow(1 - T2.k, 3);
      T2.items.forEach(function (it) { it.s.str = it.from + (it.to - it.from) * ee; });
      syncAttrs('stars'); if (T2.k >= 1) S.strTween = null;
    }
    if (!calm) {
      var lerpD = Math.min(1, dt * 9);
      [S.stars, S.dust].forEach(function (L, li) { var c2 = false; for (var i = 0; i < L.length; i++) { var s = L[i], tg = s.lit ? 1 : 0.15; if (Math.abs(s.dim - tg) > 0.003) { s.dim += (tg - s.dim) * lerpD; c2 = true; } else s.dim = tg; } if (c2) syncAttrs(li ? 'dust' : 'stars'); });
    }
  }
  function dimsMoving() { var L = S.stars, i; for (i = 0; i < L.length; i++) if (Math.abs(L[i].dim - (L[i].lit ? 1 : 0.15)) > 0.003) return true; L = S.dust; for (i = 0; i < L.length; i++) if (Math.abs(L[i].dim - (L[i].lit ? 1 : 0.15)) > 0.003) return true; return false; }
  function needsFrame() { return !calm || S.dragging || !!S.tween || S.selK != null || !!S.strTween || S.dirty || (S.dist - S.distT) > 0.01; }

  /* ---- drawing ---- */
  function updateOverlay(c) {
    var i, W = S.w, rxz = norm([c.right[0], 0, c.right[2]]);
    for (i = 0; i < labelEls.length; i++) {
      var r = bandBase(i), p = proj([rxz[0] * r, 0, rxz[2] * r], c), e = labelEls[i];
      if (!p || p[0] < 4 || p[0] > W - 40) { e.style.display = 'none'; continue; }
      e.style.display = ''; e.style.transform = 'translate(' + (p[0] + 5).toFixed(1) + 'px,' + (p[1] + (i % 2 ? 4 : -13)).toFixed(1) + 'px)';
    }
    var ls = S.sel ? S.byLid[S.sel] : null;
    if (ls) { var P = starPos(ls, S.time), q = proj(P, c); if (q && !occluded(P, c)) { xh.style.display = 'block'; xh.style.transform = 'translate(' + q[0].toFixed(1) + 'px,' + q[1].toFixed(1) + 'px)'; } else xh.style.display = 'none'; }
    else xh.style.display = 'none';
  }
  function drawGL(c) {
    var cam = A.cam, U = A.bhU;
    cam.fov = 2 * Math.atan(c.tanV) * 180 / Math.PI; cam.aspect = c.aspect; cam.position.set(c.C[0], c.C[1], c.C[2]); cam.up.set(0, 1, 0);
    cam.lookAt(S.tgt[0], S.tgt[1], S.tgt[2]); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    U.uCam.value.set(c.C[0], c.C[1], c.C[2]); U.uRight.value.set(c.right[0], c.right[1], c.right[2]); U.uUp.value.set(c.up[0], c.up[1], c.up[2]); U.uFwd.value.set(c.fwd[0], c.fwd[1], c.fwd[2]);
    U.uTanV.value = c.tanV; U.uAspect.value = c.aspect; U.uTime.value = S.time; U.uPxW.value = 2 * c.tanV * c.hd / S.h * 1.2;
    var pr = renderer.getPixelRatio();
    [A.us, A.ud, A.ub].forEach(function (u) { u.uTime.value = S.time; u.uPR.value = pr; u.uDist.value = c.hd; u.uAspect.value = c.aspect; u.uTanV.value = c.tanV; });
    renderer.setRenderTarget(null); renderer.clear();
    if (A.rt) { renderer.setRenderTarget(A.rt); renderer.render(A.bhs, A.oc); renderer.setRenderTarget(null); renderer.render(A.cps, A.oc); }
    else renderer.render(A.bhs, A.oc);
    renderer.render(A.main, cam);
  }
  function draw2D(c) {
    var g = g2, W = S.w, H = S.h, d2 = canvas.width / W, i;
    g.setTransform(d2, 0, 0, d2, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    for (i = 0; i < bgDirs.length; i++) { var d = bgDirs[i], p = proj([d[0] * 90, d[1] * 90, d[2] * 90], c); if (!p) continue; g.fillStyle = 'rgba(240,225,200,' + (0.12 + 0.6 * d[3] * d[3]).toFixed(2) + ')'; g.fillRect(p[0], p[1], 1 + d[3], 1 + d[3]); }
    var o = proj([0, 0, 0], c); if (!o) return;
    var u = 1 / Math.sqrt(Math.max(c.hd * c.hd - 1, 0.5)) / c.tanV * H / 2, sinP = Math.abs(c.C[1]) / c.hd, sq = Math.max(0.08, sinP);
    var band = function (r, a) { g.strokeStyle = 'rgba(232,163,61,' + a + ')'; g.lineWidth = 1; g.beginPath(); var first = true; for (var k = 0; k <= 120; k++) { var an = k / 120 * 6.2832, q = proj([r * Math.cos(an), 0, r * Math.sin(an)], c); if (!q) { first = true; continue; } if (first) { g.moveTo(q[0], q[1]); first = false; } else g.lineTo(q[0], q[1]); } g.stroke(); };
    for (i = 0; i < subjects.length; i++) band(bandBase(i), S.filt.subject ? (subjects[i] === S.filt.subject ? 0.3 : 0.04) : 0.11);
    var ringGrad = function (r0, r1) { var gr = g.createRadialGradient(0, 0, r0, 0, 0, r1); gr.addColorStop(0, 'rgba(255,238,205,0.95)'); gr.addColorStop(0.18, 'rgba(232,163,61,0.85)'); gr.addColorStop(0.6, 'rgba(122,46,18,0.45)'); gr.addColorStop(1, 'rgba(122,46,18,0)'); return gr; };
    g.save(); g.translate(o[0], o[1]);
    if (sinP < 0.8) { g.save(); g.globalAlpha = 1 - sstep(0.5, 0.8, sinP); g.fillStyle = ringGrad(1.0 * u, 2.1 * u); g.beginPath(); g.arc(0, 0, 2.1 * u, Math.PI, 0); g.arc(0, 0, 1.0 * u, 0, Math.PI, true); g.closePath(); g.fill(); g.restore(); }
    var halfDisc = function (front) { g.save(); g.scale(1, sq); g.fillStyle = ringGrad(RI * u, RO * u); g.beginPath(); g.arc(0, 0, RO * u, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI); g.arc(0, 0, RI * u, front ? Math.PI : 2 * Math.PI, front ? 0 : Math.PI, true); g.closePath(); g.fill(); g.restore(); };
    halfDisc(false);
    g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, u, 0, 6.2832); g.fill();
    g.strokeStyle = 'rgba(243,230,207,0.95)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, u * 1.022, 0, 6.2832); g.stroke();
    halfDisc(true);
    g.restore();
    var draw = function (L, dust) {
      for (var i = 0; i < L.length; i++) {
        var s = L[i], P = starPos(s, S.time), q = proj(P, c); if (!q || occluded(P, c)) continue;
        var pers = clamp(11 / q[2], 0.55, 2.2), a;
        if (dust) { a = (s.next ? 0.35 + 0.65 * (0.5 + 0.5 * (calm ? 1 : Math.sin(S.time * 4.2))) : 0.5) * s.dim; g.fillStyle = s.next ? 'rgba(232,163,61,' + a.toFixed(2) + ')' : 'rgba(77,84,79,' + a.toFixed(2) + ')'; g.beginPath(); g.arc(q[0], q[1], (s.next ? 2.2 : 1.1) * pers, 0, 6.2832); g.fill(); continue; }
        var st = s.str, r = st < 0.5 ? [90 + (184 - 90) * st * 2, 26 + (92 - 26) * st * 2, 14 + (31 - 14) * st * 2] : [184 + (232 - 184) * (st - 0.5) * 2, 92 + (163 - 92) * (st - 0.5) * 2, 31 + (61 - 31) * (st - 0.5) * 2], rad = (1.6 + 4.2 * st) * pers * (s.lid === S.sel ? 1.4 : 1);
        a = (0.42 + 0.58 * st) * s.dim; var gr = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], rad * 2.2);
        gr.addColorStop(0, 'rgba(' + Math.min(255, r[0] + 30 | 0) + ',' + Math.min(255, r[1] + 40 | 0) + ',' + Math.min(255, r[2] + 60 | 0) + ',' + a.toFixed(2) + ')'); gr.addColorStop(0.3, 'rgba(' + (r[0] | 0) + ',' + (r[1] | 0) + ',' + (r[2] | 0) + ',' + (a * 0.8).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(' + (r[0] | 0) + ',' + (r[1] | 0) + ',' + (r[2] | 0) + ',0)');
        g.fillStyle = gr; g.fillRect(q[0] - rad * 2.2, q[1] - rad * 2.2, rad * 4.4, rad * 4.4);
      }
    };
    draw(S.dust, true); draw(S.stars, false);
  }
  function render() {
    if (mode === 'list') return;
    var c = camState();
    if (mode === 'webgl' && A) drawGL(c); else if (g2) draw2D(c);
    updateOverlay(c); S.dirty = false;
  }

  /* ---- loop ---- */
  function running() { return !destroyed && !paused && pageVis && inView && mode !== 'list'; }
  function schedule() { if (!raf && running()) raf = requestAnimationFrame(frame); }
  function frame(now) {
    raf = 0; if (!running()) return;
    var raw = lastT ? now - lastT : 16, dt = clamp(raw / 1000, 0, 0.05); lastT = now;
    step(dt); render();
    if (raw > 40 && raw < 500) { S.slowFor += raw; if (S.slowFor > 2000 && S.quality < 2 && mode === 'webgl') { S.quality++; S.slowFor = 0; resize(); } } else if (raw <= 40) S.slowFor = 0;
    if (needsFrame() || dimsMoving()) schedule(); else lastT = 0;
  }
  function wake() { S.dirty = true; lastT = 0; schedule(); }

  /* ---- interaction ---- */
  var ptrs = {}, pinch0 = null, down = null, lastEmpty = { t: 0, x: 0, y: 0 }, hoverRaf = 0;
  function pick(cx, cy, maxd) {
    var rect = canvas.getBoundingClientRect(), x = cx - rect.left, y = cy - rect.top, c = camState(), best = null, bd = maxd == null ? 18 : maxd;
    for (var i = 0; i < S.stars.length; i++) {
      var s = S.stars[i]; if (!s.lit) continue;
      var P = starPos(s, S.time), q = proj(P, c); if (!q || occluded(P, c)) continue;
      var d = Math.hypot(q[0] - x, q[1] - y); if (d <= bd) { bd = d; best = s; }
    }
    return best;
  }
  function bindEvents() {
    var cv = canvas;
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var n = Object.keys(ptrs).length;
      if (n === 1) { down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, lt: performance.now() }; S.dragging = true; S.tween = null; S.vy = S.vp = 0; }
      else if (n === 2) { var k = Object.keys(ptrs), a = ptrs[k[0]], b = ptrs[k[1]]; pinch0 = { span: Math.hypot(a.x - b.x, a.y - b.y) || 1, dist: S.distT }; if (down) down.moved = 99; }
      S.idle = 0; wake();
    });
    cv.addEventListener('pointermove', function (e) {
      var p = ptrs[e.pointerId];
      if (!p) { if (e.pointerType === 'mouse' && !hoverRaf) { var ex = e.clientX, ey = e.clientY; hoverRaf = requestAnimationFrame(function () { hoverRaf = 0; doHover(ex, ey); }); } return; }
      var n = Object.keys(ptrs).length, dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (n >= 2 && pinch0) { var k = Object.keys(ptrs), a = ptrs[k[0]], b = ptrs[k[1]], span = Math.hypot(a.x - b.x, a.y - b.y) || 1; S.distT = clamp(pinch0.dist * pinch0.span / span, 6, 18); if (calm) S.dist = S.distT; wake(); return; }
      if (!down) return;
      down.moved += Math.abs(dx) + Math.abs(dy);
      var dyaw = -dx * 0.0055, dp = dy * 0.0045; S.yaw += dyaw; S.pitch = clamp(S.pitch + dp, 0.1396, 1.2217);
      var now = performance.now(), ft = Math.max(1, now - down.lt) / 16.7; S.vy = S.vy * 0.5 + dyaw / ft * 0.5; S.vp = S.vp * 0.5 + dp / ft * 0.5; down.lt = now; S.idle = 0; wake();
      setHover(null);
    });
    var up = function (e) {
      var had = ptrs[e.pointerId]; if (!had) return; delete ptrs[e.pointerId]; try { cv.releasePointerCapture(e.pointerId); } catch (x) {}
      var n = Object.keys(ptrs).length; if (n < 2) pinch0 = null;
      if (n === 0 && down) {
        var d = down; down = null; S.dragging = false;
        if (performance.now() - d.lt > 80 || calm) S.vy = S.vp = 0;
        if (e.type === 'pointerup' && d.moved < 7 && performance.now() - d.t < 600) {
          var s = pick(e.clientX, e.clientY), now = performance.now();
          if (s) { select(s.lid); if (opts.onSelect) opts.onSelect(s.lid); lastEmpty.t = 0; }
          else {
            if (now - lastEmpty.t < 380 && Math.hypot(e.clientX - lastEmpty.x, e.clientY - lastEmpty.y) < 36) { resetCam(); lastEmpty.t = 0; }
            else lastEmpty = { t: now, x: e.clientX, y: e.clientY };
            if (S.sel) select(null); if (opts.onSelect) opts.onSelect(null);
          }
        }
        wake();
      }
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', function () { setHover(null); });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); S.distT = clamp(S.distT * Math.exp(e.deltaY * (e.deltaMode ? 0.03 : 0.0012)), 6, 18); if (calm) S.dist = S.distT; S.idle = 0; wake(); }, { passive: false });
    cv.addEventListener('keydown', function (e) {
      var k = e.key; if (k === 'Escape') { select(null); if (opts.onSelect) opts.onSelect(null); return; }
      var L = S.stars.filter(function (s) { return s.lit; }).sort(function (a, b) { return a.si - b.si || a.phase - b.phase; });
      if (!L.length) return;
      var idx = -1; for (var i = 0; i < L.length; i++) if (L[i].lid === S.sel) idx = i;
      if (k === 'ArrowRight' || k === 'ArrowDown') idx = (idx + 1) % L.length; else if (k === 'ArrowLeft' || k === 'ArrowUp') idx = (idx - 1 + L.length) % L.length;
      else if (k === 'Enter' && idx >= 0) { if (opts.onSelect) opts.onSelect(L[idx].lid); return; } else return;
      e.preventDefault(); select(L[idx].lid); if (opts.onSelect) opts.onSelect(L[idx].lid); wake();
    });
  }
  /* onHover(lid, x, y): x/y are relative to the container */
  function setHover(lid, x, y) { if (!lid && !S.hoverLid) return; S.hoverLid = lid; if (canvas) canvas.style.cursor = lid ? 'pointer' : ''; if (opts.onHover) opts.onHover(lid, x, y); }
  function doHover(cx, cy) { if (S.dragging || destroyed || mode === 'list') return; var s = pick(cx, cy); if (s) { var c = camState(), q = proj(starPos(s, S.time), c), r = container.getBoundingClientRect(), cr = canvas.getBoundingClientRect(); setHover(s.lid, cr.left - r.left + q[0], cr.top - r.top + q[1]); } else setHover(null); }

  /* ---- lifecycle ---- */
  var io = null, ro = null;
  function onVis() { pageVis = !document.hidden; if (pageVis) { lastT = 0; schedule(); } }
  document.addEventListener('visibilitychange', onVis);
  if (window.IntersectionObserver) { io = new IntersectionObserver(function (en) { inView = en[en.length - 1].isIntersecting; if (inView) wake(); }); io.observe(container); }
  if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (!destroyed) resize(); }); ro.observe(container); }
  container.appendChild(overlay);
  handle.mode = mode;
  if (!initWebGL()) init2D();
  if (opts.stars || opts.dust) setData({ stars: opts.stars || [], dust: opts.dust || [] });
  resize();

  handle.setData = function (d) { setData(d); wake(); };
  handle.select = function (lid) { select(lid); wake(); };
  handle.filter = function (f) { S.filt = { subject: f && f.subject || null, ids: f && f.ids || null }; applyFilter(false); wake(); };
  /* setData() was called with the NEW strengths; map is lid -> OLD strength. Tween each star from old to new. */
  handle.animateStrength = function (map, ms) {
    if (!map) return; var items = [];
    for (var lid in map) { var s = S.byLid[lid]; if (s) { var to = s.str, from = clamp(map[lid], 0, 1); if (Math.abs(from - to) > 0.001) items.push({ s: s, from: from, to: to }); } }
    if (!items.length) return;
    if (!calm) { items.forEach(function (it) { it.s.str = it.from; }); S.strTween = { k: 0, items: items, dur: Math.max(0.05, (ms || 1200) / 1000) }; syncAttrs('stars'); }
    labelAria(); wake();
  };
  handle.resize = function () { resize(); wake(); };
  handle.pause = function () { paused = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  handle.resume = function () { paused = false; lastT = 0; schedule(); };
  handle.setCalm = function (b) { calm = !!b; A && (A.us.uNext.value = A.ud.uNext.value = calm ? 0 : 1); if (calm) { S.vy = S.vp = 0; S.tween = null; S.strTween = null; applyFilter(true); } wake(); };
  handle.destroy = function () {
    destroyed = true; if (raf) cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis);
    if (io) io.disconnect(); if (ro) ro.disconnect();
    try { if (A) { A.main.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); if (A.rt) A.rt.dispose(); renderer.dispose(); if (renderer.forceContextLoss) renderer.forceContextLoss(); } } catch (e) {}
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas); if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
  };
  handle._debug = { S: S, pick: pick, proj: function (lid) { var s = S.byLid[lid]; if (!s || mode === 'list') return null; var q = proj(starPos(s, S.time), camState()), r = canvas.getBoundingClientRect(); return q && [r.left + q[0], r.top + q[1]]; }, forceFallback: function () { if (mode === 'webgl') toFallback(); } };
  wake();
  return handle;
}

window.CRIT_ORBIT = { ready: ready, mount: mount };
})();
