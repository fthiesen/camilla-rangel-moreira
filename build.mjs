// Static site builder (no dependencies): node build.mjs  ->  dist/
// Pages live in src/pages.mjs, shared header/footer in src/layout.mjs, pending details in config.json.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPages } from './src/pages.mjs';
import { shell } from './src/layout.mjs';
import { jsonld } from './src/schema.mjs';
import { plain } from './src/util.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const out = resolve(root, process.env.OUT_DIR || 'dist');
const cfg = JSON.parse(readFileSync(join(root, 'config.json'), 'utf8'));

const siteUrl = (process.env.SITE_URL ?? cfg.siteUrl ?? '').replace(/\/+$/, '');
const base = siteUrl ? new URL(siteUrl).pathname.replace(/\/+$/, '') : '';
const indexable = process.env.INDEXABLE ? process.env.INDEXABLE === 'true' : !!cfg.indexable;
const bookingUrl = (cfg.bookingUrl || '').trim();
const privacyFile = join(root, 'content/privacy-policy.html');
const privacyHtml = existsSync(privacyFile) ? readFileSync(privacyFile, 'utf8').trim() : '';
const faqItems = (cfg.faq || []).filter((f) => f.q && f.a && f.a.trim());

const ctx = {
  siteUrl, base, indexable,
  version: Date.now().toString(36),
  statsSiteId: cfg.statsSiteId || '',
  bookingUrl,
  // Until the booking platform is confirmed, booking buttons lead to the Let's Connect section of the home page.
  booking: bookingUrl || '/#lets-connect',
  bookingExternal: bookingUrl ? ' rel="noopener"' : '',
  contact: cfg.contact || {},
  faqItems, hasFaq: faqItems.length > 0,
  hasPrivacy: !!privacyHtml
};

// Root-relative links get the base path when the site lives in a sub-folder (e.g. GitHub Pages project site).
const rebase = (html) => !base ? html : html
  .replace(/(href|src|action)="\/(?!\/)/g, `$1="${base}/`)
  .replace(/(srcset="[^"]*")/g, (m) => m.replace(/(^srcset="|, )\/(?!\/)/g, `$1${base}/`));

// The last two words of a text always stay together, so no line ends up with a single word
const noOrphans = (html) => html.replace(/(\s[^\s<>]+)\s+([^\s<>]+\s*)(?=<\/(?:p|li|summary|h[1-4])>)/g, '$1&nbsp;$2');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true });
for (const f of ['favicon.ico']) if (existsSync(join(root, 'static', f))) cpSync(join(root, 'static', f), join(out, f));
writeFileSync(join(out, '.nojekyll'), '');

const pages = getPages({ privacyHtml });
const warn = [];
for (const page of pages) {
  if (siteUrl && !page.noindex) page.jsonld = jsonld(page, ctx);
  const html = noOrphans(rebase(shell(page, ctx, page.body(ctx))));
  const dest = join(out, page.file);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, html);
}

// robots.txt + sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const listed = pages.filter((p) => !p.noindex && p.sitemap !== false);
if (siteUrl && indexable) {
  writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map((p) => `  <url><loc>${siteUrl}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
} else {
  writeFileSync(join(out, 'robots.txt'), `# Pre-launch: not indexed yet. Set "indexable": true and "siteUrl" in config.json at launch.\nUser-agent: *\nDisallow: /\n`);
}

// Report what is still pending
if (!siteUrl) warn.push('siteUrl is empty: no canonical, og:url, og:image, JSON-LD or sitemap.');
if (!indexable) warn.push('indexable is false: all pages are noindex and robots.txt blocks crawlers.');
if (!cfg.statsSiteId) warn.push('statsSiteId is empty: no stats script.');
if (!bookingUrl) warn.push('bookingUrl is empty: "Book a Consultation" buttons lead to the home page Let\'s Connect section (/#lets-connect).');
const c = ctx.contact; const missing = ['email', 'phone', 'location', 'appointments', 'onlineBooking'].filter((k) => !c[k]);
if (missing.length) warn.push(`Contact details still missing: ${missing.join(', ')}.`);
if (faqItems.length < (cfg.faq || []).length) warn.push(`FAQ: ${faqItems.length}/${cfg.faq.length} answers approved; questions without answers are hidden${faqItems.length ? '' : ' (whole FAQ section and its footer link hidden)'}.`);
if (!privacyHtml) warn.push('content/privacy-policy.html is missing or empty: no Privacy Policy page or footer link.');
console.log(`Built ${pages.length} pages into ${out}${base ? ` (base path ${base})` : ''}`);
if (warn.length) console.log('Pending:\n - ' + warn.join('\n - '));
