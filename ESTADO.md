# Estado de la tienda Distribuidora ARBA

Actualizado: 9 dic 2026, 4:50 pm · versión de la app **402**

Se lee esto al empezar cada chat. Aquí va solo lo necesario para trabajar y lo pendiente. **Todo el detalle de lo ya hecho (versión por versión) está en `HISTORIAL.md`**: no leerlo completo, solo buscar ahí con `grep` cuando haga falta (ej. `grep -n "v343\|cotiza" HISTORIAL.md`).

Al terminar cambios: agregar 1 o 2 renglones a "Últimos cambios" y actualizar Pendientes. Si "Últimos cambios" pasa de ~15 renglones, mover los viejos al final de `HISTORIAL.md`. Mantener este archivo corto.

## Cómo está armada

- **Tienda (clientes):** https://distribuidoraarba.com/ (GitHub Pages desde `main`; CNAME con el dominio).
- **App Máster:** https://distribuidoraarba.com/?dueno=1 (no aparece en la tienda). Celulares aprobados: iPhone y Android (Samsung). En laptop: abrir esa liga en Chrome, entrar con Google, aprobarla desde el celular (🔐 Seguridad) o con código de rescate, y crear PIN.
- **App de reparto:** ligas `reparto.html?ri=CÓDIGO`. Repartidores: Arturo (pruebas), David y Lorenzo.
- **Archivos:** `index.html` (toda la app: clientes, Máster y reparto), `productos.txt` (catálogo), `sw.js` (caché), `functions/index.js` (servidor), `firestore.rules`, `patrocinios.json`, `factura.html` + `factura-pdf.js` (factura con diseño ARBA, solo Máster), `i18n-en.js` (inglés).
- **En cada cambio:** subir versión en `sw.js` (`const C='arba-vNNN'`) y en `index.html` (`window.ARBA_APPV='NNN'`); `node --check` a cada `<script>` de `index.html`; commit y `git push origin main`.
- **Servidor y reglas** no se publican con git. Arturo los sube desde Cloud Shell (shell.cloud.google.com, cuenta arturo.arba93@gmail.com): `cd ~/Tienda-arba && git pull && npx firebase-tools deploy --only functions,firestore:rules --project distribuidora-arba`.
- **Firebase:** proyecto `distribuidora-arba`, plan Blaze. App Check aplicado en Firestore (5 dic). Si algo falla: App Check → Cloud Firestore → "Anular la aplicación".
- **Dominio (Namecheap):** 4 registros A (185.199.108-111.153) y CNAME www → distribuidoraarba93.github.io. **AAAA borrados (8 dic):** iPhone con datos Telcel no llegaba a la página por IPv6 (con wifi sí; Samsung sí). Si hubiera que regresarlos: 2606:50c0:8000::153, 8001, 8002 y 8003. Si las apps se quedan viejas, probar distribuidoraarba.com/sw.js en incógnito.
- **Fotos:** `img/NOMBRE.webp`, 600×600 fondo blanco, `foto: NOMBRE` en `productos.txt`. Si se cambia una foto, cambiarle el nombre (la caché no se borra). Fotos de internet sin marcas de otras tiendas.
- **Costos y proveedores (privado):** colección `costos` `{c, v, p}`. Nunca en claro en el repo. Lotes nuevos: `python3 scripts/cifra_lote.py NOMBRE /home/claude/lote.json` (JSON en claro solo en /home/claude). Formato y detalles: `grep -n "cifra_lote" HISTORIAL.md`.
- **Respaldo:** rama `respaldo-v257-2dic`. Todo el historial de cambios está en git.

## Reglas de Arturo

- Dinero en pesos, con la palabra "pesos", nunca el signo $. Nunca 666 (folios se saltan; en precios el último 6 pasa a 7).
- WhatsApp único: 614 107 7999.
- Solo aplicar lo seguro; si hay duda, preguntar.
- **Botón atrás (siempre):** toda pantalla o ventana nueva debe cerrarse con el atrás del celular (Android y gesto de iPhone) y tener flecha ← Regresar. Nunca debe sacar de la app. En el panel Máster: agregar la ventana a la lista `L` de "ATRÁS DENTRO DEL PANEL MÁSTER"; fuera del panel, a `CAPAS`.
- Todo lo nuevo entra como **borrador** (solo Máster) hasta que Arturo lo publique: `borrador: si` en `productos.txt`, `"borr": true` en `patrocinios.json`.
- No hacer cambios que obliguen a reinstalar la app.
- **🔒 ACTUALIZACIONES (NO TOCAR, Arturo lo pidió 9 dic):** lo de v404–v413 se queda siempre. En `sw.js`: la página (navegación/.html) se pide con `?_v=hora`; abre AL INSTANTE la copia guardada solo si su `ARBA_APPV` es igual a la versión del sw.js (`VN`), si no espera la de internet (copia vieja solo sin señal o si se traba 30 s); el install baja todo con `_v` y `e.waitUntil(red)`. En `index.html`: `bajaNueva` (baja index completo antes de recargar), máximo 2 recargas automáticas por versión (`arba-updi`) y liga "🔄 Buscar actualización" en Ajustes. En cada versión subir JUNTOS `ARBA_APPV` (línea 5 de index.html) y `C` de sw.js. Juntar cambios en vez de publicar muchas versiones seguidas.
- **Pantalla principal siempre:** aunque se hagan cambios, todas las apps (clientes, Máster y reparto) abren SIEMPRE en su pantalla principal. Nada nuevo puede abrir ventanas o secciones solo al entrar.
- Cada cambio va solo a la app que le toca (Máster, clientes o reparto). La de clientes se deja como está, salvo productos.
- Nunca mostrar proveedores en la tienda de clientes.
- Nunca mostrar el nombre de Arturo a clientes ni repartidores (seguridad): decir "la distribuidora" o "Distribuidora ARBA".
- Precios: foto con solo un número = costo, venta con 15%. Facturas: 15% sobre lo pagado con impuestos. Dulces: 20%. Paquetes sueltos ~30%.
- IVA por categoría (`IVA_CAT`): Dulces, Abarrotes, Botanas y Tortillas en 0%.
- Colores: rojo ofertas y cierres; amarillo precios y botones de comprar; verde la marca; morado promos.
- La huella NO se pide al cambiar precios ni guardar productos (sí en borrar y cosas delicadas).
- El repositorio es público: no escribir números del negocio (precios de clientes, ventas, costos) en ESTADO.md.

## Proveedores

Abarrotes Institucionales (614 424 0025, ext. 115 y 117), Jesús Manuel Armendáriz (Central de Abastos, bodega 9), Dulcería Abastos (Lucha Obrera 256), City Club, Botanas, Dyplas, Diplas y Reyma.

## Facturación (CONTPAQi Vende)

- Vende toma el precio SIN IVA. Impuesto "IVA 0%" (id 115051) asignado a los productos de tasa 0%. SKU = nombre del producto. Productos viejos que no se pueden borrar quedaron como "ZZ VIEJO …".
- Se timbra en Vende; `factura.html` solo arma la representación impresa/PDF con diseño ARBA. Al subir la factura a un pedido (📎) arma el PDF y el cliente lo ve en 🧾 Mis facturas.

## Últimos cambios

- **v349 (5 dic):** "✅ Confirmar · va en camino" en vez de "Ya pagó"; anticipo 35% por cliente (en pedidos de 500 pesos o más).
- **v350 (5 dic):** ligas abren la app en Android; 📬 Buzón del cliente en borrador (`BZ_PUB=false`).
- **v351 (5 dic):** claves SAT corregidas; carga masiva a Vende.
- **v352–v354 (5 dic):** botón 🧾 Factura ARBA en Máster; PDF con diseño ARBA al subir factura a un pedido.
- **v355 (5 dic):** "👁️ Ver factura" en la orden del Máster.
- **v356 (5 dic):** 🧾 Facturas y ganancia (Menú → Clientes y ventas, solo Máster): sube el XML timbrado de Vende y calcula venta con IVA − costo por renglón y total; liga cada concepto con un producto (lo recuerda) y deja escribir el costo si falta. Privado en `dueno/facgan`.
- **v357 (5 dic):** Facturas y ganancia más limpia: resumen arriba, renglones cortos (se tocan para editar; los que les falta algo salen en amarillo), renglones del mismo producto se juntan. 👁️ Ver factura (PDF ARBA desde el XML, guardado privado en `dueno/fx_UUID`) y 📤 Mandar al cliente (la sube a un pedido con el flujo de 📎; el cliente la ve en Mis facturas, sin ganancia).
- **v358 (5 dic):** atrás del celular y flecha ← cierran las ventanas dentro del panel Máster (orden, ver factura, Facturas y ganancia) sin salirse de la app.
- **v359 (8 dic):** 📝 Producción arriba: 📅 calendario y pedidos del día por repartidor (David, Lorenzo + los de Entregas); tocar uno abre su perfil (calendario arriba, pedidos abajo: pizarrón, app y producción cargada). 📷 Subir foto del pizarrón: la lee la API de Claude desde el celular (clave en `dueno/ia`, modelo `claude-sonnet-5-5`), dudas en amarillo, guarda en Captura rápida (`dueno/cap-FECHA`) y agrega clientes nuevos. 👥 Clientes del pizarrón (`dueno/pzcli`). Captura rápida usa todos los repartidores. ☰ flotante (Máster): con cualquier ventana abierta abre el Menú sin cerrarla (`ARBA_CIERRA_L`, `ARBA_CIERRA_CAPAS`, entradas `q:1` no se cierran). Ventana `pzW` en la lista `L`.
- **v360 (8 dic):** se regresó todo lo de v359 (Arturo: "trae un desmadre"). La app quedó igual que v358. El código de v359 está en el commit 0acf9a3 por si se rehace por partes.
- **v360 (8 dic):** se regresó todo lo de v359 (Arturo: "trae un desmadre"). La app quedó igual que v358. El código de v359 está en el commit 0acf9a3 por si se rehace por partes.
- **v361 (8 dic):** solo 👥 Clientes del pizarrón (botón debajo del título de 📝 Producción): agregar, editar, borrar, con repartidor, WhatsApp y nota. Se guardan en `dueno/pzcli`. Ventana `pzW` en la lista `L` (atrás del celular).
- **v362 (8 dic):** al abrir el Máster (🔐 Panel) ya no se abre Pedidos: queda la pantalla principal con la barra; lo pendiente parpadea (Pedidos verde, Programados, Inventario, Menú). "Recordar sección" solo reabre Pedidos si volvió en menos de 3 min.
- **v363 (8 dic):** ➕ Agregar cliente nuevo en Clientes registrados (se guarda en `registros` con ofertas en No por defecto; opción ⏰ recordatorio). Atrás/← regresa a la pantalla anterior: lo abierto desde el Menú ya no vuelve a abrir el Menú; desde la primera sección cierra el panel (pantalla principal). Reparto: atrás regresa a la pestaña anterior (`RTAB`).
- **v364 (8 dic):** se regresó v363 (Arturo: no abría nada: menú, clientes, entregas). Código igual a v362. Revisar la causa antes de rehacer agregar cliente y la flecha.
- **v365 (8 dic):** v363 otra vez, corregida. Causa del error de v363: al abrir una sección cambia la liga (#panel-arba) y Chrome lo avisa como "atrás"; v363 cerraba el panel ahí. Ahora solo cierra si ya estabas dentro del panel (`estaba`) y no acabas de tocar un botón (`abriendo`, 800 ms). Probado con Playwright (stub de Firebase): Entregas→Producción→Cotizar→Inventario→Clientes y ← regresa una por una hasta la pantalla principal; ➕ Agregar cliente guarda en `registros`.
- **v366 (8 dic):** al abrir la app Máster sale el ☰ Menú abierto (no la tienda). También al entrar con 🔐 Panel después del candado. No se abre si la liga trae destino (notificación, #panel-arba) o si "Recordar sección" reabrió una sección. Probado con Playwright (stub).
- **v367 (8 dic):** se quitó lo de v366 (Menú al abrir). Ahora todas las apps empiezan en la tienda: Máster con su barra; reparto entra a la tienda (🚚 Mis pedidos regresa a sus entregas; con liga de notificación `?r=` no). Recordar sección del Máster solo si vuelve en menos de 3 min. Probado con Playwright (stub).
- **v368 (8 dic):** aviso "📡 Sin conexión con la tienda" salía de más en iPhone al regresar a la app (internet tarda en volver). Ahora revisa 3 veces (0, 3 y 6 s) antes de avisar.
- **v369 (8 dic):** ❓ Guía rápida (borrador, `GUIA_PUB=false`): temas paso por paso como los Consejos del iPhone. Clientes (9 temas: instalar, pedir, programar, tiempos, seguir pedido, orden y facturas, repetir, pagos, dudas) y repartidores (7 temas: instalar, mis pedidos, cómo llegar, salir/entregar, modo fácil, precios/Ocupo, corte). Botón ❓ junto a 🔔 y en ⚙️ Ajustes; en reparto ❓ Guía arriba. Máster ve las dos con pestañas. Prueba en otro cel: `?guiaprueba=1`. Ventana `#guiaW` en `CAPAS` (atrás: del tema a la lista, luego cierra).
- **v370 (8 dic):** Máster → Pedidos: dentro de cada pestaña los pedidos van agrupados por día (día programado `pg`; si no, el día que llegó). Hoy en amarillo, días pasados sin terminar en rojo "atrasado". Entregados: el más nuevo arriba. Solo Máster.
- **v371 (8 dic):** ya no sale el nombre de Arturo en apps de clientes y reparto (por seguridad): dice "la distribuidora" / "Distribuidora ARBA" (Ocupo, cotizaciones, corte, notas del pedido, guía). En `functions/index.js` el aviso "Arturo te contestó" → "La distribuidora te contestó" (servidor subido por Arturo, 8 dic 12:37).
- **v372 (8 dic):** Máster → 📅 Mi calendario: siempre arriba de Pedidos programados (se mueve antes de `prgAdm`), más grande, y abajo "🗓️ Pedidos por día" (hoy y los 6 días siguientes con cuántos pedidos y sin confirmar; al tocar uno abre su detalle). Solo Máster.
- **v373 (8 dic):** clientes (BORRADOR `CALC_PUB=false`, lo ve Máster o `?calprueba=1`): calendario de "¿Para qué día?" (`#pgW.grande`) y el de Comunicados (`#comW.grande`) más grandes, con sus pedidos programados marcados (número amarillo, de `arba-pedidos` con `pg`) y lista "📋 Tus pedidos programados" (abre su estatus). En Comunicados → Calendario botón "📅 Programar un pedido" (abre `pgW`, no sale si el carrito está abierto).
- **v374 (8 dic):** Arturo: el Máster abría en el calendario. Ahora al abrir NUNCA se reabre una sección sola (se quitó lo de "recordar sección" de 3 min) y `#calAdm` solo se ve dentro de su sección (`#panel:not(.solo) #calAdm{display:none}`).
- **v375 (8 dic):** PUBLICADOS para todos: ❓ Guía rápida (`GUIA_PUB=true`) y calendario grande de clientes (`CALC_PUB=true`).
- **v376 (8 dic):** clientes: el campo WhatsApp (`#tel`) quita solo el +52 / 521 y guiones cuando el celular lo autocompleta (`ARBA_TEL10`); siempre 10 dígitos. Antes salía "Haz coincidir el formato".
- **v377 (8 dic):** Máster → Pedidos → 🏁 Entregados: botón "🧹 Empezar de cero" (`F.reinicioPedidos`): cuenta, confirma con lista y huella; borra `pedidos` y `pedidos_priv` menos los programados de hoy en adelante, limpia `rutas` (ids y e), pone `contador/pedidos` n=776 (siguiente #777) y guarda en `estado/folios.salta` los números que se quedan (el folio los brinca, igual que el 666). No regresa inventario de pedidos borrados.
- **v378 (8 dic):** ☰ Menú del Máster no se veía con una sección abierta (Producción, etc.): `#duMenu` tenía z-index 62 y el panel (.modal.on) 63. Ahora 64 (no bastó).
- **v379 (8 dic):** causa real: `#duMenu` vive dentro de `#duBar` (sticky, z-index 61) y queda atrapado en su capa. Con el Menú abierto la barra sube a z-index 65 (`b.style.zIndex`). Probado con Playwright: el Menú queda encima de la sección.
- **Regla:** nunca poner el nombre de Arturo en lo que ven clientes o repartidores; usar "la distribuidora".
- **5 dic, 10 pm:** ESTADO.md acortado para gastar menos; todo lo anterior pasó íntegro a `HISTORIAL.md`.
- **v380 (8 dic, solo Máster):** botones responden al instante al tocarlos (se aclaran) y la lista de productos solo dibuja lo que se ve en pantalla ("Todos" casi el doble de rápido). Solo CSS con `body.dueno`.
- **v381 (8 dic, Máster):** pedidos programados para otro día ya no muestran "Confirmar · va en camino" (ni "listo para recoger"): sale "📅 se activa el (día)" deshabilitado; el selector de estatus sigue libre por si se adelanta.
- **v382 (8 dic, reparto):** se quitó la palabra comisión de la app de reparto (botón "📤 Compartir mi liga" y guía). El cálculo de comisiones en el Máster sigue igual.
- **v383 (8 dic, Máster):** 🗑️ borrar cliente en 👥 Clientes registrados (confirmación + huella; también lo quita del recordatorio de las 5 pm). Sin papelera.
- **v384 (8 dic, Máster):** "✅ Aceptar pedido" ya no abre WhatsApp si el cliente es conocido (ya se le confirmó antes por WhatsApp —se guarda en `dueno/confirmados`— o tiene otro pedido aceptado en los últimos 40), tiene 🔔 avisos de la app y no debe anticipo. El primer pedido de un cliente nuevo sigue yendo por WhatsApp. Pendiente: confirmar con Arturo en un pedido real.
- **v385 (8 dic, Máster):** lo mismo en la pantalla del pedido ("✅ Aceptar pedido" verde de #pQuick): cliente conocido + avisos sí + sin anticipo + pago que no sea Transferencia ni Link → solo app. Con transferencia/link sigue por WhatsApp porque lleva datos bancarios o link.
- **v387 (8 dic, Máster):** Arturo reporta pantalla en blanco SOLO en iPhone (Máster, v385) con aviso de sin conexión. Se quitó `content-visibility` de v380 (lo único nuevo que solo afecta a Safari). PENDIENTE: confirmar si con 387 ya se ve en iPhone; si no, revisar cambios v369–v379.
- **v386 (8 dic, reparto):** la app de reparto (`?repa=1`) ya nunca muestra la bienvenida de clientes (`esCliente` revisa `repa`). Si en Android se pierde la activación (`arba-repa` borrado, p. ej. al desinstalar el ícono viejo con "borrar datos"), sale la pantalla de código + "pide una liga nueva" en vez de la tienda de clientes. Caso: Lorenzo instaló, salió la bienvenida y quedó como cliente.
- **v388 (8 dic, todas las apps):** aviso "📡 Sin conexión" salía en iPhone aunque hubiera 5G. Ahora no cuenta si la app se fue a segundo plano, prueba sw.js y manifest.json, y solo avisa si el celular dice sin señal o falla más de 40 s; sigue revisando sola y el aviso se quita solo. Reintentar muestra el resultado al momento.
- **DNS (8 dic, 10 pm):** CONFIRMADO: sin los AAAA el iPhone con datos Telcel ya se actualizó a 388.
- **v389 (8 dic, reparto, BORRADOR `RR_PUB=false`):** el repartidor puede contestar tu respuesta del 🙋 Ocupo ("👍 Gracias, voy por ellos", "👌 Ok, gracias" o escrito). Guarda `rr`/`rrf` en `solicitudes`; te llega aviso "💬 David te contestó" (`solContesta` en el servidor) y en Máster → Solicitudes sale "💬 … contestó". Mientras sea borrador solo sale en rutas con "Arturo" o "prueba" en el nombre, o con `?rrprueba=1`. Reglas y servidor subidos el 8 dic, 10:33 pm.
- **Producción 8 dic (martes) cargada:** 4.75 batidas × 1,180. David 1,904 pesos (Ruta 40 de 10 y 15 de 6, Gera 4 a 26, 5 buñuelos grandes a 28, cliente nuevo sin nombre 100 montado jumbo 150 g a 6). Lorenzo 7,572 pesos con la tercera columna (Ruta 52 de 10 y 30 de 6, Nova 250 paquetes a 17, Juan Fritanga 20 montado chico 110 g a 4.50, El Viejón 4 paq de 20 tacos a 30 + 1 burrito a 23, Carboneras 60 burro jumbo 90 g a 3.50, Torti 15 buñuelo grande a 19, Manuel 30 montado jumbo chica 140 g a 6, Luján 10 paq de 20 burritos a 46, Aguayo 50 de 6 a 9). Venta 9,476. FALTA: el nombre del cliente nuevo.
- **Producción 9 dic (miércoles) cargada** (pizarrón del martes en la noche, se entrega hoy): 4 batidas × 1,180. David 2,626 pesos (Ruta 79 de 10 + 6 integral de 10 a 22 y 20 de 6 a 12, Gera 10 burros grandes a 26, Buñuelos 7 grandes a 28 y 3 chicos a 20). Lorenzo 6,789 pesos con la tercera columna (Ruta 108 de 10 y 36 de 6, Contreras 16 paq de 20 tacos de 14 g a 30, Nova 80 de 10 a 17, Torti 15 buñuelos grandes a 19 (precio nuevo que dio Arturo), Carboneras 6 y Salo 9 burritos a 23, Arturo 4 paq de 50 buñuelos de 14 cm a 0 (es suyo), OXXO 4 burritos a 23, Aguayo 40 de 6 + 10 integral + 10 mantequilla a 9, Mayra 80 montado jumbo 150 g a 6 y 90 burro jumbo 90 g a 3.50). Toño (repartidor ocasional, sin gasto fijo): Barry 3 buñuelos grandes a 28 = 84 y 4 paquetes normales de 10 a 25 = 100; total Toño 184. Lorenzo queda en 6,705. Venta 9,515. Del 4 al 8 dic no hay pizarrones cargados.
- **v390 (9 dic, Máster):** si el aparato no tiene huella (ej. laptop), lo que pedía huella ahora pide el PIN de 6 números de ese aparato (`pinPide` dentro de `ARBA_LOCK.huella()`; ventana `#pinW` en `CAPAS`; 5 errores = espera 5 min, igual que el bloqueo). Con huella activada sigue igual.
- **v391 (9 dic, laptop):** en pantallas de 761 px o más, los botones ❓ 🔔 ⚙️ van en fila después del Carrito (antes tapaban el Carrito en la Mac). Solo CSS con `@media(min-width:761px)`; el celular queda igual.
- **v392 (9 dic, compu, clientes y Máster):** desde 1024 px: círculos de clips alineados con lo demás, Ofertas y Lo más pedido sin doble sangría, botón 🔐 Panel abajo a la izquierda. Desde 1400 px el contenido usa hasta 1400 px de ancho (antes 1240). Solo CSS; el celular igual.
- **v393 (9 dic, compu, clientes y Máster):** desde 1024 px: `html{zoom:.86}` (l-chica .78, l-grande .96), ancho hasta 1560 px, productos con más columnas (`minmax(188px)`), barra de categorías sin deslizar (se acomoda en 2 renglones), Ofertas/Lo más pedido en una sola fila de cuadrícula, Negocios amigos más bajo, barra del Máster centrada y el panel del Máster se abre como ventana a la derecha (`body.dueno:not(.dlock) #panel`). Falta confirmar con Arturo cómo se ve el panel lateral con su sesión.
- **v394 (9 dic, compu):** banners de arriba (`#slides`) y Negocios amigos (`#aRow`) salen 2 por pantalla, más altos (330/340 px), snap al inicio; el carrusel avanza de una tarjeta (`W()`/`aW()` = ancho de tarjeta + gap) y los puntos marcan las 2 visibles. Si solo hay un negocio amigo, ocupa todo el ancho. Clips centrados. En celular sigue 1 por pantalla.
- **v395 (9 dic, compu):** productos en hileras de 4 (`.grid` y Ofertas/Lo más pedido, foto 230 px) y clips más grandes (aro 104 px). Respeta Ajustes de tamaño de foto (f-chicas/f-grandes) y vista en lista.
- **v396 (9 dic, reparto + Máster):** cada pedido del repartidor trae cuadro grande con la fecha de entrega: verde HOY, morado MAÑANA/otro día con "⛔ Todavía NO se entrega", rojo ATRASADO; sin programar: "Lo antes posible · llegó el (día)". Pendientes ordenados por fecha. Si toca Salí en camino o Entregado en uno de otro día, sale aviso "NO es para hoy". Al asignar se mandan `pg`, `pf`, `fa` en `rutas.e`; `rFechaRellena()` se los pone a los ya asignados al abrir Entregas en el Máster.
- **v397 (9 dic, reparto):** pedidos de otro día ya NO se pueden marcar en camino ni entregado: en vez de los botones sale "⛔ Se activa el (DÍA)" (`rBloq`), también en modo fácil. El Máster sí puede cambiarlo.
- **v398 (9 dic, reparto + Máster):** en pedidos bloqueados de otro día el repartidor tiene "🙋 Pedir permiso para entregarlo antes": crea solicitud `ocupo` con `k:'adel:ID'`. En Máster → Solicitudes salen ✅ Autorizar / ❌ No; Autorizar pone `ad:1` en `rutas.e[ID]` y desbloquea los botones; ambos le contestan al repartidor. Sin programar = "Lo antes posible" sin bloqueo (Arturo programa a mano los que no alcanza).
- **v399 (9 dic, Máster → 📝 Producción del día):** "📲 Mandar a la app de repartidores" (solo hoy o días que vienen): lista por repartidor → cliente (sin Ruta ni Arturo) con productos, precio y total; palomitas para quitar. Crea un pedido real por cliente (folio, aceptado, `pg` = ese día, productos como texto `cant*nombre a precio`, pago Por definir) y lo mete a `rutas.e` del repartidor (ruta por nombre con `ARBA_RN`). Lo mandado se anota en `dueno/pzped-FECHA` y no se repite. Arturo lo pidió para que los repartidores se acostumbren a la app.
- **v400 (9 dic, reparto):** el botón Salir de la app de reparto ahora pide confirmación (borraba `arba-repa` y luego pedía código). Arturo reportó que a un repartidor la app "se cerraba" y pedía código; la actualización sola NO borra el código. Para dar acceso otra vez: Máster → Entregas → 📤 Mandar app.
- **v401 (9 dic, reparto):** se quitó el botón Salir de la app de reparto (Arturo). Solo sale cuando el Máster usa "ver como repartidor" (`ARBA_VER`). Para sacar a alguien: Entregas → 🔒 Quitar celular.
- **v402 (9 dic, Máster → Pedidos):** botón 🗑️ Borrar en cada pedido (confirmación + huella/PIN). `F.borraPedido`: borra `pedidos` y `pedidos_priv` y lo quita de `rutas` (ids y e). No regresa inventario.
- **v403 (9 dic, solo Máster):** tarjeta de pedido compacta (Arturo: "muy reborujado"). A la vista: folio + estatus, nombre (sin repetir ni código), productos, total · pago · entrega, repartidor/visto, avisos (corto), hace cuánto, botón del siguiente paso (si es programado sale solo como texto "se activa el…"), 💬 WhatsApp y Abrir. En ⚙️ Más opciones (`details.pmas`, queda abierto al actualizar con `ARBA_PMAS`): repartidor + cobro, registro, dirección, notas, vendedor/liga, selector de estatus, Orden de compra y Borrar. Si falta repartidor lo dice en el título. La fecha de programados ya no se repite (va en el encabezado del día).
- **v404 (9 dic):** el celular de Arturo se quedó en v395. `sw.js`: al mostrar la copia guardada (index de 1 MB tarda más de 4 s) ahora termina de bajar y guardar la nueva (`e.waitUntil(red)`); al instalar baja todo sin caché del navegador (`cache:'reload'`). Corrige `ARBA_APPV` (v403 lo dejó en 402). **Regla: en cada versión subir juntos `ARBA_APPV` (línea 5 de index.html) y `C` de sw.js.**
- **v405 (9 dic, solo Máster):** pedido aceptado a domicilio sin repartidor: el botón grande dice "🚚 Mandar a repartidor" (`data-pmasabre`, abre ⚙️ Más opciones y la lista de repartidores; no cambia estatus). Con repartidor: "🚚 Va en camino con (nombre)". Pasa a recoger sigue igual (`pedSig`).
- **v406 (9 dic):** flujo Preparando → con el repartidor → en ruta. Máster: al asignar repartidor pregunta "¿Va completo?" (`cpPregunta`): guarda `rutas.e[id].cp={ok,f}` y en `pedidos` pone `rl:1` si va completo (0 si falta o se quita repartidor). Tarjeta: "⚠️ Falta: …" en rojo y botón grande "✅ Ya está completo"; completo: "📦 Completo · listo con (nombre)"; en Más opciones "⚠️ Falta algo". Cliente: con `rl` y aceptado/pagado ve "Tu pedido ya está con el repartidor" + "Sale a ruta el (día) desde las 6 am" (o siguiente ruta). Reparto: botón "🚚 Salir a ruta · N pedidos" arriba (normal y fácil) que marca en camino todos los de hoy completos (no los de otro día ni con faltante); de 6 am a 3 pm lun-sáb sale "⏰ ¿Ya saliste?". Pedido con faltante: aviso rojo y confirmación si lo marca en camino solo. Pedidos asignados antes (sin `cp`) cuentan como completos. Sin cambios en servidor ni reglas (aviso push de "listo con el repartidor" quedaría para después).
- **v407 (9 dic):** al marcar "Falta algo" se escoge: "🚚 Mandar lo demás ya (se lo llevo después)" (`cp.d=true`) o "⏸️ Esperar a tenerlo completo". Con `d`: sí sale a ruta (Salir a ruta lo incluye), repartidor ve "📌 Va SIN: …" (naranja), cliente ve "Tu pedido va sin: … te lo llevamos en la siguiente ruta" (`pedidos.vs`). En Máster → Pedidos arriba: "📌 Pendiente de llevar después" (`pedPend`, de `rutas.e[id].cp`) con "✅ Ya se lo llevé" (pone `cp.ok`, borra `vs`). Arturo: siempre se lo lleva después, nunca se quita del pedido ni cambia el cobro.
- **v408 (9 dic):** "cobramos lo que entregamos". En ⚠️ Falta algo se escogen los productos del pedido y cuántos faltan (+ otra cosa opcional); calcula lo que falta con los precios de la tienda ajustado al total real del pedido (y se puede corregir a mano). Se guarda `cp.m` (lo que falta, pesos) y `cp.a` (lo que se cobra hoy). Repartidor: cobro y corte usan `cp.a` (`xc(x)`). Cliente: "Hoy pagas solo X y los Y que faltan cuando te lo llevemos" (`pedidos.vm/va`). Pendientes del Máster muestran cuánto cobrar después.
- **v409 (9 dic):** Android no se actualizaba con datos. Ahora al detectar versión nueva baja `index.html` COMPLETO (`bajaNueva`, hasta 3 min, `?ping` para que el SW no lo corte a los 4 s), lo pone encima de todas las copias guardadas de `/` e `/index.html` (con cualquier ?…) y luego recarga. Si falla: aviso de señal débil y reintenta en 20 s. Ajustes: liga "🔄 Buscar actualización" junto a la versión (`ARBA_ACTUALIZA`). Ojo: el celular necesita llegar una vez a v409 (con wifi) para que esto funcione.
- **v410 (9 dic, Máster):** Programados → "✅ Confirmar con el cliente": si el pedido lo hizo el cliente en la app (no trae "Lo programé yo"), ya NO abre WhatsApp; solo marca `pc` y el servidor le manda el aviso "📅 Pedido confirmado". Si el cliente no tiene avisos, el toast lo dice (puede usar 💬 Escribirle). Los que programa Arturo (no usan la app) siguen por WhatsApp. Cliente: texto del programado ahora dice "Te avisamos aquí en la app cuando lo confirmemos".
- **v411 (9 dic):** mínimo de 130 pesos a domicilio ya NO bloquea el pedido (una clienta no pudo pedir por 30 pesos). Al cliente se le avisa: "Puedes mandarlo así y te confirmamos si te lo podemos llevar" (caja del carrito, toast una vez al mandar, modo fácil sin botón deshabilitado, términos actualizados). Máster: "⚠️ A domicilio abajo del mínimo (130 pesos): tú decides si se lleva" (`pedMin`).
- **v412 (9 dic):** causa de fondo de que no se actualizara (Android y antes iPhone): el servidor de GitHub (CDN) guarda copias de hasta 10 min; con varias versiones seguidas, el celular bajaba `sw.js` nuevo pero `index.html` viejo y se ciclaba recargando. Ahora el SW pide la página con `?_v=hora` (salta la copia vieja del CDN), al instalar baja todo igual (`_v`), y la app hace máximo 2 recargas automáticas por versión cada 10 min (`arba-updi`); después solo deja el aviso con botón "Actualizar" y la app se sigue usando. **Regla: juntar cambios y no publicar muchas versiones seguidas.**
- **v413 (9 dic):** Arturo: "que no falle aunque esté pesada". `sw.js`: la página (navegación / .html) ya NO cae a la copia guardada a los 4 s; con internet siempre espera la de internet (aunque sea lenta). La copia guardada solo se usa sin señal o si se traba más de 30 s. Se conserva el modo sin conexión.
- **v414 (9 dic, publicada):** Máster, barra de abajo: se quitan Categorías y Carrito (siguen para clientes) y se agregan 📌 Pendientes (con número; abre Pedidos y baja a "Pendiente de llevar después") y 📅 Programados. Menú → Productos y cuenta: "📊 Lo que más uso" (cuenta toques a botones del Máster en `localStorage arba-usos`, por celular, con barras y "Empezar de cero").
- **v415 (9 dic, Máster):** Inventario y Cotizar se quitaron de la barra de arriba (CSS `#duBar>[data-du=cot|inv]` oculto; los botones siguen en el DOM porque otras partes les hacen `.click()`) y se agregaron al ☰ Menú → Día a día. El aviso de inventario (parpadeo) ahora va en el botón del Menú (`botonInv` marca los dos).
- **v416 (9 dic):** con v413 el Android se quedaba en la pantalla del logo (esperaba bajar 1 MB por datos cada vez que abría). Ahora abre al instante si la copia guardada es de la versión actual (compara `ARBA_APPV` con la versión del sw.js); solo espera internet cuando hay versión nueva. panel.html/reparto.html abren de lo guardado.

## Pendientes

**Que Arturo pruebe o decida:**
- v396: abrir Entregas en el Máster una vez (para que se llene la fecha de los pedidos ya asignados) y revisar en la app de reparto el #777. Probar v397/v398: pedido programado bloqueado, pedir permiso y autorizar.
- v389: reglas + servidor YA SUBIDOS (8 dic, 10:33 pm). Falta probar contestar desde su ruta de pruebas y decidir si se publica (`RR_PUB=true`).
- Hacer el pedido de prueba completo (lanzamiento). 🧹 Empezar de cero ya se hizo (8 dic).
- v372: calendario arriba y Pedidos por día (Máster).
- v370: pedidos agrupados por día en Máster → Pedidos.
- v388: que en iPhone ya no salga el aviso de "Sin conexión" con internet (v387: confirmado que el Máster ya no sale en blanco).
- v367: que todas las apps abran en la tienda (Máster y reparto).
- v365: que Arturo pruebe ➕ Agregar cliente y la flecha ← / atrás (Máster y reparto).
- v359 regresada; se rehace de una en una. Hecho: 👥 Clientes (v361, que Arturo lo pruebe). Faltan: calendario + pedidos por repartidor, 📷 foto del pizarrón, ☰ flotante (código en commit 0acf9a3).
- 🧾 Facturas y ganancia (v357): volver a subir el XML de la A162 (para que se guarde y se pueda ver), revisar renglones, probar 👁️ Ver factura y 📤 Mandar al cliente.
- Atrás del celular (v358): probar en Android y iPhone en orden de compra, ver factura y Facturas y ganancia.
- 📬 Buzón del cliente (v350): probar con `?bzprueba=1` en un celular registrado y decidir si se publica (`BZ_PUB=true`).
- Agua Bonafont 600 ml: en Vende va con 16%, en la tienda con 0%. Confirmar con el contador.
- Claves SAT (lunes 7 dic): 194 productos sin `sat:`. Arturo manda fotos de facturas; para el resto, lista con clave sugerida para aprobar.
- Logo: `img/logo.webp` viene cortado; falta el logo original completo (al reemplazar, cambiar nombre del archivo).
- Costos sin confirmar: charola botanera transparente dp9 y charola térmica 9D x3.
- Resumen antes de guardar (precio, cantidad): falta saber en qué pantallas.
- Menú de "dejar presionado" (v339) en otras pantallas: preguntar cuáles y qué opciones.
- Sin probar en su celular: Corte del día (v344), flujo carrito → cotización → pedido (v336), barra del Máster (v335), Menú en iPhone (v310), atrás en Android (v282), Calendario del Máster (v299), editar pedido (v341: la hoja del cliente no se vuelve a publicar sola).
- Pedido #793 de Nova: rehacerlo; confirmar Nova en Precios por negocio.
- Bitácora: confirmar que se ven los movimientos.
- Marcar con ⏰ a los clientes que quieren el recordatorio de las 5 pm.
- Productos en borrador esperando que Arturo los publique (facturas del 2 y 3 dic). Azúcar Zulka: ¿morena o estándar? Tapa plana EU por paquete de 50: ¿sí se vende?
- Vaso Inix 8 oz suelto: confirmar si trae paquetes de 50.
- Salchicha de pavo Frankfurt (a48): ¿es Bafar?

**Para lanzar:** YA SE LANZÓ (8 dic): la usan los repartidores y varios clientes. Cuidar mucho los cambios (siempre borrador primero). Lo que queda de esta lista es por probar:
- Pedido de prueba de principio a fin con repartidor (#784, #785; el #785 sin repartidor). Probar reparto en iPhone.
- Borrar pedidos de prueba.
- Probar avisos: activarlos como cliente y ver "1 cliente lo recibe" en el Máster.
- Que los repartidores reinstalen la app desde distribuidoraarba.com.
- Probar con repartidor real: cotizaciones a repartidor, corte del repartidor, comentario del cliente al repartidor.

**Seguridad (por hacer):**
- Repositorio privado + mudanza a Firebase Hosting (`firebase.json` ya listo). Pasos: `grep -n "Mudanza a Firebase" HISTORIAL.md`.
- Máster de encargado (partes 2 y 3: alta del encargado y solicitudes con huella). Plan: `grep -n "encargado" HISTORIAL.md`.
- Push a la dueña de empresa cuando hay pedido por autorizar.
- Borrado automático (órdenes 3 meses, facturas 1 año). Por ahora no se borra nada.

**Fotos que faltan (productos ocultos hasta tenerlas):** gorditas; botanas (fritura de harina 800 g y 2.5 kg, fritura 10x10, Balón, hojuela de papa, palomitas, Chetos 700 g y Totis, Marianitas, galletas 70 g, chicharrón La Moderna); abarrotes (sustituto de crema, soya Sazonando, sopa en sobre, cereal Golden, granola Granvita); limpieza (Cloralex 1 galón, toalla microfibra). Aluminio Modelo 7: presentación y precio.

**Cuando pase:** gas (tanque cambiado el 29 nov): contar cuántas batidas duró.

**Ideas para después:** ticket de "Te lo igualamos" directo al Máster; avisos solo a clientes de negocio; pago en línea, cuenta de cliente, repartidor en el mapa, Play Store.
