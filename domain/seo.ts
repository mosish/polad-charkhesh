import { brandSocialImage } from '../lib/brand-assets';
import type { BearingProduct } from './product';
import type { CompanyContactInfo } from './company';
import { mediaFor } from '../lib/media';
import { breadcrumbsFor } from './breadcrumbs';
import { catalogHubForPath, productBelongsToHub } from './catalog-hubs';
import { productHeading, productNameContainsCode } from './product-presentation';

export const seoDefaults = {
  titleEn: 'Polad Charkhesh Arian Tak | Industrial Bearings & Engineering',
  titleFa: 'پولاد چرخش آرین تک | تأمین تخصصی انواع بلبرینگ و رولبرینگ صنعتی',
  descriptionEn:
    'Explore industrial bearings, seals and housings with technical specifications, product documents, 3D models and bearing engineering tools from Polad Charkhesh Arian Tak.',
  descriptionFa:
    'شرکت پولاد چرخش آرین تک؛ مرکز تخصصی تأمین، مشاوره فنی و فروش انواع بلبرینگ، رولبرینگ، یاتاقان و کاسه نمد صنعتی برندهای SKF، FAG، TIMKEN، NSK و NTN در تهران.',
  domainEn: 'https://poladcharkhesh.com',
  domainFa: 'https://poladcharkhesh.ir',
  verification: '',
  keywords:
    'industrial bearings, bearing specifications, بلبرینگ, رولربیرینگ, بیرینگ صنعتی',
  ogImage: brandSocialImage,
  pages: {
    catalog: {
      titleEn: 'Bearing Catalog & Technical Specifications | Polad Charkhesh Arian Tak',
      titleFa: 'کاتالوگ بیرینگ و مشخصات فنی | پولاد چرخش آرین تک',
      descriptionEn:
        'Find bearings, seals and housings by designation, family and dimensions. Explore specifications, available documents and interactive product views.',
      descriptionFa:
        'جستجوی بیرینگ، آب‌بند و محفظه بر اساس کد، خانواده و ابعاد؛ مشاهده مشخصات فنی، مستندات موجود و نمایش تعاملی محصول.',
    },
    engineering: {
      titleEn: 'Bearing Life & Load Engineering Tools | Polad Charkhesh Arian Tak',
      titleFa: 'ابزار محاسبه عمر و بار بیرینگ | پولاد چرخش آرین تک',
      descriptionEn:
        'Explore bearing life, equivalent load and shaft fit reference tools using catalog components. Review calculation inputs, assumptions and engineering results.',
      descriptionFa:
        'ابزارهای مرجع عمر بیرینگ، بار معادل و انطباق شفت با انتخاب محصول از کاتالوگ؛ بررسی ورودی‌ها، فرضیات و نتایج محاسبات مهندسی.',
    },
  },
};
export type SeoSettings = typeof seoDefaults;
export type SeoCopy = Partial<
  Record<'titleEn' | 'titleFa' | 'descriptionEn' | 'descriptionFa', string>
>;
export interface PublishedSeoContent {
  brand?: { logoUrl?: string };
  media?: { ballUrl?: string; taperedUrl?: string };
  hero?: SeoCopy;
  engineering?: SeoCopy;
  contact?: SeoCopy;
  about?: SeoCopy;
  why?: SeoCopy;
  industries?: SeoCopy;
  support?: SeoCopy;
  capabilities?: SeoCopy;
  footer?: SeoCopy;
  cards?: Record<string, SeoCopy[]>;
  layout?: {
    order?: string[];
    hidden?: string[];
    custom?: Array<SeoCopy & { id: string; enabled?: boolean }>;
  };
}
/** Add new fields and fill blanks without replacing an owner's SEO overrides. */
export function upgradeSeo(value: unknown = {}): SeoSettings {
  const saved: Record<string, unknown> =
    value && typeof value === 'object' && !Array.isArray(value)
      ? { ...value }
      : {};
  // Replace only the scaffold's known default copy, never a custom description.
  if (
    saved.descriptionEn ===
    'Industrial bearing identification, technical product data and engineering consultation.'
  )
    saved.descriptionEn = seoDefaults.descriptionEn;
  if (saved.titleFa === 'پولاد چرخش آرین تک | بیرینگ صنعتی و مشاوره مهندسی')
    saved.titleFa = seoDefaults.titleFa;
  if ([
    'شناسایی و تأمین بیرینگ صنعتی، کاتالوگ فنی و مشاوره مهندسی.',
    'کاتالوگ بیرینگ صنعتی، آب‌بند و محفظه بیرینگ پولاد چرخش آرین تک؛ مشخصات فنی، مستندات محصول، مدل سه‌بعدی و ابزارهای محاسبات مهندسی بیرینگ.',
  ].includes(String(saved.descriptionFa)))
    saved.descriptionFa = seoDefaults.descriptionFa;
  if (saved.keywords === 'bearings, industrial engineering')
    saved.keywords = seoDefaults.keywords;
  const merge = (
    current: unknown,
    defaults: Record<string, unknown>,
  ): Record<string, unknown> => {
    const values =
      current && typeof current === 'object' && !Array.isArray(current)
        ? (current as Record<string, unknown>)
        : {};
    return Object.fromEntries(
      Object.entries(defaults).map(([k, v]) => [
        k,
        v && typeof v === 'object'
          ? merge(values[k], v as Record<string, unknown>)
          : typeof values[k] === 'string' && values[k].trim()
            ? values[k]
            : v,
      ]),
    );
  };
  return { ...saved, ...merge(saved, seoDefaults) } as SeoSettings;
}
const tidy = (v: unknown) =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '';
export function productSeo(p: BearingProduct, fa: boolean) {
  const name = tidy(p[fa ? 'nameFa' : 'nameEn']) || p.code;
  const brand = fa ? 'پولاد چرخش آرین تک' : 'Polad Charkhesh Arian Tak';
  const legacyTitle = `${name.includes(p.code) ? name : p.code + ' ' + name} | ${brand}`;
  const title = `${productNameContainsCode(name, p.code) ? name : p.code + ' ' + name} | ${brand}`;
  const savedTitle = tidy(p[fa ? 'metaTitleFa' : 'metaTitleEn']);
  const dimensions = [p.d, p.D, p.B].every((v) => Number.isFinite(v) && v > 0)
    ? `${p.d} × ${p.D} × ${p.B} ${fa ? 'میلی‌متر' : 'mm'}`
    : '';
  const description = fa
    ? `${name}${dimensions ? '؛ ابعاد ' + dimensions : ''}. مشخصات فنی، مستندات موجود و نمایش محصول در کاتالوگ پولاد چرخش آرین تک.`
    : `${name}${dimensions ? ', ' + dimensions : ''}. Explore technical specifications, available documents and product views in the Polad Charkhesh Arian Tak catalog.`;
  return {
    // Refresh only an exact old generated title; keep every custom override.
    title: savedTitle && savedTitle !== legacyTitle ? savedTitle : title,
    description:
      tidy(p[fa ? 'metaDescriptionFa' : 'metaDescriptionEn']) || description,
  };
}
export function fillProductSeo(p: BearingProduct): BearingProduct {
  const en = productSeo(p, false),
    fa = productSeo(p, true);
  return {
    ...p,
    metaTitleEn: en.title,
    metaTitleFa: fa.title,
    metaDescriptionEn: en.description,
    metaDescriptionFa: fa.description,
    keywords: p.keywords?.length
      ? p.keywords
      : [p.code, p.nameEn, p.nameFa].filter(Boolean),
  };
}
export function canonicalPath(path: string) {
  const route = path.split(/[?#]/)[0].replace(/^\/+/, '/').replace(/\/+$/, '') || '/';
  if (route.startsWith('/product/')) {
    try {
      const slug = decodeURIComponent(route.slice('/product/'.length));
      if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return '/product/' + slug;
    } catch { /* Malformed or non-product paths retain their ordinary 404 handling. */ }
  }
  return route;
}
export function pageUrl(
  path: string,
  seo: Pick<SeoSettings, 'domainEn' | 'domainFa'>,
  fa: boolean,
) {
  return new URL(canonicalPath(path), seo[fa ? 'domainFa' : 'domainEn']).href;
}
export function languageFor(hostname: string, search = '') {
  const lang = new URLSearchParams(search).get('lang');
  return lang === 'fa' || (lang !== 'en' && hostname.endsWith('.ir'));
}
export function metadataFor(
  path: string,
  fa: boolean,
  value: unknown,
  company: CompanyContactInfo,
  p?: BearingProduct,
  content?: PublishedSeoContent,
  products: BearingProduct[] = [],
  search = '',
) {
  const seo = upgradeSeo(value),
    route = canonicalPath(path),
    hub = catalogHubForPath(route);
  const missing = route.startsWith('/product/')
    ? !p || Boolean(p.isArchived)
    : !hub && !['/', '/catalog', '/engineering', '/admin'].includes(route);
  const privatePage =
    route === '/admin' ||
    missing ||
    new URLSearchParams(search).get('preview') === '1';
  const page =
    hub ? {
      titleEn: hub.en.title + ' | ' + company.nameEn,
      titleFa: hub.fa.title + ' | ' + company.nameFa,
      descriptionEn: hub.en.description,
      descriptionFa: hub.fa.description,
    } : route === '/catalog'
      ? seo.pages.catalog
      : route === '/engineering'
        ? seo.pages.engineering
        : undefined;
  const data = missing
    ? {
        title: fa
          ? 'صفحه یافت نشد | پولاد چرخش آرین تک'
          : 'Page not found | Polad Charkhesh Arian Tak',
        description: fa
          ? 'صفحه مورد نظر یافت نشد. کاتالوگ محصولات پولاد چرخش آرین تک را مشاهده کنید.'
          : 'This page could not be found. Explore the Polad Charkhesh Arian Tak product catalog.',
      }
    : route === '/admin'
      ? {
          title: fa
            ? 'مدیریت سایت | پولاد چرخش آرین تک'
            : 'Website administration | Polad Charkhesh Arian Tak',
          description: '',
        }
      : p
        ? productSeo(p, fa)
        : {
            title: (page || seo)[fa ? 'titleFa' : 'titleEn'],
            description: (page || seo)[fa ? 'descriptionFa' : 'descriptionEn'],
          };
  const canonical = pageUrl(route, seo, fa),
    origin = seo[fa ? 'domainFa' : 'domainEn'];
  const absoluteImage = (url: string) => {
    try {
      const u = new URL(url, origin);
      return ['https:', 'http:'].includes(u.protocol) &&
        !u.username &&
        !u.password
        ? u.href
        : '';
    } catch {
      return '';
    }
  };
  const media = p ? mediaFor(p, content) : null;
  const exactImage = media && !media.reference ? absoluteImage(media.url) : '';
  const image =
    exactImage ||
    absoluteImage(seo.ogImage || content?.brand?.logoUrl || '/brand/logo.png');
  const orgId = pageUrl('/', seo, fa) + '#organization';
  const organization = {
    '@type': 'LocalBusiness',
    '@id': orgId,
    name: company[fa ? 'nameFa' : 'nameEn'],
    alternateName: company[fa ? 'nameEn' : 'nameFa'],
    legalName: company[fa ? 'legalNameFa' : 'legalNameEn'],
    url: pageUrl('/', seo, fa),
    logo: absoluteImage(content?.brand?.logoUrl || '/brand/logo.png'),
    telephone:
      company.primaryPhoneTel?.replace(/^tel:/, '') || company.primaryPhone,
    email: company.email,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: company.primaryPhoneTel?.replace(/^tel:/, '') || company.primaryPhone,
      contactType: 'sales',
      areaServed: company.countryCode,
      availableLanguage: ['Persian', 'English'],
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: company[fa ? 'addressFa' : 'addressEn'],
      addressLocality: company[fa ? 'cityFa' : 'cityEn'],
      addressRegion: company[fa ? 'regionFa' : 'regionEn'],
      addressCountry: company.countryCode,
    },
  };
  const graph: Record<string, unknown>[] = privatePage
    ? []
    : [
        organization,
        {
          '@type': 'WebSite',
          '@id': pageUrl('/', seo, fa) + '#website',
          url: pageUrl('/', seo, fa),
          name: company[fa ? 'nameFa' : 'nameEn'],
          inLanguage: fa ? 'fa' : 'en',
          publisher: { '@id': orgId },
        },
      ];
  if (!privatePage) {
    graph.push({
      '@type': route === '/catalog' || hub ? 'CollectionPage' : 'WebPage',
      '@id': canonical + '#webpage',
      url: canonical,
      name: data.title,
      description: data.description,
      inLanguage: fa ? 'fa' : 'en',
      isPartOf: { '@id': pageUrl('/', seo, fa) + '#website' },
      ...(p ? { mainEntity: { '@id': canonical + '#catalog-item' } } : {}),
    });
    if (p) {
      // These are technical catalog pages without published offers or reviews.
      // Describe the item without emitting an ineligible Google Product snippet.
      graph.push({
        '@type': 'Thing',
        '@id': canonical + '#catalog-item',
        url: canonical,
        name: productHeading(p, fa),
        identifier: p.code,
        mainEntityOfPage: { '@id': canonical + '#webpage' },
        description: p[fa ? 'descriptionFa' : 'descriptionEn'],
        ...(exactImage ? { image: exactImage } : {}),
      });
    }
    if (route === '/catalog' || hub)
      graph.push({
        '@type': 'ItemList',
        itemListElement: products
          .filter((item) => !item.isArchived && (!hub || productBelongsToHub(item, hub)))
          .map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: item[fa ? 'nameFa' : 'nameEn'],
            url: pageUrl('/product/' + item.slug, seo, fa),
          })),
      });
    if (route !== '/')
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbsFor(route, fa, p).map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.label,
          item: pageUrl(item.path, seo, fa),
        })),
      });
  }
  return {
    ...data,
    canonical,
    alternates: privatePage
      ? {}
      : {
          en: pageUrl(route, seo, false),
          fa: pageUrl(route, seo, true),
          'x-default': pageUrl(route, seo, false),
        },
    image,
    siteName: company[fa ? 'nameFa' : 'nameEn'],
    locale: fa ? 'fa_IR' : 'en_US',
    robots: privatePage
      ? 'noindex,nofollow'
      : 'index,follow,max-image-preview:large',
    verification: seo.verification,
    structuredData: { '@context': 'https://schema.org', '@graph': graph },
    missing,
    privatePage,
  };
}
export type PageMetadata = ReturnType<typeof metadataFor>;
export const escapeHtml = (s: unknown) =>
  (typeof s === 'string' || typeof s === 'number' || typeof s === 'boolean'
    ? String(s)
    : ''
  ).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
export const jsonForHtml = (value: unknown) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
export function metadataHead(data: PageMetadata) {
  const meta = (key: string, value: string, property = false) =>
    `<meta ${property ? 'property' : 'name'}="${key}" content="${escapeHtml(value)}"/>`;
  return (
    `<title>${escapeHtml(data.title)}</title>` +
    meta('description', data.description) +
    meta('robots', data.robots) +
    `<link rel="canonical" href="${escapeHtml(data.canonical)}"/>` +
    Object.entries(data.alternates)
      .map(
        ([lang, url]) =>
          `<link rel="alternate" hreflang="${lang}" href="${escapeHtml(url)}"/>`,
      )
      .join('') +
    Object.entries({
      'og:title': data.title,
      'og:description': data.description,
      'og:url': data.canonical,
      'og:site_name': data.siteName,
      'og:type': 'website',
      'og:locale': data.locale,
      'og:locale:alternate': data.locale === 'fa_IR' ? 'en_US' : 'fa_IR',
      'og:image': data.image,
      'og:image:alt': data.title,
    })
      .map(([k, v]) => meta(k, v, true))
      .join('') +
    Object.entries({
      'twitter:card': 'summary_large_image',
      'twitter:title': data.title,
      'twitter:description': data.description,
      'twitter:image': data.image,
      'twitter:image:alt': data.title,
    })
      .map(([k, v]) => meta(k, v))
      .join('') +
    (data.verification && !data.privatePage
      ? meta('google-site-verification', data.verification)
      : '') +
    `<script id="site-structured-data" type="application/ld+json">${jsonForHtml(data.structuredData)}</script>`
  );
}
