/** A dot plate with a two-digit number, drawn anew each time. The number differs from the ground in hue only, not in lightness. */
export function drawPlate(cv: HTMLCanvasElement, text: string): void {
  const S = (cv.width = cv.height = 640);
  const c = cv.getContext('2d')!;
  const m = document.createElement('canvas');
  m.width = m.height = S;
  const k = m.getContext('2d', { willReadFrequently: true })!;
  k.fillStyle = '#fff';
  k.textAlign = 'center';
  k.textBaseline = 'middle';
  k.font = '900 400px "Arial Black", Arial, Helvetica, sans-serif';
  k.lineJoin = 'round';
  k.fillText(text, S / 2, S / 2 + 18, 500);
  const d = k.getImageData(0, 0, S, S).data;
  const inside = (x: number, y: number) => d[(Math.round(y) * S + Math.round(x)) * 4 + 3] > 128;
  const dots: [number, number, number][] = [];
  for (let i = 0; i < 42000 && dots.length < 1900; i++) {
    const a = Math.random() * 6.283;
    const q = Math.sqrt(Math.random()) * (S / 2 - 16);
    const x = S / 2 + Math.cos(a) * q;
    const y = S / 2 + Math.sin(a) * q;
    let r = i < 2500 ? 12 : i < 9000 ? 8.5 : i < 22000 ? 6 : 4.2;
    r *= 0.8 + Math.random() * 0.4;
    const e = inside(x, y);
    for (let t = 0; t < 8; t++)
      if (inside(x + Math.cos(t * 0.785) * r, y + Math.sin(t * 0.785) * r) !== e) {
        r = Math.min(r, 6.5);
      }
    if (dots.some((o) => (o[0] - x) ** 2 + (o[1] - y) ** 2 < (o[2] + r + 1.2) ** 2)) continue;
    dots.push([x, y, r]);
    // lightness jumps about on purpose, so that only the hue tells the number apart
    const l = 48 + Math.random() * 24;
    c.fillStyle = e
      ? `hsl(${8 + Math.random() * 18} 80% ${l}%)`
      : `hsl(${78 + Math.random() * 34} 36% ${l - 2}%)`;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
}
