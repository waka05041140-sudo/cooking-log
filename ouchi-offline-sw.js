/* Stage199: public app shell and previously viewed artwork and optional public dish pack. No account or API cache. */
'use strict';
const scope=new URL(self.registration.scope);
const shell=new URL('index.html',scope).href;
const prefix='ouchi-recipe-offline:'+scope.href+':';
const shellCache=prefix+'shell-v1';
const imageCache=prefix+'art-v1';
const packCache=prefix+'pack-v1';
const assetLimit=160;
const within=url=>url.origin===scope.origin&&url.pathname.startsWith(scope.pathname);
const shellPath=url=>within(url)&&(url.pathname===scope.pathname||url.pathname===new URL(shell).pathname);
const assetPath=url=>{
 if(!within(url))return false;
 const p=url.pathname.slice(scope.pathname.length);
 return /^(?:ouchi-recipe-icon\.png|ouchi-recipe\.webmanifest|ouchi-sheet-\d+[a-z]?\.(?:png|jpe?g|webp)|recipe-art\/(?:approved|remake)\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp))$/i.test(p);
};
const publicResponse=(response,kind)=>{
 if(!response?.ok||response.type==='opaque'||!response.url)return false;
 const url=new URL(response.url),type=response.headers.get('content-type')||'';
 return kind==='shell'?shellPath(url)&&/^text\/html(?:;|$)/i.test(type):assetPath(url)&&(/^(?:image\/|application\/manifest\+json|application\/json)/i.test(type)||url.pathname.endsWith('.webmanifest')&&/^application\/octet-stream/i.test(type));
};
async function installShell(){
 const result=await fetch(shell,{cache:'reload',credentials:'omit'});
 if(!publicResponse(result,'shell'))throw Error('Offline shell unavailable');
 const cache=await caches.open(shellCache);
 await cache.put(shell,result);
}
self.addEventListener('install',event=>event.waitUntil(installShell().then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==shellCache&&key!==imageCache&&key!==packCache)await caches.delete(key);
 await self.clients.claim();
})()));
async function keep(cacheName,key,response,kind){
 if(!publicResponse(response,kind))return;
 try{
  const c=await caches.open(cacheName);await c.put(key,response.clone());
  if(kind==='asset'){const keys=await c.keys();if(keys.length>assetLimit)await Promise.all(keys.slice(0,keys.length-assetLimit).map(k=>c.delete(k)));}
 }catch(_){/* Quota or private-mode failure must not block the network response. */}
}
self.addEventListener('message',event=>{
 if(event.data==='ouchi-pack-v1')event.ports[0]?.postMessage('ouchi-pack-v1');
});
async function fallback(key,kind,name){
 if(kind==='asset'){
  const pack=await caches.open(packCache),pinned=await pack.match(key);
  if(pinned)return pinned;
 }
 return (await caches.open(name)).match(key);
}
async function fromNetworkOrCache(request,key,kind){
 const name=kind==='shell'?shellCache:imageCache;
 try{
  const response=await fetch(request,{cache:'no-cache'});
  if(response.status>=500){const old=await fallback(key,kind,name);if(old)return old;}
  if(kind==='asset'&&publicResponse(response,kind)){
   try{const pack=await caches.open(packCache);if(await pack.match(key)){await pack.put(key,response.clone());return response;}}catch(_){}
  }
  await keep(name,key,response,kind);
  return response;
 }catch(error){
  const old=await fallback(key,kind,name);
  if(old)return old;
  throw error;
 }
}
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(r.mode==='navigate'&&shellPath(u)){event.respondWith(fromNetworkOrCache(r,shell,'shell'));return;}
 if(assetPath(u)){if(r.headers.get('X-Ouchi-Offline-Pack')==='1')return;event.respondWith(fromNetworkOrCache(r,r.url,'asset'));}
 // All API requests, user uploads, other origins and non-GET requests bypass CacheStorage.
});

/* Stage 204: open/focus this app only for its own generic cooking notifications. */
self.addEventListener('notificationclick',event=>{
 if(event.notification?.data?.kind!=='ouchi-cook204')return;
 event.notification.close();
 event.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows){
   try{if(within(new URL(client.url))&&typeof client.focus==='function'){await client.focus();return;}}catch(_){}
  }
  await self.clients.openWindow(shell);
 })());
});

