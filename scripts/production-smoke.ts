import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomBytes, createHash } from 'node:crypto';
import net from 'node:net';
import { brotliDecompressSync } from 'node:zlib';
import { auditPublishedSeo } from '../lib/seo-audit';
import {referenceMedia} from '../lib/reference-media';
import sharp from 'sharp';
import { publicPagePaths, catalogHubs, hubPath, productBelongsToHub } from '../domain/catalog-hubs';

process.env.MFA_REQUIRED = 'false'; // Required-MFA cases run in security-hardening.test.ts.
process.env.ENABLE_SEARCH_INDEXING = 'false';
delete process.env.CLOUDFLARE_ACCESS_ISSUER;
delete process.env.CLOUDFLARE_ACCESS_AUDIENCE;
const root = process.cwd();
const serverFile = path.join(root, 'dist/server/index.js');
const clientFile = path.join(root, 'dist/client/index.html');
assert.ok(existsSync(serverFile) && existsSync(clientFile), 'Run pnpm build before the production smoke check.');

const tempRoot = mkdtempSync(path.join(tmpdir(), 'polad-production-smoke-'));
const setupToken = randomBytes(32).toString('hex');
const port = await new Promise<number>((resolve, reject) => {
  const listener = net.createServer();
  listener.once('error', reject);
  listener.listen(0, '127.0.0.1', () => {
    const address = listener.address();
    assert.ok(address && typeof address !== 'string');
    listener.close(() => resolve(address.port));
  });
});
const child = spawn(process.execPath, [serverFile], {
  cwd: root,
  env: {
    ...process.env,
    NODE_ENV: 'production',
    MFA_REQUIRED: 'false', // MFA-required enrollment/recovery has a separate integration suite.
    ALLOW_INITIALIZE_DATABASE: '1',
    TEST_IMPORT: '',
    HOST: '127.0.0.1',
    PORT: String(port),
    DATABASE_PATH: path.join(tempRoot, 'platform.sqlite'),
    UPLOAD_DIR: path.join(tempRoot, 'uploads'),
    SESSION_SECRET: randomBytes(32).toString('hex'),
    COOKIE_SECRET: randomBytes(32).toString('hex'),
    SETUP_TOKEN: setupToken,
  },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOutput = '';
for (const stream of [child.stdout, child.stderr]) {
  stream.on('data', (chunk) => {
    serverOutput = (serverOutput + String(chunk)).slice(-2000);
  });
}

function request(route: string, host = 'poladcharkhesh.com', options: { method?: string; body?: unknown; cookie?: string; encoding?: string } = {}) {
  return new Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }>((resolve, reject) => {
    const body = options.body === undefined ? undefined : JSON.stringify(options.body);
    const req = http.request(
      {
        hostname: '127.0.0.1', port, path: route, method: options.method || 'GET',
        headers: {
          Host: host,
          'X-Forwarded-Proto': 'https',
          ...(body === undefined ? {} : { Origin: 'https://' + host, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }),
          ...(options.cookie ? { Cookie: options.cookie } : {}),
          ...(options.encoding ? { 'Accept-Encoding': options.encoding } : {}),
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        res.on('end', () => resolve({
          status: res.statusCode || 0,
          headers: res.headers,
          body: (res.headers['content-encoding'] === 'br' ? brotliDecompressSync(Buffer.concat(chunks)) : Buffer.concat(chunks)).toString('utf8'),
        }));
      },
    );
    req.once('error', reject);
    req.end(body);
  });
}

async function ready() {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline && child.exitCode === null) {
    try {
      const response = await request('/api/health');
      if (response.status === 200 && JSON.parse(response.body).status === 'ok') return;
    } catch {
      // The production server may still be starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('Production server did not become healthy. ' + serverOutput);
}

try {
  const unsafeStartup = spawnSync(process.execPath, [serverFile], {
    cwd: root,
    env: { ...process.env, NODE_ENV: 'production', DATABASE_PATH: './relative.sqlite' },
    encoding: 'utf8',
    timeout: 5000,
  });
  assert.notEqual(unsafeStartup.status, 0, 'Production should reject a relative database path.');
  assert.match(unsafeStartup.stderr, /DATABASE_PATH must be an absolute persistent path/);
  const missingDatabaseStartup = spawnSync(process.execPath, [serverFile], {
    cwd: root,
    env: { ...process.env, NODE_ENV: 'production', ALLOW_INITIALIZE_DATABASE: '', DATABASE_PATH: path.join(tempRoot, 'missing.sqlite') },
    encoding: 'utf8', timeout: 5000,
  });
  assert.notEqual(missingDatabaseStartup.status, 0, 'Production must not silently create a replacement catalog after a missing mount/path.');
  assert.match(missingDatabaseStartup.stderr, /Production database is missing or empty/);
  assert.ok(!existsSync(path.join(tempRoot, 'missing.sqlite')), 'Failed startup creates no replacement database');
  const shortSecretStartup = spawnSync(process.execPath, [serverFile], {
    cwd: root,
    env: {
      ...process.env, NODE_ENV: 'production', ALLOW_INITIALIZE_DATABASE: '1', DATABASE_PATH: path.join(tempRoot, 'weak.sqlite'),
      UPLOAD_DIR: path.join(tempRoot, 'weak-uploads'), SESSION_SECRET: 'short', COOKIE_SECRET: 'short', SETUP_TOKEN: setupToken,
    },
    encoding: 'utf8', timeout: 5000,
  });
  assert.notEqual(shortSecretStartup.status, 0, 'Production should reject weak secrets.');
  assert.match(shortSecretStartup.stderr, /at least 32 characters/);
  const missingSetupStartup = spawnSync(process.execPath, [serverFile], {
    cwd: root,
    env: {
      ...process.env, NODE_ENV: 'production', ALLOW_INITIALIZE_DATABASE: '1', DATABASE_PATH: path.join(tempRoot, 'no-setup.sqlite'),
      UPLOAD_DIR: path.join(tempRoot, 'no-setup-uploads'),
      SESSION_SECRET: randomBytes(32).toString('hex'), COOKIE_SECRET: randomBytes(32).toString('hex'), SETUP_TOKEN: '',
    },
    encoding: 'utf8', timeout: 5000,
  });
  assert.notEqual(missingSetupStartup.status, 0, 'A new production site should require a setup token.');
  assert.match(missingSetupStartup.stderr, /SETUP_TOKEN must contain at least 24 characters/);
  await ready();
  const home = await request('/');
  assert.equal(home.status, 200, 'English homepage');
  assert.match(home.body, /<html lang="en" dir="ltr">/);
  assert.match(home.body, /rel="canonical" href="https:\/\/poladcharkhesh\.com\/"/);
  assert.match(home.body, /name="robots" content="noindex,nofollow"/);
  assert.equal(home.headers['x-robots-tag'], 'noindex, nofollow');
  const embedded = JSON.parse(home.body.match(/id="public-data" type="application\/json">(.*?)<\/script>/s)![1]);
  assert.equal(embedded.indexingEnabled, false);
  assert.deepEqual(embedded.content.copy, {});
  assert.ok(Object.keys(embedded.localizedCopy).length > 400);
  assert.ok(home.headers['strict-transport-security'], 'HSTS header');
  assert.ok(home.headers['content-security-policy'], 'Content security policy');
  assert.match(String(home.headers['content-security-policy']), /script-src 'self' 'sha256-[A-Za-z0-9+/=]+';/);
  const inlineTheme = home.body.match(/<script>([\s\S]*?)<\/script>/)![1];
  assert.ok(String(home.headers['content-security-policy']).includes("'sha256-" + createHash('sha256').update(inlineTheme).digest('base64') + "'"), 'CSP authorizes only the exact inline bootstrap bytes');
  assert.ok(!String(home.headers['content-security-policy']).includes(' ws:'), 'Production does not allow WebSocket connections to arbitrary hosts');

  const persian = await request('/', 'poladcharkhesh.ir');
  assert.equal(persian.status, 200, 'Persian homepage');
  assert.match(persian.body, /<html lang="fa" dir="rtl">/);
  assert.match(persian.body, /rel="canonical" href="https:\/\/poladcharkhesh\.ir\/"/);

  for (const route of ['/catalog', '/catalog/', '/engineering', '/engineering/', '/admin', '/admin/']) {
    const response = await request(route);
    assert.equal(response.status, 200, `${route} should open`);
    if (route.startsWith('/admin')) assert.match(response.body, /noindex,nofollow/);
  }
  const assets = home.body.match(/src="(\/assets\/[^"]+\.js)"/);
  assert.ok(assets, 'Built JavaScript asset');
  const builtAsset = await request(assets[1]);
  assert.equal(builtAsset.status, 200, 'Built asset is served');
  assert.match(String(builtAsset.headers['cache-control']), /immutable/);
  assert.equal((await request('/brand/logo.png')).status, 200, 'Company logo is served');
  assert.equal((await request('/fonts/IRANSans.ttf')).status, 200, 'Company typeface is served');
  const font=home.body.match(/href="(\/fonts\/IRANSans-[a-f0-9]{12}\.woff2)"/);
  assert.ok(font,'Regular compressed font is preloaded');
  const compressedFont=await request(font[1]);
  assert.equal(compressedFont.status,200);assert.match(String(compressedFont.headers['content-type']),/font\/woff2/);
  assert.match(String(compressedFont.headers['cache-control']),/max-age=31536000, immutable/);
  const displayImage=referenceMedia('/reference-images/ball-bearing.jpg')!;
  for(const src of [displayImage.src,displayImage.webpSrcSet.split(', ')[0].split(' ')[0]]){
    const image=await request(src);assert.equal(image.status,200);assert.match(String(image.headers['content-type']),/image\/(jpeg|webp)/);
    assert.match(String(image.headers['cache-control']),/max-age=31536000, immutable/);
  }

  const catalog = await request('/api/products');
  assert.equal(catalog.status, 200, 'Public product API');
  const products = JSON.parse(catalog.body).products;
  assert.ok(products.length >= 110, 'Expanded product catalog');
  for (const host of ['poladcharkhesh.ir', 'poladcharkhesh.com']) {
    const landing = await request('/catalog/ball-bearings', host);
    assert.equal(landing.status, 200);
    const compressedLanding = await request('/catalog/ball-bearings', host, { encoding: 'gzip, deflate, br' });
    assert.equal(compressedLanding.headers['content-encoding'], 'br');
    assert.equal(compressedLanding.body, landing.body, 'Brotli preserves every byte of the public HTML');
    assert.match(String(compressedLanding.headers.vary), /Accept-Encoding/);
    assert.equal((await request('/catalog/ball-bearings', host, { encoding: 'br;q=0,gzip;q=1' })).headers['content-encoding'], undefined);
    assert.equal((await request('/catalog/ball-bearings', host, { encoding: 'br;q=0.1,gzip;q=1' })).headers['content-encoding'], undefined);
    assert.equal((await request('/catalog/ball-bearings', host, { encoding: 'br;q=0,gzip;q=0,identity;q=0' })).status, 406);
    assert.equal((await request('/admin', host, { encoding: 'br' })).headers['content-encoding'], undefined);
    assert.match(landing.body, /<body class="liquid-glass">/, 'Initial HTML already uses the application appearance');
    assert.doesNotMatch(landing.body, /<script[^>]*src="\/theme-init\.js"/, 'Theme bootstrap needs no blocking network request');
    assert.match(String(landing.headers['content-security-policy']), /script-src 'self' 'sha256-[A-Za-z0-9+/=]+'/);
    const styles = landing.body.match(/<style data-landing-styles>([\s\S]*?)<\/style>/);
    assert.ok(styles && styles[1].length > 1000, 'Landing includes the built appearance rules');
    assert.doesNotMatch(landing.body, /<link[^>]*rel="stylesheet"/, 'No additional render-blocking CSS on the landing page');
    assert.equal(landing.headers.link, undefined, 'Inline landing does not preload another CSS copy');
    assert.match(String((await request('/', host)).headers.link), /as=style; crossorigin=anonymous/, 'Other pages preload CSS with matching credentials');
  }
  const product = await request('/product/' + encodeURIComponent(products[0].slug));
  assert.equal(product.status, 200, 'Product page');
  const productGraph = JSON.parse(product.body.match(/id="site-structured-data" type="application\/ld\+json">(.*?)<\/script>/s)![1])['@graph'];
  assert.ok(productGraph.some((item: Record<string, unknown>) => item['@type'] === 'Thing' && item.identifier === products[0].code), 'Catalog item identity is present');
  assert.ok(!productGraph.some((item: Record<string, unknown>) => item['@type'] === 'Product'), 'Noncommercial pages do not emit incomplete Product snippets');
  assert.equal((await request('/product/' + encodeURIComponent(products[0].slug) + '/')).status, 200, 'Product trailing slash');

  const missing = await request('/missing-page');
  assert.equal(missing.status, 404, 'Unknown pages return 404');
  assert.match(missing.body, /noindex,nofollow/);
  assert.equal((await request('/api/system/backup')).status, 401, 'Backup stays protected');
  const setup = await request('/api/auth/setup', 'poladcharkhesh.com', {
    method: 'POST', body: { username: 'smoke-admin', password: randomBytes(24).toString('hex'), setupToken },
  });
  assert.equal(setup.status, 201, 'First administrator can be created in production');
  const cookieHeader = setup.headers['set-cookie']?.[0] || '';
  assert.match(cookieHeader, /HttpOnly/i);
  assert.match(cookieHeader, /Secure/i);
  assert.match(cookieHeader, /SameSite=Strict/i);
  const sessionCookie = cookieHeader.split(';')[0];
  assert.equal((await request('/api/system/status', 'poladcharkhesh.com', { cookie: sessionCookie })).status, 200, 'Administrator can access protected status');
  const savedContent = JSON.parse((await request('/api/content')).body).data;
  const publishedSeo = JSON.parse((await request('/api/seo')).body).data;
  const publishedCompany = JSON.parse((await request('/api/company')).body).data;
  const seoAudit = auditPublishedSeo({ products, content: savedContent, seo: publishedSeo, company: publishedCompany });
  assert.deepEqual(seoAudit.issues, [], 'All published routes pass the bilingual SEO content audit');
  for (const host of ['poladcharkhesh.com', 'poladcharkhesh.ir']) {
    const guide = await request('/llms.txt', host);
    assert.equal(guide.status, 200);
    assert.match(String(guide.headers['content-type']), /text\/plain; charset=utf-8/);
    assert.ok(guide.body.includes(`https://${host}/catalog`));
    assert.ok(!guide.body.includes('/admin'));
    const robots = await request('/robots.txt', host);
    assert.equal(robots.body, 'User-agent: *\nDisallow: /\n');
    for (const route of [...publicPagePaths(), ...products.map((item: { slug: string }) => '/product/' + encodeURIComponent(item.slug))]) {
      const response = await request(route, host);
      assert.equal(response.status, 200, `${host}${route}`);
      assert.equal((response.body.match(/<h1\b/g) || []).length, 1, `${route}: one initial heading`);
      assert.equal((response.body.match(/<title>/g) || []).length, 1, `${route}: one title`);
      assert.match(response.body, /"@type":"LocalBusiness"/);
      assert.ok(response.body.includes(`rel="canonical" href="https://${host}${route}"`));
    }
    for (const hub of catalogHubs) {
      const page = await request(hubPath(hub), host);
      const graph = JSON.parse(page.body.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/s)![1])['@graph'];
      const collection = graph.find((item: { '@type': string }) => item['@type'] === 'ItemList');
      assert.equal(collection.itemListElement.length, products.filter((product: import('../domain/product').BearingProduct) => productBelongsToHub(product, hub)).length);
      assert.match(page.body, /id="selection-guide"/);
      assert.match(page.body, /class="catalog-hub-references"/);
      const trailing = await request(hubPath(hub) + '/?q=6204', host);
      assert.equal(trailing.status, 200);
      assert.ok(trailing.body.includes(`rel="canonical" href="https://${host}${hubPath(hub)}"`));
    }
    assert.equal((await request('/catalog/unknown-family', host)).status, 404);
    const cleanProductPath = '/product/' + products[0].slug;
    const encodedProductPath = '/product/' + products[0].slug.replace(/^./, (character: string) => '%' + character.charCodeAt(0).toString(16)).replace('-', '%2D');
    const alias = await request(encodedProductPath + '/?lang=' + (host.endsWith('.ir') ? 'fa' : 'en'), host);
    assert.equal(alias.status, 200);
    assert.ok(alias.body.includes(`rel="canonical" href="https://${host}${cleanProductPath}"`));
    const catalogSource = await request('/catalog', host);
    assert.ok(catalogSource.body.includes(`<a href="https://${host}${cleanProductPath}"`), 'Initial links use the clean canonical URL');
    assert.ok(!catalogSource.body.includes('<a href="/product/'), 'Production HTML does not add language-query aliases to product links');
  }
  const forcedPersian = await request('/catalog?lang=fa', 'poladcharkhesh.com');
  assert.ok(forcedPersian.body.includes('rel="canonical" href="https://poladcharkhesh.ir/catalog"'));
  assert.ok(forcedPersian.body.includes('<a href="https://poladcharkhesh.ir/product/'));
  const favicon = await request('/favicon.svg');
  assert.equal(favicon.status, 200);
  assert.match(String(favicon.headers['content-type']), /image\/svg\+xml/);
  assert.match(favicon.body, /viewBox="0 0 640 640"/);
  const iconUrl = home.body.match(/href="(\/brand\/favicon-[a-f0-9]{12}\.png)"/)?.[1];
  assert.ok(iconUrl);
  const optimizedIcon = await request(iconUrl);
  assert.equal(optimizedIcon.status, 200);
  assert.match(String(optimizedIcon.headers['content-type']), /image\/png/);
  assert.match(String(optimizedIcon.headers['cache-control']), /max-age=31536000, immutable/);
  assert.match(home.body, /rel="describedby" href="\/llms.txt"/);
  assert.match((await request('/', 'unknown-host.invalid')).body, /rel="canonical" href="https:\/\/poladcharkhesh\.com\/"/);
  const editedContent = { ...savedContent, hero: { ...savedContent.hero, titleEn: 'Production smoke title' } };
  assert.equal((await request('/api/content', 'poladcharkhesh.com', { method: 'PUT', body: editedContent, cookie: sessionCookie })).status, 200, 'Administrator can save website content');
  assert.equal(JSON.parse((await request('/api/content')).body).data.hero.titleEn, 'Production smoke title', 'Saved content is public');

  const editedProduct = { ...products[0], descriptionEn: 'Production smoke product description.', metaTitleEn: 'Owner SEO title for smoke test', metaDescriptionEn: 'Owner SEO description for smoke test' };
  assert.equal((await request('/api/products/' + encodeURIComponent(editedProduct.id), 'poladcharkhesh.com', { method: 'PUT', body: editedProduct, cookie: sessionCookie })).status, 200, 'Administrator can save product data');
  assert.equal(JSON.parse((await request('/api/products/' + encodeURIComponent(editedProduct.id))).body).product.descriptionEn, editedProduct.descriptionEn);
  const seoProduct = await request('/product/' + encodeURIComponent(editedProduct.slug));
  assert.match(seoProduct.body, /<title>Owner SEO title for smoke test<\/title>/);
  assert.match(seoProduct.body, /name="description" content="Owner SEO description for smoke test"/);
  assert.match(seoProduct.body, /Production smoke product description/);
  assert.match(seoProduct.body, /Technical specifications/);
  const datasheetPath = '/api/products/' + encodeURIComponent(editedProduct.slug) + '/datasheet.pdf';
  assert.ok(seoProduct.body.includes(datasheetPath), 'Company PDF is linked from the product page');
  for (const host of ['poladcharkhesh.com', 'poladcharkhesh.ir']) {
    const pdf = await request(datasheetPath, host);
    assert.equal(pdf.status, 200);
    assert.match(pdf.headers['content-type'] || '', /^application\/pdf\b/);
    assert.match(pdf.headers['content-disposition'] || '', /attachment;.*-polad-datasheet\.pdf/);
    assert.match(pdf.body, /^%PDF-/);
  }
  assert.equal((seoProduct.body.match(/type="application\/ld\+json"/g) || []).length, 1, 'One structured data graph');
  assert.equal(JSON.parse(seoProduct.body.match(/id="public-data" type="application\/json">(.*?)<\/script>/s)![1]).products.length, products.length);
  assert.match((await request('/')).body, /Production smoke title/);
  const preview = await request('/?preview=1');
  assert.match(preview.body, /noindex,nofollow/);
  assert.equal(preview.headers['x-robots-tag'], 'noindex, nofollow');
  for (const host of ['poladcharkhesh.com', 'poladcharkhesh.ir']) {
    const sitemap = await request('/sitemap.xml', host);
    assert.equal((sitemap.body.match(/<loc>/g) || []).length, products.length + publicPagePaths().length);
    for (const hub of catalogHubs) assert.ok(sitemap.body.includes('<loc>https://' + host + hubPath(hub) + '</loc>'));
    assert.match(sitemap.body, /hreflang="x-default"/);
    assert.ok(!sitemap.body.includes('/admin'));
    assert.ok(sitemap.body.includes('<loc>https://' + host + '/product/'));
  }
  assert.equal((await request('/brand/social-preview.png')).status, 200, 'Social image is served');
  assert.equal((await request('/product/%E0%A4%A')).status, 400, 'Malformed URL encoding is rejected by Express without a server error');
  await request('/api/products/' + encodeURIComponent(editedProduct.id) + '/archive', 'poladcharkhesh.com', { method: 'PATCH', body: {}, cookie: sessionCookie });
  assert.equal((await request('/product/' + editedProduct.slug)).status, 404, 'Archived product is not indexable');
  assert.equal((await request(datasheetPath)).status, 404, 'Archived product PDF is private');
  assert.ok(!(await request('/sitemap.xml')).body.includes('/product/' + editedProduct.slug + '<'), 'Archive removes sitemap entry');
  await request('/api/products/' + encodeURIComponent(editedProduct.id) + '/archive', 'poladcharkhesh.com', { method: 'PATCH', body: {}, cookie: sessionCookie });


  const inquiry = await request('/api/inquiries', 'poladcharkhesh.com', { method: 'POST', body: { name: 'Smoke test', phone: '+12025550123', message: 'Temporary production inquiry.' } });
  assert.equal(inquiry.status, 201, 'Public inquiry can be saved');
  const inquiryId = JSON.parse(inquiry.body).id;
  assert.equal((await request('/api/inquiries/' + inquiryId, 'poladcharkhesh.com', { method: 'PATCH', body: { status: 'reviewed' }, cookie: sessionCookie })).status, 200, 'Administrator can review an inquiry');
  assert.equal(JSON.parse((await request('/api/inquiries', 'poladcharkhesh.com', { cookie: sessionCookie })).body).inquiries.find((item: { id: string }) => item.id === inquiryId).status, 'reviewed');

  const upload = await request('/api/media', 'poladcharkhesh.com', {
    method: 'POST', cookie: sessionCookie,
    body: { name: 'smoke.png', mime: 'image/png', base64: (await sharp({ create: { width: 4, height: 4, channels: 3, background: 'white' } }).png().toBuffer()).toString('base64') },
  });
  assert.equal(upload.status, 201, 'Administrator can upload media');
  const uploadUrl = JSON.parse(upload.body).media.url;
  assert.match(uploadUrl, /\.webp$/);
  assert.equal((await request(uploadUrl)).status, 200, 'Uploaded media is served');
  assert.equal((await request('/api/system/backup', 'poladcharkhesh.com', { cookie: sessionCookie })).status, 200, 'Administrator can export metadata backup');
  assert.equal((await request('/api/auth/logout', 'poladcharkhesh.com', { method: 'POST', body: {}, cookie: sessionCookie })).status, 200, 'Administrator can sign out');
  assert.equal((await request('/api/system/status', 'poladcharkhesh.com', { cookie: sessionCookie })).status, 401, 'Signed-out session is revoked');
  assert.equal((await request('/robots.txt')).body, 'User-agent: *\nDisallow: /\n');
  assert.match((await request('/sitemap.xml')).body, /https:\/\/poladcharkhesh\.com\/product\//);
  if (process.platform !== 'win32') {
    const stopped = new Promise<number | null>((resolve, reject) => {
      const timeout = setTimeout(() => { child.kill('SIGKILL'); reject(new Error('Graceful shutdown timed out')); }, 12_000);
      child.once('exit', (code) => { clearTimeout(timeout); resolve(code); });
    });
    child.kill('SIGTERM');
    assert.equal(await stopped, 0, 'Linux SIGTERM drains HTTP and closes SQLite cleanly');
  }
  console.log('Production smoke check passed: pages, assets, metadata, admin setup, product/content edits, inquiry, media, backup and logout.');
} finally {
  if (child.exitCode === null && child.signalCode === null) {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => child.kill('SIGKILL'), 3000);
      child.once('exit', () => {
        clearTimeout(timer);
        resolve();
      });
      child.kill('SIGTERM');
    });
  }
  const resolved = path.resolve(tempRoot);
  assert.ok(path.dirname(resolved) === path.resolve(tmpdir()) && path.basename(resolved).startsWith('polad-production-smoke-'));
  rmSync(resolved, { recursive: true, force: true });
}
