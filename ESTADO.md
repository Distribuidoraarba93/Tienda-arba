# Estado de la tienda Distribuidora ARBA

Actualizado: 30 nov 2026 · versión de la app **203**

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
  - Última subida: 30 nov 2026, con avisos a clientes, recordatorio a las 5 pm, reglas nuevas y el dominio nuevo.
- **Costos y proveedor (privado, solo el Máster):**
  - Se guardan en la colección `costos` de Firebase como `{c, v, p}`.
  - Desde código se cargan con la lista `COSUPD` de `index.html`: lotes que se escriben una sola vez al abrir el Máster.
  - En el Inventario se ven como "🏪 proveedor · costo".
- **Dominio (Namecheap, DNS avanzado):** 4 registros A (185.199.108-111.153), 4 AAAA (2606:50c0:8000-8003::153, agregados el 30 nov porque en datos 5G la página no abría) y CNAME www → distribuidoraarba93.github.io. Si las apps se quedan en una versión vieja, probar distribuidoraarba.com/sw.js en incógnito.
- **Fotos:** van en `img/NOMBRE.webp`, de 600×600 con fondo blanco, y se asignan con `foto: NOMBRE` en `productos.txt`.

## Reglas del dueño (Arturo)

- **Dinero:** siempre en pesos y con la palabra "pesos", nunca el signo $. Nunca 666 en precios ni en folios.
- **Cambios:** solo aplicar lo que se tenga seguro; si hay duda, preguntar.
- **Precios:**
  - Foto con solo un número: ese número es el costo, y se vende con 15% de ganancia.
  - Facturas: por lo general 15% sobre lo que realmente pagó, impuestos incluidos.
  - Dulces: 20%.
- **IVA en la tienda:** va por categoría (`IVA_CAT`). Dulces, Abarrotes, Botanas y Tortillas van en 0%.
- **Colores:** rojo para ofertas y cierres; amarillo para precios y botones de comprar; verde para la marca; morado para promos.
- **WhatsApp único:** 614 107 7999.

## Proveedores registrados

- Abarrotes Institucionales (tel. 614 424 0025, ext. 115 y 117).
- Jesús Manuel Armendáriz (Central de Abastos, bodega 9).
- Dulcería Abastos (Lucha Obrera 256).
- City Club.
- Botanas, Dyplas y Reyma.

## Pendientes

### Para lanzar
1. Datos bancarios para transferencias.
2. Pedido de prueba con un repartidor, de principio a fin.
3. Borrar los pedidos de prueba.
4. Volver a publicar el aviso de cierre del 23 al 26 de diciembre como 🔒 Cierre, con la casilla de notificación marcada.
5. Probar los avisos: activarlos en la app de cliente y ver que en el Máster salga "1 cliente lo recibe".
6. Que los repartidores reinstalen la app desde distribuidoraarba.com.

### Datos que faltan de Arturo
7. Fotos de unos 30 productos. Las más urgentes son la tortilla para gorditas y las botanas. Los productos nuevos de las facturas tampoco tienen foto: la charola de aluminio grande (los 8 dulces ya tienen foto).
8. Nombre exacto de los "Chetos".
9. Aluminio Modelo 7 (oculto): presentación y precio.
10. Porrones Génesis de cloro, lavanda y desengrasante: ¿son de 20 litros? El Multilimpiador ya quedó en 20 L.
11. Salchicha de pavo Frankfurt (a48): peso del paquete y si es Bafar.
12. Segunda hoja de la factura CHID 155980.
13. Tabla de "Precios por cliente" de Nova, Mayra, Ángel y Luján.

### Cuando pase
14. Gas: el tanque de 800 pesos se cambió el 29 nov. Cuando se acabe, contar cuántas batidas duró.

### Ideas para después
- Que el ticket de "Te lo igualamos" llegue directo al Máster, en vez de por WhatsApp.
- Mandar avisos solo a los clientes de negocio.
- Pago en línea, cuenta de cliente, repartidor en el mapa y Play Store.
