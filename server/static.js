// Liefert die Dateien aus public/. Ohne Anmeldung gibt es nur die Anmeldeseite und was sie braucht.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { send } = require('./http.js');

const PUBLIC = path.join(__dirname, '..', 'public');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json'
};
const OPEN = new Set([
  '/login.html',
  '/sw.js',
  '/icon.svg',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable.png',
  '/manifest.webmanifest'
]);

const statOrNull = file => {
  try {
    return fs.statSync(file);
  } catch {
    return null;
  }
};

// Kennung der ausgelieferten App. Sie steht in index.html, und /api/progress nennt sie auch.
// Daran merkt ein offenes Gerät nach einem Update, dass es neu laden muss.
const APP = crypto
  .createHash('sha256')
  .update(
    fs
      .readdirSync(PUBLIC)
      .filter(f => /\.(js|css|html)$/.test(f))
      .sort()
      .map(f => f + '\n' + fs.readFileSync(path.join(PUBLIC, f), 'utf8'))
      .join('\n')
  )
  .digest('hex')
  .slice(0, 12);

module.exports = (req, res, urlPath, loggedIn) => {
  let name = urlPath === '/' ? '/index.html' : urlPath;
  if (!loggedIn && name === '/index.html') name = '/login.html';
  if (!loggedIn && !OPEN.has(name)) return send(res, 401, {});

  const file = path.join(PUBLIC, name);
  const type = TYPES[path.extname(file)];
  const st = file.startsWith(PUBLIC + path.sep) && type && statOrNull(file);
  if (!st) return send(res, 404, {});

  const head = {
    'content-type': type,
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'same-origin'
  };
  if (name === '/login.html') {
    // Kommt auch unter „/“. Dort darf sie nach dem Anmelden nicht aus dem Zwischenspeicher auftauchen.
    head['cache-control'] = 'no-store';
  } else {
    // no-cache heißt: vor jeder Nutzung nachfragen. So kommen Updates sofort an.
    head['cache-control'] = 'no-cache';
    head.etag = `"${st.size}-${Math.floor(st.mtimeMs)}${name === '/index.html' ? '-' + APP : ''}"`;
    if (req.headers['if-none-match'] === head.etag) {
      res.writeHead(304, head);
      return res.end();
    }
  }
  if (name === '/index.html') {
    const html = fs.readFileSync(file, 'utf8').replace('<head>', `<head><meta name="app" content="${APP}">`);
    res.writeHead(200, { ...head, 'content-length': Buffer.byteLength(html) });
    return res.end(req.method === 'HEAD' ? undefined : html);
  }
  res.writeHead(200, { ...head, 'content-length': st.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res);
};
module.exports.APP = APP;
