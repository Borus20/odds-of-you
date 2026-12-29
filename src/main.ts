import './style.css';
import { css, drawCard, TIER_COLOR } from './card.ts';
import { POPULATION, QUESTIONS } from './data.ts';
import { fill, initLang, L, lang, LANG_NAMES, num, setLang, type Lang } from './i18n.ts';
import { EYE, HAIR, Iris } from './iris.ts';
import { rarerPct } from './i18n.ts';
import { chance, decode, encode, percentile, tier, total, twins, type Answers } from './odds.ts';
import { drawPlate } from './plate.ts';

initLang();
const app = document.querySelector('#app') as HTMLElement;
const cv = document.querySelector('#iris') as HTMLCanvasElement;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const $ = <T extends HTMLElement = HTMLElement>(q: string) => app.querySelector(q) as T;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let answers: Answers = [];
let step = -1;
let name = '';
let friend: { a: Answers; name: string } | null = null;
let busy = false;
let view: 'intro' | 'quiz' | 'result' = 'intro';
let shown = 1;

// The iris behind everything
let iris: Iris | null = null;
try {
  iris = new Iris(cv);
} catch {
  document.body.classList.add('nogl');
}
const DEMO: Answers = [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0];
const pos = { x: 0, y: 0, s: 1 };
let goal = { x: 0, y: 0, s: 1 };
let first = true;

/** Where the iris sits for each screen, in CSS pixels. */
function place(): void {
  const w = innerWidth;
  const h = innerHeight;
  const wide = w > 860;
  if (view === 'intro')
    goal = wide
      ? { x: w * 0.78, y: h * 0.52, s: Math.min(w * 0.3, h * 0.56) }
      : { x: w * 0.5, y: h * 0.3, s: Math.min(w * 0.4, h * 0.22) };
  else if (view === 'quiz')
    goal = wide
      ? { x: w * 0.76, y: h * 0.53, s: Math.min(w * 0.18, h * 0.35) }
      : {
          x: w * 0.5,
          y: QUESTIONS[step]?.id === 'plate' ? -h * 0.25 : h * 0.205,
          s: Math.min(w * 0.3, h * 0.13),
        };
  else
    goal = wide
      ? { x: w * 0.75, y: h * 0.51, s: Math.min(w * 0.185, h * 0.36) }
      : { x: w * 0.5, y: Math.min(h * 0.25, w * 0.5), s: Math.min(w * 0.35, h * 0.18) };
}

function backdrop(): [number, number, number] {
  const e = answers[0];
  const hex = view === 'intro' ? EYE[1][0] : e === undefined || e < 0 ? '#4b5a66' : EYE[e][0];
  const v = [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as [
    number,
    number,
    number,
  ];
  const m = Math.max(...v);
  return v.map((c) => (c / m) * 0.02 + 0.0022) as [number, number, number];
}

let bg = backdrop();
let last = 0;
let scrollY0 = 0;

function frame(t: number): void {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000);
  if (dt < 0.012) return;
  last = t;
  const k = first ? 1 : 1 - Math.exp(-dt * 5);
  first = false;
  pos.x += (goal.x - pos.x) * k;
  pos.y += (goal.y - pos.y) * k;
  pos.s += (goal.s - pos.s) * k;
  const to = backdrop();
  bg = bg.map((c, i) => c + (to[i] - c) * k) as typeof bg;
  document.documentElement.style.setProperty('--bg', css(bg));
  if (!iris) return;
  const off = view === 'result' ? scrollY0 : 0;
  const gone = pos.y - off + pos.s * 1.5 < 0;
  cv.style.visibility = gone ? 'hidden' : 'visible';
  if (gone) return;
  const q = Math.min(1.5, devicePixelRatio || 1) * (goal.s > 380 ? 0.8 : 1);
  const w = Math.round(innerWidth * q);
  const h = Math.round(innerHeight * q);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  iris.bg = bg;
  iris.draw(calm ? 8 : t / 1000, dt, pos.x * q, (pos.y - off) * q, pos.s * q, view === 'intro' ? 0 : 1);
}

addEventListener('resize', place);
addEventListener(
  'scroll',
  () => {
    scrollY0 = scrollY;
  },
  { passive: true },
);
addEventListener('pointermove', (e) => {
  if (!iris || calm) return;
  iris.tx = Math.max(-1, Math.min(1, (e.clientX - pos.x) / (pos.s * 1.6)));
  iris.ty = -Math.max(-1, Math.min(1, (e.clientY - pos.y) / (pos.s * 1.6)));
});

const langs = () =>
  `<select id="lang" aria-label="Language">${(Object.keys(LANG_NAMES) as Lang[]).map((l) => `<option value="${l}"${l === lang() ? ' selected' : ''}>${LANG_NAMES[l]}</option>`).join('')}</select>`;

function wireLang(again: () => void): void {
  $<HTMLSelectElement>('#lang').onchange = (e) => {
    setLang((e.target as HTMLSelectElement).value as Lang);
    again();
  };
}

function intro(): void {
  view = 'intro';
  const d = L();
  document.title = d.title;
  place();
  iris?.set(friend ? friend.a : DEMO);
  const f = friend;
  app.className = 'intro';
  app.innerHTML = `<header>${langs()}</header><section><h1>${f ? esc(fill(d.challenged, { n: f.name || d.friend, x: num(1 / total(f.a)) })) : d.title}</h1><p class="lead">${d.lead}</p><button class="go" id="go">${f ? d.accept : d.start}</button><p class="note">${d.note}</p>${iris ? '' : `<p class="note">${d.nogl}</p>`}</section>`;
  wireLang(intro);
  $('#go').onclick = () => {
    answers = [];
    step = 0;
    shown = 1;
    iris?.set([-1, -1, 2, -1, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0]);
    quiz();
  };
}

let code = '';

function quiz(): void {
  view = 'quiz';
  place();
  const d = L();
  const Q = QUESTIONS[step];
  const q = d.q[Q.id];
  busy = false;
  app.className = 'quiz';
  let opts = q.o
    .map(
      (o, i) =>
        `<button data-v="${i}"${q.o.length > 5 && Q.id === 'blood' ? ' class="sm"' : ''}>${Q.id === 'eyes' ? `<i style="background:${i === 6 ? `linear-gradient(100deg,${EYE[1][1]} 50%,${EYE[0][1]} 50%)` : `radial-gradient(circle,#05070a 27%,${EYE[i][1]} 31%,${EYE[i][0]} 68%,#0a0d10 74%)`}"></i>` : Q.id === 'hair' ? `<i style="background:${HAIR[i]};border:1px solid #fff3"></i>` : ''}<span>${esc(o)}</span></button>`,
    )
    .join('');
  if (Q.id === 'plate') {
    const s = new Set<string>();
    while (s.size < 4) s.add(String(12 + Math.floor(Math.random() * 87)));
    const a = [...s];
    code = a[Math.floor(Math.random() * 4)];
    opts =
      a.map((v) => `<button data-v="${v === code ? 0 : 1}"><span>${v}</span></button>`).join('') +
      `<button data-v="1"><span>${d.noNumber}</span></button>`;
  }
  app.innerHTML = `<header><button id="back" class="txt">${document.dir === 'rtl' ? '→' : '←'} ${d.back}</button><div class="now" aria-live="polite"><small>${d.onein}</small> <b id="count">${num(1 / total(answers))}</b></div></header>
    <section data-q="${Q.id}"><div class="ticks" role="progressbar" aria-valuemin="0" aria-valuemax="${QUESTIONS.length}" aria-valuenow="${step}" aria-label="${fill(d.step, { a: step + 1, b: QUESTIONS.length })}">${QUESTIONS.map((_, i) => `<i class="${i < step ? 'on' : i === step ? 'cur' : ''}"></i>`).join('')}</div>
    ${Q.id === 'plate' ? '<canvas id="plate"></canvas>' : ''}<h2 tabindex="-1">${esc(q.q)}</h2><p class="help">${esc(q.h)}</p><div class="opts ${q.o.length > 4 ? 'many' : ''} ${Q.id}">${opts}</div>${Q.skip ? `<button class="txt" data-v="-1">${d.skip}</button>` : ''}<p id="fact" aria-live="polite"></p></section>`;
  if (Q.id === 'plate') drawPlate($<HTMLCanvasElement>('#plate'), code);
  $('#back').onclick = () => {
    if (busy) return;
    if (step === 0) {
      intro();
      return;
    }
    step--;
    answers.length = step;
    shown = 1 / total(answers);
    iris?.set(padded());
    quiz();
  };
  app
    .querySelectorAll<HTMLButtonElement>('[data-v]')
    .forEach((b) => (b.onclick = () => answer(Number(b.dataset.v), b)));
  $('h2').focus({ preventScroll: true });
  scrollTo(0, 0);
}

/** Unanswered questions look like the most ordinary answer. */
const padded = (): Answers =>
  QUESTIONS.map(
    (q, i) =>
      answers[i] ?? (q.id === 'eyes' || q.id === 'hair' || q.id === 'blood' || q.id === 'lang' ? -1 : 0),
  );

function answer(v: number, b: HTMLButtonElement): void {
  if (busy) return;
  busy = true;
  const d = L();
  answers[step] = v;
  b.classList.add('chosen');
  app.querySelectorAll('.opts button').forEach((x) => {
    if (x !== b) x.classList.add('off');
  });
  iris?.set(padded());
  if (v >= 0) $('#fact').innerHTML = `<b>${d.onein} ${num(1 / chance(step, answers))}</b> ${d.people}`;
  count(1 / total(answers));
  setTimeout(
    () => {
      if (view !== 'quiz') return;
      if (++step < QUESTIONS.length) quiz();
      else {
        history.replaceState(null, '', location.pathname + location.search);
        result();
      }
    },
    v < 0 ? 350 : calm ? 900 : 1250,
  );
}

function count(to: number, el = $('#count'), ms = 850): void {
  const from = shown;
  const t0 = performance.now();
  shown = to;

  const go = (t: number) => {
    if (!el.isConnected) return;
    const k = Math.min(1, (t - t0) / ms);
    const e = 1 - (1 - k) ** 3;
    el.textContent = num(Math.exp(Math.log(from) + (Math.log(to) - Math.log(from)) * e));
    if (k < 1) requestAnimationFrame(go);
  };

  if (calm) el.textContent = num(to);
  else requestAnimationFrame(go);
}

const link = () =>
  `${location.origin}${location.pathname}#r=${encode(answers)}${name ? `&n=${encodeURIComponent(name)}` : ''}`;

function result(): void {
  view = 'result';
  place();
  iris?.set(answers);
  const d = L();
  const p = total(answers);
  const x = 1 / p;
  const pc = percentile(answers);
  const t = tier(pc);
  const n = twins(answers);
  document.title = `${d.onein} ${num(x)} · ${d.title}`;
  app.className = 'result';
  const pct = rarerPct(pc);
  const long = num(x).length;
  const rows = QUESTIONS.map((Q, i) => {
    const v = answers[i] ?? -1;
    const q = d.q[Q.id];
    return {
      i,
      c: chance(i, answers),
      html: `<tr class="${v < 0 ? 'dim' : ''}"><th>${q.n}</th><td>${v < 0 ? d.skipped : esc(q.o[v])}</td><td class="see">${v < 0 ? '' : q.s[Math.min(v, q.s.length - 1)]}</td><td class="r">${v < 0 ? '' : `${d.onein} ${num(1 / chance(i, answers))}`}</td></tr>`,
    };
  }).sort((a, b) => a.c - b.c);
  const days = x / 10;
  let duel = '';
  if (friend) {
    const f = friend;
    const fx = 1 / total(f.a);
    const fn = f.name || d.friend;
    const eq = QUESTIONS.filter((_, i) => (answers[i] ?? -1) >= 0 && answers[i] === f.a[i]).map((q) =>
      d.q[q.id].n.toLocaleLowerCase(lang()),
    );
    const mine = Math.log(x);
    const his = Math.log(fx);
    const top = Math.max(mine, his);
    duel = `<section class="duel"><h2>${esc(fill(d.duel, { n: fn }))}</h2><div class="bar"><span>${d.me}</span><i style="--w:${(mine / top) * 100}%"></i><b>${num(x)}</b></div><div class="bar"><span>${esc(fn)}</span><i style="--w:${(his / top) * 100}%"></i><b>${num(fx)}</b></div><p class="big">${Math.abs(mine - his) < 1e-6 ? d.tie : mine > his ? d.winMe : esc(fill(d.winThem, { n: fn }))}</p><p>${eq.length ? fill(d.same, { l: eq.join(', ') }) : d.none}</p></section>`;
  }
  app.innerHTML = `<header>${langs()}</header>
  <section class="top"><p class="tier" style="color:${TIER_COLOR[t]}">${d.tiers[t]}</p><h1><small>${d.you}</small><b id="count" style="--n:${long}">1</b></h1><p class="big">${fill(d.rarer, { p: pct })}</p><p>${n < 0.95 ? d.nobody : fill(d.alike, { n: num(n < 10 ? Math.round(n * 10) / 10 : Number(n.toPrecision(3))) })}</p>
    <div class="acts"><button class="go" id="share">${d.share}</button><button id="copy">${d.copy}</button></div><input id="name" maxlength="24" autocomplete="off" placeholder="${d.name}" aria-label="${d.name}" value="${esc(name)}"></section>
  ${duel}
  <section><h2>${d.read}</h2><p class="sub">${d.readp}</p><table>${rows.map((r) => r.html).join('')}</table></section>
  <section class="plain"><h2>${d.plain}</h2><p>${x > 50000 ? `${fill(d.stad, { n: num(Math.ceil(x / 50000)) })} ` : ''}${days > 730 ? fill(d.meet, { n: num(Math.round(days / 365.25)) }) : fill(d.meetNever, { n: num(Math.max(1, Math.ceil(days))) })}</p></section>
  <section class="method"><h2>${d.method}</h2>${d.methodp.map((q) => `<p>${q}</p>`).join('')}<details><summary>${d.sources}</summary><ul>${QUESTIONS.map((Q) => `<li><b>${d.q[Q.id].n}</b>${Q.grade === 'rough' ? ` <em>${d.rough}</em>` : ''}: ${Q.src.map(([a, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(a)}</a>`).join(', ')}</li>`).join('')}</ul></details><button id="again">${d.again}</button></section><div id="toast" role="status"></div>`;
  scrollTo(0, 0);
  shown = 1;
  count(x, $('#count'), 2200);
  wireLang(result);
  $<HTMLInputElement>('#name').oninput = (e) => {
    name = (e.target as HTMLInputElement).value.trim();
  };
  $('#again').onclick = () => {
    friend = null;
    answers = [];
    history.replaceState(null, '', location.pathname);
    intro();
    scrollTo(0, 0);
  };
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(link());
      toast(d.copied);
    } catch {
      prompt(d.copy, link());
    }
  };
  $('#share').onclick = share;
}

let tt = 0;

function toast(s: string): void {
  const e = $('#toast');
  e.textContent = s;
  e.className = 'on';
  clearTimeout(tt);
  tt = window.setTimeout(() => (e.className = ''), 2200);
}

function share(): void {
  const d = L();
  const c = drawCard(answers, name, bg);
  const box = document.createElement('dialog');
  box.innerHTML = `<div class="holo"><img alt=""><i></i></div><div class="acts">${'share' in navigator ? `<button class="go" id="d-s">${d.share}</button>` : ''}<button id="d-d"${'share' in navigator ? '' : ' class="go"'}>${d.save}</button><button id="d-c">${d.copy}</button></div><button class="x" aria-label="✕">✕</button>`;
  app.appendChild(box);
  box.showModal();
  const img = box.querySelector('img')!;
  const holo = box.querySelector('.holo') as HTMLElement;
  img.src = c.toDataURL('image/jpeg', 0.9);
  holo.onpointermove = (e) => {
    const r = holo.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    holo.style.setProperty('--x', String(x));
    holo.style.setProperty('--y', String(y));
  };
  holo.onpointerleave = () => {
    holo.style.setProperty('--x', '.5');
    holo.style.setProperty('--y', '.5');
  };

  const close = () => {
    box.close();
    box.remove();
  };

  box.querySelector<HTMLElement>('.x')!.onclick = close;
  box.onclick = (e) => {
    if (e.target === box) close();
  };
  box.oncancel = close;

  const file = () =>
    new Promise<File>((r) =>
      c.toBlob((b) => r(new File([b!], 'odds-of-you.png', { type: 'image/png' })), 'image/png'),
    );

  const save = async () => {
    const u = URL.createObjectURL(await file());
    const a = document.createElement('a');
    a.href = u;
    a.download = 'odds-of-you.png';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  };

  box.querySelector<HTMLElement>('#d-d')!.onclick = save;
  box.querySelector<HTMLElement>('#d-c')!.onclick = async () => {
    try {
      await navigator.clipboard.writeText(link());
      toast(d.copied);
      close();
    } catch {
      prompt(d.copy, link());
    }
  };
  const s = box.querySelector<HTMLElement>('#d-s');
  if (s)
    s.onclick = async () => {
      const text = fill(d.text, { x: num(1 / total(answers)) });
      const f = await file();
      try {
        await navigator.share(
          navigator.canShare?.({ files: [f] })
            ? { files: [f], text: `${text} ${link()}` }
            : { text, url: link() },
        );
      } catch (e) {
        if ((e as Error).name !== 'AbortError') void save();
      }
    };
}

function open(): void {
  const h = new URLSearchParams(location.hash.slice(1));
  const a = decode(h.get('r') ?? '');
  friend = a ? { a, name: (h.get('n') ?? '').slice(0, 24) } : null;
  step = -1;
  answers = [];
  intro();
}

addEventListener('hashchange', open);
open();
pos.x = goal.x;
pos.y = goal.y;
pos.s = goal.s;
if (iris) iris.set(friend ? (friend as { a: Answers }).a : DEMO, true);
requestAnimationFrame(frame);
if (import.meta.env.DEV)
  Object.assign(window, {
    odds: {
      show(a: Answers) {
        answers = a;
        step = 14;
        result();
      },
      encode,
      POPULATION,
      drawCard,
      bg: () => bg,
    },
  });
