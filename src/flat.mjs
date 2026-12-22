// Flat, solid-colour illustrations of the toys (no shine, not interactive), plus the rotating seal.
export const F = { terracotta: '#C2654A', ochre: '#D6A24A', sage: '#8EA58C', blue: '#6E8EA5', blush: '#E2B4A2', wood: '#D9BB91', ink: '#0F4650', cream: '#F8F2EA', paper: '#F0E6D8' };
const svg = (w, h, inner, cls = '') => `<svg class="flat ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;

export const flat = {
  ball: (c) => svg(100, 100, `<circle cx="50" cy="50" r="50" fill="${c}"/>`),
  cube: (c) => svg(100, 100, `<rect width="100" height="100" rx="12" fill="${c}"/>`, 'is-cube'),
  tri: (c) => svg(112, 100, `<path d="M56 4 L108 96 H4 Z" fill="${c}" stroke="${c}" stroke-width="8" stroke-linejoin="round"/>`),
  arch: (c) => svg(150, 100, `<path d="M0 100 V10 Q0 0 10 0 H140 Q150 0 150 10 V100 H113 V68 A38 38 0 0 0 37 68 V100 Z" fill="${c}"/>`),
  ring: (c) => svg(100, 100, `<circle cx="50" cy="50" r="38" fill="none" stroke="${c}" stroke-width="24"/>`),
  rainbow: (a, b, c) => svg(200, 100, `<path d="M0 100 A100 100 0 0 1 200 100 Z" fill="${a}"/><path d="M33 100 A67 67 0 0 1 167 100 Z" fill="${b}"/><path d="M66 100 A34 34 0 0 1 134 100 Z" fill="${c}"/>`),
  peg: (c, head = F.wood) => svg(60, 130, `<rect y="42" width="60" height="88" rx="28" fill="${c}"/><circle cx="30" cy="28" r="28" fill="${head}"/>`)
};

const pt = (r, a) => `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
// Seal with many small points
export const starPath = (n = 26, r = 100, r2 = 88) => 'M' + Array.from({ length: n * 2 }, (_, i) => pt(i % 2 ? r2 : r, (Math.PI * i) / n)).join(' L') + ' Z';
// Flower with eight short, round-tipped petals
export const flower = (cls) => `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true">${[0, 45, 90, 135].map((a) => `<ellipse cx="100" cy="100" rx="31" ry="99" transform="rotate(${a} 100 100)"/>`).join('')}<circle cx="100" cy="100" r="46"/></svg>`;
// Disc with a wavy, scalloped edge
export const scallopPath = (n = 24, r = 94) => {
  const b = (r * Math.sin(Math.PI / n) * 1.04).toFixed(2);
  return `M${pt(r, 0)} ` + Array.from({ length: n }, (_, i) => `A${b} ${b} 0 0 1 ${pt(r, (2 * Math.PI * (i + 1)) / n)}`).join(' ') + ' Z';
};
export const seal = (text, cls = '') => `<span class="seal ${cls}"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="${starPath()}"/></svg><span>${text}</span></span>`;
