import test from 'node:test';
import assert from 'node:assert/strict';
import { HAIR_BY_EYES, QUESTIONS } from '../src/data.ts';
import { chance, decode, encode, percentile, total } from '../src/odds.ts';

test('every set of answers adds up to everybody', () => {
  for (const q of QUESTIONS) assert.ok(Math.abs(q.p.reduce((a, b) => a + b, 0) - 1) < 1e-9, q.id);
  for (const h of HAIR_BY_EYES) assert.ok(Math.abs(h.reduce((a, b) => a + b, 0) - 1) < 1e-9);
});
test('hair given eyes agrees with worldwide hair', () => {
  const sum = [0, 0, 0, 0];
  QUESTIONS[0].p.forEach((p, e) => HAIR_BY_EYES[e].forEach((h, i) => (sum[i] += p * h)));
  sum.forEach((v, i) => assert.ok(Math.abs(v - QUESTIONS[1].p[i]) < 0.015, `${i}: ${v}`));
});
test('chances of all possible people add up to one', () => {
  const small = QUESTIONS.map((q) => q.p.length);
  let s = 0;
  const a = small.map(() => 0);
  for (;;) {
    s += total(a);
    let i = 0;
    while (i < a.length && ++a[i] === small[i]) a[i++] = 0;
    if (i === a.length) break;
  }
  assert.ok(Math.abs(s - 1) < 1e-6, String(s));
});
test('a link brings back exactly the same answers', () => {
  for (let k = 0; k < 3000; k++) {
    const a = QUESTIONS.map((q) =>
      q.skip && Math.random() < 0.2 ? -1 : Math.floor(Math.random() * q.p.length),
    );
    const c = encode(a);
    assert.ok(c.length <= 9, c);
    assert.deepEqual(decode(c), a);
  }
});
test('broken links are refused', () => {
  const c = encode(QUESTIONS.map(() => 0));
  let bad = 0;
  for (let i = 0; i < c.length; i++)
    for (const ch of 'aZ5') {
      const d = c.slice(0, i) + ch + c.slice(i + 1);
      if (d !== c && decode(d) === null) bad++;
    }
  assert.ok(bad >= c.length * 2);
  for (const x of ['', '<script>', 'l0', '!!!!', 'zzzzzzzzzzzzzz']) assert.equal(decode(x), null);
});
test('percentile: the most common person is at the bottom, the rarest at the top', () => {
  const common = QUESTIONS.map((q) => q.p.indexOf(Math.max(...q.p)));
  const rare = QUESTIONS.map((q) => q.p.indexOf(Math.min(...q.p)));
  assert.ok(percentile(common) < 3, String(percentile(common)));
  assert.ok(percentile(rare) > 99.9);
  assert.equal(chance(3, [0, 0, 0, -1]), 1);
});
