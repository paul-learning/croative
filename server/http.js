// Kleine Helfer für Anfragen und Antworten
const send = (res, code, body, head = {}) => {
  res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store', ...head });
  res.end(JSON.stringify(body));
};

// Ein Formular auf einer fremden Seite kann kein JSON schicken. Deshalb verlangen alle Schreibzugriffe JSON.
const isJson = req => (req.headers['content-type'] || '').startsWith('application/json');

const httpError = (status, message) => Object.assign(new Error(message), { status });

const readJson = (req, max) =>
  new Promise((ok, no) => {
    const chunks = [];
    let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > max) {
        no(httpError(413, 'zu groß'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        ok(JSON.parse(Buffer.concat(chunks).toString()));
      } catch {
        no(httpError(400, 'kein JSON'));
      }
    });
    // Verbindung mitten in der Anfrage abgerissen: kein Fehler des Servers
    req.on('error', () => no(httpError(400, 'abgebrochen')));
  });

function pathOf(req) {
  try {
    return decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    throw httpError(400, 'ungültige Adresse');
  }
}

module.exports = { send, isJson, readJson, pathOf };
