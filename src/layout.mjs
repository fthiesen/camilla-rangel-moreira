// Shared page shell: <head>, header with submenus, footer.
import { esc, attr } from './util.mjs';
import { starPath, flower, flat } from './flat.mjs';


// Full-screen menu: each link lives inside an outline of one of the toys
const OUTLINES = {
  cube: '<rect x="3" y="3" width="234" height="234" rx="30"/>',
  ball: '<circle cx="120" cy="120" r="117"/>',
  arch: '<path d="M3 237 V120 A117 117 0 0 1 237 120 V237 Z"/>',
  rainbow: '<path d="M-22 200 A142 160 0 0 1 262 200 Z"/>',
  peg: '<rect x="28" y="3" width="184" height="234" rx="60"/>'
};
const NAV = [
  { label: 'Home', href: '/', shape: 'cube' },
  { label: 'About Me', href: '/about-me/', shape: 'ball' },
  { label: 'Services', href: '/#services', shape: 'arch',
    sub: [['Play Therapy', '/services/play-therapy/'], ['Children', '/services/children/'], ['Preteens &amp; Teens', '/services/preteens-teens/'],
      ['Young Adults &amp; Adults', '/services/young-adults-adults/'], ['Parent Consultation &amp; Guidance', '/services/parent-consultation/']] },
  { label: 'My Approach', href: '/my-approach/', shape: 'rainbow' },
  // Future articles and other resources are added to this list.
  { label: 'Resources', href: '/crisis-resources/', shape: 'peg', sub: [['Crisis Resources', '/crisis-resources/']] }
];

export function header(page, ctx) {
  const cur = (href) => (href === page.path ? ' aria-current="page"' : '');
  return `<header class="nav">
      <a class="brand" href="/" aria-label="Camilla Rangel Moreira, home">
        <span class="brand-name"><span>Camilla</span><span>Rangel</span><span>Moreira</span></span>
      </a>
      <a class="nav-cta" href="${attr(ctx.booking)}"${ctx.bookingExternal}>Book a Consultation</a>
    </header>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-menu">
      <span class="menu-word">Menu</span><span class="menu-track" aria-hidden="true"><i></i></span>
    </button>
    <nav class="menu" id="main-menu" aria-label="Main">
      <ul class="menu-shapes">
        ${NAV.map((n, i) => `<li class="m-${i}${n.sub?.length > 1 ? ' has-sub' : ''}"><a class="shape" href="${n.href}"${cur(n.href)}><svg viewBox="0 0 240 240" aria-hidden="true">${OUTLINES[n.shape]}</svg><span>${n.label}</span></a>${n.sub?.length > 1 ? `<ul>${n.sub.map(([a, h]) => `<li><a href="${h}"${cur(h)}>${a}</a></li>`).join('')}</ul>` : ''}</li>`).join('\n        ')}
        <li class="m-book"><a class="shape" href="${attr(ctx.booking)}"${ctx.bookingExternal}><svg viewBox="0 0 200 200" aria-hidden="true"><path d="${starPath()}"/></svg><span>Book a<br>Consultation</span></a></li>
      </ul>
    </nav>`;
}

export function footer(page, ctx) {
  const tel = (n, label) => `<a href="tel:${n}">${label}</a>`;
  const helpful = [
    ctx.hasFaq ? `<li><a href="/#faq"><span data-text="Frequently Asked Questions">Frequently Asked Questions</span></a></li>` : '',
    `<li><a href="/crisis-resources/"><span data-text="Crisis Resources">Crisis Resources</span></a></li>`,
    ctx.hasPrivacy ? `<li><a href="/privacy-policy/"><span data-text="Privacy Policy">Privacy Policy</span></a></li>` : '',
    `<li><a href="${attr(ctx.booking)}"${ctx.bookingExternal}><span data-text="Book a Consultation">Book a Consultation</span></a></li>`
  ].filter(Boolean).join('\n            ');

  return `<footer class="site-footer">
    <div class="footer-card">
    <div class="footer-inner">
      <div class="footer-brand">
        <span class="brand-name"><span>Camilla</span><span>Rangel</span><span>Moreira</span></span>
        ${flower('footer-star')}
        <p class="footer-name">Play Therapy and individualized psychotherapy for children, teens, and adults, in a space to feel heard, understood, and accepted.</p>
      </div>
      <nav class="footer-col" aria-labelledby="f-explore">
        <h2 class="footer-h" id="f-explore">Explore</h2>
        <ul>
          <li><a href="/"><span data-text="Home">Home</span></a></li>
          <li><a href="/about-me/"><span data-text="About Me">About Me</span></a></li>
          <li><a href="/#services"><span data-text="Services">Services</span></a></li>
          <li><a href="/my-approach/"><span data-text="My Approach">My Approach</span></a></li>
        </ul>
      </nav>
      <nav class="footer-col" aria-labelledby="f-helpful">
        <h2 class="footer-h" id="f-helpful">Helpful Links</h2>
        <ul>
            ${helpful}
        </ul>
        <!-- Official Psychology Today seal: their script draws it on the link right before it -->
        <a href="https://www.psychologytoday.com/ca/therapists/camilla-rangel-moreira-mississauga-on/1888169" class="sx-verified-seal pt-seal" target="_blank" rel="noopener" aria-label="Camilla Rangel Moreira, verified by Psychology Today (opens in a new tab)">Psychology Today</a>
        <script src="https://member.psychologytoday.com/verified-seal.js" data-badge="13" data-id="1888169" data-code="aHR0cHM6Ly93d3cucHN5Y2hvbG9neXRvZGF5LmNvbS9hcGkvdmVyaWZpZWQtc2VhbC9zZWFscy9bQkFER0VdL3Byb2ZpbGUvW1BST0ZJTEVfSURdP2NhbGxiYWNrPXN4Y2FsbGJhY2s=" defer></script>
      </nav>
      <div class="footer-col footer-emergency">
        <h2 class="footer-h">Emergency Notice</h2>
        <p>If you are in immediate danger, call ${tel('911', '911')}. For suicide crisis support, <a href="tel:988">call</a> or <a href="sms:988">text</a> ${tel('988', '9-8-8')}, available 24/7.</p>
        <a class="footer-crisis" href="/crisis-resources/">Crisis Resources</a>
      </div>
    </div>
    </div>
    <p class="wordmark" aria-hidden="true">${['Camilla', 'Rangel', 'Moreira'].map((w, k) => `<span class="wm">${[...w].map((c, i) => `<i style="--n:${k * 7 + i}">${c}</i>`).join('')}</span>`).join(' ')}</p>
    <div class="footer-bottom">
      <p>© 2026 Camilla Rangel Moreira. All rights reserved.</p>
      <p>Website by <a href="https://unity42.ca" target="_blank" rel="noopener">Unity42</a></p>
    </div>
  </footer>`;
}

export function head(page, ctx) {
  const { siteUrl } = ctx;
  const url = siteUrl ? siteUrl + page.path : '';
  const og = page.ogImage || 'home';
  const ogImg = siteUrl ? `${siteUrl}/assets/og/${og}.jpg` : '';
  const robots = page.noindex || !ctx.indexable ? 'noindex' : 'max-image-preview:large';
  const lines = [
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<script>document.documentElement.classList.add('js')</script>`,
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${attr(page.description)}">`,
    `<meta name="robots" content="${robots}">`,
    url && !page.noindex ? `<link rel="canonical" href="${attr(url)}">` : '',
    `<meta name="theme-color" content="#0F4650">`,
    `<link rel="icon" href="/favicon.ico" sizes="32x32">`,
    `<link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32.png">`,
    `<link rel="icon" type="image/png" sizes="192x192" href="/assets/icons/favicon-192.png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="/assets/icons/apple-touch-icon.png">`,
    `<link rel="preload" href="/assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>`,
    `<link rel="preload" href="/assets/fonts/GeneralSans-Variable.woff2" as="font" type="font/woff2" crossorigin>`,
    `<link rel="stylesheet" href="/assets/css/style.css?v=${ctx.version}">`,
    // Open Graph / Twitter
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Camilla Rangel Moreira">`,
    `<meta property="og:locale" content="en_CA">`,
    url ? `<meta property="og:url" content="${attr(url)}">` : '',
    `<meta property="og:title" content="${attr(page.ogTitle || page.title)}">`,
    `<meta property="og:description" content="${attr(page.description)}">`,
    ogImg ? `<meta property="og:image" content="${attr(ogImg)}">` : '',
    ogImg ? `<meta property="og:image:width" content="1200">` : '',
    ogImg ? `<meta property="og:image:height" content="630">` : '',
    ogImg ? `<meta property="og:image:alt" content="${attr(page.ogAlt || 'Camilla Rangel Moreira, Registered Psychotherapist')}">` : '',
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${attr(page.ogTitle || page.title)}">`,
    `<meta name="twitter:description" content="${attr(page.description)}">`,
    ogImg ? `<meta name="twitter:image" content="${attr(ogImg)}">` : '',
    ctx.statsSiteId ? `<script defer src="https://js.unity42.ca/js/main.js" data-site="${attr(ctx.statsSiteId)}"></script>` : '',
    page.jsonld ? `<script type="application/ld+json">${JSON.stringify(page.jsonld)}</script>` : ''
  ];
  return lines.filter(Boolean).join('\n  ');
}

export function shell(page, ctx, body) {
  return `<!doctype html>
<html lang="en-CA">
<head>
  ${head(page, ctx)}
</head>
<body class="${page.bodyClass || ''}">
  <a class="skip-link" href="#main">Skip to main content</a>
  ${header(page, ctx)}
  <main id="main">
  ${body}
  </main>
  ${footer(page, ctx)}
  ${page.toys ? `<script src="/assets/js/matter.min.js?v=${ctx.version}" defer></script>
  <script type="module" src="/assets/js/play.mjs?v=${ctx.version}"></script>` : ''}
  <script src="/assets/js/site.js?v=${ctx.version}" defer></script>
</body>
</html>
`;
}
