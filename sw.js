const CACHE="mushafi-pages-v1";
const APP_CACHE="mushafi-app-v1";
const APP_FILES=["./","./index.html","./styles.css","./app.js","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",event=>event.waitUntil(caches.open(APP_CACHE).then(c=>c.addAll(APP_FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>![CACHE,APP_CACHE].includes(k)).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
 const url=new URL(event.request.url);
 if(url.origin===location.origin){event.respondWith(caches.match(event.request).then(r=>r||fetch(event.request)));return}
 if(url.hostname==="raw.githubusercontent.com"&&url.pathname.includes("/hafs-tajweed/")){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(event.request);if(hit)return hit;try{const response=await fetch(event.request);if(response.ok||response.type==="opaque")await cache.put(event.request,response.clone());return response}catch(e){return new Response("الصورة غير متاحة دون اتصال",{status:503})}})())
 }
});
self.addEventListener("message",event=>{
 if(event.data?.type==="CACHE_ALL")event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);let done=0;
  for(let p=1;p<=604;p++){
   const url=`https://raw.githubusercontent.com/ahmedabdalharith/Quran-Mushaf-Data/main/data/images/hafs-tajweed/${String(p).padStart(3,"0")}.webp`;
   if(!await cache.match(url)){try{const r=await fetch(url,{mode:"no-cors"});if(r.ok||r.type==="opaque")await cache.put(url,r)}catch(e){}}
   done++;if(done%20===0){const cs=await self.clients.matchAll();cs.forEach(c=>c.postMessage({type:"CACHE_PROGRESS",done,total:604}))}
  }
  const cs=await self.clients.matchAll();cs.forEach(c=>c.postMessage({type:"CACHE_DONE"}))
 })())
});
