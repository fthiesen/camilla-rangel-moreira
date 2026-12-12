// JSON-LD (@graph) per page. Only facts that appear on the site; no prices, no address until confirmed.
import { plain } from './util.mjs';

export function jsonld(page, ctx) {
  const S = ctx.siteUrl;
  const ids = { site: `${S}/#website`, biz: `${S}/#practice`, person: `${S}/#camilla` };
  const url = S + page.path;

  const website = { '@type': 'WebSite', '@id': ids.site, url: `${S}/`, name: 'Camilla Rangel Moreira', inLanguage: 'en-CA', publisher: { '@id': ids.biz } };
  const person = {
    '@type': 'Person', '@id': ids.person, name: 'Camilla Rangel Moreira', honorificSuffix: 'M.Psy., RP',
    jobTitle: 'Registered Psychotherapist', url: `${S}/about-me/`,
    image: `${S}/assets/img/camilla-about-1024.webp`, worksFor: { '@id': ids.biz },
    knowsLanguage: ['en', 'pt', 'es'],
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Adler Graduate Professional School' }
  };
  const biz = {
    '@type': 'ProfessionalService', '@id': ids.biz, name: 'Camilla Rangel Moreira, Registered Psychotherapist',
    url: `${S}/`, logo: `${S}/assets/icons/logo.png`, image: `${S}/assets/og/home.jpg`,
    founder: { '@id': ids.person }, employee: { '@id': ids.person },
    knowsAbout: ['Play Therapy', 'Psychotherapy', 'Cognitive Behavioural Therapy (CBT)', 'Acceptance and Commitment Therapy (ACT)', 'Attachment-focused therapy', 'Parent consultation']
  };
  const c = ctx.contact || {};
  if (c.email) biz.email = c.email;
  if (c.phone) biz.telephone = c.phone;

  const webpage = {
    '@type': page.schema === 'about' ? 'ProfilePage' : page.schema === 'contact' ? 'ContactPage' : 'WebPage',
    '@id': `${url}#webpage`, url, name: plain(page.title), description: page.description,
    isPartOf: { '@id': ids.site }, inLanguage: 'en-CA'
  };
  if (page.schema === 'about') webpage.mainEntity = { '@id': ids.person };
  if (page.schema === 'home') webpage.about = { '@id': ids.biz };

  const graph = [website, biz, person, webpage];

  if (page.crumbs) {
    const items = [['Home', '/'], ...page.crumbs].filter((c, i, a) => a.findIndex((x) => x[1] === c[1] && x[0] === c[0]) === i);
    graph.push({
      '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
      itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name: plain(name), item: S + path }))
    });
    webpage.breadcrumb = { '@id': `${url}#breadcrumb` };
  }
  if (page.schema === 'service') {
    const svc = { '@type': 'Service', '@id': `${url}#service`, name: page.serviceName, serviceType: page.serviceName, url, description: page.description, provider: { '@id': ids.biz } };
    if (page.audience) svc.audience = { '@type': 'Audience', audienceType: page.audience };
    graph.push(svc);
    webpage.mainEntity = { '@id': `${url}#service` };
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
