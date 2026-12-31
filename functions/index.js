/* Notificaciones push de Distribuidora ARBA.
   Lee los celulares registrados en la colección "push" y les manda el aviso:
   · Al dueño: pedido nuevo y solicitudes de repartidores.
   · Al cliente: cada cambio de estatus de su pedido.
   · Al repartidor: entrega nueva asignada y avisos que le manda el dueño.
   · A los clientes que aceptaron avisos: comunicados del dueño y el recordatorio diario de las 5 pm. */
const {onDocumentCreated, onDocumentUpdated, onDocumentWritten} = require('firebase-functions/v2/firestore');
const {onSchedule} = require('firebase-functions/v2/scheduler');
const {setGlobalOptions} = require('firebase-functions/v2');
const {initializeApp} = require('firebase-admin/app');
const {getFirestore} = require('firebase-admin/firestore');
const {getMessaging} = require('firebase-admin/messaging');

setGlobalOptions({maxInstances: 3, memory: '256MiB'});
initializeApp();
const db = getFirestore();
const TIENDA = 'https://distribuidoraarba.com/';
const fechaB = v => { const [y, m, d] = (v || '').split('-').map(Number); if (!y) return ''; return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString('es-MX', {weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC'}); };
const num = p => { const m = /^ARBA-(\d+)$/.exec(p || ''); return m ? '#' + m[1] : (p || ''); };

async function tokens(campos) {
  let q = db.collection('push');
  for (const [k, v] of Object.entries(campos)) q = q.where(k, '==', v);
  const s = await q.get();
  return s.docs.map(d => ({id: d.id, t: d.get('t')})).filter(x => x.t);
}

async function enviar(lista, {title, body, url, tag}) {
  const vistos = new Set(); lista = lista.filter(x => !vistos.has(x.t) && vistos.add(x.t));
  if (!lista.length) { console.log('Sin celulares registrados para', title); return 0; }
  // (5 dic) Firebase acepta máximo 500 celulares por envío: se mandan en grupos de 500
  const r = {successCount: 0, responses: []};
  for (let i = 0; i < lista.length; i += 500) {
    const x = await getMessaging().sendEachForMulticast({
      tokens: lista.slice(i, i + 500).map(y => y.t),
      webpush: {headers: {Urgency: 'high', TTL: '86400'}, data: {title, body, url: url || TIENDA, tag: tag || ''}},
    });
    r.successCount += x.successCount; r.responses.push(...x.responses);
  }
  console.log('Aviso:', title, '· enviados', r.successCount, 'de', lista.length, r.responses.map((x, i) => x.success ? '' : lista[i].id + ' → ' + (x.error && x.error.code)).filter(Boolean).join(' | '));
  // Borra los celulares que ya no existen o quitaron el permiso
  await Promise.all(r.responses.map((x, i) => {
    const c = x.error && x.error.code || '';
    if (!x.success && /not-registered|invalid-registration|invalid-argument/.test(c)) return db.doc('push/' + lista[i].id).delete().catch(() => {});
  }));
  return r.successCount;
}

// Buzón del Máster: cada aviso al dueño se guarda en dueno_notis para verlo en la 🔔 de sus dos celulares (se borra a los 30 días)
async function alDueno(k, datos) {
  await db.collection('dueno_notis').add({t: datos.title, b: datos.body || '', u: datos.url || '', g: datos.tag || '', k, f: Date.now()}).catch(er => console.warn('buzón', er));
  return enviar(await tokens({rol: 'dueno'}), datos);
}

// 1) Pedido nuevo → al dueño
exports.pedidoNuevo = onDocumentCreated('pedidos_priv/{id}', async e => {
  const d = e.data && e.data.data(); if (!d) return;
  await premioAlPedido(e.params.id, d).catch(er => console.warn('premio pedido', er));
  if (d.pz) return; // v423: pedidos del pizarrón mandados a las 6 am (se avisa uno solo con el resumen)
  const ent = d.e === 'Paso a recoger' ? 'recoge' : d.e === 'Punto medio' ? 'punto medio' : 'a domicilio';
  await alDueno(d.pg ? 'prg' : 'ped', {
    title: d.pg ? '📅 Pedido programado ' + num(d.p) + ' · ' + fechaB(d.pg) : '🛒 Nuevo pedido ' + num(d.p),
    body: [d.n, d.T, d.g, ent].filter(Boolean).join(' · '),
    url: TIENDA + '?dueno=1#panel-arba', tag: 'ped-' + d.p,
  });
});

// 2) Cambio de estatus → al cliente
const EST = {
  aceptado: ['✅ Pedido aceptado', 'Ya lo estamos preparando.'],
  pagado: ['💳 Pago recibido', 'Gracias, ya quedó tu pago.'],
  camino: ['🚚 Tu pedido va en camino', 'Ya va para allá.'],
  listo: ['📦 Listo para recoger', 'Ya puedes pasar por él.'],
  entregado: ['🎉 Pedido entregado', '¡Gracias por tu compra!'],
  cancelado: ['❌ Pedido cancelado', 'Escríbenos si tienes dudas.'],
};
exports.pedidoEstatus = onDocumentUpdated('pedidos/{id}', async e => {
  const a = e.data.before.data() || {}, b = e.data.after.data() || {};
  if (b.pc && a.pc !== b.pc) {
    await enviar(await tokens({rol: 'cliente', p: e.params.id}), {
      title: '📅 Pedido confirmado · ' + num(b.p), body: 'Te lo llevamos el ' + fechaB(b.pc) + '. ¡Gracias!',
      url: TIENDA + '#estatus?p=' + encodeURIComponent(b.p || ''), tag: 'arba-pc-' + b.p,
    });
  }
  // Respuesta del repartidor al comentario del cliente → al cliente y a ti
  if (b.rp && a.rp !== b.rp) {
    await enviar(await tokens({rol: 'cliente', p: e.params.id}), {
      title: '🚚 Respuesta del repartidor · ' + num(b.p), body: b.rp,
      url: TIENDA + '#estatus?p=' + encodeURIComponent(b.p || ''), tag: 'arba-rp-' + b.p,
    });
    await alDueno('rep', {title: '💬 El repartidor contestó · ' + num(b.p), body: b.rp, url: TIENDA + '?dueno=1#panel-arba', tag: 'rp-' + b.p});
  }
  await premiosEstatus(e.params.id, a, b).catch(er => console.warn('premios', er));
  if (a.s === b.s || !EST[b.s]) return;
  const [t, m] = EST[b.s];
  await enviar(await tokens({rol: 'cliente', p: e.params.id}), {
    title: t + ' · ' + num(b.p), body: m + (b.t && !['entregado', 'cancelado', 'pagado'].includes(b.s) ? (b.s === 'camino' && /^\d+\s*min|hora/i.test(b.t) ? ' Llega en aprox. ' + b.t + '.' : ' Tiempo: ' + b.t) : ''),
    url: TIENDA + '#estatus?p=' + encodeURIComponent(b.p || ''), tag: 'arba-' + b.p,
  });
});

// 3a) Le contestas una solicitud "Ocupo" al repartidor (v324) → le llega a él
exports.solRespuesta = onDocumentUpdated('solicitudes/{id}', async e => {
  const a = e.data.before.data() || {}, b = e.data.after.data() || {};
  if (!b.rsp || a.rsp === b.rsp || !b.r) return;
  await enviar(await tokens({rol: 'repa', r: b.r}), {title: '📨 La distribuidora te contestó · ' + (b.pn || 'tu solicitud'), body: b.rsp, url: TIENDA + '?r=' + b.r, tag: 'solr-' + e.params.id});
});

// 3a2) El repartidor te contesta (v389) → te llega a ti
exports.solContesta = onDocumentUpdated('solicitudes/{id}', async e => {
  const a = e.data.before.data() || {}, b = e.data.after.data() || {};
  if (!b.rr || (a.rr === b.rr && String(a.rrf) === String(b.rrf))) return;
  await alDueno('rep', {title: '💬 ' + (b.n || 'Repartidor') + ' te contestó · ' + (b.pn || 'solicitud'), body: b.rr, url: TIENDA + '?dueno=1#panel-arba', tag: 'solrr-' + e.params.id});
});

// 3b) Cotización para el repartidor (v319): al crearla le llega a él; cuando la confirma o rechaza, te llega a ti
const pesos = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('es-MX', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' pesos';
exports.cotRepaNueva = onDocumentCreated('cotrepa/{id}', async e => {
  const d = e.data && e.data.data(); if (!d || !d.r) return;
  await enviar(await tokens({rol: 'repa', r: d.r}), {
    title: '🧾 Tu cotización está lista' + (d.cl ? ' · ' + d.cl : ''), body: 'Total ' + pesos(d.t) + '. Revísala y confírmala en tu app.',
    url: TIENDA + '?r=' + d.r, tag: 'cotr-' + e.params.id,
  });
});
exports.cotRepaCambio = onDocumentUpdated('cotrepa/{id}', async e => {
  const a = e.data.before.data() || {}, b = e.data.after.data() || {};
  if (a.s === b.s || !['confirmada', 'rechazada'].includes(b.s)) return;
  await alDueno('rep', {
    title: (b.s === 'confirmada' ? '🧾 Orden de compra de ' : '❌ No aceptó la cotización: ') + (b.n || 'Repartidor') + (b.cl ? ' · ' + b.cl : ''),
    body: 'Total ' + pesos(b.t) + (b.rn ? ' · ' + b.rn : ''), url: TIENDA + '?dueno=1#panel-arba', tag: 'cotr-' + e.params.id,
  });
});

// 3c) Corte del día del repartidor (v319): cuando lo manda, te llega a ti
exports.corteMandado = onDocumentWritten('cortes/{id}', async e => {
  const a = (e.data.before && e.data.before.data()) || {}, b = (e.data.after && e.data.after.data()) || null;
  if (!b || b.s !== 'enviado' || a.s === 'enviado') return;
  const g = (b.g || []).reduce((x, y) => x + (+y.m || 0), 0);
  await alDueno('rep', {
    title: '💵 Corte de ' + (b.n || 'repartidor') + (b.ru ? ' · ' + b.ru : ''),
    body: 'Efectivo ' + pesos(b.efe) + ' · Depósitos ' + pesos(b.dep) + ' · Gastos ' + pesos(g) + ' · Entrega ' + pesos((+b.efe || 0) - g),
    url: TIENDA + '?dueno=1#panel-arba', tag: 'corte-' + e.params.id,
  });
});

// 3) Entrega nueva o aviso del dueño → al repartidor
exports.rutaCambio = onDocumentUpdated('rutas/{code}', async e => {
  const a = e.data.before.data() || {}, b = e.data.after.data() || {};
  const lista = await tokens({rol: 'repa', r: e.params.code}); if (!lista.length) return;
  const url = TIENDA + '?r=' + e.params.code;
  const nuevos = (b.ids || []).filter(id => !(a.ids || []).includes(id) && b.e && b.e[id]);
  for (const id of nuevos) {
    const x = b.e[id];
    await enviar(lista, {title: '📦 Nueva entrega ' + num(x.p), body: [x.n, x.d, x.T, x.no ? '💬 ' + x.no : ''].filter(Boolean).join(' · '), url, tag: 'ent-' + id});
  }
  const ma = (a.m || []).length ? a.m[a.m.length - 1].f : 0;
  const mb = (b.m || []).length ? b.m[b.m.length - 1] : null;
  if (mb && mb.f !== ma) await enviar(lista, {title: '📢 Aviso de Distribuidora ARBA', body: mb.t, url, tag: 'msg-' + mb.f});
});

// 4) Solicitud de repartidor → al dueño
exports.solicitudNueva = onDocumentCreated('solicitudes/{id}', async e => {
  const d = e.data && e.data.data(); if (!d) return;
  await alDueno('rep', {
    title: (d.t === 'aviso' ? '⚠️ Se está acabando: ' : '🙋 ' + (d.n || 'Repartidor') + ' ocupa: ') + d.pn,
    body: [(d.t === 'aviso' ? d.n : d.q ? d.q + ' pzas' : ''), d.nota].filter(Boolean).join(' · ') || 'Toca para ver',
    url: TIENDA + '?dueno=1#panel-arba', tag: 'sol-' + e.params.id,
  });
});

// 5) Recordatorio diario 5 pm (Chihuahua): pedidos programados para mañana y los que faltan de confirmar
exports.recordatorioProgramados = onSchedule({schedule: '0 17 * * *', timeZone: 'America/Chihuahua'}, async () => {
  const hoy = new Date(new Date().toLocaleString('en-US', {timeZone: 'America/Chihuahua'}));
  const f = n => { const d = new Date(hoy); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const s = await db.collection('pedidos_priv').where('pg', '>=', f(0)).where('pg', '<=', f(5)).get();
  const vivos = [];
  for (const doc of s.docs) {
    const pub = await db.doc('pedidos/' + doc.id).get();
    const st = pub.exists ? pub.get('s') : '';
    if (!['cancelado', 'entregado'].includes(st)) vivos.push(doc.data());
  }
  const manana = vivos.filter(x => x.pg === f(1)), sinConf = vivos.filter(x => !x.pc && x.pg !== f(1));
  if (manana.length) await alDueno('prg', {
    title: '📅 Mañana: ' + manana.length + (manana.length > 1 ? ' pedidos programados' : ' pedido programado'),
    body: manana.map(x => num(x.p) + ' ' + (x.n || '') + ' (' + (x.pf || '') + ')' + (x.pc ? ' ✅' : ' · sin confirmar')).join(' · '),
    url: TIENDA + '?dueno=1#panel-arba', tag: 'prg-' + f(1),
  });
  if (sinConf.length) await alDueno('prg', {
    title: '📅 ' + sinConf.length + (sinConf.length > 1 ? ' pedidos programados sin confirmar' : ' pedido programado sin confirmar'),
    body: sinConf.map(x => num(x.p) + ' ' + (x.n || '') + ' · ' + fechaB(x.pg)).join(' · '),
    url: TIENDA + '?dueno=1#panel-arba', tag: 'prg-sc-' + f(0),
  });
});

// 6) Comunicado del dueño → a todos los clientes que aceptaron avisos
exports.difusion = onDocumentCreated('difusion/{id}', async e => {
  const d = e.data && e.data.data(); if (!d || !d.b) return;
  const n = await enviar(await tokens({rol: 'avisos'}), {title: d.t || 'Distribuidora ARBA', body: String(d.b).slice(0, 220), url: TIENDA, tag: 'dif-' + e.params.id});
  await e.data.ref.update({ok: n || 0}).catch(() => {});
});

// 7) Recordatorio diario 5 pm (domingo a viernes) a los clientes que el dueño marcó o que lo pidieron en sus Ajustes.
//    Se apaga desde el Máster (estado/recordatorio.on = false) y no sale si mañana es día de cierre.
const RECORDATORIO = '¡Buenas tardes! ¿Se le ofrece algo para mañana? Haga su pedido aquí antes de las 8 pm y se lo llevamos temprano. 🌮';
exports.recordatorioClientes = onSchedule({schedule: '0 17 * * 0-5', timeZone: 'America/Chihuahua'}, async () => {
  const cfg = (await db.doc('estado/recordatorio').get()).data() || {};
  if (cfg.on === false) { console.log('Recordatorio apagado'); return; }
  const hoy = new Date(new Date().toLocaleString('en-US', {timeZone: 'America/Chihuahua'}));
  const m = new Date(hoy); m.setDate(m.getDate() + 1);
  const manana = m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0') + '-' + String(m.getDate()).padStart(2, '0');
  const av = (await db.doc('estado/aviso').get()).data() || {};
  if (!av.off && av.tipo === 'cierre' && av.desde && manana >= av.desde && manana <= (av.hasta || av.desde)) { console.log('Mañana cerramos: sin recordatorio'); return; }
  // También los cierres guardados (aunque después se haya publicado otro comunicado)
  const cs = ((await db.doc('estado/comunicados').get()).data() || {}).C || [];
  if (cs.some(c => c && c.desde && manana >= c.desde && manana <= (c.hasta || c.desde))) { console.log('Mañana cerramos (cierre guardado): sin recordatorio'); return; }
  // Solo a los que el dueño marcó (dueno/recordatorio.tels) y a los que lo pidieron en sus Ajustes (rec: true)
  const sel = new Set(((await db.doc('dueno/recordatorio').get()).data() || {}).tels || []);
  const s = await db.collection('push').where('rol', '==', 'avisos').get();
  const lista = s.docs.filter(d => d.get('t') && (d.get('rec') === true || sel.has(d.get('tel')))).map(d => ({id: d.id, t: d.get('t')}));
  await enviar(lista, {title: '🌮 Distribuidora ARBA', body: String(cfg.t || RECORDATORIO).slice(0, 220), url: TIENDA, tag: 'rec-' + manana});
});

// 8) Felicitaciones de temporada a los clientes que aceptaron avisos.
//    24 dic a las 12 pm: Navidad · 1 ene a las 12 pm: Año Nuevo. Al tocarla se abre la tienda con la tarjeta animada.
exports.felicitaciones = onSchedule({schedule: '0 12 24 12 *', timeZone: 'America/Chihuahua'}, async () => {
  await enviar(await tokens({rol: 'avisos'}), {
    title: '🎄 ¡Feliz Navidad!',
    body: 'Gracias por dejarnos ser parte de tu mesa este año. Te desean lo mejor Los 2 Carnales y Distribuidora ARBA. ⭐',
    url: TIENDA + '?saludo=navidad', tag: 'navidad-' + new Date().getFullYear(),
  });
});
exports.felicitacionAnio = onSchedule({schedule: '0 12 1 1 *', timeZone: 'America/Chihuahua'}, async () => {
  const a = new Date().getFullYear();
  await enviar(await tokens({rol: 'avisos'}), {
    title: '🎆 ¡Feliz ' + a + '!',
    body: 'Gracias por un año más con nosotros. Que este año te traiga salud, trabajo y mesa llena. Los 2 Carnales y Distribuidora ARBA 🥂',
    url: TIENDA + '?saludo=anio', tag: 'anio-' + a,
  });
});

// 9) Limpieza diaria del buzón del Máster: borra lo de más de 30 días
exports.limpiaBuzon = onSchedule({schedule: '30 3 * * *', timeZone: 'America/Chihuahua'}, async () => {
  const lim = Date.now() - 30 * 864e5;
  const q = await db.collection('dueno_notis').where('f', '<', lim).limit(400).get();
  await Promise.all(q.docs.map(d => d.ref.delete()));
  console.log('Buzón: borradas', q.size);
});

// 10) Bitácora: anota cada movimiento (quién, qué, antes → después). Solo el servidor escribe; solo el Máster de Arturo la lee; nadie la borra ni la edita.
const fsv2 = require('firebase-functions/v2/firestore');
const conAuth = fsv2.onDocumentWrittenWithAuthContext || fsv2.onDocumentWritten;
const correos = {};
async function quien(e) {
  const id = e.authId, ty = e.authType || '';
  if (id && ty !== 'service_account' && ty !== 'system') {
    if (correos[id]) return correos[id];
    try { const u = await require('firebase-admin/auth').getAuth().getUser(id); return (correos[id] = u.email || id); } catch (er) { return id; }
  }
  if (ty === 'unauthenticated') return 'Sin cuenta';
  return 'Sistema';
}
const corto = v => { if (v === undefined || v === null) return null; if (v && v.toMillis) return null; const s = typeof v === 'object' ? JSON.stringify(v) : String(v); return s.length > 80 ? s.slice(0, 77) + '…' : s; };
const igual = (a, b) => JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
// Compara campos (sin los que solo son de control) y regresa [{c, a, b}]
function cambios(a, b, saltar) {
  a = a || {}; b = b || {}; const r = [];
  new Set([...Object.keys(a), ...Object.keys(b)]).forEach(k => { if (saltar.includes(k) || igual(a[k], b[k])) return; const x = corto(a[k]), y = corto(b[k]); if (x === null && y === null) return; r.push({c: k, a: x, b: y}); });
  return r;
}
async function anota(e, col, d) {
  const ac = !e.data.before.exists ? 'alta' : !e.data.after.exists ? 'borrado' : 'cambio';
  if (ac === 'cambio' && !(d.cam && d.cam.length) && !d.siempre) return;
  delete d.siempre;
  await db.collection('bitacora').add({f: Date.now(), por: await quien(e), col, id: e.params.id, ac, ...d}).catch(er => console.warn('bitácora', er));
}
const vigila = (col, saltar, extra) => conAuth(col + '/{id}', async e => {
  const a = e.data.before.exists ? e.data.before.data() : null, b = e.data.after.exists ? e.data.after.data() : null;
  const d = {cam: cambios(a, b, saltar)};
  if (extra) { const x = extra(a, b, e); if (x === false) return; Object.assign(d, x); }
  await anota(e, col, d);
});
// Inventario: una línea por producto, con el motivo (pedido o a mano)
exports.bitInventario = conAuth('inventario/{id}', async e => {
  const a = e.data.before.exists ? e.data.before.data() : {}, b = e.data.after.exists ? e.data.after.data() : {};
  const it = [];
  ['q', 'm'].forEach(c => { const A = a[c] || {}, B = b[c] || {}; new Set([...Object.keys(A), ...Object.keys(B)]).forEach(k => { if (!igual(A[k], B[k])) it.push({k, c, a: A[k] ?? null, b: B[k] ?? null}); }); });
  if (!it.length) return;
  const mv = b.mv || {};
  const mot = mv.t === 'p' ? (mv.q ? 'Pedido aceptado ' : 'Pedido regresado ') + (mv.n || '') : 'A mano';
  await db.collection('bitacora').add({f: Date.now(), por: await quien(e), col: 'inventario', id: e.params.id, ac: 'cambio', it: it.slice(0, 60), mot}).catch(er => console.warn('bitácora', er));
});
exports.bitCatalogo = vigila('catalogo', ['en']);
exports.bitCostos = vigila('costos', []);
exports.bitClientes = vigila('clientes', []);
exports.bitListas = vigila('listas', []);
exports.bitPatrocinios = vigila('patrocinios', []);
exports.bitRutas = vigila('rutas', ['ids', 'ik', 'f']);
exports.bitDisp = vigila('dueno_disp', ['f']);
// Datos de seguridad: nunca se anota el contenido, solo que cambió
exports.bitDueno = conAuth('dueno/{id}', async e => {
  const id = e.params.id;
  if (id === 'banco' || id === 'config') return anota(e, 'dueno', {cam: [], siempre: true});
  if (id === 'ajustes') return anota(e, 'dueno', {cam: cambios(e.data.before.data(), e.data.after.data(), ['f'])});
});
// Pedidos: solo los cambios que hace alguien con cuenta (tú o el encargado), no los del repartidor ni el cliente
exports.bitPedidos = conAuth('pedidos/{id}', async e => {
  const ty = e.authType || ''; if (!e.authId || ty === 'unauthenticated') return;
  const a = e.data.before.exists ? e.data.before.data() : null, b = e.data.after.exists ? e.data.after.data() : null;
  if (!a && b) return; // pedido nuevo: ya llega como aviso
  const cam = cambios(a, b, ['f', 'c', 'vi']);
  await anota(e, 'pedidos', {cam, n: num((b || a || {}).p)});
});

// v423) 6 am (Chihuahua): lo del pizarrón que el dueño dejó programado (dueno/pzcola-FECHA) se convierte en pedidos
// aceptados y se asigna a la ruta de cada repartidor (rutaCambio les manda el aviso). No repite lo ya mandado (dueno/pzped-FECHA).
exports.envioPizarron = onSchedule({schedule: '0 6 * * *', timeZone: 'America/Chihuahua'}, async () => {
  const f = new Date().toLocaleDateString('en-CA', {timeZone: 'America/Chihuahua'});
  const cref = db.doc('dueno/pzcola-' + f), c = (await cref.get()).data();
  if (!c || c.s !== 'pend' || !Array.isArray(c.L)) { console.log('Sin pizarrón programado', f); return; }
  await cref.set({s: 'mandando', ini: Date.now()}, {merge: true});
  const pref = db.doc('dueno/pzped-' + f), ya = ((await pref.get()).data() || {}).m || {};
  const folio = () => db.runTransaction(async tx => {
    const r = db.doc('contador/pedidos'), d = await tx.get(r);
    let sl = []; try { const z = await tx.get(db.doc('estado/folios')); sl = z.exists && Array.isArray(z.get('salta')) ? z.get('salta') : []; } catch (er) {}
    let n = d.exists ? d.get('n') + 1 : 777; while (String(n).includes('666') || sl.includes(n)) n++;
    tx.set(r, {n}, {merge: true}); return n;
  });
  const AB = 'abcdefghjkmnpqrstuvwxyz23456789', rk = () => Array.from({length: 8}, () => AB[Math.floor(Math.random() * 31)]).join('');
  let ok = 0, mal = 0; const porRep = {};
  for (const o of c.L) {
    try {
      if (!o || !o.key || !o.code || ya[o.key]) continue;
      const ped = 'ARBA-' + (await folio()), k = rk(), id = ped + '_' + k, t = new Date();
      await db.doc('pedidos/' + id).set({p: ped, s: 'aceptado', e: 'd', pc: f, f: t, c: t});
      await db.doc('pedidos_priv/' + id).set({p: ped, n: o.n || '', tel: '', g: 'Por definir', T: o.T || '', e: 'Entrega a domicilio', i: o.i || '', k, pg: f, pz: 1, c: t});
      const rref = db.doc('rutas/' + o.code), ru = (await rref.get()).data() || {};
      await rref.set({ids: [...new Set([...(ru.ids || []), id])].slice(-80), e: {[id]: {p: ped, n: o.n || '', tel: '', d: '', i: o.ri || '', T: o.T || '', g: 'Por definir', a: '', u: '', pg: f, fa: Date.now()}}}, {merge: true});
      await pref.set({m: {[o.key]: {p: ped, id, f: Date.now(), auto: 1}}}, {merge: true});
      ok++; porRep[o.rep || o.code] = (porRep[o.rep || o.code] || 0) + 1;
    } catch (er) { console.warn('envioPizarron', o && o.key, er); mal++; }
  }
  await cref.set({s: ok ? 'ok' : 'error', ok, mal, fin: Date.now()}, {merge: true});
  await alDueno('ped', {
    title: '⏰ Pizarrón mandado a los repartidores',
    body: (ok + ' pedidos · ' + Object.entries(porRep).map(([r, n]) => r + ' ' + n).join(', ') + (mal ? ' · ⚠️ ' + mal + ' no se pudieron' : '')).slice(0, 200),
    url: TIENDA + '?dueno=1#panel-arba', tag: 'pz-' + f,
  });
});

/* v484 (BORRADOR en la app): 🎁 Premios. Solo pedidos que el cliente hizo en la app (no pizarrón `pz`, no "Lo programé yo", con WhatsApp).
   1) Al quedar Entregado: el pedido queda con pr:'elige' (el cliente escoge 🎡 ruleta o 🎟️ sello, una sola vez).
   2) El cliente pone pr:'ruleta' o 'sello' (las reglas solo dejan eso). Aquí se sortea / se suma el sello en sellos/{tel} y se guarda en el pedido:
      prz = índice del premio de la ruleta, prt = texto; sl = sellos que lleva (0 a 10).
   3) Los premios ganados quedan en sellos/{tel}.pend y se pegan (pm) al siguiente pedido de ese WhatsApp para que el Máster los respete. */
const PREMIOS = [ // mismo orden que la ruleta de la app (PR en index.html). w = qué tan seguido sale
  {t: '5 pesos menos', w: 20}, {t: 'Paquete de 10 gratis', w: 12}, {t: 'Sigue participando', w: 25},
  {t: '10 pesos menos', w: 10}, {t: 'Paquete de 6 gratis', w: 8}, {t: 'Sigue participando', w: 25}];
const telDe = d => String(d.tel || '').replace(/\D/g, '').slice(-10);
const porApp = d => !d.pz && !/Lo programé yo/.test(d.no || '') && telDe(d).length === 10;
function sortea() { const tot = PREMIOS.reduce((x, p) => x + p.w, 0); let r = Math.random() * tot; for (let i = 0; i < PREMIOS.length; i++) { r -= PREMIOS[i].w; if (r < 0) return i; } return PREMIOS.length - 1; }
const PREMIO_PUSH_PUB = false; // v526 BORRADOR: aviso "Elige tu premio" (publicar con true y subir functions)
async function premiosEstatus(id, a, b) {
  if (b.s === 'entregado' && a.s !== 'entregado' && !b.pr) {
    const d = (await db.doc('pedidos_priv/' + id).get()).data();
    if (d && porApp(d)) {
      await db.doc('pedidos/' + id).update({pr: 'elige'});
      /* v526 BORRADOR (PREMIO_PUSH_PUB=false): aviso push al cliente para escoger su premio. Para publicar: PREMIO_PUSH_PUB=true y subir functions desde Cloud Shell. */
      if (PREMIO_PUSH_PUB) await enviar(await tokens({rol: 'cliente', p: id}), {
        title: '🎁 Elige tu premio · ' + num(b.p || d.p), body: 'Por tu pedido entregado: gira la ruleta o llévate un sello. Solo puedes elegir una vez.',
        url: TIENDA + '#estatus?p=' + encodeURIComponent(b.p || ''), tag: 'arba-premio-' + (b.p || id),
      }).catch(er => console.warn('push premio', er));
    }
    return;
  }
  if (a.pr !== 'elige' || !['ruleta', 'sello'].includes(b.pr)) return;
  const d = (await db.doc('pedidos_priv/' + id).get()).data(); if (!d || !porApp(d)) return;
  const tel = telDe(d), ref = db.doc('sellos/' + tel), pref = db.doc('pedidos/' + id);
  await db.runTransaction(async tx => {
    const ps = await tx.get(pref); if (!ps.exists || ps.get('prt') != null || ps.get('sl') != null) return; // ya se resolvió
    const s = (await tx.get(ref)).data() || {n: 0, pend: []}; const pend = s.pend || []; let n = s.n || 0; const up = {};
    if (b.pr === 'ruleta') {
      const i = sortea(), t = PREMIOS[i].t; up.prz = i; up.prt = t;
      if (!/Sigue/.test(t)) pend.push({t, de: b.p || id, f: Date.now()});
    } else {
      n += 1; up.sl = n;
      if (n >= 10) { pend.push({t: 'Paquete de 10 gratis (tarjeta de sellos completa)', de: b.p || id, f: Date.now()}); n = 0; }
    }
    tx.set(ref, {n, pend, f: Date.now(), nom: d.n || ''}, {merge: true}); tx.update(pref, up);
  });
}
async function premioAlPedido(id, d) {
  if (!porApp(d)) return; const ref = db.doc('sellos/' + telDe(d));
  await db.runTransaction(async tx => {
    const s = await tx.get(ref); const pend = (s.exists && s.get('pend')) || []; if (!pend.length) return;
    tx.set(db.doc('pedidos_priv/' + id), {pm: pend.map(x => x.t)}, {merge: true}); tx.update(ref, {pend: []});
  });
}

// Clima de la franja de arriba: cada hora pregunta a MET Norway (gratis para negocio, CC BY 4.0) y guarda las próximas 24 horas de cada ciudad en estado/clima.
// Solo se mandan las coordenadas de la ciudad, nada de los clientes. h = {hora (horas desde 1970): 'll' lluvia | 'to' tormenta | 'ni' nieve}
const CIUDADES = {CUU: [28.63, -106.08], JUA: [31.69, -106.42], ABQ: [35.08, -106.65]};
const tipoCielo = s => /thunder/.test(s) ? 'to' : /snow|sleet/.test(s) ? 'ni' : /rain/.test(s) ? 'll' : '';
const horasCielo = j => {
  const h = {};
  for (const x of (j.properties.timeseries || []).slice(0, 24)) {
    const k = tipoCielo(((x.data.next_1_hours || {}).summary || {}).symbol_code || '');
    if (k) h[Math.floor(Date.parse(x.time) / 36e5)] = k;
  }
  return h;
};
exports.climaCielo = onSchedule({schedule: '17 * * * *', timeZone: 'America/Chihuahua'}, async () => {
  const ref = db.doc('estado/clima'), viejo = ((await ref.get()).data() || {}).c || {}, c = {...viejo};
  for (const [k, [lat, lon]] of Object.entries(CIUDADES)) {
    const v = viejo[k] || {};
    if (v.exp && Date.parse(v.exp) > Date.now()) continue; // no repetir antes de lo que pide el servicio
    try {
      const r = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${lat}&lon=${lon}`, {
        headers: {'User-Agent': 'distribuidoraarba.com https://distribuidoraarba.com/', ...(v.mod ? {'If-Modified-Since': v.mod} : {})},
        signal: AbortSignal.timeout(15000),
      });
      const exp = r.headers.get('expires') || '';
      if (r.status === 304) { c[k] = {...v, exp}; continue; }
      if (!r.ok) { console.warn('Clima', k, r.status); continue; }
      c[k] = {h: horasCielo(await r.json()), exp, mod: r.headers.get('last-modified') || ''};
    } catch (e) { console.warn('Clima', k, e.message); }
  }
  await ref.set({c, f: Date.now()});
  console.log('Clima guardado', JSON.stringify(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Object.keys(v.h || {}).length]))));
});
