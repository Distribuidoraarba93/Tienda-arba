const C='arba-v464',FC='arba-fotos',NC='arba-notis';/* NC: buzón de notificaciones, no se borra al actualizar *//* las fotos van en su propia caja y no se borran al actualizar */
const VN=C.replace('arba-v','');/* número de esta versión */
const caja=u=>/\/img\//.test(u)?FC:C;
const PRE=['./','./index.html','./panel.html','./productos.txt','./i18n-en.js','./manifest.json','./manifest-panel.json?v=2','./icon-192.png','./icon-512.png','./icon-dueno-192.png'];
/* v418: instalar es RÁPIDO (no se espera a bajar la página de 1 MB): así una versión trabada (v413) se reemplaza aunque haya datos lentos.
   La página se intenta guardar; si no baja o no es de esta versión, no pasa nada: se sigue abriendo la copia anterior y la nueva baja por detrás. */
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>{
  const una=u=>fetch(u+(u.includes('?')?'&':'?')+'_v='+Date.now(),{cache:'no-store'}).then(async r=>{if(!r.ok||r.redirected)return;
    if(u==='./'||u==='./index.html'){const t=await r.clone().text(),m=t.match(/ARBA_APPV='(\d+)'/);if(!m||m[1]!==VN)return}return c.put(u,r)}).catch(()=>{});
  const chicas=PRE.filter(u=>u!=='./'&&u!=='./index.html');
  /* las chicas sí se esperan (son ligeras); la página grande se baja sin detener la instalación */
  una('./').then(()=>una('./index.html'));return Promise.all(chicas.map(una))}))});
/* Las copias viejas solo se borran cuando la página de esta versión ya quedó guardada (si no, se quedan para poder abrir al instante) */
self.addEventListener('activate',e=>e.waitUntil(caches.open(C).then(c=>c.match('./index.html')).then(ya=>ya?caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==FC&&k!==NC).map(k=>caches.delete(k)))):null).then(()=>clients.claim())));
/* Si el internet está lento, no se queda trabada: después de unos segundos abre la copia guardada y la actualiza por detrás */
const guardado=q=>{const u=new URL(q.url);if(u.origin===location.origin&&/\.txt$/.test(u.pathname))q=u.origin+u.pathname;return caches.match(q).then(r=>r||caches.match(q,{ignoreSearch:true})).then(r=>r||(q.mode==='navigate'?caches.match('./index.html'):undefined))};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(/\.(mp4|webm)$/i.test(u.pathname))return;
  /* ?ping: la app revisa si de verdad hay conexión con la tienda; va directo a internet, nunca a lo guardado */
  if(u.searchParams.has('ping'))return;
  /* reCAPTCHA / App Check: siempre directo a internet */
  if(/recaptcha/.test(u.pathname)||/firebaseappcheck/.test(u.hostname))return;
  const propio=u.origin===location.origin;if(!propio&&!/(^|\.)(gstatic\.com|googleapis\.com)$/.test(u.hostname)||/firestore|identitytoolkit|securetoken|fcm|firebasestorage/.test(u.hostname))return;
  const fresco=q.mode==='navigate'||(propio&&/\.(html|txt|json|js)$|\/$/.test(u.pathname));
  /* El catálogo se guarda siempre en un solo lugar (sin el ?número), para que sin señal salga el más nuevo y no uno viejo */
  const llave=propio&&/\.txt$/.test(u.pathname)?u.origin+u.pathname:q;
  /* v412: la página (index.html) se pide con ?_v=hora para saltarse la copia vieja del servidor de GitHub (guarda hasta 10 min) y no ciclarse con versiones viejas */
  const pag=propio&&(q.mode==='navigate'||/(\/|\.html)$/.test(u.pathname));
  /* v416: la página abre AL INSTANTE con la copia guardada solo si esa copia es de esta misma versión (la del sw.js); si es vieja, espera la de internet.
     Las páginas chicas (panel.html, reparto.html…) abren de lo guardado y se actualizan por detrás. */
  /* v417: la página SIEMPRE abre al instante con lo guardado (con datos o sin señal). Si lo guardado es de otra versión, la nueva se baja por detrás
     y la app (bajaNueva) recarga cuando ya está completa. Solo la primera vez que se instala (sin nada guardado) espera internet. */
  if(pag){const idx=/^\/(index\.html)?$/.test(u.pathname);
    const bajar=()=>{const b=new URL(q.url);b.hash='';b.searchParams.set('_v',Date.now());return fetch(new Request(b.href,{cache:'no-store',credentials:'same-origin'})).then(async r=>{if(!r.ok||r.redirected)return r;
      try{const x=await caches.open(C);if(idx){const t=await r.clone().text(),m=t.match(/ARBA_APPV='(\d+)'/);
          if(m&&m[1]===VN){const h={headers:{'Content-Type':'text/html; charset=utf-8'}};await x.put(q,new Response(t,h));await x.put('./',new Response(t,h));await x.put('./index.html',new Response(t,h));
            /* ya quedó la página de esta versión: se borran las copias viejas */
            const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==C&&k!==FC&&k!==NC).map(k=>caches.delete(k)))}
          else await x.put(q,r.clone())}
        else await x.put(q,r.clone())}catch(er){}return r})};
    const busca=async()=>{try{const x=await caches.open(C);const r=await x.match(q)||await x.match(q,{ignoreSearch:true})||(idx?await x.match('./index.html'):null);if(r)return r}catch(er){}try{return idx?await guardado(q):(await caches.match(q)||await caches.match(q,{ignoreSearch:true})||null)}catch(er){return null}};
    const job=(async()=>{const c=await busca();let ok=true;if(c&&idx){try{const t=await c.clone().text(),m=t.match(/ARBA_APPV='(\d+)'/);ok=!!(m&&m[1]===VN)}catch(er){}}return {c,ok}})();
    e.respondWith(job.then(({c})=>c||bajar().catch(()=>caches.match('./index.html').then(x=>x||Response.error()))).catch(()=>Response.error()));
    e.waitUntil(job.then(({c,ok})=>{if(c&&(!ok||!idx))return bajar().catch(()=>{})}).catch(()=>{}));return}
  const red=fetch(pag?(()=>{const b=new URL(q.url);b.hash='';b.searchParams.set('_v',Date.now());return new Request(b.href,{cache:'no-store',credentials:'same-origin'})})():fresco?new Request(q,{cache:'no-cache'}):q).then(r=>{if(r.ok){const cp=r.clone();caches.open(caja(u.pathname)).then(c=>c.put(llave,cp))}return r});
  /* v404: aunque se muestre la copia guardada (internet lento), se termina de bajar y guardar la versión nueva */
  if(fresco)e.waitUntil(red.catch(()=>{}));
  if(!fresco&&!propio){e.respondWith(caches.match(q).then(c=>c||red.catch(()=>Response.error())));return}
  e.respondWith(new Promise(res=>{let listo=false;const da=r=>{if(!listo&&r){listo=true;res(r)}};
    /* Sin señal: abre de inmediato lo guardado */
    const t=setTimeout(()=>guardado(q).then(da),self.navigator&&self.navigator.onLine===false?0:pag?30000:6000);/* v413: la página ya no abre la copia vieja a los 4 s: con internet (aunque sea lento) SIEMPRE espera la versión de internet. La copia guardada solo se usa sin señal (o si internet se traba más de 30 s) */
    red.then(r=>{clearTimeout(t);da(r)}).catch(()=>{clearTimeout(t);guardado(q).then(c=>{if(c)da(c);else if(!listo){listo=true;res(Response.error())}})})}))});
/* Al tocar una notificación: si es un aviso normal (sin pantalla especial), la app abre y te enseña esa misma notificación en el buzón.
   Si lleva a un lugar (estatus del pedido, panel, saludo), te lleva ahí como siempre. */
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{},u=d.url||'./',f=+d.f||0;
  /* Botón "¿Dudas? WhatsApp" en los avisos de estatus (Android) */
  if(e.action==='wa'){let p='';try{p=new URLSearchParams((new URL(u,self.location.href).hash.split('?')[1])||'').get('p')||''}catch(er){}
    const n=(/^ARBA-(\d+)/.exec(p)||[])[1];e.waitUntil(clients.openWindow('https://wa.me/526141077999?text='+encodeURIComponent('Hola, tengo una duda sobre mi pedido'+(n?' #'+n:''))));return}
  let x=null;try{x=new URL(u,self.location.href)}catch(er){}const simple=!!(x&&x.origin===self.location.origin&&!x.hash&&!x.search);
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{
    for(const c of l){if('focus' in c){if(simple)c.postMessage({t:'notitap',f});else c.navigate(u);return c.focus()}}
    if(simple){x.searchParams.set('nt',String(f));return clients.openWindow(x.href)}return clients.openWindow(u)}))});

/* Notificaciones push (las manda el servidor de Firebase aunque la app esté cerrada) */
self.addEventListener('push',e=>{let j={};try{j=e.data?e.data.json():{}}catch(x){j={data:{title:'Distribuidora ARBA',body:e.data?e.data.text():''}}}
  const d=j.data||{},n=j.notification||{};const t=d.title||n.title||'Distribuidora ARBA';
  const b=d.body||n.body||'',u=d.url||'./',f=Date.now();
  /* Se guarda en el buzón de la app (🔔) por si no la vieron; máximo 60 */
  const guarda=caches.open(NC).then(async c=>{let L=[];try{const r=await c.match('./__notis.json');if(r)L=await r.json()}catch(x){}
    L=[{t,b,u,f,g:d.tag||''},...L.filter(x=>!d.tag||x.g!==d.tag)].slice(0,60);
    await c.put('./__notis.json',new Response(JSON.stringify(L),{headers:{'Content-Type':'application/json'}}));
    /* Número en el ícono de la app (como WhatsApp): cuántas no ha visto en la 🔔 */
    try{let v=0;const rv=await c.match('./__visto.json');if(rv)v=+(await rv.json()).v||0;const n=L.filter(x=>x.f>v).length;
      if(self.navigator.setAppBadge){if(n)await self.navigator.setAppBadge(n);else await self.navigator.clearAppBadge()}}catch(x){}
    const W=await clients.matchAll({type:'window',includeUncontrolled:true});W.forEach(w=>w.postMessage({t:'noti'}))}).catch(()=>{});
  /* Si ya hay una con la misma etiqueta (ej. la que sacó la app), se quita para que no salgan 2 iguales (iPhone no las junta solo) */
  const quita=d.tag?self.registration.getNotifications({tag:d.tag}).then(l=>l.forEach(x=>x.close())).catch(()=>{}):Promise.resolve();
  e.waitUntil(Promise.all([guarda,quita.then(()=>self.registration.showNotification(t,{body:b,icon:d.icon||'icon-192.png',badge:'badge-96.png?v=2',tag:d.tag||undefined,renotify:!!d.tag,data:{url:u,f},actions:/#estatus/.test(u)?[{action:'wa',title:'💬 ¿Dudas? WhatsApp'}]:undefined,vibrate:[200,100,200]}))]))});

/* Con wifi, la tienda pide guardar todas las fotos para verlas sin internet (de poquito en poquito) */
self.addEventListener('message',e=>{const d=e.data||{};if(d.t!=='fotos'||!Array.isArray(d.l))return;
  e.waitUntil(caches.open(FC).then(async c=>{for(const u of d.l.slice(0,400)){if(typeof u!=='string'||/^https?:|^\/\//.test(u))continue;try{if(!(await c.match(u))){const r=await fetch(u);if(r.ok)await c.put(u,r)}}catch(x){}}}))});
