/* The sound lab's own server: this folder, plus one door that writes files.
   Local only. POST /lab/save/<name> puts the body in lab/out/<name>.
   Its own port, so it never shares a browser store with Gad's set on 3033. */
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname), OUT = path.join(__dirname, 'out'), PORT = +process.argv[2] || 3036;
const OK = [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`];
const TY = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', wav: 'audio/wav', flac: 'audio/flac', mp3: 'audio/mpeg', svg: 'image/svg+xml', png: 'image/png' };
http.createServer((q, s) => {
  const no = c => { s.writeHead(c); s.end(); };
  if (!OK.includes('http://' + q.headers.host)) return no(403);
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (q.method === 'POST') {
    const m = /^\/lab\/save\/([A-Za-z0-9_-]+\.(?:json|f32))$/.exec(u);
    if (!m || !OK.includes(q.headers.origin)) return no(403);
    const b = []; let n = 0;
    q.on('data', d => { n += d.length; if (n > 64e6) { no(413); q.destroy(); } else b.push(d); });
    q.on('end', () => { fs.mkdirSync(OUT, { recursive: true });
      const p = path.join(OUT, m[1]); fs.writeFileSync(p + '.part', Buffer.concat(b)); fs.renameSync(p + '.part', p);
      s.writeHead(200); s.end('ok'); });
    return;
  }
  let f = path.normalize(path.join(ROOT, u)); if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return no(403);
  if (u.endsWith('/')) f = path.join(f, 'index.html');
  fs.readFile(f, (e, d) => { if (e) return no(404);
    s.writeHead(200, { 'Content-Type': TY[path.extname(f).slice(1)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); s.end(d); });
}).listen(PORT, '127.0.0.1', () => console.log('lab on ' + PORT));
