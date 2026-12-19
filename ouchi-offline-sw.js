/* Stage198: public app shell and previously viewed artwork only. No account or API cache. */
'use strict';
const scope=new URL(self.registration.scope);
const shell=new URL('index.html',scope).href;
const prefix='ouchi-recipe-offline:'+scope.href+':';
const shellCache=prefix+'shell-v1';
const imageCache=prefix+'art-v1';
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
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==shellCache&&key!==imageCache)await caches.delete(key);
 await self.clients.claim();
})()));
async function keep(cacheName,key,response,kind){
 if(!publicResponse(response,kind))return;
 try{
  const c=await caches.open(cacheName);await c.put(key,response.clone());
  if(kind==='asset'){const keys=await c.keys();if(keys.length>assetLimit)await Promise.all(keys.slice(0,keys.length-assetLimit).map(k=>c.delete(k)));}
 }catch(_){/* Quota or private-mode failure must not block the network response. */}
}
async function fromNetworkOrCache(request,key,kind){
 const name=kind==='shell'?shellCache:imageCache;
 try{
  const response=await fetch(request,{cache:'no-cache'});
  await keep(name,key,response,kind);
  return response;
 }catch(error){
  const cache=await caches.open(name);const old=await cache.match(key);
  if(old)return old;
  throw error;
 }
}
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(r.mode==='navigate'&&shellPath(u)){event.respondWith(fromNetworkOrCache(r,shell,'shell'));return;}
 if(assetPath(u)){event.respondWith(fromNetworkOrCache(r,r.url,'asset'));}
 // All API requests, user uploads, other origins and non-GET requests bypass CacheStorage.
});
