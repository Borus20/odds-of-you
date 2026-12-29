import { HAIR_BY_EYES, POPULATION, QUESTIONS } from './data.ts';

/** One answer per question; -1 = skipped, undefined = not answered yet. */
export type Answers = (number | undefined)[];

export function chance(i: number, a: Answers): number {
  const v = a[i];
  if (v === undefined || v < 0) return 1;
  if (QUESTIONS[i].id === 'hair') {
    const e = a[0];
    if (e !== undefined && e >= 0) return HAIR_BY_EYES[e][v];
  }
  return QUESTIONS[i].p[v];
}

export function total(a: Answers): number {
  let p = 1;
  for (let i = 0; i < QUESTIONS.length; i++) p *= chance(i, a);
  return p;
}

const pick = (p: number[], r: number): number => {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    s += p[i];
    if (r < s) return i;
  }
  return 0;
};

const cache = new Map<string, Float64Array>();

/**
 * Everybody is rare if you ask enough questions. The honest measure is how your number compares with other people's:
 * draw many random humans, give them the same questions (without the ones you skipped) and see how many are rarer.
 */
export function percentile(a: Answers, n = 60000): number {
  const mask = a.map((v) => (v === undefined || v < 0 ? '0' : '1')).join('');
  let all = cache.get(mask);
  if (!all) {
    let s = 20260229;

    const rnd = () => {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    all = new Float64Array(n);
    const b: Answers = [];
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < QUESTIONS.length; i++) {
        const p = QUESTIONS[i].id === 'hair' ? HAIR_BY_EYES[b[0]!] : QUESTIONS[i].p;
        b[i] = pick(p, rnd());
      }
      all[k] = total(b.map((v, i) => (mask[i] === '1' ? v : -1)));
    }
    all.sort();
    cache.set(mask, all);
  }
  const p = total(a) * (1 + 1e-9);
  let lo = 0;
  let hi = all.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (all[m] <= p) lo = m + 1;
    else hi = m;
  }
  return Math.min(99.99, Math.max(0.01, 100 * (1 - lo / all.length)));
}

export const TIERS = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'] as const;
export type Tier = (typeof TIERS)[number];

export function tier(pct: number): Tier {
  return pct >= 99.5
    ? 'mythic'
    : pct >= 97
      ? 'legendary'
      : pct >= 88
        ? 'epic'
        : pct >= 65
          ? 'rare'
          : pct >= 35
            ? 'uncommon'
            : 'common';
}

export const twins = (a: Answers): number => total(a) * POPULATION;

const B = '0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';

/** Answers fit into nine or fewer letters of the link; the last letter is a checksum. */
export function encode(a: Answers): string {
  let n = 0n;
  for (let i = QUESTIONS.length - 1; i >= 0; i--)
    n = n * BigInt(QUESTIONS[i].p.length + 1) + BigInt((a[i] ?? -1) + 1);
  let s = '';
  let q = n;
  let sum = 7;
  do {
    const d = Number(q % BigInt(B.length));
    s = B[d] + s;
    sum = (sum * 31 + d) % 997;
    q /= BigInt(B.length);
  } while (q > 0n);
  return s + B[sum % B.length];
}

export function decode(code: string): Answers | null {
  if (!/^[0-9a-zA-Z]{2,14}$/.test(code)) return null;
  let n = 0n;
  for (const ch of code.slice(0, -1)) {
    const d = B.indexOf(ch);
    if (d < 0) return null;
    n = n * BigInt(B.length) + BigInt(d);
  }
  const a: Answers = [];
  for (const q of QUESTIONS) {
    const m = BigInt(q.p.length + 1);
    a.push(Number(n % m) - 1);
    n /= m;
    if (a.at(-1)! < 0 && !q.skip) return null;
  }
  return n === 0n && encode(a) === code ? a : null;
}
