import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  seoDefaults,
  upgradeSeo,
  fillProductSeo,
  metadataFor,
  metadataHead,
  jsonForHtml,
  languageFor,
  productSeo,
} from '../domain/seo';
import { productHeading } from '../domain/product-presentation';
import { productEnquiry } from '../domain/product-enquiry';
import { initialPublicHtml } from '../api/seo-html';
import { bearingProducts } from '../domain/catalog';
import { COMPANY_INFO, upgradeCompanyGeography } from '../domain/company';
import { siteExtras } from '../domain/site-content';
import { breadcrumbsFor } from '../domain/breadcrumbs';
import { llmsText } from '../domain/llms';
import { auditPublishedSeo } from '../lib/seo-audit';
import { publicHref } from '../lib/public-links';
import { catalogHubs, hubPath } from '../domain/catalog-hubs';
const p = bearingProducts[0];
void test('specific reading notes require the original identity and a linked recorded review', () => {
  const item = { ...p, slug: 'ntn-7207', code: '7207', technicalSources: [{ manufacturer: 'NTN', sourceType: 'official_product_table' as const, reference: 'NTN Europe E-Shop: NTN 7207; exact product-definition and performance table', url: 'https://eshop.ntn-snr.com/en/product/7207-NTN/7207', verifiedAt: '2026-11-29' }] };
  assert.match(productEnquiry(item, false).readingNote!, /exact NTN 7207/);
  assert.match(productEnquiry(item, true).readingNote!, /NTN 7207/);
  assert.equal(productEnquiry({ ...item, code: '7207B' }, false).readingNote, undefined);
  assert.equal(productEnquiry({ ...item, technicalSources: [] }, false).readingNote, undefined);
  assert.equal(productEnquiry({ ...item, technicalSources: [{ ...item.technicalSources[0], url: undefined }] }, false).readingNote, undefined);
});
const content = {
  ...siteExtras,
  hero: {
    titleEn: 'Published hero title',
    titleFa: 'عنوان منتشرشده صفحه اصلی',
    descriptionEn: 'Published hero description',
  },
  engineering: { titleEn: 'Make the numbers work' },
  contact: { titleEn: 'Contact the team' },
};

void test('legacy annotated designations appear once without changing identity or owner metadata', () => {
  const examples = [
    { code: '1309 EKTN9 (Self-Aligning Tapered Bore)', nameEn: 'Self-Aligning Ball Bearing 1309 EKTN9', nameFa: 'بلبرینگ خودتنظیم کونیک 1309 EKTN9', designation: '1309 EKTN9' },
    { code: 'INA NK 25/20 Heavy Needle Roller', nameEn: 'INA NK 25/20 Heavy-Duty Needle Roller Bearing', nameFa: 'رولبرینگ سوزنی سنگین بدون رینگ داخلی INA NK 25/20', designation: 'INA NK 25/20' },
    { code: '23228 CC/W33 (Heavy Mining SAG Mill)', nameEn: 'Heavy Mining SAG Mill Spherical Bearing 23228 CC/W33', nameFa: 'رولبرینگ بشکه‌ای سنگین آسیاب معدن 23228 CC/W33', designation: '23228 CC/W33' },
  ];
  for (const example of examples) {
    const item = { ...p, ...example, brands: [], technicalSources: [] };
    const before = JSON.stringify(item);
    for (const fa of [false, true]) {
      const name = item[fa ? 'nameFa' : 'nameEn'];
      const oldTitle = `${item.code} ${name} | ${fa ? 'پولاد چرخش آرین تک' : 'Polad Charkhesh Arian Tak'}`;
      const saved = { ...item, [fa ? 'metaTitleFa' : 'metaTitleEn']: oldTitle };
      const result = productSeo(saved, fa);
      assert.equal(result.title, `${name} | ${fa ? 'پولاد چرخش آرین تک' : 'Polad Charkhesh Arian Tak'}`);
      assert.equal(productHeading(item, fa), name);
      assert.equal(result.title.split(example.designation).length - 1, 1);
      const custom = { ...saved, [fa ? 'metaTitleFa' : 'metaTitleEn']: 'Owner title · کد اختصاصی' };
      assert.equal(productSeo(custom, fa).title, 'Owner title · کد اختصاصی');
      const graph = metadataFor('/product/' + item.slug, fa, seoDefaults, COMPANY_INFO, item).structuredData['@graph'];
      assert.equal(graph.find(node => node['@type'] === 'Thing')?.identifier, item.code);
    }
    assert.equal(JSON.stringify(item), before);
  }
  for (const code of ['6205-2RS1/C3', 'constructor']) {
    const suffix = { ...p, code, nameEn: '6205 bearing', brands: [], technicalSources: [] };
    assert.ok(productHeading(suffix, false).includes(code));
    assert.ok(productSeo({ ...suffix, metaTitleEn: '' }, false).title.includes(code));
  }
});

void test('initial product guidance distinguishes assembly dimensions and family-only sources', () => {
  for (const fa of [false, true]) {
    const product = { ...p, schematicType: 'tapered' as const, technicalSources: [{ manufacturer: 'Reference maker', sourceType: 'official_catalog' as const, url: 'https://example.org/catalog.pdf', reference: 'Family reference only', verifiedAt: '2026-12-06' }] };
    const before = JSON.stringify(product);
    const guide = productEnquiry(product, fa);
    const html = initialPublicHtml('/product/' + product.slug, fa, { products: [product], company: COMPANY_INFO, content, seo: seoDefaults, hostname: 'poladcharkhesh.ir' }, false, product);
    assert.ok(guide.steps[1].includes('T'));
    assert.ok(html.includes(guide.title));
    assert.ok(html.includes(guide.sourceNote));
    assert.ok(html.includes('https://poladcharkhesh.' + (fa ? 'ir' : 'com') + '/#contact'));
    assert.equal(JSON.stringify(product), before);
  }
});

void test('reported technical catalog pages retain identity and breadcrumbs without ineligible Product snippets in either language', () => {
  for (const slug of ['51210', 'skf-6206-2rz']) {
    const product = bearingProducts.find(item => item.slug === slug);
    assert.ok(product, `Reported catalog record ${slug} exists`);
    const before = JSON.stringify(product);
    for (const fa of [false, true]) {
      const data = metadataFor('/product/' + slug, fa, seoDefaults, COMPANY_INFO, product);
      const graph = data.structuredData['@graph'];
      const page = graph.find(item => item['@type'] === 'WebPage');
      const item = graph.find(item => item['@type'] === 'Thing');
      assert.ok(page && item);
      assert.equal(item.identifier, product.code);
      assert.equal(item.description, product[fa ? 'descriptionFa' : 'descriptionEn']);
      assert.deepEqual(page.mainEntity, { '@id': item['@id'] });
      assert.deepEqual(item.mainEntityOfPage, { '@id': page['@id'] });
      assert.equal(graph.filter(item => item['@type'] === 'BreadcrumbList').length, 1);
      const check = (value: unknown): void => {
        if (!value || typeof value !== 'object') return;
        for (const [key, child] of Object.entries(value)) {
          if (key === '@type') assert.ok(!['Product', 'Offer', 'Review', 'AggregateRating'].includes(String(child)));
          assert.ok(!['offers', 'aggregateRating', 'review'].includes(key));
          check(child);
        }
      };
      check(graph);
      assert.equal(data.robots, 'index,follow,max-image-preview:large');
      assert.equal(data.canonical, `https://poladcharkhesh.${fa ? 'ir' : 'com'}/product/${slug}`);
    }
    assert.equal(JSON.stringify(product), before, 'Structured-data output cannot modify catalog records');
  }
});

void test('encoded product aliases share the clean canonical, alternate and schema URLs', () => {
  const encoded = '/product/' + p.slug!.replace('6', '%36').replace('-', '%2D');
  for (const fa of [false, true]) {
    const data = metadataFor(encoded + '/?lang=fa&item=unrelated', fa, seoDefaults, COMPANY_INFO, p);
    const clean = `https://poladcharkhesh.${fa ? 'ir' : 'com'}/product/${p.slug}`;
    assert.equal(data.canonical, clean);
    assert.equal(data.alternates.fa, 'https://poladcharkhesh.ir/product/' + p.slug);
    assert.equal(data.structuredData['@graph'].find(item => item['@type'] === 'Thing')?.url, clean);
    const crumbs = data.structuredData['@graph'].find(item => item['@type'] === 'BreadcrumbList')?.itemListElement as Array<{ item: string }>;
    assert.equal(crumbs.at(-1)?.item, clean);
  }
});

void test('initial public HTML links to canonical language routes while local previews retain language controls', () => {
  for (const fa of [false, true]) {
    const origin = 'https://poladcharkhesh.' + (fa ? 'ir' : 'com');
    const published = initialPublicHtml('/catalog', fa, { company: COMPANY_INFO, content, products: [p], seo: seoDefaults, hostname: 'poladcharkhesh.com' }, false);
    assert.ok(published.includes(`href="${origin}/product/${p.slug}"`));
    assert.ok(published.includes(`href="${origin}/engineering"`));
    assert.ok(!published.includes('?lang='));
    const preview = initialPublicHtml('/catalog', fa, { company: COMPANY_INFO, content, products: [p], seo: seoDefaults, hostname: '127.0.0.1' }, false);
    assert.ok(preview.includes(`href="/product/${p.slug}?lang=${fa ? 'fa' : 'en'}"`));
  }
  for (const hub of catalogHubs) assert.equal(publicHref(hubPath(hub)), hubPath(hub));
  assert.equal(publicHref('/product/' + p.slug + '?lang=fa'), '/product/' + p.slug + '?lang=fa');
  assert.equal(publicHref('/catalogue'), '/catalogue');
  assert.equal(publicHref('/catalog?q=6204'), '/?q=6204#catalog');
  assert.equal(publicHref('/engineering/'), '/#engineering');
});

void test('Persian brand metadata upgrades legacy defaults and preserves owner overrides', () => {
  const old = { ...seoDefaults,
    titleFa: 'پولاد چرخش آرین تک | بیرینگ صنعتی و مشاوره مهندسی',
    descriptionFa: 'کاتالوگ بیرینگ صنعتی، آب‌بند و محفظه بیرینگ پولاد چرخش آرین تک؛ مشخصات فنی، مستندات محصول، مدل سه‌بعدی و ابزارهای محاسبات مهندسی بیرینگ.',
  };
  const upgraded = upgradeSeo(old);
  assert.equal(upgraded.titleFa, 'پولاد چرخش آرین تک | تأمین تخصصی انواع بلبرینگ و رولبرینگ صنعتی');
  assert.equal(upgraded.descriptionFa, 'شرکت پولاد چرخش آرین تک؛ مرکز تخصصی تأمین، مشاوره فنی و فروش انواع بلبرینگ، رولبرینگ، یاتاقان و کاسه نمد صنعتی برندهای SKF، FAG، TIMKEN، NSK و NTN در تهران.');
  assert.equal(old.titleFa, 'پولاد چرخش آرین تک | بیرینگ صنعتی و مشاوره مهندسی');
  assert.equal(upgraded.titleEn, old.titleEn);
  assert.equal(upgraded.descriptionEn, old.descriptionEn);
  assert.deepEqual(upgraded.pages, old.pages);
  assert.deepEqual(upgradeSeo(upgraded), upgraded);
  const custom = { ...old, titleFa: 'عنوان اختصاصی مدیر', descriptionFa: 'توضیحات اختصاصی مدیر' };
  assert.deepEqual(upgradeSeo(custom), custom);
  const metadata = metadataFor('/', true, upgraded, COMPANY_INFO);
  const head = metadataHead(metadata);
  assert.ok(head.includes('<title>' + upgraded.titleFa + '</title>'));
  assert.ok(head.includes('name="description" content="' + upgraded.descriptionFa + '"'));
  assert.equal(metadata.canonical, 'https://poladcharkhesh.ir/');
});

void test('company schema shares the published bilingual identity, geography and sales contact', () => {
  const legacy = { ...COMPANY_INFO };
  delete legacy.regionFa; delete legacy.regionEn; delete legacy.countryCode;
  const upgraded = upgradeCompanyGeography(legacy);
  assert.equal(upgraded.countryCode, 'IR');
  assert.equal(upgraded.regionEn, 'Tehran');
  assert.deepEqual(upgradeCompanyGeography(upgraded), upgraded);
  assert.equal(legacy.countryCode, undefined);
  const custom = { ...upgraded, nameEn: 'Owner English name', primaryPhoneTel: 'tel:+982111111111', regionFa: 'استان سفارشی', regionEn: 'Custom province', countryCode: 'IR' };
  assert.deepEqual(upgradeCompanyGeography(custom), custom);
  for (const fa of [false, true]) {
    const metadata = metadataFor('/', fa, seoDefaults, custom, undefined, { brand: { logoUrl: '/brand/published-logo.png' } });
    const businesses = metadata.structuredData['@graph'].filter(item => item['@type'] === 'LocalBusiness');
    assert.equal(businesses.length, 1);
    const business = businesses[0];
    assert.equal(business.name, custom[fa ? 'nameFa' : 'nameEn']);
    assert.equal(business.alternateName, custom[fa ? 'nameEn' : 'nameFa']);
    assert.equal(business.logo, `https://poladcharkhesh.${fa ? 'ir' : 'com'}/brand/published-logo.png`);
    assert.deepEqual(business.contactPoint, { '@type': 'ContactPoint', telephone: '+982111111111', contactType: 'sales', areaServed: 'IR', availableLanguage: ['Persian', 'English'] });
    assert.equal((business.address as Record<string, string>).addressRegion, custom[fa ? 'regionFa' : 'regionEn']);
    assert.equal((business.address as Record<string, string>).addressCountry, 'IR');
    assert.equal(business.sameAs, undefined, 'Placeholder map URLs must not become identity claims');
    const head = metadataHead(metadata);
    assert.equal((head.match(/type="application\/ld\+json"/g) || []).length, 1);
  }
});

void test('bilingual canonicals, page overrides and robots remain consistent', () => {
  const en = metadataFor(
    '/catalog/?q=6204#catalog',
    false,
    seoDefaults,
    COMPANY_INFO,
    undefined,
    content,
    [p],
  );
  const fa = metadataFor(
    '/catalog/',
    true,
    seoDefaults,
    COMPANY_INFO,
    undefined,
    content,
    [p],
  );
  assert.equal(en.canonical, 'https://poladcharkhesh.com/catalog');
  assert.equal(fa.canonical, 'https://poladcharkhesh.ir/catalog');
  assert.deepEqual(en.alternates, fa.alternates);
  assert.equal(en.alternates['x-default'], en.canonical);
  assert.notEqual(
    en.title,
    metadataFor('/', false, seoDefaults, COMPANY_INFO).title,
  );
  assert.notEqual(
    en.description,
    metadataFor('/engineering', false, seoDefaults, COMPANY_INFO).description,
  );
  for (const [route, product, search] of [
    ['/admin/', undefined, ''],
    ['/missing', undefined, ''],
    ['/product/removed', { ...p, isArchived: true }, ''],
    ['/', undefined, 'preview=1'],
  ] as const) {
    const data = metadataFor(
      route,
      false,
      seoDefaults,
      COMPANY_INFO,
      product,
      content,
      [p],
      search,
    );
    assert.equal(data.robots, 'noindex,nofollow');
    assert.deepEqual(data.alternates, {});
    assert.deepEqual(data.structuredData['@graph'], []);
  }
  assert.equal(languageFor('poladcharkhesh.ir'), true);
  assert.equal(languageFor('poladcharkhesh.com', 'lang=fa'), true);
  assert.equal(languageFor('poladcharkhesh.ir', 'lang=en'), false);
});

void test('local business and breadcrumbs use published identity with no invented claims', () => {
  for (const fa of [false, true]) {
    for (const route of ['/catalog', '/engineering', '/product/' + p.slug]) {
      const product = route.startsWith('/product/') ? p : undefined;
      const metadata = metadataFor(route, fa, seoDefaults, COMPANY_INFO, product);
      const business = metadata.structuredData['@graph'].find(item => item['@type'] === 'LocalBusiness');
      assert.ok(business);
      assert.equal(business.name, COMPANY_INFO[fa ? 'nameFa' : 'nameEn']);
      assert.equal((business.address as { streetAddress: string }).streetAddress, COMPANY_INFO[fa ? 'addressFa' : 'addressEn']);
      for (const key of ['geo', 'aggregateRating', 'review', 'priceRange']) assert.equal(business[key], undefined);
      const crumb = metadata.structuredData['@graph'].find(item => item['@type'] === 'BreadcrumbList');
      assert.ok(crumb);
      const expected = breadcrumbsFor(route, fa, product);
      assert.deepEqual((crumb.itemListElement as Array<{ name: string }>).map(item => item.name), expected.map(item => item.label));
      const html = initialPublicHtml(route, fa, { company: COMPANY_INFO, content, products: [p] }, false, product);
      assert.match(html, /<nav class="breadcrumbs"/);
      assert.match(html, /aria-current="page"/);
    }
  }
});

void test('llms guide follows configured domains and published contact edits', () => {
  const company = { ...COMPANY_INFO, nameEn: '[Owner]\n# injection', email: 'updated@company.test' };
  const result = llmsText({ ...seoDefaults, domainEn: 'https://company.test', domainFa: 'https://company.ir' }, company, false);
  assert.ok(result.startsWith('# \\[Owner\\] \\# injection\n'));
  assert.ok(result.includes('https://company.test/catalog'));
  assert.ok(result.includes('https://company.ir/'));
  assert.ok(result.includes(company.email));
  assert.ok(!result.includes('/admin'));
  assert.match(result, /not an online shop/);
  assert.match(llmsText(seoDefaults, COMPANY_INFO, true), /کاتالوگ محصولات/);
});

void test('published SEO audit catches duplicate metadata and unfinished copy without writing records', () => {
  const snapshot = { company: COMPANY_INFO, seo: seoDefaults, content, products: [p] };
  const before = JSON.stringify(snapshot);
  assert.equal(auditPublishedSeo(snapshot).issues.length, 0);
  assert.equal(JSON.stringify(snapshot), before);
  const duplicate = { ...p, id: 'duplicate', slug: 'duplicate', descriptionEn: 'Lorem ipsum' };
  const findings = auditPublishedSeo({ ...snapshot, products: [p, duplicate] }).issues;
  assert.ok(findings.some(item => item.issue.startsWith('Duplicate title')));
  assert.ok(findings.some(item => item.issue === 'Unfinished public copy'));
  const hiddenHero = initialPublicHtml('/', false, { ...snapshot, content: { ...content, layout: { hidden: ['hero'] } } }, false);
  assert.equal((hiddenHero.match(/<h1>/g) || []).length, 1);
  assert.ok(!hiddenHero.includes(content.hero.titleEn));
});

void test('SEO defaults preserve owner edits and technical values without inventing commerce', () => {
  const custom = {
    ...p,
    metaTitleEn: 'Owner title',
    metaDescriptionFa: 'توضیح مدیر',
    keywords: ['owner keyword'],
  };
  const enriched = fillProductSeo(custom);
  assert.equal(enriched.metaTitleEn, custom.metaTitleEn);
  assert.equal(enriched.metaDescriptionFa, custom.metaDescriptionFa);
  assert.deepEqual(enriched.keywords, custom.keywords);
  assert.equal(enriched.crKn, p.crKn);
  assert.equal(enriched.imageUrl, p.imageUrl);
  assert.ok(enriched.metaDescriptionEn);
  assert.match(enriched.metaDescriptionEn, /20 × 47 × 14 mm/);
  assert.equal(
    upgradeSeo({ ...seoDefaults, titleEn: 'Custom company title' }).titleEn,
    'Custom company title',
  );
  const data = metadataFor(
    '/product/' + p.slug,
    false,
    seoDefaults,
    COMPANY_INFO,
    enriched,
    content,
  );
  const product = data.structuredData['@graph'].find(
    (item) => item['@type'] === 'Thing',
  );
  if (!product) throw new Error('Catalog item description is missing');
  assert.equal(product.identifier, p.code);
  assert.equal(
    product.image,
    undefined,
    'Family illustrations cannot be represented as exact product photos',
  );
  for (const key of ['offers', 'aggregateRating', 'review', 'brand', 'mpn'])
    assert.equal(product[key], undefined);
  assert.equal(enriched.crKn, p.crKn, 'Engineering values remain in the catalog record');
  assert.equal(data.title, 'Owner title');
  assert.equal(
    data.structuredData['@graph'].filter(
      (item) => item['@type'] === 'BreadcrumbList',
    ).length,
    1,
  );
});

void test('initial HTML exposes published product links and specs safely without hidden sections', () => {
  const hidden = {
    ...content,
    layout: { ...content.layout, hidden: ['hero'] },
  };
  const home = initialPublicHtml(
    '/',
    false,
    { company: COMPANY_INFO, content: hidden, products: [p] },
    false,
  );
  assert.ok(!home.includes('Published hero title'));
  assert.match(home, /href="\/product\/6204-2rs\?lang=en"/);
  const product = initialPublicHtml(
    '/product/' + p.slug,
    false,
    { company: COMPANY_INFO, content, products: [p] },
    false,
    p,
  );
  assert.match(product, /<h1>.*6204/s);
  assert.match(product, /Dynamic load rating/);
  assert.ok(!product.includes('<figcaption>'));
  assert.equal(
    initialPublicHtml(
      '/admin',
      false,
      { company: COMPANY_INFO, content, products: [p] },
      false,
    ),
    '',
  );
  const malicious = {
    ...p,
    nameEn: '</script><img src=x onerror=alert(1)>',
    descriptionEn: '<script>attack</script>',
    pdfUrl: 'javascript:alert(1)',
    metaTitleEn: '<script>attack</script>',
  };
  const rendered = initialPublicHtml(
    '/product/' + p.slug,
    false,
    { company: COMPANY_INFO, content, products: [p] },
    false,
    malicious,
  );
  assert.ok(!rendered.includes('<script>attack'));
  assert.ok(!rendered.includes('href="javascript:'));
  const unsafeCompany = initialPublicHtml(
    '/',
    false,
    {
      company: { ...COMPANY_INFO, primaryPhoneTel: 'javascript:alert(1)' },
      content,
      products: [p],
    },
    false,
  );
  assert.ok(!unsafeCompany.includes('href="javascript:'));
  const head = metadataHead(
    metadataFor(
      '/product/' + p.slug,
      false,
      seoDefaults,
      COMPANY_INFO,
      malicious,
    ),
  );
  const json = head.match(/<script[^>]*>(.*?)<\/script>/s)![1];
  assert.ok(!json.includes('</script>'));
  assert.ok(JSON.parse(json)['@graph'].length);
  assert.equal(
    JSON.parse(jsonForHtml({ name: '</script> فارسی' })).name,
    '</script> فارسی',
  );
});
