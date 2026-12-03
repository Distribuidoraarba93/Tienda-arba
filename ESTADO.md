# Estado de la tienda Distribuidora ARBA

Actualizado: 3 dic 2026, 3:15 pm · versión de la app **282**

Este archivo es para retomar el trabajo en una sesión nueva. Primero se lee esto, y luego se trabaja.

## Cómo está armada

- **Tienda (clientes):** https://distribuidoraarba.com/. Se publica sola en GitHub Pages desde la rama `main` de este repositorio. El archivo CNAME tiene el dominio.
- **App Máster (dueño):** https://distribuidoraarba.com/?dueno=1 se abre en el navegador y se agrega a inicio desde esa misma página. El link no aparece en la tienda. Ya no existe la entrada de "5 toques al logo". Celulares aprobados: iPhone y Android (Samsung).
- **Archivos principales:**
  - `index.html`: toda la app (clientes, Máster y reparto).
  - `productos.txt`: el catálogo.
  - `sw.js`: la caché.
  - `functions/index.js`: el servidor (Firebase).
  - `firestore.rules`: las reglas de Firebase.
- **En cada cambio:**
  - Subir la versión en `sw.js` (`const C='arba-vNNN'`) y en `index.html` (`window.ARBA_APPV='NNN'`).
  - Revisar con `node --check` cada `<script>` de `index.html`.
  - Hacer commit y `git push origin main`.
- **Firebase:** proyecto `distribuidora-arba`, plan Blaze. El servidor y las reglas **no** se publican con git; se suben desde Cloud Shell:
  1. Abrir shell.cloud.google.com con arturo.arba93@gmail.com.
  2. Correr `cd ~/Tienda-arba && git pull && npx firebase-tools deploy --only functions,firestore:rules --project distribuidora-arba`.
  - No hace falta iniciar sesión en firebase-tools: Cloud Shell ya está autorizado.
  - Última subida: 1 dic 2026, con las felicitaciones del 24 de diciembre y el 1 de enero, el buzón del Máster (`dueno_notis`, 30 días) y las reglas nuevas.
- **Costos y proveedor (privado, solo el Máster):**
  - Se guardan en la colección `costos` de Firebase como `{c, v, p}`.
  - Desde código se cargan con la lista `COSUPD` de `index.html`: lotes que se escriben una sola vez al abrir el Máster.
  - En el Inventario se ven como "🏪 proveedor · costo".
- **Dominio (Namecheap, DNS avanzado):** 4 registros A (185.199.108-111.153), 4 AAAA (2606:50c0:8000-8003::153, agregados el 30 nov porque en datos 5G la página no abría) y CNAME www → distribuidoraarba93.github.io. Si las apps se quedan en una versión vieja, probar distribuidoraarba.com/sw.js en incógnito.
- **Conexión:** cada vez que se abre, la app revisa `sw.js?ping` directo en internet. Si no hay conexión, sale un aviso azul de "Sin conexión, estás viendo una copia guardada". Si hay versión nueva, se actualiza sola. El catálogo y la app se recargan con cada versión nueva, no solo una vez por sesión.
- **App de reparto:** las ligas de "📤 Mandar app" van a `reparto.html?ri=CÓDIGO`, que tiene su propio manifest (`manifest-reparto-ios.json`). En iPhone esa página es la que se agrega a inicio y abre `./?repa=1`, donde pide el código; en Android redirige a `./?ri=`. "Mandar app" abre una ventanita con el botón de WhatsApp y "Copiar", porque en iPhone no abría WhatsApp solo.
- **Repartidores dados de alta:** Arturo (para pruebas), David y Lorenzo.
- **Carrusel y patrocinios (1 dic):** el carrusel lleva máximo 5 anuncios propios. Normalmente salen Tortillería (s4), Arreglo Navideño (s5), Te lo igualamos (s1), Combo (s2) y Servicio para negocios (s7). En diciembre, s8 y s9 reemplazan a s4 y s5 (`data-sintema`). La calculadora de fiestas (s6) y Sabor mantequilla (s3) están ocultos con `hidden data-fuera`; la calculadora se sigue abriendo desde el encabezado de Tortillas. Los patrocinios ya **no** van en el carrusel: todos salen parejo en **🤝 Negocios amigos**, entre las categorías y los productos, en un carrusel igual al de arriba: una tarjeta grande a la vez, con puntitos, que pasa sola cada 6 segundos. Los patrocinadores solo mandan foto o video por WhatsApp y Arturo lo sube desde el Máster.
- **Saludo de temporada (1 dic):** al abrir la app el 24 y 25 de diciembre sale una tarjeta animada de Navidad (árbol con foquitos, regalos y nieve). El 31 de diciembre y el 1 de enero sale la de Año Nuevo, con fuegos artificiales. Sale una vez al día; para probar se usa `?saludo=navidad` o `?saludo=anio`. En el servidor (`functions/index.js`), `felicitaciones` manda la notificación el 24 de diciembre a las 12 pm y `felicitacionAnio` el 1 de enero a las 12 pm, solo a los clientes que aceptaron avisos.
- **🔔 Buzón de notificaciones (1 dic):** la campanita junto al ⚙️ (y también en la app de reparto) muestra las últimas 60 notificaciones que llegaron a ese celular, con un globito rojo para las nuevas. `sw.js` las guarda en la caja `arba-notis` (`./__notis.json`), que no se borra al actualizar. Solo se guardan las que llegaron desde la versión 237.
- **Buzón del Máster (1 dic, v239):** en el Máster, la 🔔 lee de Firebase la colección `dueno_notis`, la misma en sus dos celulares. Tiene filtros: Todas, 🛒 Pedidos, 📅 Programados y 🚚 Repartidores. Al tocar un aviso abre Pedidos, Programados o Solicitudes. El servidor (`alDueno` en `functions/index.js`) guarda cada aviso al dueño, y `limpiaBuzon` borra todos los días a las 3:30 am lo de más de 30 días. Reglas: `dueno_notis` solo la lee y borra el admin. Ya se subió el 1 de diciembre.
- **Patrocinios cargados por Claude (`patrocinios.json`):** salen junto a los del Máster en Negocios amigos. Llevan `gal` (fotos del menú que se deslizan en la ventana) y un segundo botón (`b2`/`url2`). Las fotos van en `img/pat/`. **Terracota Café** (desde v243, una sola tarjeta con video: `img/pat/terracota.mp4`, de 15 s, armado con ffmpeg a partir de 5 fotos con movimiento y transiciones; `vid` acepta `img/...mp4` del repositorio. Antes eran 5 tarjetas con su logo, su color guinda y dorado, la foto con movimiento lento y un aviso de "Abierto ahora" según su horario (`hor` en minutos); campos `logo`, `col`, `col2`, `hor` y `lugar`; del 1 dic 2026 al 7 ene 2027): Instagram @terracota_cafe, en Plaza Albero, abierto de 7 am a 10:30 pm. Las estadísticas se crean solas en `pstats` cuando el Máster abre la app. No se editan desde el Máster: se cambian en el archivo.
- **Fotos:** van en `img/NOMBRE.webp`, de 600×600 con fondo blanco, y se asignan con `foto: NOMBRE` en `productos.txt`.

## Reglas del dueño (Arturo)

- **Borradores primero (1 dic):** todo lo nuevo (productos, patrocinios, videos) se sube como **borrador**, que solo se ve en el Máster, hasta que Arturo diga que se publique. En `productos.txt` va con `borrador: si`, en `patrocinios.json` con `"borr": true`, y desde el Máster con la casilla 🙈 Borrador (en el editor de productos y en Patrocinios, donde viene marcada de inicio). Para publicar se quita la marca, o en el Máster con "✅ Publicar". `window.ARBA_YO()` decide quién los ve (Máster sin vista de cliente).

- **Dinero:** siempre en pesos y con la palabra "pesos", nunca el signo $. Nunca 666 en precios ni en folios.
- **Cambios:** solo aplicar lo que se tenga seguro; si hay duda, preguntar.
- **Precios:**
  - Foto con solo un número: ese número es el costo, y se vende con 15% de ganancia.
  - Facturas: por lo general 15% sobre lo que realmente pagó, impuestos incluidos.
  - Dulces: 20%.
- **IVA en la tienda:** va por categoría (`IVA_CAT`). Dulces, Abarrotes, Botanas y Tortillas van en 0%.
- **Colores:** rojo para ofertas y cierres; amarillo para precios y botones de comprar; verde para la marca; morado para promos.
- **WhatsApp único:** 614 107 7999.

- **v258 (2 dic):** facturas Abarrotes Institucionales CHID 156141 y Diplas F128205. Popote estuchado 26 cm a 349.92 y envase Dart 32J32 a 662.46 (15%). Nuevos en borrador: Servilleta Dalia 450 (ai1), Tapa térmica con respiradero 32 oz (ai2), Bolsa negra basura 90x120 por kilo (ai3). Tenedor Kawi se queda en 212.23 (Arturo).

- **v259 (2 dic):** paquetes sueltos con ~30% (Arturo aprobó): servilleta Dalia suelta 39.50, tapa 32 oz paquete 63.32, bolsa basura kilo 56.55; opciones nuevas al final: #14EU paquete 79.35, envase 32J32 paquete 41.67 (v260), charola 855 blanca paquete 32.78 (v260), popote 26 cm paquete 500 98.89. Vaso Inix 8 oz suelto pendiente (confirmar si trae paquetes de 50).

## Proveedores registrados

- Abarrotes Institucionales (tel. 614 424 0025, ext. 115 y 117).
- Jesús Manuel Armendáriz (Central de Abastos, bodega 9).
- Dulcería Abastos (Lucha Obrera 256).
- City Club.
- Botanas, Dyplas y Reyma.

## Pendientes

### Para lanzar
1. ~~Datos bancarios para transferencias~~: listos (1 dic), guardados en su cuenta y cerrados con huella.
2. Pedido de prueba con un repartidor, de principio a fin. Hay pedidos de prueba #784 y #785; el #785 todavía no tiene repartidor.
   - **Probar la app de reparto en iPhone con la versión 222:** borrar el ícono "Entregas" que se agregó antes, abrir la liga otra vez (código FAVQUNUK, si no se ha usado), agregar a inicio y ver que pida el código. Con la versión 221 abría la tienda en vez de pedir el código.
3. Borrar los pedidos de prueba.
4. ~~Aviso de cierre~~: publicado como 🔒 Cierre del 23 al 26 dic 2026 (3 dic, 1:14 am). Los "3 clientes" con avisos son celulares de prueba de Arturo, no clientes reales.
5. Probar los avisos: activarlos en la app de cliente y ver que en el Máster salga "1 cliente lo recibe".
6. Que los repartidores reinstalen la app desde distribuidoraarba.com.

### Seguridad (revisión de reglas de Firebase, 2 dic)
- Bien: todo lo privado (pedidos_priv, costos, dueno, banco, ventas, clientes) solo lo lee la cuenta arturo.arba93@gmail.com; el resto de la base está cerrada; cliente y repartidor solo ven lo suyo con su liga o código.
- Versión 253 + reglas nuevas (Arturo aprobó arreglar todo):
  1. `registros/{tel}`: cada celular guarda una llave secreta (`k` en arba-reg); en cada cambio manda `kp` = llave actual y `k` = nueva (`window.ARBA_REGW`). Las reglas solo dejan cambiar si `kp` coincide. Registros viejos sin llave se pueden cambiar una vez (ahí se les pone). El Máster cambia "ofertas" con merge (no borra la llave). Si un cliente cambia de celular, su registro viejo ya no se actualiza desde el nuevo (queda el que tenía).
  2. `push`: ya no se puede cambiar el token de un aviso existente.
  3. `contador`: el folio solo avanza de 12 en 12 como máximo.
  4. Pedidos falsos: **App Check** con reCAPTCHA v3 (llave del sitio 6Ldk9TwuAAAAAPnZn77qYx8azmgmjINiNEaLXLMR, proyecto DISTRIBUIDORA ARBA, dominios distribuidoraarba.com, www y github.io). Se registró en Firebase como **Fraud Defense (reCAPTCHA Enterprise)**, token de 1 día (la opción clásica con clave secreta no se dejó). Versión 255 usa `ReCaptchaEnterpriseProvider` (sin aplicar). Falta: revisar en unos días que las solicitudes salgan "verificadas" y luego darle **Aplicar** a Firestore. El letrero de reCAPTCHA va oculto y la nota de Google está en Ajustes.
- Reglas nuevas subidas desde Cloud Shell el 2 dic, 12:50 am ("Deploy complete!", compilaron sin errores).
- **Plan acordado (2 dic) — Máster de encargado con permisos (por hacer):**
  - El encargado entra con SU propia cuenta de Google (nunca la de Arturo) y un rol "encargado" en las reglas.
  - Sin permiso puede: ver pedidos, aceptarlos, cambiar estatus, asignar repartidor y hacer pedidos. NO inventario (Arturo no quiere que se lo alteren).
  - Todo lo demás (precios, productos, borrar, patrocinios, clientes, datos bancarios, celulares) crea una solicitud que le llega a Arturo como notificación en su Máster; él aprueba con huella.
  - El propio Arturo también: los movimientos delicados en su Máster piden su huella.
  - **Bitácora de movimientos** (solo en el Máster de Arturo, no en el del encargado): cada cambio de inventario, y de lo demás, con quién, cuándo, qué producto y antes → después (ej. "Platos: 5 → 2, Juan, 2 dic 3:10 pm, por pedido #801 / ajuste a mano"). Nadie la puede borrar ni editar, solo agregar.
  - Si Arturo pierde sus dos celulares Máster: recuperar por su correo (cuenta de Google) más los códigos de rescate.
- Orden acordado, paso por paso: 1) ~~subir reglas en Cloud Shell~~ (hecho), 2) ~~App Check~~ (registrado con Fraud Defense; falta Aplicar ~4 dic), 3) ~~verificación en dos pasos~~ (2 dic: Google ya la tenía desde 2021; GitHub y Namecheap activadas con Google Authenticator; Namecheap con Domain Lock ON, Auto-Renew ON y privacidad ON), 4) huella en movimientos delicados del Máster (v256, ver abajo), 5) Máster de encargado.
- **Versión 256 (2 dic): huella en lo delicado del Máster.** `window.ARBA_HUELLA()` (junto a `ARBA_LOCK`) pide la huella y regresa true/false; si el celular no tiene huella, avisa que se active en Seguridad. Ya la piden, después del "¿Seguro?": borrar producto, regresar producto a como estaba, borrar repartidor, quitarle la app a un repartidor, borrar lista de precios, borrar cliente, borrar patrocinio, cambiar PIN y generar nuevos códigos de rescate (además de datos bancarios y aprobar/borrar celulares, que ya la pedían). **Falta que Arturo decida** si también se pide al cambiar precios o guardar un producto (podría ser molesto en cada cambio).
- Cuentas: verificación en dos pasos en Google, GitHub y Namecheap; bloqueo de dominio en Namecheap.
- **Máster de encargado, en 3 partes** (Arturo todavía no tiene encargado; lo dará de alta él mismo con su Gmail. El encargado podrá levantar pedidos de clientes y pedir a proveedores con el ayudante, y sí ve nombre, WhatsApp y dirección de los clientes):
  1. **Bitácora (v257, 2 dic). Servidor y reglas subidos el 2 dic, 3:35 pm (Deploy complete, las 10 funciones bit* creadas).** Falta que Arturo confirme que se ven los movimientos. El servidor (`functions/index.js`, sección 10, funciones `bit*` con `onDocumentWrittenWithAuthContext`) anota en la colección `bitacora` cada cambio de inventario (por producto: Hay / Avisar en; motivo: Pedido aceptado #N, Pedido regresado o A mano, con el campo `mv` que ahora ponen `invPon` e `invPedido`), catálogo, costos, clientes, listas, patrocinios, repartidores, celulares, datos bancarios y códigos (sin el contenido), comisiones y cambios de pedidos hechos con cuenta. Guarda quién (correo; sale "Tú" si es Arturo). Reglas: `bitacora` solo lectura para el admin; nadie la escribe ni la borra desde la app. En el Máster: Menú → Mi cuenta → 📜 Bitácora, con filtros y "Ver más".
  2. Alta del encargado desde el Máster (colección `encargados/{correo}`), su app con su propia cuenta de Google y reglas `esEncargado()`: pedidos, pedidos_priv, asignar repartidor, levantar pedidos y ayudante de compras (lee costos); nada de inventario.
  3. Solicitudes de autorización: lo demás le llega al Máster de Arturo y lo aprueba con huella.
- **Siguiente (2 dic, 3:40 pm):** Arturo pidió pausa con todo respaldado. Al volver, decidir entre: a) terminar los pendientes para lanzar (recomendado, porque todavía no tiene encargado) o b) armar la parte 2 del Máster del encargado. Arturo decidió que la huella NO se pida al cambiar precios ni al guardar productos. Notas para la parte 2: la asignación de repartidor hoy escribe la ruta completa (`docSet('rutas',…)` cerca de la línea 2706, dentro de un módulo solo para admin); el ayudante de compras no está en este repositorio; el inventario al aceptar debería hacerse en el servidor cuando acepte el encargado (la transacción es segura porque usa la marca `iv` del pedido).
- **Versión 261 (2 dic): notificaciones.** Al tocar una notificación normal (sin pantalla especial), la app ya no se recarga: abre el buzón 🔔 y marca en verde esa notificación ("👆 La que tocaste"). `sw.js` guarda la hora `f` en la notificación; si la app está abierta le manda `notitap`, y si está cerrada la abre con `?nt=f`, que la app lee y luego borra de la dirección. Las que llevan a un lugar (estatus del pedido, panel, saludo) siguen llevando ahí. Se quitó el texto "Se guardan las últimas 60…" del buzón de clientes y repartidores (el límite de 60 sigue).
- **Versión 262 (2 dic): mensajes de WhatsApp del panel.** El de "Pedido aceptado" quedó más corto (solo primer nombre, #N en vez de ARBA-N, anticipo, datos bancarios, regla de cancelación completa, tiempo y estatus). Todos los mensajes usan primer nombre y #N. Si un mensaje ya se mandó para ese pedido (se guarda 7 días en el celular, `arba-waenv`), el botón dice "↻ Reenviar: …" y antes de mandarlo pregunta "¿Lo quieres reenviar?".
- **Versión 263 (2 dic): después de aceptar, avisos solo por la app.** En el panel del pedido, los botones 🔔 Va en camino, Listo para recoger, Pago recibido y Pedido entregado ya no abren WhatsApp: cambian el estatus y el servidor le manda la notificación al cliente (`SOLO_APP`). Si el pedido no está en línea (sin clave `pK`), se manda por WhatsApp como antes. Por WhatsApp siguen: aceptado (confirmación), cancelado, confirmar pedido, transferencia, link, terminal, factura y "no tenemos". En la pantalla de estatus del cliente el botón dice "💬 ¿Dudas? Escríbenos por WhatsApp", y en Android las notificaciones de estatus traen el botón "💬 ¿Dudas? WhatsApp" (sw.js, acción `wa`).
- **Versión 264 (2 dic): saber qué cliente tiene avisos.** Cada pedido activo muestra "🔔 Le llegan los avisos de la app" o "🔕 No tiene avisos de la app: los estatus van por WhatsApp" (revisa si hay un celular en `push` con `p` = id del pedido; `F.pushDe`, caché `ARBA_PUSHC` de 2 min). Los botones de estatus del panel solo avisan por la app si el cliente SÍ tiene avisos; si no, el botón sale con 💬 y abre WhatsApp como antes.
- **Versión 265 (2 dic): adiós a la página de inventario de internet.** Los botones "📦 Ahora descuéntalo del inventario" y "📦 Mi inventario" del panel abrían la página vieja en claude.ai; ahora abren el 📦 Inventario de la app (por categorías). Al aceptar, el inventario se descuenta solo dentro de la app (como ya pasaba). La constante `INV` quedó sin usar.
- **Versión 266 (3 dic): número en el ícono de la app (como WhatsApp).** Cuando llega una notificación, el ícono de la app muestra cuántas no se han visto en la 🔔 (`setAppBadge`). `sw.js` lo pone al llegar el aviso (cuenta las de `__notis.json` más nuevas que `__visto.json`) y la app lo pone igual que el globito de la campanita; al abrir la 🔔 se borra. Funciona en iPhone (app agregada a inicio, con avisos activados). En Android depende del celular: Chrome no deja poner número, pero el ícono muestra el puntito o número del sistema mientras haya notificaciones en la barra. Arturo confirmó (3 dic) que ya sale el número y el punto.
- **Versión 267 (3 dic): ya no salen 2 notificaciones iguales.** Al cambiar el estatus, el servidor manda el aviso (push) y la app, si estaba abierta o en segundo plano, también sacaba el suyo (`avisar()`), así que en iPhone salían dos ("💰 Pago recibido" y "💳 Pago recibido · #785"). Ahora `avisar()` solo saca la notificación si ese celular NO tiene push (`pushManager.getSubscription()`); el aviso en pantalla (toast) sigue igual.
- **Versión 268 (3 dic):** con la 267 todavía salieron 2 en el iPhone (probablemente seguía en la 266). Segundo candado: `sw.js`, al llegar un push con etiqueta, cierra las que ya haya con la misma etiqueta antes de mostrarla; y `avisar()` no saca la suya si ya hay una con `arba-`+pedido. Arturo confirmó (3 dic, 12:27 am) que ya sale una sola.
- **Versión 269 (3 dic): recordatorio de las 5 pm solo a quien lo quiere.** Antes le llegaba a todos los que aceptaron avisos. Ahora le llega a: a) los que Arturo marca con ⏰ en 👥 Clientes registrados (se guarda en `dueno/recordatorio.tels`, solo admin), y b) los que lo prenden en sus Ajustes ("⏰ Recordarme a las 5 pm pedir para mañana", apagado de inicio; `arba-rec`). En los dos casos necesitan avisos activados. El doc `push` de avisos ahora lleva `tel` (de su registro) y `rec`; si las reglas viejas no lo dejan, se guarda como antes. Quien dice "Sí, acepto" en la nota "¿Te recordamos tu pedido?" queda con `rec`. Los que ya tenían avisos antes quedan SIN recordatorio hasta que Arturo los marque (su `tel` se agrega solo al renovar, cada 3 días o al abrir Ajustes). Servidor y reglas subidos desde Cloud Shell el 3 dic, 1:03 am (Deploy complete). Falta que Arturo marque con ⏰ a sus clientes.
- **Versión 270 (3 dic): 📢 Comunicados y 📅 Calendario.** Arriba de la tienda sigue saliendo solo el último comunicado (`estado/aviso`). Nuevo doc `estado/comunicados` (lectura pública, escribe solo el admin; no hubo que cambiar reglas): `L` = últimos 20 comunicados (el más nuevo primero) y `C` = días de cierre guardados (se borran solos al pasar). Al publicar se agrega a `L` y, si es cierre, a `C` (sin repetir las mismas fechas). Publicar otro comunicado o "Quitar" NO borra los cierres; se borran en el Máster en "🔒 Días de cierre guardados" (🗑️). `cerradoEl()` revisa `C` + el comunicado actual. El cierre que ya estaba publicado se pasa solo a la lista la primera vez que se abre el Máster (`comMigra`). Clientes: "📢 Ver todos · 📅 Calendario" en el comunicado de arriba, "📢 Comunicados y 📅 calendario" en la 🔔, y "📅 Ver calendario" junto a "Elige el día" al programar. Calendario de 4 meses: rojo cerrado, gris domingo, verde abierto. Servidor: el recordatorio de las 5 pm también revisa `C` (subido 3 dic).
- **Versión 271 (3 dic): orden de compra y factura en pantalla para el cliente + 💳 Créditos.**
  - Orden: al cambiar el estatus a aceptado (o después) y al "Guardar precios", se publica la hoja del cliente en `ordenes/{pedido_clave}` (`h` = HTML de la hoja, sin vendedor, sin QR, sin campos para editar). En "Mi pedido" sale "🧾 Ver mi orden de compra" y se ve en pantalla (#ocW con data-ocxc/data-ocprc), con botón para guardar/imprimir.
  - Factura: "👁️ Ver factura" la muestra en pantalla (PDF con pdf.js 3.11.174 de cdnjs, se carga solo al usarlo; si falla, liga para abrir el PDF). El 📎 de la orden ahora acepta también **foto** (se achica a JPG, campo `img` en `facturas`), para subir la orden de compra de lo que se entregó cuando no hay factura.
  - Créditos: `creditos/{codigo de cliente negocio}` = {n, on, s, M:[{t:'i'|'c'|'a', m, f, id, p, d}]}. Máster → Menú → "💳 Créditos" (botón propio desde la v272; antes quedaba escondido porque Precios negocio muestra solo su sección): total que le deben, lista (rojo si debe y lleva más de 15 días sin abonar), detalle con abonos/cargos a mano/borrar movimiento, "+ Poner a crédito" con lo que ya debe. Al subir factura o foto con 📎, si el cliente es a crédito pregunta cuánto sumar (propone el total de la orden; si ya estaba sumado ese pedido, lo reemplaza). Cliente: letrero rojo hasta arriba de "Mi pedido" con saldo, último abono y "Ver mi estado de cuenta". En la orden de compra del cliente a crédito sale su saldo (saldo anterior + este pedido); en la factura no (lo pidió así).
  - Reglas nuevas: `ordenes` y `creditos` (get público con id/código exacto, escribe solo admin). Reglas y servidor subidos desde Cloud Shell el 3 dic, 3:15 am (Deploy complete, incluye v270). Cloud Shell salió del modo efímero.
  - Pendiente: borrado automático (órdenes 3 meses, facturas 1 año, Máster 1 año sin borrar lo de quien debe, con respaldo antes). Por ahora NO se borra nada.
- **Versión 273 (3 dic): Precios negocio más ordenado.** Primero "👥 Clientes de negocio" con buscador; cada cliente con 💲 Precios · 📤 Liga · 💳 Crédito · ⋯ (Condiciones y Borrar) y, si es a crédito, "💳 Debe X". 💳 Crédito lo pone a crédito (pregunta cuánto debe hoy) y abre su detalle en Créditos. Las listas que usa un solo cliente ya no salen en la lista general; las compartidas quedan en "📋 Listas de precios compartidas (avanzado)", cerrado.
- **Versión 274 (3 dic): 🏢 Empresas cliente con colaboradores.** En la barra "Hola, Carboneras" sale "🏢 Mi empresa" (dueña) o "🏢 Pedidos de la empresa" (colaborador), con globito rojo de pendientes. La dueña agrega colaboradores (nombre → liga por WhatsApp `?c=CÓDIGO&col=TOKEN`), los quita, y escoge: "Yo autorizo sus pedidos" / "Llegan directo a la tienda" y "Cada quien ve solo los suyos" / "Todos ven todos". Pedido de colaborador con autorización → `empresas/{código}/pend` (no llega a la tienda); la dueña toca ✅ Autorizar → se pasa a su carrito con nota "👤 Pedido por: Lupita" y ella lo manda normal (queda `s:'aut'` con el folio) o ❌ Rechazar. Sin autorización: llega directo con la nota "Pedido por" y queda en el historial. Reglas nuevas en `empresas` (subidas 3 dic, 5:01 pm). Límite conocido: el colaborador tiene el código en su liga; si borrara su acceso a mano podría actuar como dueña. Arturo lo aceptó (3 dic): no le afecta a él, y si nota un pedido raro de un colaborador le confirma a la dueña antes de entregar. Pendiente: notificación push a la dueña cuando hay pedido por autorizar.
- **Versión 275 (3 dic): Máster menos revuelto.** Cuando no se escogió nada del Menú (ej. al abrir o aceptar un pedido) el panel ya no enseña todas las secciones una tras otra; solo pedidos y la hoja del pedido. Cada sección (`#pPriv>[id$=Adm]`) sale solo desde su botón del Menú.
- **Versión 276 (3 dic): botón ← para regresar.** Cada sección que se abre del Menú (ARBA_SOLO) se guarda en el historial (`history.pushState({arbaSolo})`); el botón "←" a la izquierda de Máster (o el atrás del celular) regresa a la sección donde estaba en vez de a la principal. v277: el guardado espera 180 ms a que cierre el Menú (que usa `arbaOv` en el historial para el atrás de Android) para no chocar. Arturo usa el gesto/botón atrás de Android, no la flecha. v278: al regresar a la entrada sin sección (#panel-arba sin estado) se quita el modo sección y se ve el panel de pedidos (antes parecía que solo parpadeaba). v279/v280: paso por paso como lo pidió Arturo: sección abierta desde el Menú → atrás vuelve a abrir el Menú (estado `arbaMenu` antes de la sección); otro atrás cierra el Menú y queda el panel de pedidos. v280: probado con Playwright en los 16 botones del Menú (secciones → Menú → Pedidos; Producto nuevo/Ocultos/Ajustes → al cerrarlos con atrás vuelve el Menú). v281: Ajustes, Producto nuevo, Mi empresa y Comunicados ahora los cierra el atrás del celular (estaban fuera de la lista CAPAS) y, abiertos desde el Menú en la tienda (sin panel), al cerrarlos vuelve el Menú; el atrás interno del Menú ya no se confunde con el del usuario (espera 450 ms). Probado en la tienda y en el panel. Falta que Arturo confirme en su Android.
- **Respaldo:** rama `respaldo-v257-2dic` en GitHub (copia de todo al 2 dic, 3:40 pm; las etiquetas de git no se dejan subir desde aquí).

### Datos que faltan de Arturo
7. Faltan 19 fotos:
   - Tortillas: gorditas (por ahora están ocultas en la tienda).
   - Botanas (11, ocultas en la tienda hasta tener foto): fritura de harina 800 g y 2.5 kg, fritura 10 x 10, fritura Balón, hojuela de papa, palomitas, Chetos 700 g, Chetos Totis, galletas Marianitas, galletas 70 g y chicharrón de harina La Moderna.
   - Abarrotes (5, ocultos hasta tener foto): sustituto de crema, salsa de soya Sazonando, sopa en sobre, cereal Golden y granola Granvita.
   - Limpieza (2, ocultos hasta tener foto): Cloralex 1 galón y toalla de microfibra.
   - Las fotos de internet van sin marcas de otras tiendas ni letras: si traen marca, se tapa la etiqueta.
8. Nombre exacto de los "Chetos": no son originales, son genéricos (tal vez los naranjas de volumen). Ocultos hasta que Arturo tenga foto y nombre.
9. Aluminio Modelo 7 (oculto): presentación y precio.
10. Porrones (cloro, lavanda y desengrasante): ya quedaron en 20 litros.
11. Salchicha de pavo Frankfurt (a48): ya quedó en paquete de 2 kg; falta confirmar si es Bafar.
13. Precios por cliente: ya quedaron todos. Luján: burrito en paquete de 20 a 46 pesos (23 por cada 10; producto t14, solo para Luján). Ángel ya quedó (cliente nuevo): montado jumbo chica a 7 pesos la pieza. Mayra ya quedó: burro jumbo a 3.50 pesos la pieza y montado jumbo a 6 pesos la pieza. Nova ya quedó: burrito a 17 pesos (se quitó la tortilla normal a 17, era el mismo paquete de burrito) y buñuelo chica a 15 pesos.

### Hecho el 30 nov y el 1 dic
- Versión 247: en el Máster, el botón "Abrir" de un pedido (en 📋 Pedidos y en Programados) cerraba todo y regresaba a la tienda. El botón atrás del celular confundía el cambio de liga con "atrás". Ya abre el pedido. Versión 248: al abrirlo, la pantalla baja sola hasta el pedido (antes se quedaba arriba, en Patrocinios, y parecía que no abría). Versión 249: al tocar "Abrir" se ve SOLO ese pedido (título "📋 Pedido": botones y, hasta abajo, la casilla "Tus datos bancarios"); ya no salen Patrocinios, Ventas, etc. Para volver a la lista, tocar 📋 Pedidos.
- Versión 250: los datos bancarios solo se guardaban en el celular (el código buscaba una base de datos de prueba que no existe en la tienda real). Ahora se guardan en Firebase en `dueno/banco` (solo el Máster lo lee; las reglas ya lo permitían, no hubo que subir reglas) y hay botón "💾 Guardar datos bancarios". Arturo confirmó que ya le salió "✅ Guardados en tu cuenta".
- Versión 251: los datos bancarios, ya guardados, quedan cerrados (no se pueden cambiar). Para cambiarlos: botón "🔒 Cambiar datos bancarios (pide huella)" → huella del celular (`ARBA_LOCK.huella()`) → se abren → "💾 Guardar" y se vuelven a cerrar. Si el celular no tiene huella activada, avisa que se active en Menú → Seguridad.
- Versión 252: en Seguridad, "Borrar" un celular y "Aprobar" uno nuevo piden la huella del celular antes de hacerlo. Arturo está activando la huella en el Android y el iPhone.
- Dominio: al dominio le faltaban los registros AAAA y en datos 5G de Telcel la tienda no abría desde las 3:30 pm del 30 nov. Ya se agregaron. El iPhone necesitó reiniciarse.
- Fotos nuevas: los 8 dulces nuevos, Coffee Mate, charola grande, molde pay 4", domo pay 9", azúcar en saco, Bonafont, Splenda, Choco Kiwi, mandil, jabón para manos rosa (etiqueta sin marca), multilimpiador 20 L (sin marca), Vitabag mediana, bolsa suelta 15x25 y piedra para plancha.
- Precios: Rockaleta de 25 piezas a 183.89 pesos; Vero Bomba Chile a 87.60 pesos (+15).
- Nombres: Rockaleta 18 y 25 piezas, Rockaleta Bola, Vero Mix Banda Fuego 20 piezas, Vero Mix Dulce Club 20 piezas y "Aluminio para pay" (sin "tartaleta").
- Las dos sales en sobre quedaron en un solo producto con opciones: "Sal individual en sobre" (a61), con Dilox y de mar. Se borró a46.
- Ya no sale el recuadro de contraseñas de Google: el PIN del Máster usa un campo de texto oculto.
- Piedra para plancha: en la descripción ya dice "Precio por pieza", porque en la foto salen 3.
- Carrusel de arriba: máximo 5 anuncios propios. Los patrocinios pasaron a **🤝 Negocios amigos**, que ahora también es un carrusel.
- Tarjeta animada de Navidad (24 y 25 de diciembre) y de Año Nuevo con fuegos artificiales (31 de diciembre y 1 de enero), más sus notificaciones del 24 de diciembre y el 1 de enero a las 12 pm.
- 🔔 Campanita de notificaciones, que late cuando hay nuevas. Clientes y repartidores guardan las últimas 60 en su celular; el Máster guarda 30 días en Firebase, iguales en sus dos celulares y con filtros.
- "Mandar app" al repartidor abre una ventanita con WhatsApp y Copiar. La liga de reparto ahora va a `reparto.html`.
- Servidor y reglas subidos desde Cloud Shell el 1 de diciembre (Deploy complete).
- Patrocinio de Terracota: pasó de fotos a una tarjeta con video (15 s), con logo, colores guinda y dorado, "Abierto ahora" y su menú sin las orillas negras. Las hojas se renombraron a `-v2` porque el celular guardaba las viejas (la caja de fotos no se borra al actualizar: **si se cambia una foto, cambiarle el nombre**).
- Modo borrador para productos y patrocinios (v246).
- Terracota: Arturo confirmó el 1 dic que se queda **publicado**.
- Revisión del 1 dic, 6:50 pm: v246 en línea, `sw.js` e `index.html` con la misma versión, los 39 `<script>` pasan `node --check` y Terracota está publicado (sin `borr`). Sin cambios en la app.

### Producción del pizarrón para el miércoles 2 dic (sin cargar todavía)
- Arturo dijo que todavía faltaban pedidos; **no se ha cargado a Producción**. Cuando mande la foto final, se carga con fecha 2026-12-02.
- Al 1 de diciembre a las 5:41 pm: **331.5 kg de masa → 4¾ batidas** (5,605 pesos), equivalen a unos 518 paquetes de 10. Con 4¾ sobran como 7 kg, unos 11 paquetes de 10.
  - David: 60 de 10, 15 de 6, Dosto (30 paquetes de 20 tacos de 14 g) y 3 de Gera.
  - Lorenzo: 72 de 10, 30 de 6, Nova (260 de 10 y 25 de buñuelo chico), Salo (9 de burrito), Luján (15 paquetes de 20 burritos), Juan (20 de 110) y Mayra (50 de 150 y 50 de 90).
  - Tercera columna: Maravilla (10 paquetes de 20 tacos de 14 g y 1 paquete de 20 burritos).
- Reglas de cálculo: 71.3 kg por batida; testal de 64 g (tienda, burrito); taco chico 14 g; buñuelo chico 30 g; Gera 77.8 g (bola de 2,800 g para 36 testales). A los especiales (montados, burro jumbo y tacos) se les suma merma por pedido: 500 g si pasa de 6 kg y 300 g si es de 6 kg o menos. Se trabaja por cuartos: se sube un cuarto si faltan de 10 a 22 paquetes de 10.

### Cuando pase
14. Gas: el tanque de 800 pesos se cambió el 29 nov. Cuando se acabe, contar cuántas batidas duró.

### Ideas para después
- Que el ticket de "Te lo igualamos" llegue directo al Máster, en vez de por WhatsApp.
- Mandar avisos solo a los clientes de negocio.
- Pago en línea, cuenta de cliente, repartidor en el mapa y Play Store.

- **v275 (3 dic): orden de compra con clave SAT y precio sin IVA.** Columnas: Clave SAT (con la clave interna chiquita abajo) · Descripción (unidad abajo) · Cant. · Precio unitario sin IVA · IVA de la línea en pesos (con % abajo) · Importe con IVA. En el Máster el precio que se edita sigue siendo el de la tienda (con IVA), con la etiqueta "Precio con IVA"; al imprimir no sale. "Copiar para CONTPAQi" también trae la Clave SAT. La clave va en `productos.txt` como `sat: 12345678` (8 números). Se pusieron solo las seguras (57 productos): servilletas 14111705, cubiertos 52151503, vasos y tapas 52151504, platos 52151502, contenedores/envases/bowls/bisagras 52151506, popotes 52151507, bolsas plásticas 24111503, bolsas de basura 47121701, dulces 50161814, chocolate (Bubulubu) 50161813. Sin clave todavía (salen "Sin clave SAT"): tortillas, abarrotes, bebidas, botanas, limpieza, repostería, charolas, aluminio, guantes y demás higiene, combos. Arturo debe confirmarlas con su contador o con las de CONTPAQi.

- **v276 (3 dic): facturas Jesús Manuel FA8314, City Club BBAAD-304187 y Diplas F128205.** Diplas ya estaba hecha en la v258 (charola 855, popote 26 cm, vaso Inix y molde de pay 4" coinciden). Ya estaban: aceite Kartamus (a1, costo 399, sigue en 458.85), Coca 600 (d8, costo 462, sigue en 531.30), chipotle Menú (a24: City Club 209, la tienda sigue en 211.50, casi sin ganancia: que Arturo decida) y canela C4 (a79: ahora costó 560 el kilo, antes 600; el precio sigue en 690 y 172.50: que Arturo decida si baja a 644 y 161). Clave SAT de las facturas puesta en a1, d8, a24 y a79. Nuevos en **borrador**, con 15% y clave SAT de la factura: nuez en mitades a80, piloncillo a81, almendra rebanada a82, pepita de calabaza a83, chile chiltepín a84, ajo en polvo económico a85, coctel de frutas Del Monte a86, leche condensada La Lechera a87, media crema Nestlé 8/225 g a88, cacahuate garapiñado b24 (costo con IEPS 8%: 85 el kilo) y alcohol sólido 24 piezas h6 (IVA 16%). Costos en el lote COSUPD `2026-12-03a`. Faltan: fotos de todos, tamaño del coctel y de la leche condensada, y qué Coffee Mate es el de 150 pesos de City Club.
- **v277 (3 dic):** chipotle Menú a24 sube a 240.35 (15% sobre 209 de City Club; costo guardado). Canela se queda en 690 (Arturo). El Coffee Mate de 150 pesos de City Club es el de sobres (a70): clave SAT 50201714; precio sigue en 201.25.
- **v278 (3 dic):** fotos de a80–a88 (nuez, piloncillo, almendra, pepita, chiltepín, ajo en polvo sin la marca de agua, coctel 820 g, La Lechera 8 latas, media crema). Siguen en borrador. Falta foto de cacahuate garapiñado (b24) y alcohol sólido (h6); confirmar si el coctel de 179 pesos en City Club es una sola lata de 820 g y los gramos de La Lechera.
- **v279 (3 dic):** coctel Del Monte (a86): eran 3 latas por 179 pesos → costo 59.67 por lata, precio 68.62 por lata, mínimo 3.
- **v280 (3 dic):** alcohol sólido h6: paquete de 24 latas de 200 g, foto con la marca de la tienda tapada. Falta foto de cacahuate garapiñado (b24) y gramos de La Lechera.
- **v281 (3 dic):** La Lechera a87: paquete de 8 latas de 375 g. Solo falta foto del cacahuate garapiñado (b24).
- **v282 (3 dic):** foto del cacahuate garapiñado (b24). Los 11 nuevos de las facturas del 3 dic ya tienen foto; siguen en borrador hasta que Arturo los publique.
