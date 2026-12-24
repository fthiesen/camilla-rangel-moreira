// Page content. All public copy comes verbatim from the approved brief (LOCKED).
// Pending items (booking, FAQ answers, privacy policy) come from config.json
// and are left out of the page while empty.
import { attr, esc } from './util.mjs';
import { F, flat, seal, scallopPath } from './flat.mjs';

/* ---------- Small building blocks ---------- */
const arrow = `<span class="arr" aria-hidden="true">→</span>`;
const linkArrow = (href, label, cls = 'link-arrow') => `<a class="${cls}" href="${href}">${label} ${arrow}</a>`;
const book = (ctx, label = 'Book a Consultation', cls = 'btn') =>
  `<a class="${cls}" href="${attr(ctx.booking)}"${ctx.bookingExternal}>${label}</a>`;
// The home page's own button has nowhere to go until bookingUrl is set: a plain # that does nothing (see site.js)
const homeBook = (ctx, label) => ctx.bookingUrl ? book(ctx, label, 'btn btn-big') : `<a class="btn btn-big" href="#">${label}</a>`;
const ages = (t) => `<p class="ages">${t}</p>`;
const agesSeal = (t) => `<p class="ages-seal">${seal(t.replace('Ages ', 'Ages<br>'))}</p>`;

// Flat toy shapes used as icons
const SHAPES = {
  ball: flat.ball(F.ochre), cube: flat.cube(F.terracotta), tri: flat.tri(F.sage),
  arch: flat.arch(F.blue), ring: flat.ring(F.blush), plank: flat.rainbow(F.terracotta, F.cream, F.ochre)
};
const shapeOrder = ['ball', 'cube', 'tri', 'arch', 'ring', 'plank'];

/* ---------- Shared sections ---------- */
const POWER_ITEMS = [
  ['Emotional Regulation', 'Recognizing emotions, understanding emotional responses, and learning ways to manage intense feelings.'],
  ['Communication', 'Expressing thoughts, feelings, and experiences beyond words.'],
  ['Connection', 'Building trust, emotional safety, and meaningful relationships.'],
  ['Exploration', 'Making sense of experiences and discovering new possibilities.'],
  ['Self-Discovery', 'Developing self-awareness, confidence, and a sense of identity.'],
  ['Emotional Growth', 'Developing coping skills, resilience, and emotional understanding.']
];
const powerOfPlay = (id) => `
    <section class="section s-dark" aria-labelledby="${id}">
      <div class="wrap">
        <div class="section-head">
          <h2 id="${id}">The Power of Play</h2>
          <p class="section-lead">Within a therapeutic relationship, play creates opportunities for children to develop emotional, social, and personal skills in ways that are meaningful to them.</p>
        </div>
        <ul class="power-grid">
          ${POWER_ITEMS.map(([t, d], i) => `<li class="power-item">${SHAPES[shapeOrder[i]]}<h3>${t}</h3><p>${d}</p></li>`).join('\n          ')}
        </ul>
      </div>
    </section>`;

const letsConnect = (ctx, id, heading, text, label = 'Book a Consultation') => `
    <section id="lets-connect" class="section s-sand connect curve" aria-labelledby="${id}">
      <div class="wrap connect-inner">
        <p class="eyebrow">Let's Connect</p>
        ${heading ? `<h2 id="${id}"${heading.length > 70 ? ' class="is-long"' : ''} data-reveal>${heading}</h2>` : `<h2 id="${id}" class="visually-hidden">Let's Connect</h2>`}
        ${text ? `<p class="connect-text">${text}</p>` : ''}
        <div class="actions">${label === 'Book an Initial Consultation' ? homeBook(ctx, label) : book(ctx, label, 'btn btn-big')}</div>
      </div>
    </section>`;

// Inner pages open on petrol with small flat toys scattered down both sides, behind the text (calm: none)
const SCATTERS = [
  [flat.arch(F.sage), flat.ball(F.terracotta), flat.cube(F.blush), flat.rainbow(F.ochre, F.cream, F.terracotta), flat.peg(F.blue), flat.tri(F.ochre)],
  [flat.rainbow(F.ochre, F.cream, F.terracotta), flat.cube(F.blue), flat.ring(F.blush), flat.peg(F.terracotta), flat.ball(F.ochre), flat.arch(F.sage)],
  [flat.ring(F.ochre), flat.tri(F.sage), flat.peg(F.terracotta), flat.arch(F.blue), flat.cube(F.blush), flat.rainbow(F.terracotta, F.cream, F.ochre)]
];
let scatter = 0;
const pageHero = ({ eyebrow, h1, agesText, lead, paras = [], id = 'page-title', cls = '', calm = false }) => `
    <section class="page-hero ${calm ? 'is-calm' : ''} ${cls}" aria-labelledby="${id}">
      <div class="wrap page-hero-inner">
        ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
        <h1 id="${id}" data-reveal>${h1}</h1>
        ${agesText ? agesSeal(agesText) : ''}
        ${lead ? `<p class="hero-lead">${lead}</p>` : ''}
        ${paras.length ? `<div class="prose${paras.length > 2 ? ' hero-cols has-lead' : calm ? ' hero-cols' : ''}">${paras.map((p) => `<p>${p}</p>`).join('\n        ')}</div>` : ''}
      </div>
      ${calm ? '' : `<div class="scatter" aria-hidden="true">${SCATTERS[scatter++ % 3].map((t) => `<span>${t}</span>`).join('')}</div>`}
    </section>`;

const sectionHead = (id, { eyebrow, h2, lead }) => `
        <div class="section-head">
          ${eyebrow ? `<p class="eyebrow">${eyebrow}</p>` : ''}
          <h2 id="${id}">${h2}</h2>
          ${lead ? `<p class="section-lead">${lead}</p>` : ''}
        </div>`;

const PARENTS_HOME = [
  'Parents and caregivers play an important role in a child\'s emotional development.',
  'Through parent consultation and guidance, I help families better understand their child\'s emotional needs, behavioural patterns, and developmental experiences.',
  'Together, we explore practical strategies to support emotional regulation, communication, and parent-child relationships while respecting the child\'s individual therapeutic process and confidentiality.'
];
const PARENTS_BEYOND = [
  'Parents and caregivers are an important part of a child\'s everyday emotional experiences.',
  'Through parent consultation, I provide guidance and practical strategies to help parents understand their child\'s emotional responses, navigate frustration and challenging behaviours, and support emotional development outside of therapy.',
  'This allows the skills explored during sessions to be reinforced through everyday interactions at home.'
];
const APPROACH_PARAS = [
  'No two individuals experience the world in exactly the same way, and therapy should reflect that.',
  'My approach is warm, creative, collaborative, and individualized. I take time to understand each person\'s emotional experiences, developmental needs, strengths, relationships, and ways of communicating.',
  'I integrate Cognitive Behavioural Therapy (CBT), Play Therapy interventions, attachment-focused approaches, and Acceptance and Commitment Therapy (ACT) principles, adapting the therapeutic process to each individual\'s needs.',
  'Depending on the person, therapy may involve conversation, imaginative play, storytelling, games, visual materials, creative expression, or structured therapeutic activities.',
  'Rather than expecting individuals to adapt to a particular therapeutic method, I adapt my approach to the person in front of me.'
];
// One small toy per paragraph, like a bullet; the opening line has none
const APPROACH_TOYS = ['', flat.ball(F.ochre), flat.cube(F.terracotta), flat.ring(F.blue), flat.tri(F.sage)];
const QUAL_TOYS = [flat.cube(F.ochre), flat.ball(F.terracotta), flat.tri(F.sage), flat.ring(F.blue), flat.arch(F.blush), flat.ball(F.ochre)];
const prose = (paras) => `<div class="prose">${paras.map((p) => `<p>${p}</p>`).join('\n          ')}</div>`;

const portrait = (name, w, h, alt, sizes, eager = false) => `<img src="/assets/img/${name}-560.webp" srcset="/assets/img/${name}-560.webp 560w, /assets/img/${name}-${w}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}" alt="${attr(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async">`;

/* ---------- Areas of support (homepage only, informational, no links) ---------- */
const AREAS = [
  ['Emotional Regulation', 'Understanding emotional triggers, recognizing physical and emotional responses, managing frustration, and developing strategies to navigate intense feelings and everyday challenges.'],
  ['Anxiety, Fears &amp; Phobias', 'Working with excessive worries, social anxiety, separation anxiety, specific fears, performance anxiety, and generalized anxiety that may interfere with everyday life.'],
  ['Autism &amp; Neurodiversity', 'Supporting emotional well-being, self-understanding, sensory needs, cognitive flexibility, and social experiences while respecting each individual\'s unique way of experiencing the world.'],
  ['ADHD', 'Addressing the emotional and social challenges associated with ADHD, including impulsivity, frustration, difficulties with attention, organization, and self-confidence.'],
  ['Anger &amp; Frustration', 'Understanding the feelings and experiences behind anger, recognizing early signs of frustration, and developing healthier ways to express anger and respond to challenging situations.'],
  ['Depression &amp; Low Mood', 'Exploring persistent sadness, irritability, loss of motivation, emotional withdrawal, and feelings of hopelessness while developing healthier ways to cope.'],
  ['Social Skills &amp; Relationships', 'Developing interpersonal awareness, communication, social problem-solving, healthy boundaries, and confidence in navigating friendships and relationships.'],
  ['Life Transitions &amp; Family Changes', 'Adjusting to new environments, parental separation, changes in family structure, relocation, school transitions, and other significant life events.'],
  ['Self-Esteem &amp; <span>Self-Confidence</span>', 'Exploring self-perception, negative self-talk, perfectionism, personal strengths, and the development of a healthier relationship with oneself.'],
  ['Trauma &amp; Adverse Experiences', 'Supporting individuals as they make sense of distressing experiences and their emotional impact, with attention to safety, trust, and individual readiness.'],
  ['Grief &amp; Loss', 'Providing space to understand and express the complex emotions associated with bereavement, loss, and changes in important relationships.'],
  ['Behavioural Challenges', 'Exploring the emotions, thoughts, and needs underlying behaviours such as anger, impulsive reactions, avoidance, conflict, and difficulty tolerating frustration.'],
  ['Giftedness &amp; Learning Differences', 'Addressing emotional intensity, academic frustration, perfectionism, self-esteem, and the social experiences associated with giftedness and different learning profiles.'],
  ['Attachment &amp; Family Relationships', 'Exploring emotional security, trust, relationship patterns, and parent-child interactions to support healthier and more meaningful connections.'],
  ['School &amp; Academic Challenges', 'Support for school-related anxiety, academic pressure, difficulties with peers, school avoidance, and the emotional impact of learning challenges.'],
  ['Chronic Pain &amp; Emotional Well-Being', 'Exploring the emotional impact of persistent pain and developing psychological coping strategies to navigate its effects on everyday life.']
];
const nn = (i) => String(i + 1).padStart(2, '0');

const SERVICES = [
  { t: 'Children', a: 'Ages 6–8', s: 'Play as a language', d: 'Expression through toys, imaginative play, storytelling, and creative exploration.', href: '/services/children/', shape: 'ball', scene: 'children' },
  { t: 'Preteens &amp; Teens', a: 'Ages 9–17', s: 'Finding your own voice', d: 'A flexible approach combining conversation, games, art, visual activities, and reflection to explore emotions, identity, relationships, and the challenges of growing up.', href: '/services/preteens-teens/', shape: 'tri', scene: 'teens' },
  { t: 'Young Adults &amp; Adults', a: 'Ages 18+', s: 'Understanding yourself', d: 'A collaborative therapeutic space to explore emotions, relationships, personal challenges, and life transitions while developing self-awareness and meaningful coping strategies.', href: '/services/young-adults-adults/', shape: 'arch', scene: 'adults' }
];

/* ======================================================================
   HOMEPAGE
   ====================================================================== */
const FACTS = [
  ['Credentials', 'M.Psy., RP · Registered Psychotherapist (Ontario)'],
  ['Approach', 'Play Therapy · CBT · ACT&nbsp;·&nbsp;Attachment-focused'],
  ['Ages', 'Children, teens &amp; adults'],
  ['Languages', 'English · Português · Español']
];
const factItem = ([k, v]) => `<li><span class="fact-k">${k}</span><span class="fact-v">${v.replaceAll(' · ', '&nbsp;· ')}</span></li>`;

// Stages of life: five bands, one inside the other, each with its stage written along the curve
const STAGES = [['Adults', F.sage, 600, F.ink], ['Young Adults', F.ochre, 496, F.ink], ['Teens', F.blush, 392, F.ink], ['Preteens', F.terracotta, 288, F.cream], ['Children', '#557A92', 184, F.cream]];
const lifeArcs = `<svg class="arcs" viewBox="0 0 1200 600" role="img" aria-label="Children, preteens, teens, young adults, adults">${STAGES.map(([t, c, r, ink], i) => `<g class="arc" style="--i:${i}"><path d="M${600 - r} 600 A${r} ${r} 0 0 1 ${600 + r} 600 Z" fill="${c}"/><path id="arc-${i}" d="M${600 - r + 68} 600 A${r - 68} ${r - 68} 0 0 1 ${600 + r - 68} 600" fill="none"/><text fill="${ink}"><textPath href="#arc-${i}" startOffset="50%" text-anchor="middle">${t}</textPath></text></g>`).join('')}</svg>`;

// Badges around the portrait: a toy with its text running around it
const sticker = (cls, shape, path, len, text, art, x, y, w) => `<div class="sticker ${cls}"><svg viewBox="0 0 220 220"><defs><path id="st-${cls}" d="${path}"/></defs>${shape}<text textLength="${len}"><textPath href="#st-${cls}" textLength="${len}">${text}</textPath></text><svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="${(art.match(/viewBox="([^"]+)"/) || [])[1]}">${art}</svg></svg></div>`;
const CIRCLE = 'M110 26 A84 84 0 1 1 109.9 26';
const STICKERS = [
  sticker('st-a', '<circle cx="110" cy="110" r="108" fill="#0F4650"/>', CIRCLE, 520, 'M.Psy., RP · Registered Psychotherapist (Ontario) ·', flat.rainbow(F.ochre, F.cream, F.terracotta), 66, 66, 88),
  sticker('st-b', '<rect x="4" y="4" width="212" height="212" rx="30" fill="#D6A24A"/>', CIRCLE, 520, 'English · Português · Español · English · Português · Español ·', flat.cube(F.terracotta), 73, 73, 74),
  sticker('st-c', '<path d="M4 216 V110 A106 106 0 0 1 216 110 V216 Z" fill="#FFFCF8"/>', 'M34 206 V110 A76 76 0 0 1 186 110 V206', 420, 'Children, teens &amp; adults · Children, teens &amp; adults', flat.peg(F.blue), 60, 88, 100),
  sticker('st-d', '<circle cx="110" cy="110" r="108" fill="#F8F2EA"/><circle cx="110" cy="110" r="106" fill="none" stroke="#0F4650" stroke-width="2"/>', CIRCLE, 520, 'Play Therapy · CBT · ACT · Attachment-focused ·', flat.ball(F.terracotta), 72, 72, 76)
];
// Opened, items 5 and 13 sit on ochre, where the ochre head would vanish: cream there
const AREA_ART_OPEN = { 4: flat.peg(F.terracotta, F.cream) };
const AREA_ART = [flat.ball(F.terracotta), flat.arch(F.ochre), flat.rainbow(F.ochre, F.cream, F.terracotta), flat.cube(F.sage), flat.peg(F.terracotta, F.ochre), flat.tri(F.ochre), flat.ring(F.terracotta), flat.peg(F.blue, F.ochre)];
// Stacks, from top to bottom: toys of the same width
const SERVICE_ART = {
  children: flat.ball(F.ochre) + flat.rainbow(F.blue, F.cream, F.terracotta) + flat.cube(F.blush),
  teens: flat.tri(F.sage) + flat.ring(F.terracotta) + flat.cube(F.ochre),
  adults: flat.ball(F.terracotta) + flat.arch(F.blue) + flat.cube(F.sage)
};

const home = {
  path: '/', file: 'index.html', ogImage: 'home',
  title: 'Camilla Rangel Moreira, RP | Play Therapy & Psychotherapy',
  ogTitle: 'Camilla Rangel Moreira | Play Therapy & Psychotherapy',
  description: 'Play Therapy and individualized psychotherapy for children, preteens, teens, young adults and adults, plus parent consultation and guidance, with Registered Psychotherapist Camilla Rangel Moreira.',
  bodyClass: 'is-home', toys: true, schema: 'home',
  body: (ctx) => `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="hero-kicker">Play Therapy &amp; Psychotherapy</p>
        <h1 id="hero-title" data-reveal>Play is the language <span class="br">of childhood.</span></h1>
        <p class="lead">Through play, children express their emotions, communicate their experiences, connect with others, and make sense of the world around them.</p>
        <div class="actions">${linkArrow('/services/play-therapy/', 'Learn More About Play Therapy', 'btn')}</div>
      </div>
      <div class="hero-steps" aria-hidden="true">${[1, 2, 3, 4, 5].map((n) => `<span class="step step-${n}" data-solid></span>`).join('')}</div>
      <div class="play" aria-hidden="true"></div>
    </section>

    <section class="facts" aria-label="At a glance">
      <ul>${FACTS.map(factItem).join('')}</ul>
    </section>

    <section class="section s-paper intro" aria-labelledby="intro-title">
      <div class="wrap">
        <h2 id="intro-title" class="h-giant center" data-reveal>Psychotherapy for different stages of life.</h2>
        ${prose([
          'Camilla provides compassionate, creative, and individualized psychotherapy for children, preteens, teens, young adults, and adults, as well as consultation and guidance for parents and caregivers.',
          'While Play Therapy is an important part of her clinical practice, her work extends beyond childhood. She integrates different therapeutic approaches, adapting the therapeutic process to each individual\'s developmental needs, emotional experiences, strengths, interests, and personal goals.',
          'Whether through play, creative expression, meaningful conversations, guided reflection, or practical strategies, her goal is to create a supportive space where individuals feel heard, understood, and accepted.'
        ])}
      </div>
      ${lifeArcs}
    </section>

    <section class="pick" id="services" aria-labelledby="services-title" data-pick>
      <div class="pick-list">
        <p class="pick-eyebrow">Services</p>
        <h2 id="services-title" class="h-display" data-reveal>Find the right support for your family.</h2>
        <div class="pick-tabs" role="tablist" aria-labelledby="services-title">
          ${SERVICES.map((s, i) => `<button class="pill" type="button" role="tab" id="tab-${s.scene}" aria-controls="panel-${s.scene}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''} data-scene="${s.scene}">${s.t}</button>`).join('\n          ')}
        </div>
        <p class="closing">Matched to your age, needs and interests.</p>
      </div>
      <div class="pick-stage">
        ${SERVICES.map((s, i) => `<div class="pick-ages" aria-hidden="true" data-panel="panel-${s.scene}"${i ? ' hidden' : ''}>${agesSeal(s.a)}</div>`).join('\n        ')}
        ${SERVICES.map((s, i) => `<div class="pick-panel" role="tabpanel" id="panel-${s.scene}" aria-labelledby="tab-${s.scene}"${i ? ' hidden' : ''}>
          <div class="pick-art" aria-hidden="true">${SERVICE_ART[s.scene]}</div>
          <h3>${s.t}</h3>
          <p class="visually-hidden">${s.a}</p>
          <p class="card-sub">${s.s}</p>
          <p>${s.d}</p>
          <div class="actions"><a class="btn" href="${s.href}">Learn More ${arrow}<span class="visually-hidden"> about ${s.t}</span></a></div>
        </div>`).join('\n        ')}
      </div>
    </section>

    <section class="section s-paper meet" aria-labelledby="meet-title">
      <div class="wrap">
        <p class="eyebrow center">Meet Your Therapist</p>
        <h2 id="meet-title" class="h-giant center" data-reveal>Hi, I'm Camilla.</h2>
        <div class="meet-stage">
          <figure class="arch-photo">${portrait('camilla-portrait', 1120, 1400, 'Camilla Rangel Moreira, Registered Psychotherapist', '(min-width: 900px) 480px, 80vw')}</figure>
          <div class="stickers" aria-hidden="true">${STICKERS.join('')}</div>
        </div>
        <p class="sig center">Camilla Rangel Moreira<br><span>Registered Psychotherapist</span></p>
        <div class="meet-text">
          ${prose([
            'My work is guided by curiosity, compassion, creativity, and a genuine interest in understanding how individuals experience the world.',
            'With a background in psychology and clinical experience supporting children, adolescents, and adults, I bring together different therapeutic approaches to provide care that is meaningful and individualized.',
            'I value ongoing learning and professional development, continually expanding my understanding of emotional well-being, human development, and therapeutic practices.',
            'I believe that feeling heard, understood, and accepted is an important part of the therapeutic process.'
          ])}
          <div class="actions">${linkArrow('/about-me/', 'More About Me', 'btn')}</div>
        </div>
      </div>
    </section>

    <section class="section s-dark curve approach" aria-labelledby="approach-title">
      <div class="wrap approach-grid">
        <div class="disc-col">
          <div class="disc">
            <svg viewBox="0 0 200 200" aria-hidden="true"><path d="${scallopPath()}"/></svg>
            <div>
              <p class="disc-eyebrow">My Therapeutic Approach</p>
              <h2 id="approach-title" data-reveal>Therapy designed around the individual.</h2>
            </div>
          </div>
        </div>
        <div>
          <div class="statements">${APPROACH_PARAS.map((t, i) => `<p>${APPROACH_TOYS[i] || ''}${t}</p>`).join('')}</div>
          <div class="actions">${linkArrow('/my-approach/', 'Learn More About My Approach', 'btn')}</div>
        </div>
      </div>
    </section>

    <section class="section s-sand how" aria-labelledby="how-title">
      <div class="wrap">
        <h2 id="how-title" class="h-giant center" data-reveal>How It Works</h2>
        <ol class="how-steps">
          <li>${flat.ring(F.terracotta)}<h3>Connect</h3><p>An initial conversation to share your concerns, ask questions, and explore whether my approach is the right fit for your needs.</p></li>
          <li>${flat.arch(F.sage)}<h3>Intake</h3><p>We explore your personal or developmental history, current challenges, strengths, and goals to establish an individualized therapeutic plan.</p></li>
          <li>${flat.rainbow(F.ochre, F.cream, F.ink)}<h3>Begin</h3><p>Therapy begins with building a trusting relationship and exploring approaches that reflect your needs, interests, and therapeutic goals.</p></li>
        </ol>
      </div>
    </section>

    <section class="section s-paper areas-section" aria-labelledby="areas-title">
      <div class="wrap">
        <div class="section-head">
          <h2 id="areas-title" class="h-giant" data-reveal>Areas of Support</h2>
          <p class="section-lead">Everyone experiences emotional challenges differently. My approach considers each individual's developmental needs, personal experiences, strengths, and relationships to provide meaningful and personalized support.</p>
        </div>
        <div class="words">
          ${AREAS.map(([t, d], i) => `<details class="word word-${i % 4}"><summary>${AREA_ART[i % 8]}<h3>${t}</h3></summary><div class="word-body"><p>${d}</p>${AREA_ART_OPEN[i % 8] || AREA_ART[i % 8]}</div></details>`).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="section s-dark parents" aria-labelledby="parents-title">
      <svg class="rings" viewBox="0 0 800 400" aria-hidden="true">${[398, 318, 238, 158, 78].map((r, i) => `<circle cx="400" cy="400" r="${r}" style="--i:${4 - i}"/>`).join('')}</svg>
      <div class="wrap split">
        <div>
          <p class="eyebrow">Working Together With Parents &amp; Caregivers</p>
          <h2 id="parents-title" class="h-giant" data-reveal>Supporting the people who support the child.</h2>
        </div>
        <div>
          ${prose(PARENTS_HOME)}
          <div class="actions">${linkArrow('/services/parent-consultation/', 'Learn More About Parent Support', 'btn')}</div>
        </div>
      </div>
    </section>
${ctx.faqItems.length ? `
    <section class="section s-paper" id="faq" aria-labelledby="faq-title">
      <div class="wrap narrow">
        ${sectionHead('faq-title', { h2: 'Frequently Asked Questions' })}
        <div class="faq">
          ${ctx.faqItems.map((f) => `<details class="faq-item">
            <summary><span class="faq-q">${esc(f.q)}</span><span class="faq-icon" aria-hidden="true"></span></summary>
            <div class="faq-a">${f.a}</div>
          </details>`).join('\n          ')}
        </div>
      </div>
    </section>` : ''}
${letsConnect(ctx, 'connect-title', 'Every meaningful connection begins somewhere.', 'If you\'re wondering whether therapy could be helpful for yourself, your child, or your teen, I\'d be happy to hear your concerns, answer your questions, and explore how I may be able to help.', 'Book an Initial Consultation')}`
};

/* ======================================================================
   01 PLAY THERAPY
   ====================================================================== */
const playTherapy = {
  path: '/services/play-therapy/', file: 'services/play-therapy/index.html', ogImage: 'play-therapy',
  title: 'Play Therapy | Camilla Rangel Moreira, Registered Psychotherapist',
  ogTitle: 'Play Therapy | Camilla Rangel Moreira',
  description: 'Play Therapy is a psychotherapeutic approach that uses play, children\'s natural form of communication, to help them express feelings, explore difficult experiences and develop coping skills.',
  schema: 'service', serviceName: 'Play Therapy', crumbs: [['Services', '/#services'], ['Play Therapy', '/services/play-therapy/']],
  body: (ctx) => `
${pageHero({ h1: 'Play Therapy', lead: '<span class="hero-lead-strong">Play is the language of childhood.</span> Through play, children express their emotions, communicate their experiences, connect with others, and make sense of the world around them.' })}

    <section class="section s-paper" aria-labelledby="more-title">
      <div class="wrap split">
        <h2 id="more-title" class="h-display" data-reveal>More than just play.</h2>
        ${prose([
          'Play is an essential part of childhood development. It allows children to explore their surroundings, develop relationships, discover more about themselves, and make sense of their experiences.',
          'Children may experience complex emotions before they have the vocabulary or emotional awareness to understand and express them.',
          'Play Therapy is a psychotherapeutic approach that uses this natural form of communication within a supportive therapeutic relationship. Through purposeful play, children can explore difficult experiences, express feelings, discover alternative ways of responding to challenges, and develop coping skills.',
          'What distinguishes therapeutic play from everyday play is the intentional use of play as a therapeutic intervention, guided by clinical knowledge and an understanding of the child\'s emotional and developmental needs.'
        ])}
      </div>
    </section>
${powerOfPlay('power-title')}

    <section class="section s-sand" aria-labelledby="looks-title">
      <div class="wrap split">
        <h2 id="looks-title" class="h-display" data-reveal>What Does Play Therapy Look Like?</h2>
        <div>
          ${prose([
            'Every child\'s therapeutic experience is different. Depending on their developmental needs, interests, and therapeutic goals, sessions may incorporate imaginative play, storytelling, puppets, games, art, creative expression, and other therapeutic activities.',
            'These experiences provide opportunities for children to explore emotions, communicate their experiences, and develop new ways of navigating challenges.'
          ])}
          <div class="actions">${linkArrow('/services/children/', 'Explore Therapy for Children', 'btn')}</div>
        </div>
      </div>
    </section>
${letsConnect(ctx, 'connect-title', 'Let\'s make room for your child to play and be heard.', '')}`
};

/* ======================================================================
   02 CHILDREN
   ====================================================================== */
const CHILD_RES = [
  ['Games With a Purpose', 'Games can create natural opportunities to explore frustration, competition, impulse control, flexibility, problem-solving, and emotional responses.'],
  ['Puppets, Storytelling &amp; Role-Play', 'Imaginary characters and stories can help children explore emotions, relationships, fears, and difficult situations from different perspectives, sometimes making sensitive experiences easier to approach.'],
  ['Creative Expression &amp; Metaphors', 'Drawing, art, collage, crafts, and visual metaphors provide alternative ways to represent thoughts, emotions, and personal experiences, particularly when they are difficult to explain through conversation.'],
  ['Visual &amp; Reflective Cards', 'Images, questions, and emotion cards can encourage self-reflection, emotional recognition, conversation, and exploration of different perspectives in an accessible and engaging way.'],
  ['Emotional Learning Through Experience', 'Rather than only talking about emotions, children can experience, recognize, and reflect on them as they naturally arise during play, developing greater awareness of their feelings, thoughts, and reactions.']
];
const children = {
  path: '/services/children/', file: 'services/children/index.html', ogImage: 'children',
  title: 'Therapy for Children (Ages 6–8) | Camilla Rangel Moreira',
  ogTitle: 'Therapy for Children, Ages 6–8 | Camilla Rangel Moreira',
  description: 'Child psychotherapy for ages 6–8 using toys, imaginative play, storytelling, games and creative activities, with parent consultation to support emotional development at home.',
  schema: 'service', serviceName: 'Psychotherapy for Children', audience: 'Children, ages 6–8',
  crumbs: [['Services', '/#services'], ['Children', '/services/children/']],
  body: (ctx) => `
${pageHero({ h1: 'Children', agesText: 'Ages 6–8' })}

    <section class="section s-paper" aria-labelledby="intro-title">
      <div class="wrap split">
        <h2 id="intro-title" class="h-display" data-reveal>Play as a language.</h2>
        ${prose([
          'Children do not always have the words to explain what they are feeling or experiencing. Through play, they can communicate their emotions, explore their experiences, and develop a better understanding of themselves.',
          'By incorporating toys, imaginative play, storytelling, games, and creative activities into therapy, I create opportunities for children to explore emotional challenges and develop meaningful coping strategies in ways that are natural and engaging.'
        ])}
      </div>
    </section>

    <section class="section s-dark" aria-labelledby="looks-title">
      <div class="wrap">
        ${sectionHead('looks-title', { h2: 'What Therapy Looks Like' })}
        <ul class="cards cards-res">
          ${CHILD_RES.map(([t, d], i) => `<li class="card">${SHAPES[shapeOrder[i]]}<h3>${t}</h3><p>${d}</p></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="section s-sand" aria-labelledby="parents-title">
      <div class="wrap split">
        <div>
          <p class="eyebrow">Working Together With Parents &amp; Caregivers</p>
          <h2 id="parents-title" class="h-display" data-reveal>Supporting the people who support the child.</h2>
        </div>
        <div>
          ${prose(PARENTS_BEYOND)}
          <div class="actions">${linkArrow('/services/parent-consultation/', 'Learn More About Parent Support', 'btn')}</div>
        </div>
      </div>
    </section>
${letsConnect(ctx, 'connect-title', 'Let\'s take the first step together.', '')}`
};

/* ======================================================================
   03 PRETEENS & TEENS
   ====================================================================== */
const teens = {
  path: '/services/preteens-teens/', file: 'services/preteens-teens/index.html', ogImage: 'preteens-teens',
  title: 'Therapy for Preteens & Teens (Ages 9–17) | Camilla Rangel Moreira',
  ogTitle: 'Therapy for Preteens & Teens, Ages 9–17 | Camilla Rangel Moreira',
  description: 'Psychotherapy for preteens and teens aged 9–17: a flexible, individualized space to explore emotions, identity and relationships through conversation, creative expression, games and reflection.',
  schema: 'service', serviceName: 'Psychotherapy for Preteens and Teens', audience: 'Preteens and teens, ages 9–17',
  crumbs: [['Services', '/#services'], ['Preteens &amp; Teens', '/services/preteens-teens/']],
  body: (ctx) => `
${pageHero({ h1: 'Preteens &amp; Teens', agesText: 'Ages 9–17' })}

    <section class="section s-paper" aria-labelledby="intro-title">
      <div class="wrap split">
        <h2 id="intro-title" class="h-display" data-reveal>Finding your own voice.</h2>
        ${prose([
          'Growing up brings new emotional, social, and personal experiences. As children move through preadolescence and adolescence, their relationships, sense of identity, and ways of expressing themselves begin to evolve.',
          'Therapy offers a supportive space to explore these changes, better understand emotions, navigate relationships, and develop a stronger sense of self.',
          'My approach is flexible and individualized, combining conversation, creative expression, games, reflective activities, and practical strategies according to each young person\'s needs, interests, and therapeutic goals.'
        ])}
      </div>
    </section>

    <section class="section s-dark s-deep" aria-labelledby="looks-title">
      <div class="wrap split">
        <h2 id="looks-title" class="h-display" data-reveal>What Therapy Looks Like</h2>
        ${prose(['Therapy doesn\'t always have to begin with a conversation. Depending on the young person\'s interests and comfort level, sessions may incorporate age-appropriate games, art, collage, crafts, visual metaphors, reflective cards, and guided conversations. These resources create meaningful opportunities to explore emotions, develop self-awareness, reflect on personal experiences, and build practical strategies to navigate social and academic pressures, relationships, frustration, and everyday challenges.'])}
      </div>
    </section>
${letsConnect(ctx, 'connect-title', 'A space to explore, express, and grow.', '')}`
};

/* ======================================================================
   04 YOUNG ADULTS & ADULTS
   ====================================================================== */
const adults = {
  path: '/services/young-adults-adults/', file: 'services/young-adults-adults/index.html', ogImage: 'young-adults-adults',
  title: 'Therapy for Young Adults & Adults (18+) | Camilla Rangel Moreira',
  ogTitle: 'Therapy for Young Adults & Adults | Camilla Rangel Moreira',
  description: 'Psychotherapy for young adults and adults (18+): a collaborative space to explore emotions, relationships and life transitions, build self-awareness and develop practical coping strategies.',
  schema: 'service', serviceName: 'Psychotherapy for Young Adults and Adults', audience: 'Young adults and adults, ages 18+',
  crumbs: [['Services', '/#services'], ['Young Adults &amp; Adults', '/services/young-adults-adults/']],
  body: (ctx) => `
${pageHero({ h1: 'Young Adults &amp; Adults', agesText: 'Ages 18+' })}

    <section class="section s-paper" aria-labelledby="intro-title">
      <div class="wrap split">
        <h2 id="intro-title" class="h-display" data-reveal>Understanding yourself.</h2>
        ${prose([
          'Life brings different challenges, responsibilities, relationships, and transitions that can influence how we feel, think, and relate to ourselves and others.',
          'Psychotherapy offers a collaborative space to explore personal experiences, understand emotional and behavioural patterns, develop self-awareness, and discover meaningful ways of responding to life\'s challenges.',
          'My approach integrates conversation, guided reflection, creative expression, and practical therapeutic strategies, adapting the process to your individual needs, interests, and goals.'
        ])}
      </div>
    </section>

    <section class="section s-dark s-deep" aria-labelledby="looks-title">
      <div class="wrap split">
        <h2 id="looks-title" class="h-display" data-reveal>What Therapy Looks Like</h2>
        ${prose(['Sessions may involve meaningful conversations, guided reflection, structured therapeutic exercises, visual metaphors, reflective cards, and creative activities. Depending on your needs and preferences, these resources can help you explore emotional experiences, recognize patterns in your thoughts and behaviours, gain new perspectives, and develop practical strategies to manage stress, navigate relationships, regulate emotions, and respond to everyday challenges. The therapeutic process is adapted to your individual goals, allowing space for both reflection and practical skills development.'])}
      </div>
    </section>
${letsConnect(ctx, 'connect-title', 'A space for reflection, understanding, and personal growth.', '')}`
};

/* ======================================================================
   05 MY APPROACH
   ====================================================================== */
const APPROACHES = [
  ['Play Therapy', 'Using play as a therapeutic medium to explore emotional experiences, develop self-awareness, and support psychological well-being.'],
  ['Cognitive Behavioural Therapy (CBT)', 'Understanding the relationship between thoughts, emotions, and behaviours while developing practical strategies to navigate challenges.'],
  ['Attachment-Focused Approaches', 'Exploring the influence of emotional bonds, relationships, and experiences of safety and connection on psychological development.'],
  ['Acceptance and Commitment Therapy (ACT)', 'Developing psychological flexibility, learning to respond differently to difficult thoughts and emotions, and taking actions aligned with personal values.']
];
const approach = {
  path: '/my-approach/', file: 'my-approach/index.html', ogImage: 'my-approach',
  title: 'My Therapeutic Approach | Camilla Rangel Moreira, RP',
  ogTitle: 'My Therapeutic Approach | Camilla Rangel Moreira',
  description: 'A warm, creative and individualized approach to psychotherapy integrating Play Therapy, Cognitive Behavioural Therapy (CBT), attachment-focused approaches and Acceptance and Commitment Therapy (ACT).',
  schema: 'page', crumbs: [['My Approach', '/my-approach/']],
  body: (ctx) => `
${pageHero({ eyebrow: 'My Approach', h1: 'Therapy designed around the individual.', paras: APPROACH_PARAS })}

    <section class="section s-paper" aria-labelledby="what-title">
      <div class="wrap split">
        <h2 id="what-title" class="h-display" data-reveal>What is psychotherapy?</h2>
        ${prose([
          'Psychotherapy is a collaborative process that helps individuals better understand their thoughts, emotions, behaviours, and experiences.',
          'Within a supportive therapeutic relationship, individuals can explore personal challenges, recognize patterns, develop coping strategies, and discover new ways of relating to themselves and others.',
          'Psychotherapy is not limited to conversation. Depending on the individual\'s age, developmental needs, interests, and therapeutic goals, it may incorporate play, creative expression, reflective activities, and structured interventions.'
        ])}
      </div>
    </section>

    <section class="section s-dark" aria-labelledby="approaches-title">
      <div class="wrap">
        ${sectionHead('approaches-title', { h2: 'Therapeutic Approaches' })}
        <ul class="cards cards-2">
          ${APPROACHES.map(([t, d], i) => `<li class="card">${SHAPES[shapeOrder[i]]}<h3>${t}</h3><p>${d}</p></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="section s-sand" aria-labelledby="practice-title">
      <div class="wrap">
        <div class="split">
          <div>
            <p class="eyebrow">What Therapy Looks Like in Practice</p>
            <h2 id="practice-title" class="h-display" data-reveal>Different ways to connect, express, explore, and grow.</h2>
          </div>
          ${prose([
            'Therapy can take many forms. Depending on your age, needs, interests, and therapeutic goals, sessions may involve play, conversation, creative expression, guided reflection, or practical strategies.',
            'Each therapeutic experience is thoughtfully adapted to the individual, creating meaningful opportunities for emotional exploration, self-awareness, and personal growth.'
          ])}
        </div>
        <ul class="cards cards-3 explore-cards">
          ${SERVICES.map((s) => `<li class="card">${SHAPES[s.shape]}<h3>${s.t}</h3>${ages(s.a)}<a class="link-arrow stretched" href="${s.href}">Explore ${arrow}<span class="visually-hidden"> ${s.t}</span></a></li>`).join('\n          ')}
        </ul>
      </div>
    </section>

    <section class="section s-paper" aria-labelledby="parents-title">
      <div class="wrap split">
        <div>
          <p class="eyebrow">Working Together With Parents &amp; Caregivers</p>
          <h2 id="parents-title" class="h-display" data-reveal>Supporting the people who support the child.</h2>
        </div>
        <div>
          ${prose(['Discover how parent consultation and guidance can help you better understand and support your child\'s emotional needs beyond the therapy room.'])}
          <div class="actions">${linkArrow('/services/parent-consultation/', 'Explore Parent Consultation &amp; Guidance', 'btn')}</div>
        </div>
      </div>
    </section>`
};

/* ======================================================================
   06 PARENT CONSULTATION & GUIDANCE (not Family Therapy)
   ====================================================================== */
const parents = {
  path: '/services/parent-consultation/', file: 'services/parent-consultation/index.html', ogImage: 'parent-consultation',
  title: 'Parent Consultation & Guidance | Camilla Rangel Moreira',
  ogTitle: 'Parent Consultation & Guidance | Camilla Rangel Moreira',
  description: 'Parent consultation and guidance to help parents and caregivers understand their child\'s emotional needs and support emotional regulation, communication and parent-child relationships at home.',
  schema: 'service', serviceName: 'Parent Consultation and Guidance', audience: 'Parents and caregivers',
  crumbs: [['Services', '/#services'], ['Parent Consultation &amp; Guidance', '/services/parent-consultation/']],
  body: (ctx) => `
${pageHero({ eyebrow: 'Parent Consultation &amp; Guidance', h1: 'Supporting the people who support the child.', paras: PARENTS_HOME })}

    <section class="section s-paper" aria-labelledby="beyond-title">
      <div class="wrap split">
        <h2 id="beyond-title" class="h-display" data-reveal>Parent Support Beyond the Therapy Room</h2>
        ${prose(PARENTS_BEYOND)}
      </div>
    </section>
${letsConnect(ctx, 'connect-title', 'You don\'t have to figure it out alone.', '')}`
};

/* ======================================================================
   07 ABOUT ME (never "Dr."; assessments only as history, not a service)
   ====================================================================== */
const QUALS = [
  ['Master of Psychology (M.Psy.)', 'Adler Graduate Professional School, Canada'],
  ['One Year of Doctoral Studies in Clinical Psychology', ''],
  ['Degree in Psychology', 'Brazil'],
  ['Play Therapy Training', 'Levels I, II &amp; III'],
  ['Cognitive Behavioural Therapy (CBT)', 'Additional professional training']
];
const about = {
  path: '/about-me/', file: 'about-me/index.html', ogImage: 'about-me',
  title: 'About Camilla Rangel Moreira, M.Psy., RP | Registered Psychotherapist',
  ogTitle: 'About Camilla Rangel Moreira, M.Psy., RP',
  description: 'Meet Camilla Rangel Moreira, M.Psy., RP, a Registered Psychotherapist working with children, adolescents and adults, with training in Play Therapy and CBT. Therapy in English, Portuguese and Spanish.',
  schema: 'about', crumbs: [['About Me', '/about-me/']],
  body: (ctx) => `
    <section class="page-hero about-hero" aria-labelledby="page-title">
      <div class="wrap about-hero-inner">
        <div>
          <h1 id="page-title">Hi, I'm Camilla.</h1>
          <p class="sig">Camilla Rangel Moreira, M.Psy., RP<br><span>Registered Psychotherapist</span></p>
          ${prose([
            'My work is guided by curiosity, compassion, creativity, and a genuine interest in understanding how individuals experience the world.',
            'I believe that everyone deserves to feel heard, understood, and accepted for who they are.'
          ])}
        </div>
        <figure class="arch-photo">${portrait('camilla-smile', 1000, 1250, 'Camilla Rangel Moreira, M.Psy., RP, Registered Psychotherapist', '(min-width: 900px) 420px, 90vw', true)}</figure>
      </div>
    </section>

    <section class="section s-paper" aria-labelledby="journey-title">
      <div class="wrap split">
        <h2 id="journey-title" class="h-display" data-reveal>My Professional Journey</h2>
        ${prose([
          'My journey in mental health began in Brazil, where I completed my degree in Psychology. After moving to Canada, I continued my education and clinical training, completing a Master of Psychology at Adler Graduate Professional School, followed by one year of doctoral studies in Clinical Psychology.',
          'With over a decade of clinical experience, I have worked with children, adolescents, and adults across different stages of development and life.',
          'My professional background includes experience in psychotherapy, psychological assessment processes, and parent consultation, contributing to a deeper understanding of emotional development, individual differences, and mental health.',
          'Having lived, studied, and worked in both Brazil and Canada, I also bring a multicultural perspective to my practice, recognizing the importance of culture, identity, relationships, and personal experiences in shaping who we are.'
        ])}
      </div>
    </section>

    <section class="section s-dark" aria-labelledby="edu-title">
      <div class="wrap">
        ${sectionHead('edu-title', { h2: 'Education &amp; Professional Qualifications' })}
        <div class="quals">
          <ul class="qual-list">
            ${QUALS.map(([t, d], i) => `<li>${QUAL_TOYS[i % QUAL_TOYS.length]}<h3>${t}</h3>${d ? `<p>${d}</p>` : ''}</li>`).join('\n            ')}
          </ul>
          <div class="qual-side">
            <h3>Professional Registration &amp; Memberships</h3>
            <ul class="bullets">
              <li>College of Registered Psychotherapists of Ontario (CRPO)</li>
              <li>Ontario Association of Mental Health Professionals (OAMHP)</li>
              <li>Canadian Association for Play Therapy (CAPT)</li>
            </ul>
            <p class="langs">Therapy available in English, Portuguese, and Spanish.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section s-sand" aria-labelledby="learning-title">
      <div class="wrap split">
        <div>
          <p class="eyebrow">Committed to Continuous Learning</p>
          <h2 id="learning-title" class="h-display" data-reveal>Learning is an ongoing part of my practice.</h2>
        </div>
        ${prose([
          'I believe that professional growth is a lifelong process. As the field of mental health continues to evolve, I remain committed to expanding my knowledge through continuing education, professional training, and clinical reflection.',
          'Staying curious, informed, and open to new perspectives allows me to continually refine my therapeutic practice and provide thoughtful, individualized care.'
        ])}
      </div>
    </section>
${letsConnect(ctx, 'connect-title', 'I\'d love to learn more about you, understand your concerns, and explore how I can support you or your child.', '')}`
};

/* ======================================================================
   09 CRISIS RESOURCES (content preserved in full)
   ====================================================================== */
const ext = (href, label) => `<a class="link-arrow" href="${href}" target="_blank" rel="noopener">${label} ${arrow}<span class="visually-hidden"> (opens in a new tab)</span></a>`;
const crisis = {
  path: '/crisis-resources/', file: 'crisis-resources/index.html', ogImage: 'crisis-resources',
  title: 'Crisis Resources | Mental Health Support in Canada & Ontario',
  ogTitle: 'Crisis Resources | Support is available',
  description: 'Crisis and mental health resources in Canada and Ontario: 911, the 9-8-8 Suicide Crisis Helpline, Kids Help Phone, CAMH, EveryMind, CMHA and Ontario mental health support.',
  schema: 'page', crumbs: [['Resources', '/crisis-resources/'], ['Crisis Resources', '/crisis-resources/']],
  body: (ctx) => `
${pageHero({ eyebrow: 'Mental Health Resources', h1: 'Support is available.', calm: true, paras: [
  'If you or someone you care about is experiencing emotional distress, a mental health crisis, or thoughts of suicide, immediate support is available.',
  'The following organizations provide crisis assistance, mental health resources, and support for children, youth, adults, and families.'
] })}

    <section class="section s-paper crisis" aria-label="Crisis resources">
      <div class="wrap">
        <div class="res-group">
          <h2 class="h-sub">Emergency Services</h2>
          <article class="res-card res-urgent">
            <h3><a href="tel:911">911</a></h3>
            <p>If you or someone else is in immediate danger, call <a class="tap" href="tel:911">911</a> or go to your nearest hospital emergency department.</p>
          </article>
        </div>

        <div class="res-group">
          <h2 class="h-sub">Suicide Prevention &amp; Crisis Support</h2>
          <div class="res-grid">
            <article class="res-card">
              <h3>9-8-8: Suicide Crisis Helpline</h3>
              <p class="res-strong"><a class="tap" href="tel:988">Call</a> or <a class="tap" href="sms:988">text</a> <a class="tap" href="tel:988">9-8-8</a></p>
              <p>Free, confidential support for anyone experiencing thoughts of suicide or concerned about someone else.</p>
              <p>Available 24 hours a day, 7 days a week, across Canada.</p>
              <p>${ext('https://988.ca/', 'Visit Website')}</p>
            </article>
            <article class="res-card">
              <h3>CAMH — Centre for Addiction and Mental Health</h3>
              <p>Mental health information, suicide prevention resources, crisis services, and guidance for individuals, parents, and caregivers.</p>
              <ul class="link-list">
                <li>${ext('https://www.camh.ca/en/health-info/crisis-resources', 'Crisis Resources')}</li>
                <li>${ext('https://www.camh.ca/en/no-one-left-behind/help-and-resources/suicide', 'Suicide Prevention Resources')}</li>
                <li>${ext('https://toolkit.camh.ca/', 'Mental Health Toolkit')}</li>
              </ul>
            </article>
          </div>
        </div>

        <div class="res-group">
          <h2 class="h-sub">Support for Children &amp; Youth</h2>
          <div class="res-grid">
            <article class="res-card">
              <h3>Kids Help Phone</h3>
              <p>Free and confidential mental health support for young people across Canada.</p>
              <p class="res-strong">Call: <a class="tap" href="tel:+18006686868">1-800-668-6868</a><br>Text: <a class="tap" href="sms:686868?&amp;body=CONNECT">CONNECT to 686868</a></p>
              <p>Available 24/7.</p>
              <p>${ext('https://kidshelpphone.ca/', 'Visit Website')}</p>
            </article>
            <article class="res-card">
              <h3>EveryMind — Mental Health Services</h3>
              <p>Crisis support and mental health services for children, youth, and families in Peel Region, including Mississauga, Brampton, and Caledon.</p>
              <p class="res-strong">Crisis Line: <a class="tap" href="tel:+19052789036">905-278-9036</a>, press 1.</p>
              <p>Available 24/7.</p>
              <p>${ext('https://everymind.ca/get-help/', 'Visit Website')}</p>
            </article>
          </div>
        </div>

        <div class="res-group">
          <h2 class="h-sub">Additional Mental Health Resources</h2>
          <div class="res-grid">
            <article class="res-card">
              <h3>Canadian Mental Health Association (CMHA)</h3>
              <p>Mental health education, community programs, and support resources.</p>
              <p>${ext('https://cmha.ca/', 'Visit Website')}</p>
            </article>
            <article class="res-card">
              <h3>Ontario Mental Health Support</h3>
              <p>Information about mental health services and community resources available across Ontario.</p>
              <p>${ext('https://www.ontario.ca/page/find-mental-health-support', 'Find Mental Health Support')}</p>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section class="section s-dark notice" aria-labelledby="important-title">
      <div class="wrap narrow">
        <h2 id="important-title" class="h-sub">Important Information</h2>
        <p>Please note that my practice does not provide emergency or immediate crisis intervention services. Emails, contact forms, and appointment requests are not monitored continuously and should not be used to seek urgent assistance.</p>
        <p>If you require immediate support, please contact one of the crisis services listed above.</p>
      </div>
    </section>`
};

/* ======================================================================
   Privacy Policy (built only when content/privacy-policy.html has content)
   ====================================================================== */
const privacy = (html) => ({
  path: '/privacy-policy/', file: 'privacy-policy/index.html', ogImage: 'home',
  title: 'Privacy Policy | Camilla Rangel Moreira',
  description: 'Privacy Policy for the website of Camilla Rangel Moreira, Registered Psychotherapist.',
  schema: 'page', crumbs: [['Privacy Policy', '/privacy-policy/']],
  body: () => `
${pageHero({ h1: 'Privacy Policy' })}
    <section class="section s-paper"><div class="wrap narrow prose legal">${html}</div></section>`
});

/* ======================================================================
   404
   ====================================================================== */
const notFound = {
  path: '/404.html', file: '404.html', noindex: true, sitemap: false,
  title: 'Page not found | Camilla Rangel Moreira',
  description: 'This page could not be found.',
  body: () => `
${pageHero({ h1: 'Page not found', paras: ['The page you are looking for may have moved or no longer exists.', '<a class="btn" href="/">Go to the homepage</a>'] })}`
};

export function getPages({ privacyHtml }) {
  const list = [home, playTherapy, children, teens, adults, approach, parents, about, crisis];
  if (privacyHtml) list.push(privacy(privacyHtml));
  list.push(notFound);
  return list;
}
