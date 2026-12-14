import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { extname, join } from 'node:path';

const host = '127.0.0.1:49173';
const base = '/aprende-chino/';
const files = new Map();
const hash = createHash('sha256');
for (const name of readdirSync('dist',{recursive:true}).sort()) {
  const path = name.replaceAll('\\','/');
  if (!/\.[a-z0-9]+$/i.test(path) || path.endsWith('.map') || path.startsWith('.')) continue;
  const bytes = readFileSync(join('dist',name));
  hash.update(path).update(bytes);
  files.set(base+path, bytes);
}
const id = hash.digest('hex').slice(0,16);
const marker = 'LAB 1.0.0 · '+id;
const index = files.get(base+'index.html').toString();
if (!index.includes(base+'assets/') || !files.get(base+'release-notes.json').toString().includes('1.0.0')) throw Error('Build 1.0 with Pages base first');
files.set(base+'index.html', index.replace('</body>',
  '<div id="lab-id" style="position:fixed;top:0;right:0;z-index:2147483647;font:11px monospace;background:#78134b;color:white;pointer-events:none">'+marker+'</div></body>'));
files.set(base+'sw.js', files.get(base+'sw.js').toString().replace(/(url:"index.html",revision:")[^"]+/, '$1lab-'+id));
const types = {html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',png:'image/png',webp:'image/webp',jpg:'image/jpeg'};
createServer((req,res)=>{
  const path = decodeURIPath(req.url);
  const bytes = files.get(path===base ? base+'index.html' : path);
  if (req.headers.host!==host || !bytes || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end();
  res.writeHead(200,{
    'Content-Type':types[extname(path).slice(1)] || (path===base?'text/html; charset=utf-8':'application/octet-stream'),
    'Cache-Control':'no-store',
    'Cross-Origin-Resource-Policy':'same-origin',
    'Content-Security-Policy':"default-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; frame-src 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'",
  });
  res.end(bytes);
}).listen(49173,'127.0.0.1',()=>console.log(marker,'http://'+host+base));

function decodeURIPath(url) {
  try { return decodeURIComponent(url.split('?')[0]); } catch { return ''; }
}
