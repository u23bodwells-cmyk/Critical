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
'attribute float aB; uniform float uPR, uAspect, uTanV; varying float vB;',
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
'  gl_PointSize = max(1.0, (0.9 + aB * 1.5) * uPR); vB = aB;',
'}'
].join('\n');
var BG_FS = [
'varying float vB;',
'void main() { vec2 d = gl_PointCoord - 0.5; float q = dot(d, d) * 4.0; if (q > 1.0) discard;',
'  float a = (0.10 + 0.55 * vB * vB) * smoothstep(1.0, 0.0, q);',
'  gl_FragColor = vec4(mix(vec3(0.85, 0.78, 0.68), vec3(1.0, 0.92, 0.80), vB), a); }'
].join('\n');

var RING_VS = [
'attribute float aAng; uniform float uR; varying float vV;',
OCC,
'void main() { vec3 P = vec3(uR * cos(aAng), 0.0, uR * sin(aAng)); vec4 mv = viewMatrix * vec4(P, 1.0); vV = holeVis(mv.xyz); gl_Position = projectionMatrix * mv; }'
].join('\n');
var RING_FS = 'varying float vV; uniform float uA; void main() { gl_FragColor = vec4(0.91, 0.64, 0.24, uA * vV); }';

var BH_FS = [
'precision highp float;',
'uniform vec3 uCam, uRight, uUp, uFwd; uniform float uTanV, uAspect, uTime, uPxW; uniform vec2 uRes;',
'const float RI = ' + RI.toFixed(2) + ', RO = ' + RO.toFixed(2) + ', PI = 3.14159265;',
'float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
'float vnP(vec2 p, float per) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);',
'  float x0 = mod(i.x, per), x1 = mod(i.x + 1.0, per);',
'  return mix(mix(h21(vec2(x0, i.y)), h21(vec2(x1, i.y)), f.x), mix(h21(vec2(x0, i.y + 1.0)), h21(vec2(x1, i.y + 1.0)), f.x), f.y); }',
'vec3 ramp(float x) {',
'  vec3 c = mix(vec3(0.0), vec3(0.478, 0.180, 0.071), smoothstep(0.02, 0.38, x));',
'  c = mix(c, vec3(0.91, 0.64, 0.24), smoothstep(0.32, 0.85, x));',
'  return mix(c, vec3(1.0, 0.93, 0.80), smoothstep(0.95, 1.7, x)); }',
'float ns(float ang, float R, float off) { float a = fract(ang - off);',
'  return 0.62 * vnP(vec2(a * 36.0, R * 26.0), 36.0) + 0.38 * vnP(vec2(a * 110.0, R * 70.0 + 7.0), 110.0); }',
'vec4 disc(vec2 xz, float t, vec3 vd) {',
'  float R = length(xz);',
'  float inner = smoothstep(RI - 0.07, RI + 0.10, R), outer = 1.0 - smoothstep(RO * 0.72, RO, R);',
'  float prof = pow(RI / R, 2.5);',
'  float ang = atan(xz.y, xz.x) / (2.0 * PI) + 0.5;',
'  float om = 0.42 * pow(R, -0.5) / (2.0 * PI);',
'  float T = 34.0, p0 = fract(t / T), p1 = fract(t / T + 0.5), w0 = abs(1.0 - 2.0 * p0), w1 = 1.0 - w0;',
'  float n = (w0 * ns(ang, R, om * p0 * T) + w1 * ns(ang, R, om * p1 * T));',
'  n = 0.5 + (n - 0.5) / max(sqrt(w0 * w0 + w1 * w1), 0.7);',
'  float streak = smoothstep(0.2, 0.85, n);',
'  float h = 1.12 * prof * (0.38 + 1.0 * streak);',
'  vec3 vel = normalize(vec3(-xz.y, 0.0, xz.x));',
'  float beta = 0.50 / sqrt(R);',
'  float D = 1.0 / (1.0 - beta * dot(vel, vd));',
'  float br = clamp(pow(D, 2.6), 0.30, 1.9);',
'  vec3 col = ramp(h * (0.80 + 0.45 * D)) * br;',
'  return vec4(col, inner * outer * clamp(h * 3.5, 0.0, 1.0)); }',
'void main() {',
'  vec2 uv = gl_FragCoord.xy / uRes * 2.0 - 1.0;',
'  vec3 ro = uCam; vec3 rd = normalize(uFwd + uRight * (uv.x * uTanV * uAspect) + uUp * (uv.y * uTanV));',
'  float tc = -dot(ro, rd); vec3 q = ro + rd * tc; float b = length(q); vec2 sp = vec2(dot(q, uRight), dot(q, uUp));',
'  float pw = uPxW; float pitch = asin(clamp(ro.y / length(ro), -1.0, 1.0));',
'  vec3 col = vec3(0.0);',
'  col += vec3(0.91, 0.50, 0.18) * 0.085 * exp(-(b - 1.0) * 2.4) * smoothstep(0.98, 1.1, b);',
'  vec3 fx = normalize(vec3(uFwd.x, 0.0, uFwd.z)), rx = normalize(vec3(uRight.x, 0.0, uRight.z));',
'  vec2 d2 = sp / max(b, 1e-4);',
'  float archW = 1.0 - smoothstep(0.50, 1.05, pitch);',
'  if (b > 1.0 && b < 2.5 && archW > 0.0) {',
'    float R = RI + (b - 1.0) * 0.8; vec3 P = (fx * d2.y + rx * d2.x) * R;',
'    vec4 dc = disc(P.xz, uTime, normalize(ro - P));',
'    float side = 1.0 - smoothstep(0.55, 0.98, abs(d2.x));',
'    float lower = d2.y < 0.0 ? mix(0.10, 1.0, smoothstep(-0.5, 0.0, d2.y)) : 1.0;',
'    col += dc.rgb * dc.a * archW * side * lower * (1.0 - smoothstep(1.25, 1.95, b)) * 1.0;',
'  }',
'  {',
'    vec3 P = (fx * d2.y + rx * d2.x) * RI; vec3 vel = normalize(vec3(-P.z, 0.0, P.x)); float cosA = dot(vel, normalize(ro - P));',
'    float bo = clamp(0.62 + 0.9 * cosA, 0.25, 1.45);',
'    float ring = exp(-pow((b - 1.022) / (0.0065 + pw), 2.0)) * 1.0 + exp(-pow((b - 1.03) / 0.07, 2.0)) * 0.10;',
'    col += vec3(0.953, 0.902, 0.812) * ring * bo;',
'  }',
'  if (abs(rd.y) > 1e-4) {',
'    float t = -ro.y / rd.y;',
'    if (t > 0.0) { vec3 h = ro + rd * t; float R = length(h.xz);',
'      if (R > RI - 0.08 && R < RO && t >= tc) { vec4 dc = disc(h.xz, uTime, normalize(ro - h)); col += dc.rgb * dc.a * smoothstep(1.12, 1.8, b) * 0.9; }',
'    }',
'  }',
'  col *= smoothstep(1.0 - pw, 1.0 + pw, b);',
'  if (abs(rd.y) > 1e-4) {',
'    float t = -ro.y / rd.y;',
'    if (t > 0.0 && t < tc) { vec3 h = ro + rd * t; float R = length(h.xz);',
'      if (R > RI - 0.08 && R < RO) { vec4 dc = disc(h.xz, uTime, normalize(ro - h)); col = mix(col, dc.rgb, dc.a * 0.96); }',
'    }',
'  }',
'  col *= 1.0 - 0.38 * pow(length(uv * vec2(0.8, 1.0)), 2.3);',
'  col += (h21(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0 * 1.6;',
'  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
'}'
].join('\n');

var COMP_FS = 'uniform sampler2D tex; uniform vec2 uRes; void main() { gl_FragColor = vec4(texture2D(tex, gl_FragCoord.xy / uRes).rgb, 1.0); }';

/* ---- fx shaders (debris, comets, light beads) ---- */
var FX_THREAD_GLSL = 'vec3 threadPos(vec3 PA, vec3 PB, float t) { return mix(PA, PB, t) + normalize(PA + PB + 1e-4) * sin(3.14159 * t) * 0.12 * length(PB - PA); }';
var FX_ORBIT_GLSL = [
'float fxOrbR(float base, float s, float seed) { float r = base + (s - 0.5) * 0.7 + seed * 0.16; float w = clamp(1.0 - s / 0.15, 0.0, 1.0); return r + (' + SINK_R.toFixed(2) + ' - r) * w; }',
'vec3 fxOrbPos(float r, float base, float ph, float inc, float t) { float a = ph + t * ' + K_ORB.toFixed(3) + ' * pow(base, -1.5); float z = r * sin(a); return vec3(r * cos(a), z * sin(inc), z * cos(inc)); }'
].join('\n');
var DEBRIS_VS = [
'attribute float aU, aG, aPh, aW, aSz;',
'uniform float uTime, uPR;',
'varying vec4 vC;',
OCC,
'void main() {',
'  float r = 1.55 + pow(aU, 1.7) * 6.0;',
'  float a = aPh + uTime * 0.9 * pow(r, -1.5);',
'  vec3 P = vec3(r * cos(a), aG * 0.03 * r, r * sin(a));',
'  vec4 mv = viewMatrix * vec4(P, 1.0);',
'  float vis = holeVis(mv.xyz);',
'  float t = clamp((r - 1.55) / 6.0, 0.0, 1.0);',
'  vec3 col = mix(vec3(1.0, 0.6, 0.2), vec3(0.45, 0.15, 0.06), pow(t, 0.7));',
'  if (aW < 0.02 && r < 2.2) col = vec3(1.0, 0.92, 0.8);',
'  vec3 vel = vec3(-sin(a), 0.0, cos(a));',
'  float br = 1.0 + 0.5 * dot(vel, normalize(cameraPosition - P));',
'  float persp = clamp(11.0 / max(-mv.z, 1.0), 0.55, 2.2);',
'  gl_Position = projectionMatrix * mv;',
'  gl_PointSize = max(1.0, (1.4 + 2.2 * aSz) * persp * uPR);',
'  vC = vec4(col * br * 1.25, (0.55 + 0.45 * aSz) * vis * mix(1.0, 0.55, t));',
'}'
].join('\n');
var DEBRIS_FS = [
'varying vec4 vC;',
'void main() { vec2 d = gl_PointCoord - 0.5; float q = dot(d, d) * 4.0; if (q > 1.0) discard; gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(1.0, 0.2, q)); }'
].join('\n');
var COMET_VS = [
'attribute vec4 aOrb; attribute vec3 aRot; attribute vec2 aIdx; attribute float aSide;',
'uniform float uTime, uPR, uN, uCount, uHead; uniform vec2 uRes;',
'varying vec4 vC;',
'vec3 fxComet(float k) {',
'  float a = aOrb.x, e = aOrb.y;',
'  float M = aOrb.z + uTime * 0.05 * pow(a, -1.5) * a - k * 1.25 / uN;',
'  float E = M; for (int i = 0; i < 4; i++) E = M + e * sin(E);',
'  vec3 p = vec3(a * (cos(E) - e), 0.0, a * sqrt(1.0 - e * e) * sin(E));',
'  float cw = cos(aRot.z), sw = sin(aRot.z); p = vec3(p.x * cw - p.z * sw, 0.0, p.x * sw + p.z * cw);',
'  float ci = cos(aRot.y), si = sin(aRot.y); p = vec3(p.x, -p.z * si, p.z * ci);',
'  float co = cos(aRot.x), so = sin(aRot.x); return vec3(p.x * co - p.z * so, p.y, p.x * so + p.z * co);',
'}',
OCC,
'void main() {',
'  float k = aIdx.x, f = k / uN;',
'  if (aIdx.y >= uCount || k >= uN) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vC = vec4(0.0); return; }',
'  vec4 mv = viewMatrix * vec4(fxComet(k), 1.0); vec4 cp = projectionMatrix * mv;',
'  vec4 cq = projectionMatrix * viewMatrix * vec4(fxComet(k + 1.0), 1.0);',
'  vec2 dr = (cq.xy / cq.w - cp.xy / cp.w) * uRes; dr = dr / max(length(dr), 1e-4);',
'  float size = mix(4.0, 0.6, f) * uPR;',
'  vC = vec4(mix(vec3(1.0, 0.97, 0.94), vec3(0.8, 0.85, 1.0), f), pow(1.0 - f, 1.3) * holeVis(mv.xyz));',
'  if (uHead > 0.5) { size = 14.0 * uPR; vC.a *= 0.5; gl_PointSize = size; gl_Position = cp; return; }',
'  gl_Position = cp; gl_Position.xy += vec2(-dr.y, dr.x) * aSide * size * 0.5 / uRes * 2.0 * cp.w;',
'  gl_PointSize = 1.0;',
'}'
].join('\n');
var BEAD_VS = [
'attribute vec4 aA, aB; attribute vec4 aX;',
'uniform float uTime, uPR;',
'varying vec4 vC;',
OCC, FX_ORBIT_GLSL, (typeof THREAD_GLSL === 'string' ? THREAD_GLSL : FX_THREAD_GLSL),
'void main() {',
'  float t = fract(uTime * 0.12 + aX.y);',
'  vec3 PA = fxOrbPos(fxOrbR(aA.x, aX.z, aA.w), aA.x, aA.y, aA.z, uTime);',
'  vec3 PB = fxOrbPos(fxOrbR(aB.x, aX.w, aB.w), aB.x, aB.y, aB.z, uTime);',
'  vec4 mv = viewMatrix * vec4(threadPos(PA, PB, t), 1.0);',
'  gl_Position = projectionMatrix * mv; gl_PointSize = 3.0 * uPR;',
'  vC = vec4(1.0, 0.92, 0.8, 0.5 * aX.x * sin(3.14159 * t) * holeVis(mv.xyz));',
'}'
].join('\n');
var COMET_FS = 'varying vec4 vC; void main() { gl_FragColor = vC; }';
var FX_PT_FS = 'varying vec4 vC; void main() { vec2 d = gl_PointCoord - 0.5; float q = dot(d, d) * 4.0; if (q > 1.0) discard; gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(1.0, 0.1, q)); }';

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
  var canvas, renderer;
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
      var bhU = { uCam: { value: new THREE.Vector3() }, uRight: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() }, uFwd: { value: new THREE.Vector3() }, uTanV: { value: 0.36 }, uAspect: { value: 1 }, uTime: { value: 0 }, uPxW: { value: 0.003 }, uRes: { value: new THREE.Vector2(1, 1) } };
      var bhm = new THREE.Mesh(quad, new THREE.ShaderMaterial({ uniforms: bhU, vertexShader: qvs, fragmentShader: BH_FS, depthTest: false, depthWrite: false }));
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
      var bgPos = new Float32Array(1800), bgB = new Float32Array(600);
      bgDirs.forEach(function (d, i) { bgPos[i * 3] = d[0] * 90; bgPos[i * 3 + 1] = d[1] * 90; bgPos[i * 3 + 2] = d[2] * 90; bgB[i] = d[3]; });
      var bgGeo = new THREE.BufferGeometry(); bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3)); bgGeo.setAttribute('aB', new THREE.BufferAttribute(bgB, 1));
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
      mode = 'webgl'; handle.mode = mode; buildPoints(); applyFilter(true); resize(); buildFx(); return true;
    } catch (e) { try { if (renderer) renderer.dispose(); } catch (x) {} renderer = null; A = null; return false; }
  }
  function init2D() {
    newCanvas(); g2 = canvas.getContext('2d');
    if (!g2) { mode = 'list'; handle.mode = 'list'; if (canvas.parentNode) canvas.parentNode.removeChild(canvas); return; }
    mode = '2d'; handle.mode = mode; resize();
  }
  function toFallback() { if (destroyed || mode !== 'webgl') return; try { renderer.dispose(); } catch (e) {} renderer = null; A = null; init2D(); wake(); }

  /* ---- sizing / quality ---- */
  function halfRes() { return S.quality >= 1 || coarse || lowCpu; }
  function resize() {
    var w = Math.max(2, container.clientWidth), h = Math.max(2, container.clientHeight); S.w = w; S.h = h;
    if (mode === 'webgl' && A) {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5) * (S.quality >= 2 ? 0.7 : 1);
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

  /* ---- fx (debris dust, comets, light beads) ---- */
  var FX = null;
  function fxTier() { return typeof tier === 'function' ? tier() : Math.max(S.quality, (coarse || lowCpu) ? 1 : 0); }
  function fxMat(vs, fs, u) { return new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }); }
  function fxPts(n, attrs, mat, order) {
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    for (var k in attrs) g.setAttribute(k, new THREE.BufferAttribute(attrs[k][0], attrs[k][1]));
    var m = new THREE.Points(g, mat); m.frustumCulled = false; m.renderOrder = order; A.main.add(m); return m;
  }
  function fxRibbon(NC, NS, cA, cU) {
    var n = NC * NS, g = new THREE.BufferGeometry(), ix = [], j, k, v, side = new Float32Array(n * 2);
    var at = {}; for (var nm in cA) { var src = cA[nm], w = src[1], arr = new Float32Array(n * 2 * w); for (v = 0; v < n * 2; v++) for (k = 0; k < w; k++) arr[v * w + k] = src[0][(v >> 1) * w + k]; at[nm] = [arr, w]; }
    for (v = 0; v < n * 2; v++) side[v] = v & 1 ? 1 : -1;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
    for (nm in at) g.setAttribute(nm, new THREE.BufferAttribute(at[nm][0], at[nm][1]));
    for (j = 0; j < NC; j++) for (k = 0; k < NS - 1; k++) { var a = (j * NS + k) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setIndex(ix);
    var m = new THREE.Mesh(g, fxMat(COMET_VS, COMET_FS, cU)); m.material.side = THREE.DoubleSide; m.frustumCulled = false; m.renderOrder = 6; A.main.add(m); return m;
  }
  function buildFx() {
    if (mode !== 'webgl' || !A || FX) return;
    var r = rng(79), i, k, j, ND = 9000, NC = 6, NS = 64;
    var gs = function () { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2832 * r()); };
    var u = function () { return { uTime: { value: 0 }, uPR: { value: 1 } }; };
    var dU = u(), dA = { aU: [new Float32Array(ND), 1], aG: [new Float32Array(ND), 1], aPh: [new Float32Array(ND), 1], aW: [new Float32Array(ND), 1], aSz: [new Float32Array(ND), 1] };
    for (i = 0; i < ND; i++) { dA.aU[0][i] = r(); dA.aG[0][i] = gs(); dA.aPh[0][i] = r() * 6.2832; dA.aW[0][i] = r(); dA.aSz[0][i] = r(); }
    var debris = fxPts(ND, dA, fxMat(DEBRIS_VS, DEBRIS_FS, dU), 2);
    var cU = u(); cU.uN = { value: NS }; cU.uCount = { value: NC }; cU.uHead = { value: 0 }; cU.uRes = { value: new THREE.Vector2(1, 1) };
    var hU = {}; for (k in cU) hU[k] = cU[k]; hU.uHead = { value: 1 };
    var mk = function (n) { return { aOrb: [new Float32Array(n * 4), 4], aRot: [new Float32Array(n * 3), 3], aIdx: [new Float32Array(n * 2), 2] }; };
    var cA = mk(NC * NS), hA = mk(NC);
    for (j = 0; j < NC; j++) {
      var a = 9 + r() * 7, e = 0.6 + r() * 0.25, M0 = r() * 6.2832, rx = r() * 6.2832, ry = (r() - 0.5) * 1.6, rz = r() * 6.2832;
      if (j < 2) { a = 9 + j * 0.8; e = 0.6; M0 = 0.35; rx = j ? 5.1 : 2.3; ry = j ? -0.5 : 0.45; rz = 0; }
      for (k = 0; k <= NS; k++) {
        if (k === NS && false) break;
        var tg = k < NS ? cA : null, ii = j * NS + k; if (!tg) break;
        tg.aOrb[0].set([a, e, M0, 0], ii * 4); tg.aRot[0].set([rx, ry, rz], ii * 3); tg.aIdx[0].set([k, j], ii * 2);
      }
      hA.aOrb[0].set([a, e, M0, 0], j * 4); hA.aRot[0].set([rx, ry, rz], j * 3); hA.aIdx[0].set([0, j], j * 2);
    }
    var comets = fxRibbon(NC, NS, cA, cU), heads = fxPts(NC, hA, fxMat(COMET_VS, FX_PT_FS, hU), 6);
    FX = { debris: debris, comets: comets, heads: heads, dU: dU, cU: cU, hU: hU, NS: NS, NC: NC, beads: null, nb: 0, bcap: 0, lv: -1, av: -1 };
  }
  function fxBeads(cap) {
    var L = S.links || [], n = Math.min(L.length, cap), i;
    if (!FX.beads || FX.bcap !== cap || FX.nl !== L.length) {
      if (FX.beads) { A.main.remove(FX.beads); FX.beads.geometry.dispose(); FX.beads.material.dispose(); FX.beads = null; }
      FX.bcap = cap; FX.nl = L.length; if (!n) { FX.nb = 0; return; }
      var at = { aA: [new Float32Array(n * 4), 4], aB: [new Float32Array(n * 4), 4], aX: [new Float32Array(n * 4), 4] };
      FX.bU = { uTime: { value: 0 }, uPR: { value: 1 } };
      FX.beads = fxPts(n, at, fxMat(BEAD_VS, FX_PT_FS, FX.bU), 4);
    }
    FX.nb = n; if (!n) return;
    var g = FX.beads.geometry, aA = g.getAttribute('aA'), aB = g.getAttribute('aB'), aX = g.getAttribute('aX'), step = L.length / n;
    for (i = 0; i < n; i++) {
      var l = L[Math.floor(i * step)], p = l.a, q = l.b, kk = l.kind === 'x' ? 0.6 : 1;
      aA.array.set([p.base, p.phase, p.inc, p.seed], i * 4); aB.array.set([q.base, q.phase, q.inc, q.seed], i * 4);
      aX.array.set([Math.min(p.dim, q.dim) * Math.min(p.str, q.str) * 1.4 * kk, (hashStr(p.lid + '|' + q.lid) % 9973) / 9973, p.str, q.str], i * 4);
    }
    aA.needsUpdate = aB.needsUpdate = aX.needsUpdate = true;
  }
  function fxUpdate(c, pr) {
    if (!FX || !A) return;
    var t = fxTier(), nd = [9000, 4500, 2000][t], nc = [6, 4, 2][t], ns = [64, 48, 32][t], cap = [1500, 600, 0][t];
    FX.debris.geometry.setDrawRange(0, nd); FX.dU.uTime.value = S.time; FX.dU.uPR.value = pr;
    [FX.cU, FX.hU].forEach(function (U) { U.uTime.value = S.time; U.uPR.value = pr; U.uN.value = ns; U.uCount.value = nc; U.uRes.value.set(S.w * pr, S.h * pr); });
    var lv = S.linkVer || 0, av = S.attrVer || 0;
    if (cap !== FX.bcap || lv !== FX.lv || av !== FX.av) { FX.lv = lv; FX.av = av; fxBeads(cap); }
    if (FX.beads) { FX.beads.visible = FX.nb > 0; FX.bU.uTime.value = S.time; FX.bU.uPR.value = pr; }
  }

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
    fxUpdate(c, pr);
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
