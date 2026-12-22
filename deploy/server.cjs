'use strict';
// This origin is loopback-only. A TLS tunnel or reverse proxy handles external access.
const http=require('node:http');
const path=require('node:path');
const fs=require('node:fs');
const {createHash,timingSafeEqual}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const assets=['index.html','app.css','sw.js','manifest.webmanifest','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/shanghai.jpg',...Array.from({length:12},(_,i)=>'assets/city-'+i+'.jpg'),...['legacy','catalog','forms','model','ui','cloud','dashboard','academy','strategy','management','app'].map(s=>'js/'+s+'.js')];
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png'};
const hash=text=>createHash('sha256').update(text).digest();
function createHandler(password){
 if(!password||password.length<16)throw Error('Configure uma senha de pelo menos 16 caracteres para o usuário mission.');
 const expected=hash('Basic '+Buffer.from('mission:'+password).toString('base64'));
 return (req,res)=>{
  res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  if(!timingSafeEqual(expected,hash(req.headers.authorization||''))){res.writeHead(401,{'WWW-Authenticate':'Basic realm="China 2028", charset="UTF-8"'});res.end('Autenticação necessária.');return}
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'});res.end();return}
  const pathname=req.url.split('?')[0],key=pathname==='/'?'index.html':pathname.slice(1);
  if(!assets.includes(key)){res.writeHead(404);res.end();return}
  // Protected hosting requires authentication online. Remove earlier offline shell caches.
  if(key==='sw.js'){res.writeHead(200,{'Content-Type':types['.js']});res.end(req.method==='HEAD'?'':"self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('china2028-shell-')).map(k=>caches.delete(k)))).then(()=>self.registration.unregister())));");return}
  fs.readFile(path.join(root,key),(err,data)=>{if(err){res.writeHead(500);res.end();return}res.writeHead(200,{'Content-Type':types[path.extname(key)]});res.end(req.method==='HEAD'?'':data)});
 };
}
function createServer(password){return http.createServer(createHandler(password))}
if(require.main===module){const port=Number(process.env.MISSION_PORT||8788);const server=createServer(process.env.MISSION_PASSWORD);delete process.env.MISSION_PASSWORD;server.on('error',e=>{console.error(e.message);process.exitCode=1});server.listen(port,'127.0.0.1',()=>console.log('Mission Control protegido · http://127.0.0.1:'+port));}
module.exports={createServer,createHandler,assets};