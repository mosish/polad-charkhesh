import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import path from 'node:path';
const folder = path.resolve('dist/client/assets');
let original = 0, compressed = 0;
for (const name of readdirSync(folder).filter(name => /\.(js|css)$/.test(name))) {
  const file = path.join(folder, name), bytes = readFileSync(file);
  const br = brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } });
  writeFileSync(file + '.br', br);
  writeFileSync(file + '.gz', gzipSync(bytes, { level: 9 }));
  original += bytes.length; compressed += br.length;
}
console.log(`Static JS/CSS: ${original} bytes raw, ${compressed} bytes Brotli; gzip fallback generated.`);
