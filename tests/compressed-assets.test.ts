import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import http from 'node:http';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync, brotliCompressSync, gunzipSync, brotliDecompressSync } from 'node:zlib';
import { compressedAssets } from '../api/compressed-assets';

void test('static asset negotiation preserves bytes, MIME, caching and path boundaries', async () => {
  const folder = mkdtempSync(path.join(tmpdir(), '.polad-encoding-'));
  const source = Buffer.from('body { color: navy; }'.repeat(100));
  writeFileSync(path.join(folder, 'site-123.css'), source);
  writeFileSync(path.join(folder, 'site-123.css.br'), brotliCompressSync(source));
  writeFileSync(path.join(folder, 'site-123.css.gz'), gzipSync(source));
  const app = express();
  app.use('/assets', compressedAssets(folder), express.static(folder));
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>(resolve => server.once('listening', resolve));
  const address = server.address(); assert.ok(address && typeof address !== 'string');
  const request = (encoding: string, route = '/assets/site-123.css', method = 'GET') => new Promise<{ status: number; headers: http.IncomingHttpHeaders; bytes: Buffer }>((resolve, reject) => {
    http.request({ hostname: '127.0.0.1', port: address.port, path: route, method, headers: { 'Accept-Encoding': encoding } }, response => {
      const chunks: Buffer[] = []; response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({ status: response.statusCode!, headers: response.headers, bytes: Buffer.concat(chunks) }));
    }).on('error', reject).end();
  });
  try {
    for (const encoding of ['br', 'gzip', 'identity']) {
      const result = await request(encoding);
      assert.equal(result.status, 200);
      assert.match(result.headers['content-type']!, /text\/css/);
      assert.match(result.headers.vary!, /Accept-Encoding/);
      assert.equal(result.headers['content-encoding'], encoding === 'identity' ? undefined : encoding);
      assert.deepEqual(encoding === 'br' ? brotliDecompressSync(result.bytes) : encoding === 'gzip' ? gunzipSync(result.bytes) : result.bytes, source);
      if (encoding !== 'identity') assert.match(result.headers['cache-control']!, /immutable/);
    }
    assert.equal((await request('br;q=0,gzip;q=1')).headers['content-encoding'], 'gzip');
    assert.equal((await request('gzip, deflate, br')).headers['content-encoding'], 'br');
    assert.equal((await request('br;q=0.5,gzip;q=1')).headers['content-encoding'], 'gzip');
    assert.equal((await request('br;q=0,gzip;q=0,identity;q=0')).status, 406);
    assert.equal((await request('br', '/assets/site-123.css', 'HEAD')).bytes.length, 0);
    assert.equal((await request('br', '/assets/%2e%2e/private.css')).status, 404);
    assert.equal((await request('br', '/assets/missing.css')).status, 404);
  } finally { await new Promise<void>(resolve => server.close(() => resolve())); rmSync(folder, { recursive: true, force: true }); }
});
