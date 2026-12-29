import { ar } from './texts/ar.ts';
import { de } from './texts/de.ts';
import { en } from './texts/en.ts';
import { es } from './texts/es.ts';
import { fr } from './texts/fr.ts';
import { hi } from './texts/hi.ts';
import { id } from './texts/id.ts';
import { it } from './texts/it.ts';
import { ja } from './texts/ja.ts';
import { ko } from './texts/ko.ts';
import { pt } from './texts/pt.ts';
import { ru } from './texts/ru.ts';
import { tr } from './texts/tr.ts';
import { zh } from './texts/zh.ts';
import type { Dict } from './texts/types.ts';

export const LANGS = { en, es, pt, fr, de, it, ru, tr, zh, ja, ko, hi, id, ar };
export type Lang = keyof typeof LANGS;

export const LANG_NAMES: Record<Lang, string> = {
  en: 'English',
  es: 'Español',
  pt: 'Português',
  fr: 'Français',
  de: 'Deutsch',
  it: 'Italiano',
  ru: 'Русский',
  tr: 'Türkçe',
  zh: '中文',
  ja: '日本語',
  ko: '한국어',
  hi: 'हिन्दी',
  id: 'Bahasa Indonesia',
  ar: 'العربية',
};

let cur: Lang = 'en';

export function initLang(): void {
  let s: string | null = null;
  try {
    s = localStorage.getItem('odds-lang');
  } catch {
    /* private mode */
  }
  const want = [s ?? '', ...navigator.languages].map((l) => l.slice(0, 2));
  setLang((want.find((l) => l in LANGS) as Lang) ?? 'en', false);
}

export function setLang(l: Lang, keep = true): void {
  cur = l;
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  if (keep)
    try {
      localStorage.setItem('odds-lang', l);
    } catch {
      /* private mode */
    }
}

export const L = (): Dict => LANGS[cur];
export const lang = (): Lang => cur;
export const fill = (s: string, p: Record<string, string | number>): string =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(p[k] ?? ''));

/** Three figures are as many as the sources can carry, so big numbers are rounded to three. */
export function num(n: number): string {
  const v = n >= 1000 ? Number(n.toPrecision(3)) : n;
  return new Intl.NumberFormat(`${cur}-u-nu-latn`, { maximumFractionDigits: v < 10 ? 1 : 0 }).format(v);
}

/** Never claims a full 100%. */
export function rarerPct(p: number): string {
  return new Intl.NumberFormat(`${cur}-u-nu-latn`, { maximumFractionDigits: 2 }).format(
    p >= 99 ? Math.min(99.99, Math.floor(p * 100) / 100) : Math.round(p),
  );
}
