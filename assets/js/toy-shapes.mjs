/* Wooden toy shapes: same drawings and colours as the toy chest version. Used by the browser (physics) and by the build. */
export const C = {
  terracotta: '#C2654A', ochre: '#D6A24A', sage: '#8EA58C', blue: '#6E8EA5',
  blush: '#E2B4A2', ink: '#2C3B38', wood: '#D9BB91', woodDark: '#B88C5F', cream: '#EFE3CC'
};
export const shade = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + amt * 255)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, '0')).join('');
};

/* ---------- Toy library ----------
   Each factory returns { w, h, shape, svg, opts }. shape: rect | circle | verts */
const grain = (w, h, col) => {
  let p = '';
  for (let i = 1; i <= 3; i++) {
    const y = (h / 4) * i + (i % 2 ? 2 : -2);
    p += `<path d="M${w * 0.08} ${y} C ${w * 0.35} ${y - 4}, ${w * 0.6} ${y + 4}, ${w * 0.92} ${y - 1}" stroke="${col}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".45"/>`;
  }
  return p;
};

export const toys = {
  cube: (s, c) => ({
    w: s, h: s, shape: 'rect', chamfer: s * 0.12,
    svg: `<rect x="0" y="0" width="${s}" height="${s}" rx="${s * 0.12}" fill="${c}"/>
          <rect x="${s * 0.17}" y="${s * 0.17}" width="${s * 0.66}" height="${s * 0.66}" rx="${s * 0.07}" fill="none" stroke="${shade(c, -0.1)}" stroke-width="2"/>
          <path d="M${s * 0.16} ${s * 0.07} H${s * 0.7}" stroke="#fff" stroke-opacity=".3" stroke-width="2.5" stroke-linecap="round"/>`
  }),
  plank: (w, h, c) => ({
    w, h, shape: 'rect', chamfer: h * 0.18,
    svg: `<rect width="${w}" height="${h}" rx="${h * 0.18}" fill="${c}"/>${grain(w, h, shade(c, -0.14))}`
  }),
  // Curved base and a clearly lighter round lid, so the outline itself reads as a cylinder
  cylinder: (w, h, c) => {
    const rx = w / 2, ry = w * 0.17;
    return {
      w, h, shape: 'rect', chamfer: w * 0.1,
      svg: `<path d="M0 ${ry} V${h - ry} A${rx} ${ry} 0 0 0 ${w} ${h - ry} V${ry} Z" fill="${c}"/>
            <ellipse cx="${rx}" cy="${ry}" rx="${rx}" ry="${ry}" fill="${shade(c, 0.17)}"/>
            <path d="M${w * 0.17} ${h * 0.36} V${h * 0.8}" stroke="#fff" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"/>`
    };
  },
  triangle: (w, h, c) => ({
    w, h, shape: 'verts', verts: [{ x: w / 2, y: 0 }, { x: w, y: h }, { x: 0, y: h }],
    svg: `<path d="M${w / 2} 2 L${w - 1} ${h - 1} H1 Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M${w / 2} ${h * 0.34} L${w * 0.74} ${h * 0.82} H${w * 0.26} Z" fill="none" stroke="${shade(c, -0.1)}" stroke-width="2" stroke-linejoin="round"/>`
  }),
  // Arch with a real tunnel (straight sides, round top) that the ball fits through.
  // a: half-width of the opening, hs: height of its straight sides. Seen from the front, a ball
  // rolls through the tunnel in depth, so round toys pass behind the legs and the curved ceiling
  // (passParts) and only meet the solid top band, which sits higher than the ball.
  arch: (w, h, c, a, hs) => {
    const cx = w / 2, cy = h - hs, top = cy - a, parts = [];
    const rect = (x0, y0, x1, y1) => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];
    parts.push(rect(0, 0, w, top), rect(0, top, cx - a, h), rect(cx + a, top, w, h));
    // the curved ceiling, as thin convex slices between the arc and the solid top
    const n = 10;
    for (let i = 0; i < n; i++) {
      const t0 = Math.PI + (Math.PI * i) / n, t1 = Math.PI + (Math.PI * (i + 1)) / n;
      const p0 = { x: cx + Math.cos(t0) * a, y: cy + Math.sin(t0) * a };
      const p1 = { x: cx + Math.cos(t1) * a, y: cy + Math.sin(t1) * a };
      const poly = [{ x: p0.x, y: top }, { x: p1.x, y: top }];
      if (p1.y - top > 0.5) poly.push(p1);
      if (p0.y - top > 0.5) poly.push(p0);
      if (poly.length >= 3) parts.push(poly);
    }
    return {
      w, h, shape: 'compound', parts, passParts: parts.map((_, i) => i).slice(1), front: true,
      svg: `<path d="M0 ${h} V8 Q0 0 8 0 H${w - 8} Q${w} 0 ${w} 8 V${h} H${cx + a} V${cy} A${a} ${a} 0 0 0 ${cx - a} ${cy} V${h} Z" fill="${c}"/>
            <path d="M10 6 H${w * 0.55}" stroke="#fff" stroke-opacity=".28" stroke-width="2.5" stroke-linecap="round"/>`
    };
  },
  ball: (r, c) => ({
    w: r * 2, h: r * 2, shape: 'circle', r,
    svg: `<circle cx="${r}" cy="${r}" r="${r}" fill="${c}"/>
          <path d="M${r * 0.45} ${r * 0.75} A ${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.95} ${r * 0.38}" stroke="#fff" stroke-opacity=".4" stroke-width="${Math.max(2, r * 0.13)}" fill="none" stroke-linecap="round"/>`,
    opts: { restitution: 0.45 }
  }),
  ring: (r, c) => {
    const t = r * 0.42;
    return {
      w: r * 2, h: r * 2, shape: 'circle', r,
      svg: `<circle cx="${r}" cy="${r}" r="${r - t / 2}" fill="none" stroke="${c}" stroke-width="${t}"/>
            <circle cx="${r}" cy="${r}" r="${r - t / 2}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-dasharray="${r * 0.9} ${r * 9}" transform="rotate(200 ${r} ${r})"/>`,
      opts: { restitution: 0.3 }
    };
  },
  rainbow: (r, c1, c2, c3) => {
    const w = r * 2, h = r, n = 18, verts = [];
    for (let i = 0; i <= n; i++) {
      const a = Math.PI + (Math.PI * i) / n;
      verts.push({ x: r + Math.cos(a) * r, y: h + Math.sin(a) * r });
    }
    const band = (rr, col) => `<path d="M${r - rr} ${h} A${rr} ${rr} 0 0 1 ${r + rr} ${h} Z" fill="${col}"/>`;
    return {
      w, h, shape: 'verts', verts,
      svg: band(r, c1) + band(r * 0.68, c2) + band(r * 0.36, c3)
    };
  },
  // Peg doll: the "family figures" used in play therapy
  peg: (w, h, body, head = C.wood) => {
    const hr = w * 0.44;
    return {
      w, h, shape: 'rect', chamfer: w * 0.45,
      svg: `<rect x="0" y="${hr * 1.5}" width="${w}" height="${h - hr * 1.5}" rx="${w * 0.45}" fill="${body}"/>
            <rect x="${w * 0.18}" y="${hr * 1.55}" width="${w * 0.64}" height="${hr * 0.9}" rx="${hr * 0.3}" fill="${head}"/>
            <circle cx="${w / 2}" cy="${hr + 1}" r="${hr}" fill="${head}"/>
            <path d="M${w * 0.22} ${h * 0.55} V${h * 0.82}" stroke="#fff" stroke-opacity=".22" stroke-width="2.5" stroke-linecap="round"/>`
    };
  }
};
