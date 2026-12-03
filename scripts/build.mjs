// Generates every HTML page into /public. Run: npm run build
// Images are read from /public/images/... . If an image is missing a neutral placeholder is shown,
// so drop the real files in and run the build again.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');

/* ---------- EDIT CLIENT DETAILS HERE ---------- */
const SITE = {
  name: 'Midnight Gray Wholesale',
  url: 'https://midnight-gray.co.uk',
  street: '97 Park Lane',
  town: 'Oldbury',
  postcode: 'B69 4LP',
  phone: '0121 515 0212',
  phoneTel: '+441215150212',
  email: 'info@midnight-gray.co.uk', // TO CONFIRM with client
  companyNumber: '', // leave empty to hide
  vatNumber: '', // leave empty to hide
  socials: {}, // e.g. { instagram: 'https://...', facebook: 'https://...' }
  updated: '28 November 2026',
  credit: { text: 'Website design with love by Hassan Manzoor', href: 'https://www.linkedin.com/in/hassanmanzoorbhatti/' },
};
const CATS = [
  { name: 'Building Materials', slug: 'building-materials', desc: 'Everyday building materials and site supplies for builders, contractors and merchants.', product: 'building' },
  { name: 'Plumbing', slug: 'plumbing', desc: 'Plumbing supplies and fittings for plumbers, installers and trade counters.', product: 'plumbing' },
  { name: 'Home & Garden', slug: 'home-and-garden', desc: 'Household and garden products for retailers, traders and landscapers.', product: 'home-garden' },
  { name: 'Lighting & Electrical', slug: 'lighting-and-electrical', desc: 'Lighting and electrical accessories for electricians, contractors and retailers.', product: 'lighting-electrical' },
  { name: 'Food & Beverages', slug: 'food-and-beverages', desc: 'Food and drink lines for retailers, cafes, caterers and convenience stores.', product: null },
  { name: 'Catering Equipment', slug: 'catering-equipment', desc: 'Catering equipment and kitchen supplies for restaurants, takeaways and caterers.', product: 'catering' },
  { name: 'Automotive', slug: 'automotive', desc: 'Automotive accessories and workshop supplies for garages and motor traders.', product: 'automotive' },
];
/* ---------------------------------------------- */

const ADDRESS = `${SITE.street}, ${SITE.town}, ${SITE.postcode}`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const EXT = ['jpg', 'jpeg', 'png', 'webp', 'svg'];
const find = (base) => {
  for (const e of EXT) if (fs.existsSync(path.join(PUB, 'images', `${base}.${e}`))) return `/images/${base}.${e}`;
  return null;
};
const pic = (base, alt, { eager = false, w = 800, h = 533, cls = '' } = {}) => {
  const src = find(base);
  return src
    ? `<img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}${cls ? ` class="${cls}"` : ''}>`
    : `<div class="ph ${cls}" role="img" aria-label="${esc(alt)}"><span>${esc(alt)}</span></div>`;
};
const catLink = (c) => `/trade-access?category=${c.slug}`;

const I = {
  phone: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>',
  badge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h6M7 14h4"/></svg>',
  chevL: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
};

/* ---------- shared layout ---------- */
function head({ title, desc, path: p, noindex = false, ld = [] }) {
  const canon = SITE.url + (p === '/' ? '/' : p);
  const og = find('hero/hero-left-1') || find('logo/logo');
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
${noindex ? '<meta name="robots" content="noindex, follow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#FDD520">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:locale" content="en_GB">
${og ? `<meta property="og:image" content="${SITE.url}${og}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico?v=3" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png?v=3">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/assets/style.css">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>`;
}

const logoHtml = () => {
  const src = find('logo/logo');
  return `<a class="logo" href="/" aria-label="${esc(SITE.name)} home">${
    src ? `<img src="${src}?v=3" alt="${esc(SITE.name)}" width="197" height="68">` : `<span class="logo-text">Midnight Gray<small>Wholesale</small></span>`
  }</a>`;
};
const searchForm = () => `<form class="search" role="search" action="/trade-access" method="get"><label class="sr-only" for="q">Search our product range</label><input id="q" type="search" placeholder="Search Our Product Range"><button type="submit" aria-label="Search">${I.search}</button></form>`;
const topLinks = () => `<div class="toplinks"><a href="/trade-access?tab=login">Login</a><a href="/trade-access?tab=register">Register</a><a href="/about">About Us</a><a href="/contact">Contact Us</a></div>`;

function header(current) {
  return `<body>
<a class="skip" href="#main">Skip to content</a>
<div class="topbar">Wholesale supplier of ${CATS.map((c) => c.name).slice(0, -1).join(', ')} and ${CATS.at(-1).name}</div>
<header class="site-header">
  <div class="container hdr-in">
    ${logoHtml()}
    <div class="phone-block">${I.phone}<a class="phone-num" href="tel:${SITE.phoneTel}">${SITE.phone}</a><span class="badge">TRADE<br>ONLY</span></div>
    <div class="hdr-right">${topLinks()}${searchForm()}</div>
    <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mainnav">Menu</button>
  </div>
</header>
<nav class="mainnav" id="mainnav" aria-label="Main categories">
  <ul>${CATS.map((c) => `<li><a href="${catLink(c)}">${esc(c.name)}</a></li>`).join('')}</ul>
  <div class="mobile-extra">${topLinks()}${searchForm().replace('id="q"', 'id="q2"').replace('for="q"', 'for="q2"')}</div>
</nav>
<div class="strip"><ul>
  <li>${I.badge}Trade Customers Only</li>
  <li>${I.pin}Visit Us in ${SITE.town}</li>
  <li>${I.user}Register for a Trade Account</li>
</ul></div>
<main id="main">`;
}

function footer() {
  const soc = Object.entries(SITE.socials).filter(([, v]) => v);
  return `</main>
<footer class="footer">
  <div class="container">
    <div class="fgrid">
      <div><h3>Customer Service</h3><ul><li><a href="/delivery">Delivery</a></li><li><a href="/returns-policy">Returns Policy</a></li><li><a href="/about">About Us</a></li><li><a href="/contact">Contact Us</a></li><li><a href="/faq">FAQ</a></li></ul></div>
      <div><h3>Website</h3><ul><li><a href="/privacy-policy">Privacy Policy</a></li><li><a href="/terms-and-conditions">Terms &amp; Conditions</a></li><li><a href="/cookie-policy">Cookie Policy</a></li><li><a href="/accessibility">Accessibility</a></li><li><a href="/site-map">Site Map</a></li></ul></div>
      <div><h3>Quick Links</h3><ul><li><a href="/trade-access?tab=register">Trade Account</a></li><li><a href="/how-to-register">How to Register</a></li><li><a href="/categories">Our Categories</a></li><li><a href="/our-brands">Our Brands</a></li><li><a href="/contact">Find Us</a></li></ul></div>
      <div><h3>Contact Us</h3>
        <div class="contact-line">${I.pin}<address style="font-style:normal">${esc(SITE.name)}<br>${esc(SITE.street)}<br>${esc(SITE.town)} | ${esc(SITE.postcode)}</address></div>
        <p>Phone : <a href="tel:${SITE.phoneTel}">${SITE.phone}</a><br>Email : <a href="mailto:${SITE.email}">${SITE.email}</a></p>
      </div>
    </div>
    ${soc.length ? `<h3 style="margin-top:20px">Connect with us:</h3><ul style="display:flex;gap:14px">${soc.map(([k, v]) => `<li><a href="${esc(v)}" rel="noopener" target="_blank">${esc(k[0].toUpperCase() + k.slice(1))}</a></li>`).join('')}</ul>` : ''}
    <h3 style="margin-top:22px">Sign up to the latest news</h3>
    <form class="news" data-form="newsletter"><label class="sr-only" for="nl">Email address</label><input id="nl" name="email" type="email" placeholder="Enter email address..." required autocomplete="email"><input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit">SUBMIT &gt;</button></form>
    <p class="status" role="status" aria-live="polite" style="min-height:0"></p>
  </div>
  <div class="fbottom"><div class="container">
    <span>© 2026 ${esc(SITE.name)}${SITE.companyNumber ? ` &nbsp;|&nbsp; Registration Number: ${esc(SITE.companyNumber)}` : ''}</span>
    <a href="${SITE.credit.href}" target="_blank" rel="noopener">${esc(SITE.credit.text)}</a>
  </div></div>
</footer>
<div class="cookie" id="cookie" role="dialog" aria-label="Cookie notice" hidden>
  <span>This website uses only essential cookies and storage needed for it to work. See our <a href="/cookie-policy">Cookie Policy</a>.</span>
  <button class="btn btn-dark" id="cookie-ok" type="button">OK</button>
</div>
<script src="/assets/app.js" defer></script>
</body>
</html>`;
}

const crumbs = (label) => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${esc(label)}</nav>`;
const breadcrumbLd = (label, p) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url + '/' },
    { '@type': 'ListItem', position: 2, name: label, item: SITE.url + p },
  ],
});

const pages = []; // {path, html, priority}
function add(p, meta, body, priority = '0.6') {
  const html = head({ ...meta, path: p }) + header(p) + body + footer();
  pages.push({ path: p, html, priority, noindex: !!meta.noindex });
}
const inner = (label, p, title, desc, content, extraLd = []) =>
  add(p, { title, desc, ld: [breadcrumbLd(label, p), ...extraLd] },
    `<div class="container">${crumbs(label)}<article class="page"><h1>${esc(label)}</h1>${content}</article></div>`);

const FAQ = [
  ['Who can buy from Midnight Gray Wholesale?', 'Our range is for trade customers such as retailers, traders and businesses. Please register for a trade account to get started. If you are not sure whether you qualify, contact us.'],
  ['How do I register for a trade account?', 'Use the Register tab on our Trade Account page, fill in your business details and submit the form. Our team will contact you.'],
  ['How do I see trade prices?', 'Trade prices are shown to registered trade customers. Register for an account or log in to continue.'],
  ['Which product categories do you supply?', CATS.map((c) => c.name).join(', ') + '.'],
  ['What information do I need to register?', 'We ask for your business name, a contact name, email address and phone number, and the type of business. A VAT number is optional.'],
  ['Can I buy without a trade account?', 'Our range and pricing are for approved trade customers, so we ask you to register first.'],
  ['Do you sell to the public?', 'Our website is for trade customers. Please contact us if you have a question about whether we can help.'],
  ['How long does account approval take?', 'Our team reviews every application and will be in touch after you submit the registration form.'],
  ['I have forgotten my password. What should I do?', `Please contact our team on ${SITE.phone} or through our contact page and we will help.`],
  ['Do you deliver?', 'Delivery options and charges are confirmed to trade customers directly. Please contact us to ask.'],
  ['What is your returns policy?', 'Returns for trade orders are covered by the terms agreed with your account. Please see our Returns Policy page or contact us before sending anything back.'],
  ['How can I contact you, and where are you based?', `Call ${SITE.phone}, email ${SITE.email} or use the form on our Contact Us page. We are at ${ADDRESS}.`],
];

/* ---------- HOME ---------- */
const heroLeft = [
  { img: 'hero/hero-left-1', h: 'Trade Supplies for Every Job', p: 'Building Materials, Plumbing and more', b: 'Register Now', href: '/trade-access?tab=register' },
  { img: 'hero/hero-left-2', h: 'Plumbing Essentials', p: 'Trade accounts only', b: 'Register Now', href: '/trade-access?tab=register' },
  { img: 'hero/hero-left-3', h: 'Home & Garden Range', p: 'Wholesale for retailers and traders', b: 'Register Now', href: '/trade-access?tab=register' },
];
const heroRight = [
  { img: 'hero/hero-right-1', h: 'Lighting & Electrical', p: 'Login for trade pricing', b: 'Login', href: '/trade-access?tab=login' },
  { img: 'hero/hero-right-2', h: 'Catering Equipment', p: 'Equip your kitchen', b: 'Login', href: '/trade-access?tab=login' },
];
const slider = (arr, label, first) => `<div class="slider" data-slider role="region" aria-roledescription="carousel" aria-label="${label}">
${arr.map((s, i) => `<div class="slide${i === 0 ? ' on' : ''}">${pic(s.img, s.h, { eager: first && i === 0, w: 1000, h: 400 })}<div class="slide-text"><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p><a class="btn" href="${s.href}">${esc(s.b)}</a></div></div>`).join('')}
<div class="dots"></div></div>`;

const prodItems = CATS.filter((c) => c.product);
const brandFiles = fs.existsSync(path.join(PUB, 'images/brands'))
  ? fs.readdirSync(path.join(PUB, 'images/brands')).filter((f) => /\.(png|jpe?g|webp|svg)$/i.test(f)).sort()
  : [];

const homeLd = [
  {
    '@context': 'https://schema.org', '@type': 'WholesaleStore', name: SITE.name, url: SITE.url, telephone: SITE.phoneTel,
    email: SITE.email,
    address: { '@type': 'PostalAddress', streetAddress: SITE.street, addressLocality: SITE.town, postalCode: SITE.postcode, addressCountry: 'GB' },
    ...(find('logo/logo') ? { logo: SITE.url + find('logo/logo'), image: SITE.url + find('logo/logo') } : {}),
  },
  { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url },
];

add('/', {
  title: `Trade Wholesale Supplier Oldbury | ${SITE.name}`,
  desc: `Trade wholesale supplier in Oldbury, West Midlands. Building materials, plumbing, home & garden, lighting & electrical, food & beverages, catering equipment and automotive. Register for a trade account.`,
  ld: homeLd,
}, `<div class="container">
<h1 class="sr-only">${esc(SITE.name)} | Trade Wholesale Supplier in ${SITE.town}, West Midlands</h1>
<section class="hero" aria-label="Featured">${slider(heroLeft, 'Featured ranges', true)}${slider(heroRight, 'More ranges', false)}</section>

<section class="panels" aria-label="Trade account">
  <div><h2 class="panel-h"><b>REGISTER</b> FOR A TRADE ACCOUNT</h2><div class="panel-b"><p><strong>Register today</strong> for access to our wholesale range and trade pricing.</p><a class="btn btn-green btn-wide" href="/trade-access?tab=register"><b>REGISTER HERE</b> FOR A TRADE ACCOUNT</a></div></div>
  <div><h2 class="panel-h">EXISTING TRADE CUSTOMERS <b>LOGIN HERE</b></h2><div class="panel-b">
    <form action="/trade-access" method="get"><input type="hidden" name="tab" value="login">
      <div class="fields"><div class="field"><label for="hu">Username:</label><input id="hu" autocomplete="username"></div><div class="field"><label for="hp">Password:</label><input id="hp" type="password" autocomplete="current-password"></div></div>
      <div class="panel-foot"><a href="/contact">Forgotten your password?</a><button class="btn" type="submit">LOGIN</button></div>
    </form></div></div>
</section>

<hr class="rule">
<section class="tiles" aria-label="Product categories">
${CATS.map((c) => `<a class="tile" href="${catLink(c)}">${pic('tiles/' + c.slug, c.name, { w: 600, h: 400 })}<span class="tile-label">${esc(c.name)}</span></a>`).join('\n')}
<a class="tile tile-cta" href="/trade-access?tab=register"><strong>Trade Account</strong><span>Register for trade pricing</span></a>
</section>
<hr class="rule">

<section aria-label="Products">
<div class="tabs" role="tablist" aria-label="Product groups">
  <button role="tab" type="button" aria-selected="true" data-ptab="best">Best Sellers</button>
  <button role="tab" type="button" aria-selected="false" data-ptab="latest">Latest Products</button>
  <button role="tab" type="button" aria-selected="false" data-ptab="offers">Special Offers</button>
</div>
<div class="carousel" data-carousel>
  <button class="arrow prev" type="button" aria-label="Previous products">${I.chevL}</button>
  <div class="track" data-products>
    ${prodItems.map((c) => `<a class="pitem" href="${catLink(c)}"><div class="pimg">${pic('products/' + c.product, c.name, { w: 400, h: 400 })}</div><div class="ptitle">${esc(c.name)}</div><div class="plogin">Login to see Trade Prices</div></a>`).join('\n    ')}
  </div>
  <button class="arrow next" type="button" aria-label="Next products">${I.chevR}</button>
</div>
</section>
</div>

${brandFiles.length ? `<section class="brands" id="brands" aria-label="Our brands"><div class="container">
<h2 class="band-title"><a href="/our-brands" style="color:inherit;text-decoration:none">Our Brands</a></h2>
<div class="carousel" data-carousel><button class="arrow prev" type="button" aria-label="Previous brands">${I.chevL}</button>
<div class="track">${brandFiles.map((f) => `<div class="bitem"><img src="/images/brands/${f}" alt="${esc(f.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '))}" width="160" height="60" loading="lazy"></div>`).join('')}</div>
<button class="arrow next" type="button" aria-label="Next brands">${I.chevR}</button></div></div></section>` : ''}

<div class="container">
<section class="steps" aria-labelledby="how-h"><h2 id="how-h" class="sec-title">How trade accounts work</h2>
<ol class="steps-list">
<li><span class="n">1</span><h3>Register</h3><p>Complete our short trade account form with your business details.</p></li>
<li><span class="n">2</span><h3>We get in touch</h3><p>Our team reviews your application and contacts you.</p></li>
<li><span class="n">3</span><h3>Access the range</h3><p>Once your account is approved you can see our range and trade pricing.</p></li>
</ol>
<p class="center"><a class="btn btn-green" href="/trade-access?tab=register">Register for a Trade Account</a> <a class="btn btn-dark" href="/how-to-register">Learn more</a></p>
</section>

<section class="why" aria-labelledby="why-h"><h2 id="why-h" class="sec-title">Why trade with ${esc(SITE.name)}</h2>
<div class="why-grid">
<div><h3>Seven categories</h3><p>From building materials to catering equipment, one supplier for a wide general wholesale range.</p></div>
<div><h3>Trade customers only</h3><p>Our range and pricing are set up for retailers, traders and businesses.</p></div>
<div><h3>Based in ${SITE.town}</h3><p>Find us at ${esc(ADDRESS)} in the West Midlands.</p></div>
<div><h3>Easy to reach</h3><p>Talk to our team on <a href="tel:${SITE.phoneTel}">${SITE.phone}</a> or send us a message online.</p></div>
</div></section>

<section class="about">
<div>
  <h2>Trade Wholesale Supplier in ${SITE.town}, West Midlands</h2>
  <p>${esc(SITE.name)} is a trade wholesaler based at ${esc(ADDRESS)}, serving retailers, traders and businesses across the UK.</p>
  <p>We supply a general wholesale range across seven categories: ${CATS.slice(0, -1).map((c) => c.name).join(', ')} and ${CATS.at(-1).name}. Whether you stock a shop, run a trade counter or buy for your own business, you can <a href="/categories">browse our categories</a> and register for an account.</p>
  <p>Trade accounts give you access to our range and trade pricing. Register online and our team will be in touch, or call us on <a href="tel:${SITE.phoneTel}">${SITE.phone}</a>.</p>
  <a class="btn btn-dark" href="/trade-access?tab=register">Register for a Trade Account</a>
</div>
${pic('about/warehouse', `${SITE.name} warehouse`, { w: 560, h: 420 })}
</section>

<section class="faq-teaser" aria-labelledby="faqt-h"><h2 id="faqt-h" class="sec-title">Frequently asked questions</h2>
${FAQ.slice(0, 4).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
<p class="center"><a href="/faq">See all FAQs</a></p>
</section>

<section class="cta-band" aria-label="Get in touch">
<div><h2>Ready to trade with us?</h2><p>Register for a trade account, or call our team on <a href="tel:${SITE.phoneTel}">${SITE.phone}</a>.</p></div>
<div><a class="btn btn-yellow" href="/trade-access?tab=register">Register Now</a> <a class="btn btn-dark" href="/contact">Contact Us</a></div>
</section>
</div>`, '1.0');

/* ---------- TRADE ACCESS ---------- */
add('/trade-access', {
  title: `Trade Account Login & Registration | ${SITE.name}`,
  desc: `Register for a trade account or log in to ${SITE.name}, trade wholesale supplier in ${SITE.town}. Access our range and trade pricing.`,
  ld: [breadcrumbLd('Trade Account', '/trade-access')],
}, `<div class="container">${crumbs('Trade Account')}
<div class="page" style="max-width:760px">
<h1>Trade Account Login &amp; Registration</h1>
<p id="cat-banner" class="notice" hidden></p>
<script type="application/json" id="cat-map">${JSON.stringify(Object.fromEntries(CATS.map((c) => [c.slug, c.name])))}</script>
<div class="tab-btns" role="tablist">
  <button role="tab" type="button" data-tab="register" aria-selected="true">Register</button>
  <button role="tab" type="button" data-tab="login" aria-selected="false">Login</button>
</div>
<div class="card tabpanel" id="tab-register" style="border-radius:0">
  <h2 style="margin-top:0">Register for a trade account</h2>
  <p>Our wholesale range is for trade customers. Tell us about your business and our team will be in touch.</p>
  <form class="form" data-form="trade">
    <div class="row"><div class="field"><label for="r-bn">Business name *</label><input id="r-bn" name="business_name" required maxlength="160"></div><div class="field"><label for="r-cn">Contact name *</label><input id="r-cn" name="contact_name" required maxlength="120" autocomplete="name"></div></div>
    <div class="row"><div class="field"><label for="r-em">Email *</label><input id="r-em" name="email" type="email" required autocomplete="email"></div><div class="field"><label for="r-ph">Phone</label><input id="r-ph" name="phone" type="tel" autocomplete="tel"></div></div>
    <div class="row"><div class="field"><label for="r-bt">Business type</label><select id="r-bt" name="business_type"><option value="">Select...</option><option>Retailer</option><option>Builder / Contractor</option><option>Plumber / Electrician</option><option>Caterer / Hospitality</option><option>Online seller</option><option>Other</option></select></div><div class="field"><label for="r-vat">VAT number (optional)</label><input id="r-vat" name="vat_number" maxlength="40"></div></div>
    <div class="field"><label for="r-msg">Which categories are you interested in?</label><textarea id="r-msg" name="message" maxlength="3000"></textarea></div>
    <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <label class="check"><input type="checkbox" name="consent" value="yes" required><span>I agree to ${esc(SITE.name)} contacting me about my application and have read the <a href="/privacy-policy">Privacy Policy</a>.</span></label>
    <button class="btn btn-green" type="submit">Submit application</button>
    <p class="status" role="status" aria-live="polite"></p>
  </form>
</div>
<div class="card tabpanel" id="tab-login" style="border-radius:0" hidden>
  <h2 style="margin-top:0">Existing trade customers</h2>
  <form class="form" id="login-form">
    <div class="field"><label for="l-u">Username</label><input id="l-u" autocomplete="username" required></div>
    <div class="field"><label for="l-p">Password</label><input id="l-p" type="password" autocomplete="current-password" required></div>
    <button class="btn" type="submit">LOGIN</button>
    <p class="status" id="login-status" role="status" aria-live="polite"></p>
    <p><a href="/contact">Forgotten your password?</a></p>
  </form>
</div>
<noscript><p class="notice">JavaScript is needed to switch between the login and register tabs.</p></noscript>
</div></div>`, '0.8');

/* ---------- ABOUT ---------- */
inner('About Us', '/about', `About Us | ${SITE.name} Trade Wholesaler Oldbury`,
  `About ${SITE.name}, a trade wholesale supplier based in ${SITE.town}, West Midlands, supplying seven product categories to UK trade customers.`,
  `<p>${esc(SITE.name)} is a trade wholesaler based at ${esc(ADDRESS)}. We supply retailers, traders and businesses across the UK.</p>
<h2>What we supply</h2><p>Our general wholesale range covers seven categories:</p>
<ul>${CATS.map((c) => `<li><a href="${catLink(c)}">${esc(c.name)}</a></li>`).join('')}</ul>
<h2>Trade accounts</h2><p>Our range and trade pricing are available to registered trade customers. You can <a href="/trade-access?tab=register">register for a trade account</a> online and our team will be in touch.</p>
<h2>Visit or contact us</h2><p>We are at ${esc(ADDRESS)}. Call <a href="tel:${SITE.phoneTel}">${SITE.phone}</a> or use our <a href="/contact">contact page</a>.</p>`, []);

/* ---------- CONTACT ---------- */
inner('Contact Us', '/contact', `Contact Us | ${SITE.name}, ${SITE.town}`,
  `Contact ${SITE.name} at ${ADDRESS}. Call ${SITE.phone} or send us a message.`,
  `<div class="two"><div>
<p><strong>${esc(SITE.name)}</strong><br>${esc(SITE.street)}<br>${esc(SITE.town)}<br>${esc(SITE.postcode)}</p>
<p>Phone: <a href="tel:${SITE.phoneTel}">${SITE.phone}</a><br>Email: <a href="mailto:${SITE.email}">${SITE.email}</a></p>
<iframe class="map" title="Map showing ${esc(ADDRESS)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(ADDRESS + ', UK')}&output=embed"></iframe>
</div><div class="card"><h2 style="margin-top:0">Send us a message</h2>
<form class="form" data-form="contact">
<div class="field"><label for="c-n">Name *</label><input id="c-n" name="name" required maxlength="120" autocomplete="name"></div>
<div class="field"><label for="c-e">Email *</label><input id="c-e" name="email" type="email" required autocomplete="email"></div>
<div class="field"><label for="c-p">Phone</label><input id="c-p" name="phone" type="tel" autocomplete="tel"></div>
<div class="field"><label for="c-m">Message *</label><textarea id="c-m" name="message" required maxlength="3000"></textarea></div>
<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<label class="check"><input type="checkbox" name="consent" value="yes" required><span>I agree to ${esc(SITE.name)} contacting me about this enquiry. See our <a href="/privacy-policy">Privacy Policy</a>.</span></label>
<button class="btn btn-dark" type="submit">Send message</button><p class="status" role="status" aria-live="polite"></p>
</form></div></div>`, []);

/* ---------- DELIVERY ---------- */
inner('Delivery', '/delivery', `Delivery | ${SITE.name}`,
  `Delivery information for ${SITE.name} trade customers. Contact us for delivery options and charges.`,
  `<p>Delivery options and charges depend on your order and location, and are confirmed to trade customers directly.</p>
<p>To ask about delivery, call us on <a href="tel:${SITE.phoneTel}">${SITE.phone}</a>, email <a href="mailto:${SITE.email}">${SITE.email}</a> or use our <a href="/contact">contact form</a>.</p>
<p>You can also visit us at ${esc(ADDRESS)}. New customers should first <a href="/trade-access?tab=register">register for a trade account</a>.</p>`, []);

/* ---------- FAQ ---------- */

inner('FAQ', '/faq', `FAQ | ${SITE.name}`,
  `Answers to common questions about trade accounts, categories, delivery and contacting ${SITE.name}.`,
  FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(''),
  [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }]);

/* ---------- LEGAL ---------- */
const legalId = `${esc(SITE.name)}${SITE.companyNumber ? `, company number ${esc(SITE.companyNumber)}` : ''}, ${esc(ADDRESS)}`;
inner('Privacy Policy', '/privacy-policy', `Privacy Policy | ${SITE.name}`,
  `How ${SITE.name} collects, uses and protects your personal data under UK GDPR.`,
  `<p><em>Last updated: ${SITE.updated}</em></p>
<h2>Who we are</h2><p>This website is operated by ${legalId} ("we", "us"). We are the data controller for personal data collected through this website. Contact: <a href="mailto:${SITE.email}">${SITE.email}</a>, ${SITE.phone}.</p>
<h2>What data we collect</h2><ul>
<li><strong>Trade account applications:</strong> business name, contact name, email, phone, business type, VAT number (optional) and your message.</li>
<li><strong>Contact enquiries:</strong> name, email, phone and your message.</li>
<li><strong>Newsletter:</strong> your email address.</li>
<li><strong>Technical data:</strong> IP address and basic request data processed by our hosting provider to deliver and secure the site.</li></ul>
<h2>Why we use it and our legal basis</h2><ul>
<li>To respond to enquiries and assess trade account applications (legitimate interests, and steps requested before entering a contract).</li>
<li>To send news and updates if you sign up (consent, which you can withdraw at any time).</li>
<li>To keep the website secure and working (legitimate interests).</li></ul>
<h2>Who we share it with</h2><p>We use service providers to run the website and send email, including our hosting provider (Vercel) and our email delivery provider (Resend). They process data on our behalf. Some providers may process data outside the UK; where they do, appropriate safeguards are used. We do not sell your data.</p>
<h2>How long we keep it</h2><p>We keep personal data only for as long as needed for the purpose it was collected, including any legal or accounting requirements, then delete it.</p>
<h2>Your rights</h2><p>You have the right to access, correct, erase or restrict your data, to object to processing, to data portability, and to withdraw consent. Contact us at <a href="mailto:${SITE.email}">${SITE.email}</a>. You can also complain to the Information Commissioner's Office at <a href="https://ico.org.uk" rel="noopener">ico.org.uk</a>.</p>
<h2>Cookies</h2><p>See our <a href="/cookie-policy">Cookie Policy</a>.</p>
<h2>Changes</h2><p>We may update this policy and will change the date above when we do.</p>`, []);

inner('Terms & Conditions', '/terms-and-conditions', `Terms & Conditions | ${SITE.name}`,
  `Website and trade account terms for ${SITE.name}.`,
  `<p><em>Last updated: ${SITE.updated}</em></p>
<h2>About these terms</h2><p>These terms apply to your use of this website, operated by ${legalId}. By using the site you accept them.</p>
<h2>Trade customers only</h2><p>Our range and prices are for trade customers. Access to prices and ordering is available only to registered trade accounts. We may approve, refuse or withdraw an account at our discretion.</p>
<h2>Information on this website</h2><p>We take care to keep information accurate, but product ranges, availability and prices may change and nothing on this website is a binding offer. Prices are shown to approved trade customers only.</p>
<h2>Orders and supply</h2><p>Terms of supply, pricing, delivery and payment are agreed with approved trade customers directly and confirmed at the time of order.</p>
<h2>Acceptable use</h2><p>You must not misuse the website, attempt to gain unauthorised access, or use it for unlawful purposes. Content on this website, including text, images and logos, belongs to us or our licensors and may not be copied without permission. Third-party brand names and logos belong to their owners.</p>
<h2>Liability</h2><p>Nothing limits liability for death or personal injury caused by negligence, fraud, or anything that cannot be excluded by law. Otherwise, to the extent permitted by law, we are not liable for loss arising from use of, or inability to use, this website.</p>
<h2>Links to other sites</h2><p>We are not responsible for the content of third-party websites linked from this site.</p>
<h2>Governing law</h2><p>These terms are governed by the laws of England and Wales and the courts of England and Wales have jurisdiction.</p>
<h2>Contact</h2><p>${SITE.phone} | <a href="mailto:${SITE.email}">${SITE.email}</a></p>`, []);

inner('Cookie Policy', '/cookie-policy', `Cookie Policy | ${SITE.name}`,
  `How ${SITE.name} uses cookies and browser storage.`,
  `<p><em>Last updated: ${SITE.updated}</em></p>
<h2>What are cookies</h2><p>Cookies are small files stored on your device. Similar technologies, such as browser storage, work in the same way.</p>
<h2>What we use</h2><p>This website uses only essential storage, for example to remember that you have seen our cookie notice. These do not track you and do not need consent.</p>
<h2>Third-party content</h2><p>Our Contact page may show an embedded Google Map and the site loads fonts from Google Fonts. These providers may receive technical data such as your IP address when you load those items. See Google's privacy information for details.</p>
<h2>Analytics and advertising</h2><p>We do not currently use analytics or advertising cookies. If this changes, we will update this policy and ask for your consent first.</p>
<h2>Managing cookies</h2><p>You can block or delete cookies in your browser settings. Blocking essential storage may mean the cookie notice appears again.</p>
<h2>Contact</h2><p><a href="mailto:${SITE.email}">${SITE.email}</a></p>`, []);

/* ---------- OUR BRANDS ---------- */
const BRANDS = ['Bosch','Stanley','Dulux','Ronseal','Hozelock','Karcher','Draper','Philips','Osram','Duracell','WD-40','Dettol'];
const brandSlug = (n) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
inner('Our Brands', '/our-brands', `Our Brands | ${SITE.name}`,
  `Brands supplied by ${SITE.name} to trade customers across building materials, plumbing, home and garden, lighting, food and beverages, catering and automotive.`,
  `<p>We supply trade customers with well-known brands across our seven categories. Register for a trade account to see the full range and trade pricing.</p>
<div class="brand-grid">${BRANDS.map((n) => { const f = find('brands/' + brandSlug(n)); return `<div class="brand-card">${f ? `<img src="${f}" alt="${esc(n)}" width="200" height="90" loading="lazy">` : `<span class="brand-name">${esc(n)}</span>`}</div>`; }).join('')}</div>
<p class="center"><a class="btn btn-green" href="/trade-access?tab=register">Register for a Trade Account</a> <a class="btn btn-dark" href="/categories">View categories</a></p>
<p style="font-size:13px;color:#666">All brand names and logos are the property of their respective owners. Availability varies.</p>`);

/* ---------- CATEGORIES ---------- */
inner('Our Categories', '/categories', `Wholesale Categories | ${SITE.name}`,
  `Browse the seven wholesale categories supplied by ${SITE.name} in ${SITE.town}: ${CATS.map((c) => c.name).join(', ')}.`,
  `<p>${esc(SITE.name)} supplies a general wholesale range to trade customers across seven categories. Register for a trade account to see the range and trade pricing.</p>
${CATS.map((c) => `<h2>${esc(c.name)}</h2><p>${esc(c.desc)}</p><p><a href="${catLink(c)}">Register or log in for ${esc(c.name)} trade pricing &gt;</a></p>`).join('')}
<div class="notice">Not registered yet? <a href="/trade-access?tab=register">Apply for a trade account</a> or call us on <a href="tel:${SITE.phoneTel}">${SITE.phone}</a>.</div>`,
  [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Wholesale categories', itemListElement: CATS.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: SITE.url + catLink(c) })) }]);

/* ---------- HOW TO REGISTER ---------- */
inner('How to Register', '/how-to-register', `How to Register for a Trade Account | ${SITE.name}`,
  `How to open a trade account with ${SITE.name}: what you need, how to apply and what happens next.`,
  `<p>Opening a trade account with ${esc(SITE.name)} takes a few minutes.</p>
<h2>Step 1: Fill in the form</h2><p>Go to our <a href="/trade-access?tab=register">Trade Account page</a> and complete the registration form with your business name, contact details and business type. A VAT number is optional.</p>
<h2>Step 2: We review your application</h2><p>Our team reviews every application and will get in touch with you.</p>
<h2>Step 3: Access the range</h2><p>Once your account is approved you can see our range and trade pricing.</p>
<h2>Who can apply?</h2><ul><li>Retailers and online sellers</li><li>Builders, contractors and trades</li><li>Plumbers and electricians</li><li>Caterers and hospitality businesses</li><li>Garages and motor traders</li></ul>
<p>Need help? Call <a href="tel:${SITE.phoneTel}">${SITE.phone}</a> or use our <a href="/contact">contact page</a>. You can also read our <a href="/faq">FAQ</a>.</p>
<p><a class="btn btn-green" href="/trade-access?tab=register">Register for a Trade Account</a></p>`, []);

/* ---------- RETURNS ---------- */
inner('Returns Policy', '/returns-policy', `Returns Policy | ${SITE.name}`,
  `Returns and refunds information for trade customers of ${SITE.name}.`,
  `<p><em>Last updated: ${SITE.updated}</em></p>
<p>This page explains how returns work for trade customers of ${esc(SITE.name)}. Your statutory rights are not affected.</p>
<h2>Before you send anything back</h2><p>Please contact us first on <a href="tel:${SITE.phoneTel}">${SITE.phone}</a> or at <a href="mailto:${SITE.email}">${SITE.email}</a> with your order details and the reason for the return, so we can confirm the next steps.</p>
<h2>Faulty or incorrect goods</h2><p>If you receive goods that are faulty, damaged or not what you ordered, please tell us as soon as possible so that we can put it right.</p>
<h2>Trade account terms</h2><p>Terms for returns, credit and refunds on trade orders are agreed with your account and confirmed at the time of order. See also our <a href="/terms-and-conditions">Terms &amp; Conditions</a>.</p>
<h2>Contact</h2><p>${esc(ADDRESS)}<br>${SITE.phone}</p>`, []);

/* ---------- ACCESSIBILITY ---------- */
inner('Accessibility Statement', '/accessibility', `Accessibility Statement | ${SITE.name}`,
  `Accessibility statement for the ${SITE.name} website.`,
  `<p><em>Last updated: ${SITE.updated}</em></p>
<p>${esc(SITE.name)} wants as many people as possible to be able to use this website. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 level AA.</p>
<h2>What we do</h2><ul><li>Use clear headings, labelled forms and descriptive link text.</li><li>Support keyboard navigation and visible focus states.</li><li>Provide text alternatives for images.</li><li>Design pages that work on phones, tablets and desktops.</li></ul>
<h2>Known limitations</h2><p>Some content, such as the embedded map on the Contact page, is provided by third parties and may not be fully accessible.</p>
<h2>Tell us about a problem</h2><p>If you have trouble using any part of this website, call <a href="tel:${SITE.phoneTel}">${SITE.phone}</a> or email <a href="mailto:${SITE.email}">${SITE.email}</a> and we will try to help or provide the information in another way.</p>`, []);

/* ---------- SITE MAP ---------- */
inner('Site Map', '/site-map', `Site Map | ${SITE.name}`, `All pages on the ${SITE.name} website.`,
  `<div class="sitemap-list"><h2 style="margin-top:0">Main pages</h2><ul>
<li><a href="/">Home</a></li><li><a href="/trade-access">Trade Account Login &amp; Registration</a></li><li><a href="/about">About Us</a></li><li><a href="/contact">Contact Us</a></li><li><a href="/how-to-register">How to Register</a></li><li><a href="/categories">Our Categories</a></li><li><a href="/our-brands">Our Brands</a></li><li><a href="/delivery">Delivery</a></li><li><a href="/returns-policy">Returns Policy</a></li><li><a href="/faq">FAQ</a></li></ul>
<h2>Categories</h2><ul>${CATS.map((c) => `<li><a href="${catLink(c)}">${esc(c.name)}</a></li>`).join('')}</ul>
<h2>Legal</h2><ul><li><a href="/privacy-policy">Privacy Policy</a></li><li><a href="/terms-and-conditions">Terms &amp; Conditions</a></li><li><a href="/cookie-policy">Cookie Policy</a></li><li><a href="/accessibility">Accessibility</a></li></ul></div>`, []);

/* ---------- WRITE FILES ---------- */
for (const p of pages) {
  const dir = p.path === '/' ? PUB : path.join(PUB, p.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), p.html);
}
// 404
const nf = head({ title: `Page not found | ${SITE.name}`, desc: 'Page not found.', path: '/404', noindex: true }) + header('/404') +
  `<div class="container"><div class="page"><h1>Page not found</h1><p>Sorry, we could not find that page.</p><p><a class="btn" href="/">Back to home</a> <a class="btn btn-dark" href="/contact">Contact us</a></p></div></div>` + footer();
fs.writeFileSync(path.join(PUB, '404.html'), nf);

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(PUB, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  pages.filter((p) => !p.noindex).map((p) => `<url><loc>${SITE.url}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod><priority>${p.priority}</priority></url>`).join('\n') + `\n</urlset>\n`);
fs.writeFileSync(path.join(PUB, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

console.log(`Built ${pages.length} pages + 404, sitemap, robots. Brands found: ${brandFiles.length}.`);
