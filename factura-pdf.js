/* Factura con diseño ARBA: arma el PDF (representación impresa del CFDI) a partir del XML timbrado.
   Lo usan factura.html y el Máster (al subir la factura a un pedido). Necesita pdf-lib.min.js y qr.js (se cargan solos). */
(function(){
const BASE=(document.currentScript&&document.currentScript.src||location.href).replace(/[^/]*$/,'');
const carga=src=>new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=BASE+src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
const FP={'01':'Efectivo','02':'Cheque nominativo','03':'Transferencia electrónica','04':'Tarjeta de crédito','05':'Monedero electrónico','06':'Dinero electrónico','08':'Vales de despensa','12':'Dación en pago','13':'Pago por subrogación','14':'Pago por consignación','15':'Condonación','17':'Compensación','23':'Novación','24':'Confusión','25':'Remisión de deuda','26':'Prescripción o caducidad','27':'A satisfacción del acreedor','28':'Tarjeta de débito','29':'Tarjeta de servicios','30':'Aplicación de anticipos','31':'Intermediario pagos','99':'Por definir'};
const MP={'PUE':'Pago en una sola exhibición','PPD':'Pago en parcialidades o diferido'};
const TC={'I':'Ingreso','E':'Egreso','T':'Traslado','P':'Pago','N':'Nómina'};
const RF={'601':'General de Ley Personas Morales','603':'Personas Morales con Fines no Lucrativos','605':'Sueldos y Salarios','606':'Arrendamiento','607':'Enajenación o Adquisición de Bienes','608':'Demás ingresos','610':'Residentes en el Extranjero','611':'Dividendos','612':'Personas Físicas con Actividades Empresariales y Profesionales','614':'Ingresos por intereses','615':'Obtención de premios','616':'Sin obligaciones fiscales','620':'Sociedades Cooperativas de Producción','621':'Incorporación Fiscal','622':'Actividades Agrícolas, Ganaderas, Silvícolas y Pesqueras','623':'Opcional para Grupos de Sociedades','624':'Coordinados','625':'Plataformas Tecnológicas','626':'Régimen Simplificado de Confianza'};
const UC={'G01':'Adquisición de mercancías','G02':'Devoluciones, descuentos o bonificaciones','G03':'Gastos en general','I01':'Construcciones','I02':'Mobiliario y equipo de oficina','I03':'Equipo de transporte','I04':'Equipo de cómputo','I08':'Otra maquinaria y equipo','D01':'Honorarios médicos y dentales','S01':'Sin efectos fiscales','CP01':'Pagos','CN01':'Nómina'};
const OI={'01':'No objeto','02':'Sí objeto','03':'Sí objeto, no obligado al desglose','04':'Sí objeto, no causa impuesto'};
const IMP={'001':'ISR','002':'IVA','003':'IEPS'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n2=v=>{const x=Number(v||0);return x.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})};
const fe=s=>{if(!s)return '';const d=new Date(s);if(isNaN(d))return s;return d.toLocaleDateString('es-MX',{day:'2-digit',month:'short',year:'numeric'})+' '+s.slice(11,16)};
const cat=(m,k)=>k?(k+(m[k]?' · '+m[k]:'')):'';

/* Número a letra (pesos) */
function letras(num){const U=['','UN','DOS','TRES','CUATRO','CINCO','SEIS','SIETE','OCHO','NUEVE','DIEZ','ONCE','DOCE','TRECE','CATORCE','QUINCE','DIECISÉIS','DIECISIETE','DIECIOCHO','DIECINUEVE','VEINTE','VEINTIÚN','VEINTIDÓS','VEINTITRÉS','VEINTICUATRO','VEINTICINCO','VEINTISÉIS','VEINTISIETE','VEINTIOCHO','VEINTINUEVE'];const D=['','','','TREINTA','CUARENTA','CINCUENTA','SESENTA','SETENTA','OCHENTA','NOVENTA'];const C=['','CIENTO','DOSCIENTOS','TRESCIENTOS','CUATROCIENTOS','QUINIENTOS','SEISCIENTOS','SETECIENTOS','OCHOCIENTOS','NOVECIENTOS'];
 const t3=n=>{if(n===0)return '';if(n===100)return 'CIEN';const c=Math.floor(n/100),r=n%100;let s=C[c];if(r){s+=(s?' ':'')+(r<30?U[r]:D[Math.floor(r/10)]+(r%10?' Y '+U[r%10]:''))}return s};
 const ent=Math.floor(num),cen=Math.round((num-ent)*100);let s='';const mil=Math.floor(ent/1e6),m=Math.floor((ent%1e6)/1000),r=ent%1000;
 if(mil)s+=(mil===1?'UN MILLÓN':t3(mil)+' MILLONES');if(m)s+=(s?' ':'')+(m===1?'MIL':t3(m)+' MIL');if(r)s+=(s?' ':'')+t3(r);if(!s)s='CERO';
 return s+' PESOS '+String(cen).padStart(2,'0')+'/100 M.N.'}

const q=(el,tag)=>el?[...el.getElementsByTagName('*')].filter(x=>x.localName===tag):[];
const q1=(el,tag)=>q(el,tag)[0];
const a=(el,k)=>el?el.getAttribute(k)||'':'';

/* ===== PDF real (para compartir por WhatsApp) con pdf-lib ===== */
const WIN=/[\x20-\x7E\xA0-\xFF–—‘’“”•…€]/;
const sf=s=>[...String(s==null?'':s)].map(c=>WIN.test(c)?c:(c==='\n'?' ':'')).join('');
async function hacerPdf(XMLTXT){
 const {PDFDocument,StandardFonts,rgb}=window.PDFLib;
 const doc=new DOMParser().parseFromString(XMLTXT,'application/xml');
 const cmp=q1(doc,'Comprobante'),em=q1(cmp,'Emisor'),re=q1(cmp,'Receptor'),tfd=q1(cmp,'TimbreFiscalDigital');
 const conc=q(q1(cmp,'Conceptos'),'Concepto');
 const impG=[...cmp.children].find(x=>x.localName==='Impuestos');
 const tras=impG?q(impG,'Traslado').filter(t=>t.parentNode.parentNode===impG):[];
 const ret=impG?q(impG,'Retencion').filter(t=>t.parentNode.parentNode===impG):[];
 const total=Number(a(cmp,'Total')),uuid=a(tfd,'UUID'),sello=a(cmp,'Sello'),selloSAT=a(tfd,'SelloSAT');
 const folio=(a(cmp,'Serie')?a(cmp,'Serie')+'-':'')+(a(cmp,'Folio')||'');
 const cadena=tfd?`||${a(tfd,'Version')}|${uuid}|${a(tfd,'FechaTimbrado')}|${a(tfd,'RfcProvCertif')}|${a(tfd,'Leyenda')?a(tfd,'Leyenda')+'|':''}${a(tfd,'SelloCFD')}|${a(tfd,'NoCertificadoSAT')}||`:'';
 const qrUrl=`https://verificacfdi.facturaelectronica.sat.gob.mx/default.aspx?id=${uuid}&re=${a(em,'Rfc')}&rr=${a(re,'Rfc')}&tt=${total.toFixed(6)}&fe=${sello.slice(-8)}`;
 const pdf=await PDFDocument.create();pdf.setTitle('Factura '+(folio||uuid));pdf.setAuthor('Distribuidora ARBA');
 const F=await pdf.embedFont(StandardFonts.Helvetica),B=await pdf.embedFont(StandardFonts.HelveticaBold),T=await pdf.embedFont(StandardFonts.TimesRomanBold),C=await pdf.embedFont(StandardFonts.Courier);
 let logo=null;try{const lb=await fetch(BASE+'img/logo-factura.jpg').then(r=>r.arrayBuffer());logo=await pdf.embedJpg(lb)}catch(e){}
 const G=rgb(.043,.42,.208),GD=rgb(.039,.29,.149),AU=rgb(.79,.635,.153),AUL=rgb(.914,.812,.447),TX=rgb(.114,.165,.129),MU=rgb(.365,.42,.38),LN=rgb(.875,.902,.863),ZB=rgb(.965,.976,.957),W=rgb(1,1,1);
 const PW=612,PH=792,MX=34;let pg,y;
 const txt=(s,x,yy,o={})=>{const f=o.f||F,z=o.s||8;s=sf(s);let xx=x;if(o.r)xx=x-f.widthOfTextAtSize(s,z);else if(o.c)xx=x-f.widthOfTextAtSize(s,z)/2;pg.drawText(s,{x:xx,y:yy,size:z,font:f,color:o.col||TX})};
 const wrap=(s,w,f,z)=>{s=sf(s);const out=[];let line='';for(const word of s.split(' ')){const tryL=line?line+' '+word:word;if(f.widthOfTextAtSize(tryL,z)<=w)line=tryL;else{if(line)out.push(line);if(f.widthOfTextAtSize(word,z)>w){let p='';for(const ch of word){if(f.widthOfTextAtSize(p+ch,z)>w){out.push(p);p=ch}else p+=ch}line=p}else line=word}}if(line)out.push(line);return out};
 const rr=(x,yy,w,h,r,o)=>{pg.drawSvgPath(`M${r},0 H${w-r} Q${w},0 ${w},${r} V${h-r} Q${w},${h} ${w-r},${h} H${r} Q0,${h} 0,${h-r} V${r} Q0,0 ${r},0 Z`,{x,y:yy+h,...o})};
 const pie=()=>{pg.drawRectangle({x:0,y:0,width:PW,height:26,color:GD});pg.drawRectangle({x:0,y:26,width:PW,height:4,color:AU});
  const t1='Pedidos por WhatsApp ',t2='614 107 7999',t3='  ·  distribuidoraarba.com',z=9;const w=B.widthOfTextAtSize(t1+t2+t3,z);let x=(PW-w)/2;
  pg.drawText(t1,{x,y:9,size:z,font:B,color:W});x+=B.widthOfTextAtSize(t1,z);pg.drawText(t2,{x,y:9,size:z,font:B,color:AUL});x+=B.widthOfTextAtSize(t2,z);pg.drawText(sf(t3),{x,y:9,size:z,font:B,color:W})};
 const marca=()=>{if(logo)pg.drawImage(logo,{x:PW-230,y:250,width:300,height:300*logo.height/logo.width,opacity:.05})};
 const nueva=(chica)=>{pg=pdf.addPage([PW,PH]);marca();
  const hh=chica?46:118;pg.drawRectangle({x:0,y:PH-hh,width:PW,height:hh,color:G});pg.drawRectangle({x:PW*0.62,y:PH-hh,width:PW*0.38,height:hh,color:rgb(.06,.48,.24),opacity:.55});pg.drawRectangle({x:0,y:PH-hh-6,width:PW,height:6,color:AU});
  if(chica){txt('Distribuidora',MX,PH-30,{f:T,s:15,col:W});txt('ARBA',MX+T.widthOfTextAtSize('Distribuidora ',15),PH-30,{f:T,s:15,col:AUL});txt('Factura '+(folio?'Nº '+folio:'')+' · continúa',PW-MX,PH-29,{f:B,s:9,col:W,r:1});y=PH-hh-26}
  else{
   const cx=MX+46,cy=PH-59;pg.drawCircle({x:cx,y:cy,size:47,color:W,borderColor:rgb(1,1,1),borderOpacity:.3,borderWidth:4});if(logo){const s=64/Math.max(logo.width,logo.height);pg.drawImage(logo,{x:cx-logo.width*s/2,y:cy-logo.height*s/2,width:logo.width*s,height:logo.height*s})}
   const x0=MX+106;txt('Distribuidora',x0,PH-46,{f:T,s:22,col:W});txt('ARBA',x0+T.widthOfTextAtSize('Distribuidora ',22),PH-46,{f:T,s:22,col:AUL});
   txt('Desechables · Abarrotes · Tortillería Los 2 Carnales',x0,PH-61,{f:B,s:8.5,col:W});
   txt(a(em,'Nombre'),x0,PH-76,{s:7.5,col:W});txt('RFC '+a(em,'Rfc')+' · Régimen '+cat(RF,a(em,'RegimenFiscal')),x0,PH-86,{s:7.5,col:W});txt('Expedido en C.P. '+a(cmp,'LugarExpedicion'),x0,PH-96,{s:7.5,col:W});
   const tipo=a(cmp,'TipoDeComprobante')==='I'?'FACTURA':(TC[a(cmp,'TipoDeComprobante')]||'CFDI').toUpperCase();const tw=B.widthOfTextAtSize(tipo,9.5)+26;
   rr(PW-MX-tw,PH-42,tw,18,9,{color:AU});txt(tipo,PW-MX-tw/2,PH-36.5,{f:B,s:9.5,col:rgb(.17,.13,.02),c:1});
   if(folio)txt('Nº '+folio,PW-MX,PH-66,{f:T,s:19,col:W,r:1});
   txt('Emitida: '+fe(a(cmp,'Fecha')),PW-MX,PH-82,{s:7.5,col:W,r:1});txt('Timbrada: '+fe(a(tfd,'FechaTimbrado')),PW-MX,PH-92,{s:7.5,col:W,r:1});
   y=PH-hh-20}
  pie()};
 nueva(false);
 /* Tarjetas cliente y pago */
 const cw1=(PW-2*MX)*0.555,cw2=(PW-2*MX)-cw1-10,ch=92,top=y;
 const card=(x,w,tit,rows,nombre)=>{rr(x,top-ch,w,ch,9,{color:ZB,borderColor:LN,borderWidth:.8});pg.drawCircle({x:x+14,y:top-15,size:3,color:AU});txt(tit,x+21,top-18,{f:B,s:7.5,col:G});let yy=top-31;
  if(nombre){for(const l of wrap(nombre,w-22,B,10).slice(0,2)){txt(l,x+11,yy,{f:B,s:10});yy-=12}yy+=1}
  for(const[k,v,bold]of rows){txt(k,x+11,yy,{s:7.3,col:MU});const ls=wrap(v,w-78,bold?B:F,7.3);ls.slice(0,2).forEach((l,i)=>txt(l,x+70,yy-i*9,{s:7.3,f:bold?B:F}));yy-=10.5*Math.max(1,Math.min(2,ls.length))}};
 card(MX,cw1,'CLIENTE',[['RFC',a(re,'Rfc'),1],['Régimen',cat(RF,a(re,'RegimenFiscalReceptor'))],['C.P. fiscal',a(re,'DomicilioFiscalReceptor')],['Uso CFDI',cat(UC,a(re,'UsoCFDI'))]],a(re,'Nombre'));
 card(MX+cw1+10,cw2,'PAGO',[['Forma',cat(FP,a(cmp,'FormaPago'))],['Método',cat(MP,a(cmp,'MetodoPago'))],['Moneda',a(cmp,'Moneda')+(a(cmp,'TipoCambio')&&a(cmp,'Moneda')!=='MXN'?' · T.C. '+a(cmp,'TipoCambio'):'')],['Exportación',a(cmp,'Exportacion')],['Folio fiscal',uuid,1]]);
 y=top-ch-16;
 /* Tabla */
 const cols=[{t:'CANT.',w:38,r:1},{t:'UNIDAD',w:42},{t:'DESCRIPCIÓN',w:0},{t:'P. UNITARIO',w:66,r:1},{t:'DESC.',w:44,r:1},{t:'IMPORTE',w:70,r:1}];
 const TW=PW-2*MX;cols[2].w=TW-cols.reduce((s,c)=>s+c.w,0);
 const encab=()=>{rr(MX,y-20,TW,20,6,{color:G});pg.drawRectangle({x:MX,y:y-20,width:TW,height:8,color:G});let x=MX;for(const c of cols){txt(c.t,c.r?x+c.w-6:x+6,y-13.5,{f:B,s:7,col:W,r:c.r});x+=c.w}y-=20};
 encab();let par=false;
 for(const c of conc){
  const ti=q(c,'Traslado').map(t=>(IMP[a(t,'Impuesto')]||'')+' '+(a(t,'TipoFactor')==='Exento'?'exento':(Number(a(t,'TasaOCuota'))*100).toFixed(0)+'%')).join(', ');
  const dl=wrap(a(c,'Descripcion'),cols[2].w-12,B,8.3);
  const sub='Clave SAT '+a(c,'ClaveProdServ')+(a(c,'NoIdentificacion')?' · Código '+a(c,'NoIdentificacion'):'')+' · Obj. imp. '+a(c,'ObjetoImp')+(ti?' · '+ti:'');
  const sl=wrap(sub,cols[2].w-12,F,6.6);const h=8+dl.length*10+sl.length*8+4;
  if(y-h<60){nueva(true);encab();par=false}
  if(par)pg.drawRectangle({x:MX,y:y-h,width:TW,height:h,color:ZB});par=!par;
  let x=MX;const y0=y-14;
  txt(n2(a(c,'Cantidad')).replace(/\.00$/,''),x+cols[0].w-6,y0,{s:8.3,r:1});x+=cols[0].w;
  txt(a(c,'ClaveUnidad'),x+6,y0,{s:8.3});txt(a(c,'Unidad'),x+6,y0-9,{s:6.6,col:MU});x+=cols[1].w;
  dl.forEach((l,i)=>txt(l,x+6,y0-i*10,{f:B,s:8.3}));sl.forEach((l,i)=>txt(l,x+6,y0-dl.length*10-i*8+1,{s:6.6,col:MU}));x+=cols[2].w;
  txt(n2(a(c,'ValorUnitario')),x+cols[3].w-6,y0,{s:8.3,r:1});x+=cols[3].w;
  txt(Number(a(c,'Descuento'))?n2(a(c,'Descuento')):'—',x+cols[4].w-6,y0,{s:8.3,r:1,col:Number(a(c,'Descuento'))?TX:MU});x+=cols[4].w;
  txt(n2(a(c,'Importe')),x+cols[5].w-6,y0,{f:B,s:8.3,r:1});
  y-=h;pg.drawLine({start:{x:MX,y},end:{x:MX+TW,y},thickness:.6,color:LN})}
 /* Totales */
 const filasT=[['Subtotal',n2(a(cmp,'SubTotal'))]];if(Number(a(cmp,'Descuento')))filasT.push(['Descuento','-'+n2(a(cmp,'Descuento'))]);
 tras.forEach(t=>filasT.push([(IMP[a(t,'Impuesto')]||a(t,'Impuesto'))+' '+(a(t,'TipoFactor')==='Exento'?'exento':(Number(a(t,'TasaOCuota'))*100).toFixed(0)+'%'),n2(a(t,'Importe'))]));
 ret.forEach(t=>filasT.push(['Ret. '+(IMP[a(t,'Impuesto')]||a(t,'Impuesto')),'-'+n2(a(t,'Importe'))]));
 const sh=filasT.length*15+34;if(y-sh-20<150){nueva(true)}
 y-=14;const sw=200,sx=PW-MX-sw;rr(sx,y-sh,sw,sh,9,{color:W,borderColor:LN,borderWidth:.8});let yy=y-15;
 for(const[k,v]of filasT){txt(k,sx+12,yy,{s:8.5});txt(v,sx+sw-12,yy,{s:8.5,r:1});yy-=15}
 rr(sx,y-sh,sw,32,9,{color:GD});pg.drawRectangle({x:sx,y:y-sh+20,width:sw,height:12,color:GD});
 txt('TOTAL',sx+12,y-sh+11,{f:B,s:13,col:W});const tt=n2(total),mon=a(cmp,'Moneda')==='MXN'?'pesos':a(cmp,'Moneda');
 txt(mon,sx+sw-12,y-sh+11,{s:7,col:W,r:1});txt(tt,sx+sw-16-F.widthOfTextAtSize(mon,7),y-sh+11,{f:B,s:13,col:W,r:1});
 pg.drawRectangle({x:MX,y:y-44,width:3.5,height:36,color:AU});const lw=wrap(letras(total),sx-MX-30,B,8.5);lw.slice(0,3).forEach((l,i)=>txt(l,MX+11,y-17-i*10.5,{f:B,s:8.5}));txt('Importe con letra',MX+11,y-19-Math.min(3,lw.length)*10.5,{s:7.5,col:MU});
 y=y-sh-16;
 /* Datos fiscales */
 const sel=[['Sello digital del CFDI',sello],['Sello digital del SAT',selloSAT],['Cadena original del complemento de certificación digital del SAT',cadena]];
 const fx=MX+104,fw=PW-MX-fx;const sl2=sel.map(([t,v])=>[t,wrap(v,fw,C,5.6)]);
 const fh=sl2.reduce((s,[,l])=>s+12+l.length*6.6,0)+40;if(y-fh<40){nueva(true)}
 for(let i=MX;i<PW-MX;i+=6)pg.drawLine({start:{x:i,y},end:{x:i+3,y},thickness:.6,color:LN});y-=12;
 if(window.arbaQR){const svg=window.arbaQR(qrUrl);const m=svg.match(/viewBox="0 0 (\d+) \d+"/),n=+m[1],d=svg.match(/ d="([^"]+)"/)[1];const s=92/n;pg.drawRectangle({x:MX,y:y-92,width:92,height:92,color:W});pg.drawSvgPath(d,{x:MX,y,scale:s,color:rgb(0,0,0)})}
 let fy=y-6;for(const[t,ls]of sl2){txt(t,fx,fy,{f:B,s:6.8,col:G});fy-=8;for(const l of ls){txt(l,fx,fy,{f:C,s:5.6,col:rgb(.27,.27,.27)});fy-=6.6}fy-=4}
 for(const[k,v]of[['No. certificado emisor',a(cmp,'NoCertificado')],['No. certificado SAT',a(tfd,'NoCertificadoSAT')],['RFC prov. certificación',a(tfd,'RfcProvCertif')]]){txt(k,fx,fy,{s:6.8,col:MU});txt(v,fx+100,fy,{s:6.8});fy-=9}
 y=Math.min(fy,y-100)-8;txt('Este documento es una representación impresa de un CFDI '+a(cmp,'Version')+' · ¡Gracias por su compra!',PW/2,y,{s:7,col:MU,c:1});
 const ps=pdf.getPages();if(ps.length>1)ps.forEach((p,i)=>{p.drawText(sf('Página '+(i+1)+' de '+ps.length),{x:PW-MX-50,y:36,size:6.5,font:F,color:MU})});
 return await pdf.save()}
window.ARBA_FPDF=async function(xmlTxt){if(!window.PDFLib)await carga('pdf-lib.min.js');if(!window.arbaQR)await carga('qr.js');
 const d=new DOMParser().parseFromString(xmlTxt,'application/xml');if(!q1(d,'Comprobante'))throw new Error('El XML no es una factura (CFDI)');return hacerPdf(xmlTxt)};
})();
