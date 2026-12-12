// Shared page shell: <head>, header with submenus, footer.
import { esc, attr } from './util.mjs';

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'About Me', href: '/about-me/' },
  {
    label: 'Services', href: '/#services', id: 'services',
    children: [
      { label: 'Play Therapy', href: '/services/play-therapy/' },
      { label: 'Children', href: '/services/children/' },
      { label: 'Preteens &amp; Teens', href: '/services/preteens-teens/' },
      { label: 'Young Adults &amp; Adults', href: '/services/young-adults-adults/' },
      { label: 'Parent Consultation &amp; Guidance', href: '/services/parent-consultation/' }
    ]
  },
  { label: 'My Approach', href: '/my-approach/' },
  {
    label: 'Resources', href: '/crisis-resources/', id: 'resources',
    // Future articles and other resources are added to this list.
    children: [
      { label: 'Crisis Resources', href: '/crisis-resources/' }
    ]
  },
  { label: 'Contact', href: '/contact/' }
];

export function header(page, ctx) {
  const cur = (href) => (href === page.path ? ' aria-current="page"' : '');
  const inSection = (item) => item.children && item.children.some((c) => c.href === page.path);
  const items = NAV.map((item) => {
    if (!item.children) return `<li><a href="${item.href}"${cur(item.href)}>${item.label}</a></li>`;
    const sub = item.children.map((c) => `<li><a href="${c.href}"${cur(c.href)}>${c.label}</a></li>`).join('');
    return `<li class="has-sub${inSection(item) ? ' is-section' : ''}">
          <a href="${item.href}"${item.href === page.path ? ' aria-current="page"' : ''}>${item.label}</a>
          <button class="sub-toggle" type="button" aria-expanded="false" aria-controls="sub-${item.id}"><span class="visually-hidden">${item.label} submenu</span><svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <ul class="submenu" id="sub-${item.id}">${sub}</ul>
        </li>`;
  }).join('\n        ');

  return `<header class="nav">
      <a class="brand" href="/" aria-label="Camilla Rangel Moreira, home">
        <span class="brand-name"><span>Camilla</span><span>Rangel</span><span>Moreira</span></span>
      </a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-menu">
        <span class="menu-toggle-bars" aria-hidden="true"></span><span class="visually-hidden">Menu</span>
      </button>
      <nav class="main-nav" id="main-menu" aria-label="Main">
        <ul class="nav-list">
        ${items}
        </ul>
        <a class="btn btn-small nav-cta" href="${attr(ctx.booking)}"${ctx.bookingExternal}>Book a Consultation</a>
      </nav>
    </header>`;
}

export function footer(page, ctx) {
  const tel = (n, label) => `<a href="tel:${n}">${label}</a>`;
  const helpful = [
    ctx.hasFaq ? `<li><a href="/#faq">Frequently Asked Questions</a></li>` : '',
    `<li><a href="/crisis-resources/">Crisis Resources</a></li>`,
    ctx.hasPrivacy ? `<li><a href="/privacy-policy/">Privacy Policy</a></li>` : '',
    `<li><a href="${attr(ctx.booking)}"${ctx.bookingExternal}>Book a Consultation</a></li>`
  ].filter(Boolean).join('\n            ');

  return `<footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <span class="brand-name"><span>Camilla</span><span>Rangel</span><span>Moreira</span></span>
        <p class="footer-name">Camilla Rangel Moreira<br>Registered Psychotherapist</p>
      </div>
      <nav class="footer-col" aria-labelledby="f-explore">
        <h2 class="footer-h" id="f-explore">Explore</h2>
        <ul>
          <li><a href="/">Home</a></li>
          <li><a href="/about-me/">About Me</a></li>
          <li><a href="/#services">Services</a></li>
          <li><a href="/my-approach/">My Approach</a></li>
          <li><a href="/contact/">Contact</a></li>
        </ul>
      </nav>
      <nav class="footer-col" aria-labelledby="f-helpful">
        <h2 class="footer-h" id="f-helpful">Helpful Links</h2>
        <ul>
            ${helpful}
        </ul>
      </nav>
      <div class="footer-col footer-emergency">
        <h2 class="footer-h">Emergency Notice</h2>
        <p>If you are in immediate danger, call ${tel('911', '911')}. For suicide crisis support, <a href="tel:988">call</a> or <a href="sms:988">text</a> ${tel('988', '9-8-8')}, available 24/7.</p>
        <a class="footer-crisis" href="/crisis-resources/">Crisis Resources</a>
      </div>
    </div>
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
    `<meta name="theme-color" content="#F0E6D8">`,
    `<link rel="icon" href="/favicon.ico" sizes="32x32">`,
    `<link rel="icon" type="image/png" sizes="32x32" href="/assets/icons/favicon-32.png">`,
    `<link rel="icon" type="image/png" sizes="192x192" href="/assets/icons/favicon-192.png">`,
    `<link rel="apple-touch-icon" sizes="180x180" href="/assets/icons/apple-touch-icon.png">`,
    `<link rel="preload" href="/assets/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>`,
    `<link rel="preload" href="/assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>`,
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
  ${(page.scripts || []).map((s) => `<script src="${s}?v=${ctx.version}" defer></script>`).join('\n  ')}
  <script src="/assets/js/site.js?v=${ctx.version}" defer></script>
</body>
</html>
`;
}
