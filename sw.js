'use strict';
const CACHE='china2028-shell-2.1.1';
const files=['index.html','app.css','manifest.webmanifest','assets/icon.svg','assets/icon-192.png','assets/icon-512.png','assets/shanghai.jpg',...Array.from({length:12},(_,i)=>'assets/city-'+i+'.jpg'),...['legacy','catalog','forms','model','ui','cloud','dashboard','academy','strategy','management','app'].map(x=>'js/'+x+'.js')];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('china2028-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const urls=new Set(files.map(f=>new URL(f,self.registration.scope).href));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const key=event.request.mode==='navigate'&&new URL(event.request.url).origin===self.location.origin?new URL('index.html',self.registration.scope).href:event.request.url;
 if(!urls.has(key))return;
 event.respondWith(fetch(event.request).catch(()=>caches.open(CACHE).then(cache=>cache.match(key))));
});
