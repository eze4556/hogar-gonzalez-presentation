# Tienda Gonzalez: puesta en marcha

## Cambios listos

- Imágenes originales completas en catálogo, ficha y carrito. Galería con las variantes originales de color, sin recortes ni acercamiento al pasar el mouse.
- Ahorro del juego calculado con los precios actuales de mesa + 2 sillas.
- Entrega inmediata informada por el negocio; coordinación del envío por WhatsApp.
- Medidas de silla abierta/plegada a consultar, según la confirmación del negocio. Pintura epoxi y caño 7/8 y 10 x 20.
- Registro de órdenes con precios calculados por el servidor, datos de entrega y número único.
- Confirmación solo después de consultar el pago a Mercado Pago y verificar importe, moneda, referencia y ambiente.
- Webhooks firmados con el validador oficial del SDK. Eventos duplicados y anteriores no pisan el último estado.
- Comprobante protegido por una clave aleatoria; no se expone el teléfono ni la dirección en el endpoint de consulta.
- Eventos de navegación comercial sin datos personales: vista de producto, agregado al carrito, inicio de pago, consulta de producto, pedido por WhatsApp y pago verificado. Revisar la disponibilidad de eventos personalizados en el plan de Vercel Analytics utilizado. Los eventos del navegador son orientativos; el registro de pagos del servidor es la fuente de verdad.

## Configuración pendiente para cobrar online

La tienda sigue permitiendo armar el carrito y enviarlo por WhatsApp. El botón de Mercado Pago se habilita únicamente cuando tiene la configuración necesaria.

1. En Mercado Pago, habilitar notificaciones de **pagos** en Webhooks y guardar la firma secreta como `MP_WEBHOOK_SECRET` en el entorno del servidor. No pegar credenciales en el chat ni en archivos públicos.
2. En el alojamiento, definir `NEXT_PUBLIC_APP_URL` con el dominio HTTPS definitivo, `MP_ACCESS_TOKEN` y `MP_USE_SANDBOX=true` para las pruebas iniciales.
3. Para publicación, conectar una base persistente compatible con Upstash Redis REST y definir `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`. El servidor bloquea el cobro si falta persistencia en producción. No se creó ninguna cuenta o servicio pago.
4. La dirección de notificaciones es `https://TU-DOMINIO/api/mercadopago/webhook`. Se envía también en la preferencia de pago cuando el dominio usa HTTPS. El proveedor debe poder acceder a esa dirección; localhost no recibe notificaciones externas.
5. Hacer una compra con comprador y vendedor de prueba; comprobar retorno, firma, acreditación, número de compra y registro en Redis. Verificar también rechazo y pago pendiente. Recién después activar `MP_USE_SANDBOX=false` con credenciales productivas.

En desarrollo se guardan archivos en `.data/orders` (ignorada por Git). Eso permite probar el registro local y no reemplaza una base persistente para publicar. En Redis, las órdenes se guardan bajo `hg:order:HG-…` y los pagos bajo `hg:payments:HG-…`. Proteger el acceso a la base y sus copias de seguridad; contiene datos de entrega. No hay todavía panel de administración ni notificaciones al vendedor.

Los envíos al resto del país se confirman por WhatsApp antes de pagar. No se cobra un total con flete desconocido.

## Información comercial por completar

No se inventaron reseñas, fotos de taller, dirección, horarios ni política de cambios. Agregar esos datos cuando el negocio los confirme. Confirmar medidas de la silla abierta y plegada antes de reemplazar “consultar”.

## Validación

`npm test`, `npm run typecheck` y `npm run build`.

Los tests usan pagos simulados y almacenamiento de prueba: no envían cobros a Mercado Pago.

Referencias: [Webhooks de Mercado Pago](https://www.mercadopago.com.ar/developers/es/docs/wallet-connect/notifications), [Redis REST de Upstash](https://upstash.com/docs/redis/features/restapi).
