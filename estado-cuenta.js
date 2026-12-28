/* v545: 📄 Estado de cuenta en PDF, como el del banco (cliente a crédito y Máster). Necesita pdf-lib.min.js (se carga solo).
   ARBA_ECPDF({n:cliente, M:movimientos, pl:días de plazo, df:{rs,rfc,dir}}) → bytes. ARBA_ECCALC = cuentas sin PDF, para probar.
   Los abonos se aplican del cargo más viejo al más nuevo, igual que ARBA_VENC en index.html. */
(function(){
const BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,'');
/* Datos del negocio. DIR y RFC vacíos = no salen (faltan que Arturo los dé). No poner nombres de personas. */
const NEG={ciu:'Chihuahua, Chihuahua, México',dir:'',rfc:'',wa:'614 107 7999',web:'distribuidoraarba.com'};
/* Leyenda de pago tarde (Arturo, 28 dic). Solo es aviso: la app NO suma el recargo sola */
const REC='Evita recargos: después de 30 días de crédito, el saldo vencido podrá generar un recargo del 3% mensual.';
const r2=n=>Math.round((+n||0)*100)/100,n2=n=>r2(n).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
const fc=f=>new Date(f).toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'});
const pn=p=>String(p||'').replace(/^ARBA-/,'#');
const con=m=>(m.t==='a'?'Abono':m.t==='c'?'Pedido '+pn(m.p):m.fa?'Factura '+m.fa:m.d?'Cargo':'Saldo anterior')+(m.d?' · '+m.d:'');
function calc(M,pl){const L=(M||[]).map((m,i)=>({m,i})).sort((a,b)=>(+a.m.f||0)-(+b.m.f||0)||a.i-b.i).map(x=>x.m);let s=0;
  const mov=L.map(m=>{const v=r2(m.m);s=r2(s+(m.t==='a'?-v:v));return {f:+m.f,c:con(m),ab:m.t==='a',v,s}});
  const abo=r2(mov.filter(x=>x.ab).reduce((a,x)=>a+x.v,0)),car=r2(mov.filter(x=>!x.ab).reduce((a,x)=>a+x.v,0));let q=abo;
  const doc=mov.filter(x=>!x.ab).map(x=>{const p=r2(Math.min(q,x.v));q=r2(q-p);return {f:x.f,c:x.c,v:x.v,p,d:r2(x.v-p),ven:x.f+(+pl||15)*864e5}});
  return {mov,doc,abo,car,sal:r2(car-abo),pen:doc.filter(x=>x.d>0)}}
window.ARBA_ECCALC=calc;
const carga=src=>new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=BASE+src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
const WIN=/[\x20-\x7E\xA0-\xFF–—‘’“”•…]/,sf=s=>[...String(s==null?'':s)].map(c=>WIN.test(c)?c:'').join('').replace(/\s+/g,' ');
window.ARBA_ECPDF=async({n,M,pl,df})=>{df=df||{};if(!window.PDFLib)await carga('pdf-lib.min.js');const {PDFDocument,StandardFonts,rgb}=window.PDFLib,D=calc(M,pl),ahora=Date.now();
  const pdf=await PDFDocument.create();pdf.setTitle('Estado de cuenta '+sf(n));pdf.setAuthor('Distribuidora ARBA');
  const F=await pdf.embedFont(StandardFonts.Helvetica),B=await pdf.embedFont(StandardFonts.HelveticaBold),T=await pdf.embedFont(StandardFonts.TimesRomanBold);
  let logo=null;try{const r=await fetch(BASE+'img/logo-factura.jpg');if(r.ok)logo=await pdf.embedJpg(await r.arrayBuffer())}catch(e){}
  const G=rgb(.043,.42,.208),GD=rgb(.039,.29,.149),AU=rgb(.79,.635,.153),AUL=rgb(.914,.812,.447),TX=rgb(.114,.165,.129),MU=rgb(.365,.42,.38),LN=rgb(.875,.902,.863),ZB=rgb(.965,.976,.957),W=rgb(1,1,1),RO=rgb(.72,.11,.11);
  const PW=612,PH=792,MX=36,TW=PW-2*MX;let pg,y;
  const t=(s,x,yy,o={})=>{const f=o.f||F,z=o.s||9;s=sf(s);if(o.w){let c=0;while(s.length>1&&f.widthOfTextAtSize(s+(c?'…':''),z)>o.w){s=s.slice(0,-1);c=1}if(c)s+='…'}const an=f.widthOfTextAtSize(s,z);pg.drawText(s,{x:o.r?x-an:o.c?x-an/2:x,y:yy,size:z,font:f,color:o.col||TX})};
  const caja=(x,yy,w,h,col,b)=>pg.drawRectangle({x,y:yy,width:w,height:h,color:col,...(b?{borderColor:LN,borderWidth:.8}:{})});
  const hoja=ch=>{pg=pdf.addPage([PW,PH]);const h=ch?44:112;caja(0,PH-h,PW,h,G);caja(0,PH-h-5,PW,5,AU);
    caja(0,0,PW,26,GD);caja(0,26,PW,3,AU);t('WhatsApp '+NEG.wa+'  ·  '+NEG.web,PW/2,9,{f:B,s:9,col:W,c:1});
    if(ch){t('Distribuidora ARBA · Estado de cuenta de '+n,MX,PH-28,{f:B,s:11,col:W,w:400});t('continúa',PW-MX,PH-28,{s:9,col:W,r:1});y=PH-h-28;return}
    let x=MX;if(logo){pg.drawCircle({x:MX+40,y:PH-56,size:41,color:W});const s=57/Math.max(logo.width,logo.height);pg.drawImage(logo,{x:MX+40-logo.width*s/2,y:PH-56-logo.height*s/2,width:logo.width*s,height:logo.height*s});x+=94}
    t('Distribuidora',x,PH-40,{f:T,s:20,col:W});t('ARBA',x+T.widthOfTextAtSize('Distribuidora ',20),PH-40,{f:T,s:20,col:AUL});
    t('Desechables · Abarrotes · Tortillería Los 2 Carnales',x,PH-55,{f:B,s:8,col:W});
    [NEG.dir,NEG.ciu,NEG.rfc&&'RFC '+NEG.rfc,'WhatsApp '+NEG.wa+' · '+NEG.web].filter(Boolean).forEach((l,i)=>t(l,x,PH-69-i*11,{s:8,col:W}));
    t('ESTADO DE CUENTA',PW-MX,PH-40,{f:B,s:13,col:AUL,r:1});t('Fecha de corte: '+fc(ahora),PW-MX,PH-55,{s:8.5,col:W,r:1});
    if(D.mov.length)t('Del '+fc(D.mov[0].f)+' al '+fc(ahora),PW-MX,PH-67,{s:8.5,col:W,r:1});y=PH-h-24};
  hoja(false);
  /* Cliente y resumen */
  const fav=D.sal<0,ven=r2(D.pen.filter(x=>x.ven<ahora).reduce((a,x)=>a+x.d,0)),top=y,w1=250,w2=TW-w1-12;
  const wrap=(q,w,z,max)=>{const o=[];let l='';for(const p of sf(q).split(' ')){const k=l?l+' '+p:p;if(F.widthOfTextAtSize(k,z)<=w||!l)l=k;else{o.push(l);l=p}}if(l)o.push(l);if(o.length>max){o.length=max;o[max-1]+='…'}return o};
  const dat=[df.rs&&sf(df.rs).toLowerCase()!==sf(n).toLowerCase()?[df.rs]:null,df.rfc?['RFC '+df.rfc]:null,...(df.dir?wrap(df.dir,w1-24,9,3).map(l=>[l]):[]),['Plazo de pago: '+(+pl||15)+' días']].filter(Boolean),H=Math.max(92,60+dat.length*13);
  caja(MX,top-H,w1,H,ZB,1);t('CLIENTE',MX+12,top-17,{f:B,s:8,col:G});t(n||'Cliente',MX+12,top-33,{f:B,s:12.5,w:w1-24});dat.forEach((l,i)=>t(l[0],MX+12,top-48-i*13,{s:9,w:w1-24}));
  t(D.sal<=0?'Cuenta al corriente':ven>0?'Vencido: '+n2(ven)+' pesos':'Próximo pago: '+fc(D.pen[0].ven),MX+12,top-50-dat.length*13,{f:B,s:9,col:D.sal>0&&ven>0?RO:G});
  const x2=MX+w1+12;caja(x2,top-H,w2,H,W,1);[['Total de cargos',D.car],['Total pagado',D.abo]].forEach(([k,v],i)=>{t(k,x2+12,top-21-i*18,{s:10});t(n2(v)+' pesos',x2+w2-12,top-21-i*18,{f:B,s:10,r:1,col:i?G:TX})});
  t('Importes en pesos mexicanos',x2+12,top-55,{s:7.5,col:MU});caja(x2,top-H,w2,34,GD);t(fav?'SALDO A FAVOR':'SALDO PENDIENTE',x2+12,top-H+13,{f:B,s:10,col:W});t(n2(Math.abs(D.sal))+' pesos',x2+w2-12,top-H+12,{f:B,s:14,col:AUL,r:1});y=top-H-24;
  const tabla=(tit,cols,filas)=>{const cab=()=>{caja(MX,y-18,TW,18,G);let x=MX;cols.forEach(c=>{t(c.t,c.r?x+c.w-7:x+7,y-12.5,{f:B,s:7.5,col:W,r:c.r});x+=c.w});y-=18};
    if(y<130)hoja(true);t(tit,MX,y,{f:B,s:11,col:G});y-=8;cab();
    filas.forEach((f,i)=>{if(y-17<48){hoja(true);cab()}if(i%2)caja(MX,y-17,TW,17,ZB);let x=MX;cols.forEach((c,j)=>{const v=f[j],o=v&&typeof v==='object'?v:{v};if(o.v!=='')t(o.v,c.r?x+c.w-7:x+7,y-12,{s:8.5,r:c.r,w:c.w-12,f:o.b?B:F,col:o.col||TX});x+=c.w});y-=17;pg.drawLine({start:{x:MX,y},end:{x:MX+TW,y},thickness:.5,color:LN})});y-=26};
  if(D.pen.length)tabla('Lo que falta por pagar',[{t:'FECHA',w:68},{t:'CONCEPTO',w:180},{t:'IMPORTE',w:74,r:1},{t:'PAGADO',w:74,r:1},{t:'DEBE',w:74,r:1},{t:'VENCE',w:70,r:1}],
    D.pen.map(x=>[fc(x.f),x.c,n2(x.v),x.p?n2(x.p):'—',{v:n2(x.d),b:1},{v:fc(x.ven),col:x.ven<ahora?RO:TX}]));
  tabla('Todos los movimientos',[{t:'FECHA',w:68},{t:'CONCEPTO',w:232},{t:'CARGO',w:80,r:1},{t:'ABONO',w:80,r:1},{t:'SALDO',w:80,r:1}],
    D.mov.map(x=>[fc(x.f),x.c,x.ab?'':n2(x.v),x.ab?{v:n2(x.v),col:G,b:1}:'',{v:n2(x.s),b:1}]));
  if(y<104)hoja(true);caja(MX,y-16,TW,26,ZB,1);caja(MX,y-16,3.5,26,AU);t(REC,MX+13,y-6.5,{f:B,s:9});y-=34;t('Los pagos se aplican primero a los cargos más antiguos. Si ves algo que no cuadra, escríbenos por WhatsApp al '+NEG.wa+'.',MX,y,{s:8,col:MU});t('Documento informativo. No es un comprobante fiscal. ¡Gracias por tu preferencia!',MX,y-12,{s:8,col:MU});
  const P=pdf.getPages();P.forEach((p,i)=>{pg=p;t('Página '+(i+1)+' de '+P.length,PW-MX,34,{s:7,col:MU,r:1})});return pdf.save()};
})();
