/** One living iris. Every answer changes something you can see in it. */
import type { Answers } from './odds.ts';

type V3 = [number, number, number];
const rgb = (h: string): V3 => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2) as V3;

// outer ring, inner glow, for: brown, blue, hazel, amber, grey, green, two colours
export const EYE: [string, string][] = [
  ['#6b3a1c', '#c07a38'],
  ['#2f6fb0', '#a9d4ea'],
  ['#5f7038', '#c08a3c'],
  ['#b06a14', '#f2b944'],
  ['#6d7f8c', '#c6d2d6'],
  ['#2f7f55', '#b5cf6a'],
  ['#2f6fb0', '#a9d4ea'],
];

export const HAIR = ['#4a4440', '#7a4a2a', '#e8c87a', '#d9561f'];

const FRAG = `precision highp float;
uniform vec2 uRes, uC, uLook; uniform float uS, uT, uPupil;
uniform vec3 uA, uB, uA2, uB2, uHair, uBg;
uniform float uSplit, uHairOn, uTwist, uTwin, uNotch, uSun, uWave, uVoid, uGalaxy, uSyn, uTeeth, uDots, uLang, uGold, uSeed, uClear;
uniform vec2 uBlood; // beads, hollow
float h(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ return n3(p) * .55 + n3(p * 2.1 + 7.) * .28 + n3(p * 4.3 + 3.) * .17; }
vec3 hue(float x){ return .5 + .5 * cos(6.2832 * (x + vec3(0., .33, .67))); }
float ring(float r, float at, float w){ return smoothstep(w, w * .35, abs(r - at)); }
void main(){
  vec2 p = (gl_FragCoord.xy - uC) / uS; vec2 p0 = p;
  float px = 1.5 / uS;
  p -= uLook * .05 * (1. - min(1., dot(p, p)));
  float r = length(p), a = atan(p.y, p.x);
  vec3 col = uBg; float al = 0.;
  // pupil: one, or two grown together
  float pr = .235 + .05 * uPupil;
  vec2 q = p - uLook * .03;
  float d1 = length(q) - pr, off = .15 * uTwin;
  float da = length(q - vec2(off, 0.)) - pr * .78, db = length(q + vec2(off, 0.)) - pr * .78;
  float kk = .06, hh = clamp(.5 + .5 * (db - da) / kk, 0., 1.); float d2 = mix(db, da, hh) - kk * hh * (1. - hh);
  float d = mix(d1, d2, uTwin);
  float R = .84; float t = clamp(d / (R - pr), 0., 1.);
  // fibres
  float aa = a + uTwist * t * .95 + sin(uT * .12) * .02;
  vec3 dir = vec3(cos(aa), sin(aa), 0.);
  float fine = fb(dir * 21. + vec3(0., 0., t * 1.6 + uSeed)), wide = fb(dir * 6.5 + vec3(3., 1., t * 1.3 + uSeed)), warp = fb(vec3(p * 5., uSeed + uT * .03));
  float fib = pow(1. - abs(2. * fine - 1.), 2.2), web = pow(1. - abs(2. * fb(dir * 11. + vec3(warp * 1.6, 0., t * 3.2)) - 1.), 4.);
  float edge = .24 + (wide - .5) * .22 + uWave * .05 * sin(aa * 14. + uSeed);
  float inner = smoothstep(edge + .1, edge - .06, t);
  // two colours: a soft diagonal border
  float sp = uSplit * smoothstep(-.12, .12, p.x * .8 + p.y * .6 + (warp - .5) * .5);
  vec3 A = mix(uA, uA2, sp), B = mix(uB, uB2, sp);
  vec3 I = mix(A * (.35 + 1.15 * fib + .6 * wide), B * (.55 + .95 * fib), inner);
  I += B * web * .55 * (1. - t * .6);
  I *= mix(1., .28, smoothstep(.62, .3, wide) * smoothstep(.15, .5, t) * .75); // deep pits
  // synaesthesia: the colours run along the fibres
  I = mix(I, (hue(a / 6.2832 + wide * .5 + t * .7 + uT * .02) * .95 + .06) * (.25 + 1.3 * fib + .5 * inner), uSyn * .72);
  // colour vision: a mosaic of dots
  { vec2 g = p * 23.; vec2 c = floor(g), b = vec2(9.); float bd = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = c + vec2(x, y); vec2 w = o + .5 + (vec2(h(vec3(o, 1.)), h(vec3(o, 2.))) - .5) * .6; float l = length(g - w) / (.32 + .26 * h(vec3(o, 3.))); if (l < bd) { bd = l; b = o; } }
    vec3 dotc = mix(A, B, h(vec3(b, 5.))) * (.7 + 1.1 * h(vec3(b, 6.))); I = mix(I, mix(I * .12, dotc * 1.5, smoothstep(1.05, .9, bd)), uDots * smoothstep(.05, .2, t)); }
  // the sun: bright rays from the edge of the pupil
  float ray = pow(max(0., cos(a * 12. + sin(a * 5.) * .5)), 26.) * smoothstep(.72, 0., t) + .55 * pow(max(0., cos(a * 24. + 1.)), 40.) * smoothstep(.45, 0., t);
  I += vec3(1., .78, .34) * ray * uSun * (1.25 + .3 * sin(uT * 1.7));
  // 29 February: gold leaf
  float gl = smoothstep(.55, .85, pow(1. - abs(2. * fb(dir * 7. + vec3(warp * 1.2, 8., t * 2.)) - 1.), 9.)) + smoothstep(.83, .87, n3(vec3(p * 30., 4.)));
  I = mix(I, vec3(1.25, .82, .28) * (.65 + 1.3 * n3(vec3(p * 90., uT * .7))), min(1., gl) * smoothstep(.03, .2, t) * uGold);
  I *= smoothstep(-.02, .1, t) * (1. - .86 * smoothstep(.8, 1., t)) * (.9 + .35 * smoothstep(.9, -.6, p.y));
  // pupil and what is imagined in it
  vec3 P = vec3(.004, .005, .008);
  float stars = 0.; for (int i = 0; i < 3; i++) { float f = float(i); vec2 g = q * (34. + f * 26.) + f * 7.; vec2 c = floor(g); float hs = h(vec3(c, f + 2.)); vec2 o = .25 + .5 * vec2(h(vec3(c, 11.)), h(vec3(c, 12.))); stars += step(.62, hs) * smoothstep(.2, .0, length(fract(g) - o)) * (.5 + 1.6 * fract(hs * 37.)) * (.75 + .25 * sin(uT * (1. + hs * 2.) + hs * 40.)); } float sw = atan(q.y, q.x) + length(q) * 13. - uT * .15; float arm = pow(.5 + .5 * cos(sw * 2.), 2.) * smoothstep(.3, 0., length(q));
  P += uGalaxy * (stars * vec3(.8, .9, 1.) + arm * mix(vec3(.9, .5, .9), vec3(.3, .55, 1.), length(q) * 5.) * (.3 + warp));
  P += uVoid * ring(length(q), pr * .62, .012) * .35;
  float ins = smoothstep(px, -px, d);
  vec3 E = mix(I, P, ins);
  float disc = smoothstep(px * 2., -px * 2., r - R);
  col = mix(col, E, disc); al = disc;
  // rings outside the iris: hair, beads of the blood group, one ring per language, marks for wisdom teeth
  float band = smoothstep(R - .01, R + .01, r);
  float gap = uNotch * smoothstep(.17, .15, abs(a + 1.5708 - .55)); // missing tendon: a gap in the hair
  float len = .1 + .12 * n3(vec3(cos(a) * 9., sin(a) * 9., 2.));
  float st = pow(n3(vec3(cos(a + r * .5) * 75., sin(a + r * .5) * 75., 5.)), 1.3) * 1.7; float hair = band * smoothstep(.42, .62, st - (r - R) / len * .55) * smoothstep(R + len * 1.25, R + len * .5, r) * uHairOn * (1. - gap);
  col = mix(col, uHair * (.55 + st), hair); al = max(al, hair);
  vec3 ink = mix(vec3(.93, .9, .82), B * 1.6 + .1, .45);
  { float N = max(1., uBlood.x) * 6.; float s = a / 6.2832 * N; vec2 g = vec2((fract(s) - .5) * 6.2832 / N * 1.095, r - 1.095); float l = length(g); float o = smoothstep(px, -px, l - .0125) * (1. - uBlood.y * smoothstep(-px, px, .0075 - l)); o *= step(.5, uBlood.x) * uClear; col = mix(col, vec3(.86, .1, .11), o); al = max(al, o); }
  for (int i = 0; i < 4; i++) { float f = float(i); float on = clamp(uLang - f, 0., 1.) * uClear; float at = 1.15 + f * .036; float sg = n3(vec3(floor((a + uT * .02 * (mod(f, 2.) * 2. - 1.)) * (26. + f * 7.)), f * 9., 1.)); float o = smoothstep(px * 1.2, 0., abs(r - at) - .0042 * step(.36, sg)) * step(.36, sg) * on * .85; col = mix(col, ink, o); al = max(al, o); }
  for (int i = 0; i < 4; i++) { float f = float(i); float w = 1.5708 * f + .7854; vec2 c = vec2(cos(w), sin(w)) * 1.33; float l = max(abs(p0.x - c.x), abs(p0.y - c.y)); float miss = (i == 0) ? uTeeth : 0.; float o = smoothstep(px, -px, l - .022) * (1. - miss * smoothstep(-px, px, .015 - l)); o *= uClear; col = mix(col, ink, o); al = max(al, o); }
  // wet shine
  float g1 = smoothstep(.13, .05, length((p0 - vec2(-.27, .3)) * vec2(1., 1.35))), g2 = smoothstep(.05, .01, length(p0 - vec2(.24, -.26)));
  col += vec3(1.) * (g1 * .75 + g2 * .28) * disc;
  col = col * (1. + col * .18) / (1. + col * .42);
  gl_FragColor = vec4(pow(max(col, 0.), vec3(1. / 2.2)), 1.);
}`;

const NAMES = [
  'uSplit',
  'uHairOn',
  'uTwist',
  'uTwin',
  'uNotch',
  'uSun',
  'uWave',
  'uVoid',
  'uGalaxy',
  'uSyn',
  'uTeeth',
  'uDots',
  'uLang',
  'uGold',
] as const;
type Num = Record<(typeof NAMES)[number], number>;

interface State {
  n: Num;
  A: V3;
  B: V3;
  A2: V3;
  B2: V3;
  hair: V3;
  blood: [number, number];
  seed: number;
}

export function look(a: Answers): State {
  const v = (i: number) => a[i] ?? -1;
  const e = v(0) < 0 ? 4 : v(0);
  const split = e === 6;
  const seed = a.reduce<number>((s, x, i) => s + ((x ?? 0) + 1) * (i * 1.37 + 0.61), 0) % 50;
  return {
    A: rgb(EYE[e][0]),
    B: rgb(EYE[e][1]),
    A2: rgb(EYE[0][0]),
    B2: rgb(EYE[0][1]),
    hair: rgb(HAIR[Math.max(0, v(1))]),
    seed,
    blood: v(3) < 0 ? [0, 0] : [[1, 2, 3, 4][v(3) % 4], v(3) > 3 ? 1 : 0],
    n: {
      uSplit: split ? 1 : 0,
      uHairOn: v(1) < 0 ? 0 : 1,
      uTwist: v(2) === 0 ? 0.75 : v(2) === 1 ? -0.75 : 0,
      uTwin: v(4) === 1 ? 1 : 0,
      uNotch: v(5) === 1 ? 1 : 0,
      uSun: v(6) === 1 ? 1 : 0,
      uWave: v(7) === 0 ? 1 : 0,
      uVoid: v(8) === 2 ? 1 : v(8) === 1 ? 0.4 : 0,
      uGalaxy: v(8) === 3 ? 1 : v(8) === 0 ? 0.12 : 0,
      uSyn: v(9) === 1 ? 1 : 0,
      uTeeth: v(10) === 1 ? 1 : 0,
      uDots: v(11) === 1 ? 1 : 0,
      uLang: v(12) + 1,
      uGold: v(13) === 1 ? 1 : 0,
    },
  };
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export class Iris {
  private gl: WebGLRenderingContext;
  private loc = new Map<string, WebGLUniformLocation | null>();
  cur: State;
  to: State;
  bg: V3 = [0.004, 0.006, 0.01];
  private lx = 0;
  private ly = 0;
  tx = 0;
  ty = 0;

  constructor(
    readonly cv: HTMLCanvasElement,
    a: Answers = [],
  ) {
    const gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('no webgl');
    this.gl = gl;

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      return s;
    };

    const pr = gl.createProgram()!;
    gl.attachShader(
      pr,
      sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }'),
    );
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    for (const n of [
      'uRes',
      'uC',
      'uLook',
      'uS',
      'uT',
      'uPupil',
      'uA',
      'uB',
      'uA2',
      'uB2',
      'uHair',
      'uBg',
      'uBlood',
      'uSeed',
      'uClear',
      ...NAMES,
    ])
      this.loc.set(n, gl.getUniformLocation(pr, n));
    this.to = look(a);
    this.cur = look(a);
  }

  set(a: Answers, now = false): void {
    this.to = look(a);
    if (now) this.cur = look(a);
  }

  /** cx, cy, s in canvas pixels, y down. */
  draw(t: number, dt: number, cx: number, cy: number, s: number, marks = 1): void {
    const gl = this.gl;
    const c = this.cur;
    const o = this.to;
    const k = 1 - Math.exp(-dt * 4.5);
    for (const n of NAMES) c.n[n] = mix(c.n[n], o.n[n], k);
    for (const n of ['A', 'B', 'A2', 'B2', 'hair'] as const)
      for (let i = 0; i < 3; i++) c[n][i] = mix(c[n][i], o[n][i], k);
    c.blood = o.blood;
    this.lx = mix(this.lx, this.tx, k);
    this.ly = mix(this.ly, this.ty, k);
    const u = (n: string) => this.loc.get(n) ?? null;
    gl.viewport(0, 0, this.cv.width, this.cv.height);
    gl.uniform2f(u('uRes'), this.cv.width, this.cv.height);
    gl.uniform2f(u('uC'), cx, this.cv.height - cy);
    gl.uniform1f(u('uS'), s);
    gl.uniform1f(u('uT'), t);
    gl.uniform2f(u('uLook'), this.lx, this.ly);
    gl.uniform1f(u('uPupil'), Math.sin(t * 0.7) * 0.5 + Math.sin(t * 1.9) * 0.15);
    gl.uniform1f(u('uSeed'), 7.3);
    gl.uniform1f(u('uClear'), marks);
    gl.uniform3fv(u('uA'), c.A);
    gl.uniform3fv(u('uB'), c.B);
    gl.uniform3fv(u('uA2'), c.A2);
    gl.uniform3fv(u('uB2'), c.B2);
    gl.uniform3fv(u('uHair'), c.hair);
    gl.uniform3fv(u('uBg'), this.bg);
    gl.uniform2fv(u('uBlood'), c.blood);
    for (const n of NAMES) gl.uniform1f(u(n), c.n[n]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
