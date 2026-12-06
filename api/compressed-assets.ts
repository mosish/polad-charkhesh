import type { RequestHandler } from 'express';
import { existsSync } from 'node:fs';
import path from 'node:path';

/** Only flat build-generated JS/CSS names; never runtime files or uploads. */
export function compressedAssets(folder: string): RequestHandler {
  return (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method) || !/^\/[A-Za-z0-9_.-]+\.(js|css)$/.test(req.path)) return next();
    const file = path.join(folder, req.path.slice(1));
    res.vary('Accept-Encoding');
    const choices = [existsSync(file + '.br') && 'br', existsSync(file + '.gz') && 'gzip', 'identity'].filter(Boolean) as string[];
    let encoding = req.acceptsEncodings(choices);
    // Browsers commonly list gzip before br with equal implicit q=1. Prefer
    // the smaller build artifact for that tie; weighted requests keep negotiation.
    const bare = (req.get('Accept-Encoding') || '').toLowerCase().split(',').map(value => value.trim());
    if (encoding === 'gzip' && choices.includes('br') && bare.includes('br') && bare.includes('gzip') && req.acceptsEncodings('br')) encoding = 'br';
    if (!encoding) return res.sendStatus(406);
    if (encoding === 'identity') return next();
    res.type(path.extname(file)).set('Content-Encoding', encoding);
    res.sendFile(path.basename(file) + (encoding === 'br' ? '.br' : '.gz'), { root: folder, dotfiles: 'deny', immutable: true, maxAge: '1y' }, error => {
      if (error) { res.removeHeader('Content-Encoding'); res.removeHeader('Cache-Control'); next(error); }
    });
  };
}
