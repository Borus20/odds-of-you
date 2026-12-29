import type { Answers } from './odds.ts';
import { percentile, tier, total } from './odds.ts';
import { fill, L, num, rarerPct } from './i18n.ts';
import { Iris } from './iris.ts';

export const FONT =
  '"Segoe UI Variable Display", "SF Pro Display", "Helvetica Neue", "Segoe UI", Roboto, Arial, sans-serif';
export const TIER_COLOR = {
  common: '#aeb7bd',
  uncommon: '#8fd3a6',
  rare: '#7db8ff',
  epic: '#cf9bff',
  legendary: '#ffc65c',
  mythic: '#ff8d7d',
} as const;
export const css = (v: readonly number[], k = 1): string =>
  `rgb(${v.map((x) => Math.round(Math.min(1, x * k) ** (1 / 2.2) * 255)).join(' ')})`;

/** 1080 by 1920: the size of a story. */
export function drawCard(a: Answers, name: string, bg: [number, number, number]): HTMLCanvasElement {
  const W = 1080;
  const H = 1920;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const c = cv.getContext('2d')!;
  const d = L();
  const x = 1 / total(a);
  const p = percentile(a);
  const t = tier(p);
  c.fillStyle = css(bg);
  c.fillRect(0, 0, W, H);
  try {
    const g = document.createElement('canvas');
    g.width = g.height = 1300;
    const ir = new Iris(g, a);
    ir.bg = bg;
    ir.draw(8, 1, 650, 650, 440);
    c.drawImage(g, (W - 1300) / 2, 90);
    g.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    /* no WebGL: the card is still a card */
  }

  const fit = (s: string, y: number, size: number, w: number, weight: number, color: string) => {
    let z = size;
    do {
      c.font = `${weight} ${z}px ${FONT}`;
      z -= 4;
    } while (c.measureText(s).width > w && z > 20);
    c.fillStyle = color;
    c.fillText(s, near, y);
  };

  // Arabic reads from the right, so the two edges change places.
  const rtl = document.dir === 'rtl';
  const near = rtl ? W - 84 : 84;
  const far = W - near;
  c.direction = rtl ? 'rtl' : 'ltr';
  c.textBaseline = 'alphabetic';
  if (name) fit(name, 124, 54, W - 420, 600, '#fff');
  c.textAlign = 'end';
  c.font = `700 46px ${FONT}`;
  c.fillStyle = TIER_COLOR[t];
  c.fillText(d.tiers[t], far, 122);
  c.textAlign = 'start';
  fit(d.you, 1440, 62, W - 168, 500, 'rgba(255,255,255,.78)');
  fit(num(x), 1612, 200, W - 168, 800, '#fff');
  fit(fill(d.rarer, { p: rarerPct(p) }), 1700, 48, W - 168, 500, 'rgba(255,255,255,.86)');
  c.fillStyle = 'rgba(255,255,255,.25)';
  c.fillRect(84, 1752, W - 168, 2);
  fit(d.challenge, 1826, 46, 560, 600, '#fff');
  c.textAlign = 'end';
  c.font = `500 36px ${FONT}`;
  c.fillStyle = 'rgba(255,255,255,.7)';
  const host = location.hostname;
  c.fillText(host.includes('localhost') || /^[\d.]+$/.test(host) ? d.title : host, far, 1824);
  c.textAlign = 'start';
  return cv;
}
