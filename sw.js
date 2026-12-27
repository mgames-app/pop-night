// serve per l'installazione. Prende sempre i file dalla rete, così gli aggiornamenti arrivano subito;
// (no-cache: GitHub altrimenti lascia per 10 minuti i file vecchi, e due telefoni avrebbero versioni diverse)
// la copia salvata si usa solo se la rete non risponde.
const NOME='pop-night-5';
// sotto Chrome 66 (TV del 2017 e 2018) una pagina servita da qui si blocca alla seconda apertura: lì questo programma si toglie da solo
const VER=/Chrome\/(\d+)/.exec(self.navigator.userAgent),VECCHIO=!!VER&&+VER[1]<66;
self.addEventListener('install',()=>self.skipWaiting());
// sullo stesso indirizzo ci sono altri giochi: si tolgono solo le copie di questo
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('pop-night-')&&n!==NOME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
if(VECCHIO)self.addEventListener('activate',e=>e.waitUntil(caches.delete(NOME).then(()=>self.registration.unregister())));
else self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  // le pagine si chiedono per indirizzo: i browser vecchi non accettano opzioni su una navigazione e restavano fermi alla copia salvata
  e.respondWith((r.mode==='navigate'?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r,{cache:'no-cache'})).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(NOME).then(k=>k.put(r,c)).catch(()=>{}))}return x}).catch(()=>caches.open(NOME).then(k=>k.match(r,{ignoreSearch:true})).then(x=>x||Response.error())));
});
