/* Full-screen menu, heading reveals, and scroll drift. No dependencies. */
(() => {
  const root = document.documentElement;
  const btn = document.querySelector('.menu-toggle'), menu = document.getElementById('main-menu');
  const behind = document.querySelectorAll('main, .site-footer, .nav');
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.querySelector('.menu-word').textContent = open ? 'Close' : 'Menu';
    behind.forEach((el) => { el.inert = open; });
  };
  btn.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); btn.focus(); }
  });
  // Touch screens have no hover: the first tap on a shape with sub-pages opens them, the second follows the link
  let touch = false;
  menu.addEventListener('pointerdown', (e) => { touch = e.pointerType === 'touch'; });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => {
    const li = a.parentElement;
    if (touch && a.matches('.has-sub > .shape') && !li.classList.contains('is-open')) {
      e.preventDefault();
      menu.querySelectorAll('.is-open').forEach((o) => o.classList.remove('is-open'));
      return li.classList.add('is-open');
    }
    setMenu(false);
  }));

  // A plain # is a button still waiting for its link: it must not jump to the top
  document.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));

  /* ---------- Services: picking a name changes the panel ---------- */
  document.querySelectorAll('[data-pick]').forEach((wrap) => {
    const tabs = [...wrap.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      if (focus) tab.focus();
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        const id = t.getAttribute('aria-controls');
        document.getElementById(id).hidden = !on;
        wrap.querySelector(`[data-panel="${id}"]`).hidden = !on;
      });
    };
    // Stacked layout: the panel sits below the buttons, so a tap also brings it into view, clear of the fixed menu button
    const stacked = matchMedia('(max-width: 900px)');
    const reveal = () => {
      if (!stacked.matches) return;
      const seal = wrap.querySelector('.pick-ages:not([hidden])').getBoundingClientRect();
      const menu = document.querySelector('.menu-toggle').getBoundingClientRect();
      scrollTo({ top: scrollY + seal.top - menu.bottom - 12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => { select(tab); reveal(); });
      tab.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && select(tab));
      tab.addEventListener('keydown', (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
  });

  /* ---------- Areas of support: one open at a time, and the clicked name stays under the pointer ---------- */
  const areas = [...document.querySelectorAll('.word')];
  /* Names alternate around the middle: short ones stay near it and move slowly, long ones reach the sides and move more.
     Neighbours always share a stretch of the line, so the eye reads the same distance between all of them. */
  const spots = areas.map(() => ({ w: 0, move: 0 })), nudge = [0, 0.02, 0.03, -0.01];
  const place = () => {
    if (!areas.length || !matchMedia('(min-width: 901px)').matches) return;
    const box = areas[0].parentElement, W = box.clientWidth, side = box.getBoundingClientRect().left - 24;
    areas.forEach((w, i) => {
      const s = spots[i];
      if (!w.open) s.w = w.offsetWidth;
      // The first names are shorter: they start almost centred, otherwise they look further apart than the rest
      const lap = i < 5 ? Math.min(0.17, (s.w / W) * 0.42) : i < 6 ? 0.12 : 0.075;
      const edge = W * (0.5 + nudge[i % 4] + (i % 2 ? -lap : lap));
      const x = Math.max(0, Math.min(W - s.w, i % 2 ? edge : edge - s.w));
      const room = side + (i % 2 ? W - s.w - x : x); // how far it can go before touching the edge of the screen
      s.move = Math.min(W * (i < 6 ? 0.14 : 0.22) * (s.w / W) ** 2, 2 * room);
      w.style.setProperty('--x', x.toFixed(1) + 'px');
    });
  };
  place(); addEventListener('resize', place);
  if (document.fonts) document.fonts.ready.then(place);
  areas.forEach((w) => w.querySelector('summary').addEventListener('click', (e) => {
    e.preventDefault();
    const top = e.currentTarget.getBoundingClientRect().top, open = !w.open;
    areas.forEach((o) => { o.open = o === w && open; if (o.open) o.style.transform = ''; });
    place();
    scrollBy({ top: w.querySelector('summary').getBoundingClientRect().top - top, behavior: 'instant' });
  }));

  /* ---------- Headings rise word by word ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-seen'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((h) => {
      let n = 0;
      const split = (node) => [...node.childNodes].forEach((c) => {
        if (c.nodeType === 1) return split(c);
        if (c.nodeType !== 3) return;
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((w) => {
          if (!w.trim()) return w && f.append(' ');
          const o = document.createElement('span'), i = document.createElement('span');
          o.className = 'w'; i.textContent = w; i.style.transitionDelay = n++ * 55 + 'ms'; o.append(i); f.append(o);
        });
        c.replaceWith(f);
      });
      split(h); h.classList.add('is-split'); io.observe(h);
    });

    document.querySelectorAll('.how-steps').forEach((el) => { el.classList.add('is-waiting'); io.observe(el); });

    /* ---------- Scroll effects ----------
       Sections scroll normally, so nothing hides their content; only the heroes have an overlap effect;
       curves flatten as they rise; the big disc turns; the big words drift sideways. */
    const stack = [...document.querySelectorAll('main > section, .site-footer')];
    const curves = [...document.querySelectorAll('.curve')], turns = [...document.querySelectorAll('.disc > svg')];
    const life = document.querySelector('.arcs'), lifeTitle = document.querySelector('.intro h2'), wide = matchMedia('(min-width: 901px)');
    const mark = document.querySelector('.wordmark'), rings = document.querySelector('.rings');
    const pageHero = document.querySelector('.page-hero');
    // The facts band is already in place; its items drop in one after the other, left to right
    const facts = [...document.querySelectorAll('.facts li')];
    const drop = new IntersectionObserver((seen) => seen.forEach((s) => {
      if (s.isIntersecting) { s.target.classList.add('is-in'); drop.unobserve(s.target); }
    }), { threshold: 0.6 });
    facts.forEach((li, i) => { li.style.setProperty('--n', i); li.classList.add('is-waiting'); drop.observe(li); });
    mark.classList.add('is-waiting');
    let queued = false;
    const flow = () => {
      queued = false;
      const vh = innerHeight, y = scrollY;
      const tops = stack.map((el) => el.offsetTop);
      if (pageHero) {
        // Only the inner pages' hero lags behind while the next section comes over it; first its empty bottom gets covered
        const h = pageHero.offsetHeight, over = Math.min(vh, y + vh - h);
        const free = parseFloat(getComputedStyle(pageHero).paddingBottom) * 0.7, late = Math.max(0, over - vh * 0.5) * 0.6;
        const lag = over > 0 ? Math.min(Math.min(over * 0.4, free) + late, Math.max(0, over + h - vh)) : 0;
        pageHero.style.translate = lag ? `0 ${lag.toFixed(1)}px` : '';
      }
      curves.forEach((el) => {
        const t = Math.min(1, Math.max(0, (tops[stack.indexOf(el)] - y) / vh));
        el.style.setProperty('--curve', (0.25 + t * 0.75).toFixed(3));
      });
      turns.forEach((el, i) => { el.style.setProperty('--turn', ((el.getBoundingClientRect().top - vh / 2) * (i % 2 ? 0.05 : -0.05)).toFixed(2) + 'deg'); });
      if (life) {
        // The rainbow starts behind the heading and slides down to its place, clearing the text on the way
        const top = life.parentElement.offsetTop - y;
        const t = Math.min(1, Math.max(0, (vh * 0.5 - top) / (vh * 0.5))), ease = t * t * (3 - 2 * t);
        life.style.setProperty('--slide', ((ease - 1) * (life.parentElement.offsetHeight - life.clientHeight - lifeTitle.offsetTop)).toFixed(1) + 'px');
        life.style.setProperty('--names', Math.max(0, t * 4 - 3).toFixed(2));
      }
      if (rings) {
        // The line rainbow just drifts a little as the section goes by
        const r = rings.parentElement.getBoundingClientRect();
        rings.style.setProperty('--drift', (Math.min(1, Math.max(-1, (r.top + r.height / 2 - vh / 2) / vh)) * 70).toFixed(1) + 'px');
      }
      if (mark.getBoundingClientRect().top < vh * 0.85) mark.classList.add('is-in');
      areas.forEach((w, i) => {
        if (!wide.matches || w.open) { w.style.transform = ''; return; }
        const r = w.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const t = Math.max(-0.5, Math.min(0.5, (r.top + r.height / 2) / vh - 0.5));
        w.style.transform = `translateX(${(t * (i % 2 ? -1 : 1) * spots[i].move).toFixed(1)}px)`;
      });
      root.classList.toggle('is-past', y > vh * 0.5);
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(flow); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); flow();
  } else {
    const past = () => root.classList.toggle('is-past', scrollY > innerHeight * 0.5);
    addEventListener('scroll', past, { passive: true }); past();
  }

  // The seal's own script sends the link to the same tab; keep it opening in a new one
  const pt = document.querySelector('.pt-seal');
  if (pt) pt.addEventListener('click', () => { pt.target = '_blank'; }, true);
})();
