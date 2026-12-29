import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../src/data.ts';
import { LANGS } from '../src/i18n.ts';
test('every language has every text and the same placeholders', () => {
  const holes = (s: string) =>
    [...s.matchAll(/\{\w+\}/g)]
      .map((m) => m[0])
      .sort()
      .join();

  for (const [code, d] of Object.entries(LANGS)) {
    for (const q of QUESTIONS) {
      const t = d.q[q.id];
      assert.equal(t.o.length, q.p.length, `${code} ${q.id}`);
      assert.ok(t.s.length === 1 || t.s.length === q.p.length, `${code} ${q.id} s`);
    }
    for (const [k, v] of Object.entries(LANGS.en))
      if (typeof v === 'string')
        assert.equal(holes((d as unknown as Record<string, string>)[k]), holes(v), `${code} ${k}`);
  }
});
