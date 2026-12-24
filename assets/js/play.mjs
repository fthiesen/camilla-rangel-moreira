/* The hero's play area: a small physics world (Matter.js) with wooden toys that fall onto the steps
   and can be dragged, stacked and tossed. Elements marked [data-solid] are solid (steps, logo).
   It is the only place on the site where the toys react to the visitor. */
import { C, toys } from './toy-shapes.mjs';

const M = window.Matter;
const { Engine, Bodies, Body, Composite, Constraint, Vertices, Sleeping, Events } = M;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const STEP = 1000 / 60, WALL = 400, LONG = 20000;
const PI = Math.PI;

/* Seen from the front, a ball rolls through the arch in depth: round toys ignore the arch's legs. */
const collides = M.Collision.collides;
M.Collision.collides = (a, b, pairs) =>
  (a.plugin.passThrough && b.parent.circleRadius) || (b.plugin.passThrough && a.parent.circleRadius)
    ? null : collides(a, b, pairs);

/* ---------- Scenes ----------
   Each entry: { s: toy, x: centre in px, a: angle, up: height above the floor } */
const make = (k) => {
  const s = (v) => Math.round(v * k);
  return {
    s,
    arch: (c = C.sage, z = 1) => toys.arch(s(130 * z), s(84 * z), c, s(34 * z), s(26 * z)),
    cube: (c = C.terracotta, z = 60) => toys.cube(s(z), c),
    ball: (c = C.blue, r = 27) => toys.ball(s(r), c),
    ring: (c = C.terracotta, r = 30) => toys.ring(s(r), c),
    tri: (c = C.blush, z = 1) => toys.triangle(s(70 * z), s(60 * z), c),
    rainbow: (r = 64) => toys.rainbow(s(r), C.blue, C.cream, C.terracotta),
    plank: (w = 140, c = C.wood) => toys.plank(s(w), s(30), c),
    cyl: (c = C.blue, h = 80) => toys.cylinder(s(42), s(h), c),
    peg: (c = C.terracotta, h = 84) => toys.peg(s(h * 0.37), s(h), c)
  };
};

// Big toys on the outer steps, small ones in the middle, so the button stays clear
function scene(W) {
  if (W < 700) {
    const t = make(1.12), at = (f, s, a = 0) => ({ s, x: W * f, a });
    return [at(0.17, t.arch(C.sage, 0.85)), at(0.84, t.rainbow(50)), at(0.14, t.ball(C.terracotta, 24)), at(0.5, t.ball(C.ochre, 19)), at(0.64, t.cube(C.terracotta, 36)), at(0.84, t.peg(C.ochre, 52))];
  }
  const t = make(Math.min(2.5, W / 620)), at = (f, s, a = 0) => ({ s, x: W * f, a });
  return [
    at(0.055, t.peg(C.terracotta, 96)), at(0.155, t.arch(C.sage)), at(0.885, t.rainbow(62)), at(0.315, t.cube(C.ochre, 50)),
    at(0.685, t.cyl(C.blue, 78)), at(0.155, t.ball(C.blue, 24)), at(0.53, t.ball(C.terracotta, 18)), at(0.455, t.ring(C.cream, 20))
  ];
}

/* ---------- Sound (shared by all zones) ---------- */
// E4 G4 A4 C5 D5 E5 G5 A5 C6 D6 E6 G6
const NOTES = [330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
// Partial ratio + decay per shape: blocks are hollow and woody, balls and rings rounder.
const TIMBRE = { rect: [2.76, 0.4, 0.1], verts: [3.1, 0.35, 0.09], circle: [2.0, 0.18, 0.13] };
let actx = null, noise = null;
const lastKnock = new WeakMap();
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!actx) {
    actx = new AC();
    noise = actx.createBuffer(1, Math.round(actx.sampleRate * 0.05), actx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  }
  if (actx.state === 'suspended') actx.resume().catch(() => {});
}
unlockAudio(); // works straight away if the browser already allows sound here
window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('keydown', unlockAudio);

function tone(o, freq, amp, dur, t, out) {
  const g = actx.createGain();
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 0.94, t + dur);
  g.gain.setValueAtTime(amp, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + dur + 0.02);
}

// Spring "boing": a triangle wave gliding down with a fast vibrato
function boing(out, t) {
  const o = actx.createOscillator(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(300, t);
  o.frequency.exponentialRampToValueAtTime(240, t + 0.4);
  lfo.frequency.value = 14; lg.gain.value = 60;
  lfo.connect(lg).connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.9, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
  o.connect(g).connect(out);
  o.start(t); lfo.start(t); o.stop(t + 0.5); lfo.stop(t + 0.5);
}

// note: { f, kind } of the toy; force: 0..1; surface: 'chest' | 'floor' | 'logo' | null
function knock(note, force, surface) {
  if (!actx || actx.state !== 'running') return;
  const t = actx.currentTime;
  const f = note.f * (0.99 + Math.random() * 0.02);
  const [ratio, amp2, dur] = TIMBRE[note.kind] || TIMBRE.rect;
  const out = actx.createGain();
  out.gain.value = 0.05 + force * 0.2;
  out.connect(actx.destination);

  // The logo answers with its own "boing" (a wobbling spring) instead of the toy's note
  if (surface === 'logo') { boing(out, t); return; }

  tone(actx.createOscillator(), f, 1, dur, t, out);
  tone(actx.createOscillator(), f * ratio, amp2, dur * 0.4, t, out);
  // The surface it lands on: the chest booms like a hollow box, the floor is a short dull thud
  if (surface === 'chest') tone(actx.createOscillator(), 150, 0.9, 0.16, t, out);
  if (surface === 'floor') tone(actx.createOscillator(), 105, 0.6, 0.07, t, out);
  // Click of the contact: short filtered noise
  const n = actx.createBufferSource(), bp = actx.createBiquadFilter(), ng = actx.createGain();
  n.buffer = noise;
  bp.type = 'bandpass'; bp.frequency.value = Math.min(5000, f * 3); bp.Q.value = 1.2;
  ng.gain.setValueAtTime(0.45, t);
  ng.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
  n.connect(bp).connect(ng).connect(out);
  n.start(t);
}

/* ---------- One zone ---------- */
class Zone {
  constructor(root) {
    this.root = root;
    this.host = root.parentElement;
    this.items = [];
    this.statics = [];
    this.visible = false; this.running = false; this.drag = null; this.muted = false; this.touched = false;
    this.engine = Engine.create({ enableSleeping: true, positionIterations: 10, velocityIterations: 8 });
    this.engine.gravity.y = 1.1;
    this.world = this.engine.world;
    this.timers = [];
    Events.on(this.engine, 'beforeUpdate', () => { this.pull(); this.limit(); });
    Events.on(this.engine, 'afterUpdate', () => this.keepOut());
    Events.on(this.engine, 'collisionStart', (e) => this.hits(e.pairs));
    this.build(!reduceMotion);
    new ResizeObserver(() => this.resize()).observe(root);
    new IntersectionObserver(([en]) => {
      this.visible = en.isIntersecting;
      if (!this.visible) return this.stop();
      this.wake();
    }, { threshold: 0.25 }).observe(root);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.wake()));
  }
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }

  /* Floor, walls and the section's solid elements */
  bounds() {
    if (this.statics.length) Composite.remove(this.world, this.statics);
    const W = this.W = this.root.clientWidth, H = this.H = this.root.clientHeight;
    const o = { isStatic: true, friction: 0.8, restitution: 0.1 };
    this.floor = Bodies.rectangle(W / 2, H + WALL / 2, LONG, WALL, o);
    this.statics = [this.floor, Bodies.rectangle(-WALL / 2, H / 2, WALL, LONG, o), Bodies.rectangle(W + WALL / 2, H / 2, WALL, LONG, o)];
    const base = this.root.getBoundingClientRect();
    this.steps = []; this.logo = null;
    const solids = [...this.host.querySelectorAll('[data-solid]')];
    const brand = document.querySelector('.nav .brand-name');
    if (brand) solids.push(brand);
    for (const el of solids) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const l = r.left - base.left, t = r.top - base.top;
      const body = Bodies.rectangle(l + r.width / 2, t + r.height / 2, r.width, r.height, { ...o, restitution: el === brand ? 0.35 : 0.1 });
      this.statics.push(body);
      if (el === brand) { this.logo = body; this.brand = el; body.isSensor = !this.roofed; } else this.steps.push({ l, r: l + r.width, w: r.width, top: t });
    }
    Composite.add(this.world, this.statics);
  }
  roof() {
    if (this.items.some((it) => it.body.bounds.min.y < 0)) return this.later(() => this.roof(), 500);
    const c = Bodies.rectangle(this.W / 2, -WALL / 2, LONG, WALL, { isStatic: true, restitution: 0.1 });
    this.statics.push(c); Composite.add(this.world, c); this.roofed = true;
    if (this.logo) this.logo.isSensor = false; // while toys fall in they pass in front of the logo
  }
  ground(x) { return Math.min(this.H, ...this.steps.filter((s) => x >= s.l && x <= s.r).map((s) => s.top)); }

  clear() {
    this.timers.forEach(clearTimeout); this.timers = [];
    this.endDrag();
    this.items.forEach((it) => { Composite.remove(this.world, it.body); it.el.remove(); });
    this.items = []; this.roofed = false;
  }

  build(fall) {
    this.clear(); this.bounds();
    if (this.W < 120 || this.H < 80) return;
    const list = scene(this.W);
    // Each toy gets its own note of a pentatonic scale: biggest = lowest
    [...list].sort((p, q) => q.s.w * q.s.h - p.s.w * p.s.h).forEach((q, i) => { q.note = NOTES[Math.min(i, NOTES.length - 1)]; });
    list.forEach((q, i) => {
      const y = fall ? -q.s.h - 40 : this.ground(q.x) - (q.up || 0) - q.s.h / 2 - 0.5;
      const it = this.toy(q.s, Math.min(this.W - q.s.w / 2 - 4, Math.max(q.s.w / 2 + 4, q.x)), y, q.a || 0, q.note);
      if (fall) this.later(() => { this.add(it); this.wake(); }, 150 + i * 130);
      else { Body.translate(it.body, { x: 0, y: -i * 30 }); this.add(it); }
    });
    if (fall) this.later(() => this.roof(), 150 + list.length * 130 + 1500);
    else {
      this.muted = true;
      for (let i = 0; i < 420; i++) Engine.update(this.engine, STEP);
      this.muted = false;
      this.roof();
    }
    this.render();
  }
  add(it) { Composite.add(this.world, it.body); it.live = true; it.el.classList.add('is-in'); }

  resize() {
    const w = this.root.clientWidth, h = this.root.clientHeight;
    if (w === this.W && h === this.H) return;
    if (this.touched && w === this.W) {
      const d = h - this.H; this.bounds(); this.roofed = false; this.roof();
      this.items.forEach((it) => { Body.translate(it.body, { x: 0, y: d }); it.free = null; Sleeping.set(it.body, false); });
      return this.wake();
    }
    this.build(false); this.wake();
  }

  toy(spec, x, y, angle, note) {
    const base = { friction: 0.6, frictionAir: 0.012, frictionStatic: 0.9, restitution: 0.18, density: 0.0016, sleepThreshold: 40, ...(spec.opts || {}) };
    let body, off = { x: 0, y: 0 };
    if (spec.shape === 'circle') body = Bodies.circle(x, y, spec.r, base);
    else if (spec.shape === 'verts') {
      const c = Vertices.centre(spec.verts);
      off = { x: c.x - spec.w / 2, y: c.y - spec.h / 2 };
      body = Bodies.fromVertices(x + off.x, y + off.y, [spec.verts], base);
    } else if (spec.shape === 'compound') {
      const x0 = x - spec.w / 2, y0 = y - spec.h / 2;
      const parts = spec.parts.map((poly) => {
        const v = poly.map((q) => ({ x: x0 + q.x, y: y0 + q.y })), c = Vertices.centre(v);
        return Bodies.fromVertices(c.x, c.y, [v], base);
      });
      for (const i of spec.passParts || []) parts[i].plugin.passThrough = true;
      body = Body.create({ ...base, parts });
      off = { x: body.position.x - x, y: body.position.y - y };
    } else body = Bodies.rectangle(x, y, spec.w, spec.h, { ...base, chamfer: { radius: spec.chamfer || 0 } });
    Body.setAngle(body, angle);
    body.plugin.tone = { f: note, kind: spec.shape };

    const el = document.createElement('div');
    el.className = 'toy';
    if (spec.front) el.style.zIndex = 1; // drawn over the others, so a ball shows inside the tunnel
    el.style.width = spec.w + 'px'; el.style.height = spec.h + 'px';
    const ox = spec.w / 2 + off.x, oy = spec.h / 2 + off.y;
    el.style.transformOrigin = `${ox}px ${oy}px`;
    el.innerHTML = `<svg viewBox="0 0 ${spec.w} ${spec.h}" xmlns="http://www.w3.org/2000/svg">${spec.svg}</svg>`;
    this.root.appendChild(el);
    const it = { body, el, ox, oy, live: false };
    el.addEventListener('pointerdown', (e) => it.live && this.startDrag(e, it));
    this.items.push(it);
    return it;
  }

  render() {
    for (const it of this.items) {
      const p = it.body.position;
      it.el.style.transform = `translate(${(p.x - it.ox).toFixed(2)}px, ${(p.y - it.oy).toFixed(2)}px) rotate(${it.body.angle.toFixed(4)}rad)`;
    }
  }

  local(e) { const r = this.root.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  startDrag(e, item) {
    if (active || (e.button !== undefined && e.button !== 0)) return;
    e.preventDefault();
    const p = this.local(e), b = item.body;
    this.items.forEach((it) => it.live && Sleeping.set(it.body, false));
    const constraint = Constraint.create({ pointA: p, bodyB: b, pointB: { x: p.x - b.position.x, y: p.y - b.position.y }, stiffness: 0.2, damping: 0.08, length: 0 });
    Composite.add(this.world, constraint);
    this.drag = { item, constraint, target: p, id: e.pointerId }; this.touched = true; active = this;
    item.el.setPointerCapture(e.pointerId);
    document.documentElement.classList.add('is-grabbing');
    this.wake();
  }
  moveDrag(e) {
    if (!this.drag || e.pointerId !== this.drag.id) return;
    this.drag.target = this.local(e);
    Sleeping.set(this.drag.item.body, false);
  }
  endDrag(e) {
    if (!this.drag || (e && e.pointerId !== undefined && e.pointerId !== this.drag.id)) return;
    Composite.remove(this.world, this.drag.constraint);
    this.drag = null; active = null;
    document.documentElement.classList.remove('is-grabbing');
  }

  // The pointer may go below the steps, the toy may not: aim at the surface under it, and never pull too hard
  pull() {
    if (!this.drag) return;
    const { constraint: k, target: t } = this.drag, b = k.bodyB, max = 60;
    const ax = b.position.x + k.pointB.x, ay = b.position.y + k.pointB.y;
    const x = Math.min(this.W - 2, Math.max(2, t.x)), y = Math.min(this.ground(x) - 2, t.y);
    const d = Math.hypot(x - ax, y - ay), f = d > max ? max / d : 1;
    k.pointA = { x: ax + (x - ax) * f, y: ay + (y - ay) * f };
  }

  // Whatever still ends up inside a step, the floor or a wall goes back to its last free spot
  keepOut() {
    for (const it of this.items) {
      if (!it.live) continue;
      const b = it.body, parts = b.parts.length > 1 ? b.parts.slice(1) : b.parts;
      let depth = 0;
      for (const s of this.statics) {
        if (s.isSensor || !M.Bounds.overlaps(s.bounds, b.bounds)) continue;
        for (const p of parts) { const hit = collides(p, s); if (hit && hit.depth > depth) depth = hit.depth; }
      }
      if (depth < 4) it.free = { x: b.position.x, y: b.position.y, a: b.angle };
      else if (depth > 14 && it.free) {
        Body.setPosition(b, it.free); Body.setAngle(b, it.free.a);
        Body.setVelocity(b, { x: 0, y: 0 }); Body.setAngularVelocity(b, 0);
      }
    }
  }

  // Cap speeds (no tunnelling through walls) and rescue escapees
  limit() {
    for (const { body: b, live } of this.items) {
      if (!live) continue;
      const v = b.velocity, sp = Math.hypot(v.x, v.y);
      if (sp > 38) Body.setVelocity(b, { x: (v.x / sp) * 38, y: (v.y / sp) * 38 });
      if (Math.abs(b.angularVelocity) > 0.4) Body.setAngularVelocity(b, Math.sign(b.angularVelocity) * 0.4);
      const p = b.position;
      if (p.x < -40 || p.x > this.W + 40 || p.y > this.H + 40 || (this.roofed && p.y < -40)) {
        Body.setPosition(b, { x: Math.min(Math.max(p.x, 80), this.W - 80), y: Math.min(this.H, Math.max(p.y, 0)) * 0.3 + 40 });
        Body.setVelocity(b, { x: 0, y: 0 });
      }
    }
  }

  hits(pairs) {
    if (this.muted) return;
    const now = performance.now();
    let played = 0;
    for (const p of pairs) {
      if (played >= 3) break;
      const a = p.bodyA.parent, b = p.bodyB.parent, n = p.collision.normal;
      const rv = Math.abs((a.velocity.x - b.velocity.x) * n.x + (a.velocity.y - b.velocity.y) * n.y);
      if (rv < 2.2) continue;
      const toy = (a.isStatic ? -1 : a.speed) >= (b.isStatic ? -1 : b.speed) ? a : b, other = toy === a ? b : a;
      if (!toy.plugin.tone || other.isSensor) continue;
      const force = Math.min(1, (rv - 2.2) / 14), isLogo = this.logo && other === this.logo;
      if (isLogo) this.wobble(force, toy.position.x < this.logo.position.x ? 1 : -1);
      if (now - (lastKnock.get(toy) || 0) < 90) continue;
      lastKnock.set(toy, now);
      knock(toy.plugin.tone, force, isLogo ? 'logo' : other.isStatic ? 'floor' : null);
      played++;
    }
  }
  wobble(force, dir) {
    if (reduceMotion || !this.brand.animate) return;
    const a = (1.5 + force * 5) * dir;
    if (this.anim) this.anim.cancel();
    this.anim = this.brand.animate([{ transform: 'none' }, { transform: `rotate(${a}deg)` }, { transform: `rotate(${-a * 0.55}deg)` }, { transform: `rotate(${a * 0.25}deg)` }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
  }

  wake() {
    if (this.running || !this.visible || document.hidden) return;
    this.running = true; this.last = 0; this.acc = 0;
    const frame = (t) => {
      if (!this.running) return;
      this.acc += Math.min(64, t - (this.last || t)); this.last = t;
      while (this.acc >= STEP) { Engine.update(this.engine, STEP); this.acc -= STEP; }
      this.render();
      if (!this.drag && this.items.every((it) => it.live && it.body.isSleeping)) { this.running = false; return; }
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
  stop() { this.running = false; cancelAnimationFrame(this.raf); }
}

let active = null;
window.addEventListener('pointermove', (e) => active && active.moveDrag(e), { passive: true });
for (const ev of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(ev, (e) => active && active.endDrag(e));

/* ---------- Start (once the fonts have set the hero's final layout) ---------- */
const layer = document.querySelector('.hero .play');
Promise.race([document.fonts ? document.fonts.ready : 0, new Promise((r) => setTimeout(r, 1200))]).then(() => layer && new Zone(layer));

/* ---------- Photo badges: pull them and they spring back ---------- */
document.querySelectorAll('.sticker').forEach((el) => {
  let x = 0, y = 0, vx = 0, vy = 0, from = null, raf = 0;
  const paint = () => { el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(x * 0.08).toFixed(2)}deg)`; };
  const spring = () => {
    vx = (vx - x * 0.09) * 0.86; vy = (vy - y * 0.09) * 0.86; x += vx; y += vy;
    if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.3) { x = y = vx = vy = 0; paint(); return; }
    paint(); raf = requestAnimationFrame(spring);
  };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); cancelAnimationFrame(raf); from = { x: e.clientX - x, y: e.clientY - y }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => { if (from) { x = e.clientX - from.x; y = e.clientY - from.y; paint(); } });
  const drop = () => { if (!from) return; from = null; if (reduceMotion) { x = y = 0; paint(); } else { knock({ f: 587, kind: 'circle' }, 0.4, null); spring(); } };
  el.addEventListener('pointerup', drop); el.addEventListener('pointercancel', drop);
});
