/* Navigation (mobile menu, submenus) and the contact form. No dependencies. */
(() => {
  const nav = document.querySelector('.nav');
  const menuBtn = nav && nav.querySelector('.menu-toggle');
  const subs = nav ? [...nav.querySelectorAll('.has-sub')] : [];

  const setSub = (li, open) => {
    li.classList.toggle('is-open', open);
    li.querySelector('.sub-toggle').setAttribute('aria-expanded', String(open));
  };
  const closeSubs = (except) => subs.forEach((li) => li !== except && setSub(li, false));
  const setMenu = (open) => {
    if (!menuBtn) return;
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    if (!open) closeSubs();
  };

  subs.forEach((li) => {
    const btn = li.querySelector('.sub-toggle');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !li.classList.contains('is-open');
      closeSubs(li);
      setSub(li, open);
    });
    // Leaving a desktop submenu with the keyboard closes it
    li.addEventListener('focusout', (e) => {
      if (!li.contains(e.relatedTarget) && !nav.classList.contains('is-open')) setSub(li, false);
    });
  });
  if (menuBtn) menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!nav.classList.contains('is-open')); });

  document.addEventListener('click', (e) => {
    if (!nav || nav.contains(e.target)) return;
    closeSubs();
    setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav) return;
    const openSub = subs.find((li) => li.classList.contains('is-open'));
    if (openSub) { setSub(openSub, false); openSub.querySelector('.sub-toggle').focus(); return; }
    if (nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });
  // Same-page anchor links (e.g. /#services from the home page) close the mobile menu
  nav && nav.querySelectorAll('a[href*="#"]').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Contact form ---------- */
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  const started = Date.now();
  const status = form.querySelector('.form-status');
  const submit = form.querySelector('[type="submit"]');
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const checks = {
    name: (v) => (v.trim() ? '' : 'Please enter your name.'),
    email: (v) => (!v.trim() ? 'Please enter your email.' : emailRe.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    phone: (v) => (!v.trim() || /^[\d\s()+.\-]{7,}$/.test(v.trim()) ? '' : 'Please enter a valid phone number.'),
    message: (v) => (v.trim() ? '' : 'Please enter a message.')
  };
  const showError = (input, msg) => {
    const err = document.getElementById(input.getAttribute('aria-describedby'));
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) { err.textContent = msg; err.hidden = !msg; }
  };
  const validate = (input) => {
    const fn = checks[input.name];
    if (!fn) return true;
    const msg = fn(input.value);
    showError(input, msg);
    return !msg;
  };
  Object.keys(checks).forEach((n) => {
    const input = form.elements[n];
    input.addEventListener('blur', () => input.value && validate(input));
    input.addEventListener('input', () => input.getAttribute('aria-invalid') === 'true' && validate(input));
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'form-status'; status.textContent = '';
    const inputs = Object.keys(checks).map((n) => form.elements[n]);
    const bad = inputs.filter((i) => !validate(i));
    if (bad.length) { bad[0].focus(); return; }
    // Spam: honeypot filled, or sent faster than a person could type
    if (form.elements._gotcha.value || Date.now() - started < 3000) {
      status.className = 'form-status is-ok';
      status.textContent = 'Thank you. Your message has been sent.';
      form.reset();
      return;
    }
    submit.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.className = 'form-status is-ok';
      status.textContent = 'Thank you. Your message has been sent.';
    } catch (err) {
      status.className = 'form-status is-error';
      status.textContent = 'Sorry, your message could not be sent. Please try again later.';
    } finally {
      submit.disabled = false;
    }
  });
})();
