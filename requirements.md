# Requisitos del proyecto Mochilas NBS

## Tienda pública

- La tienda debe ser simple, clara, profesional y responsive.
- Debe conservar las fotografías reales de los productos y adaptarlas sin deformarlas.
- El catálogo debe permitir búsqueda, categorías, ordenamiento, fichas individuales, carrito y pedido por WhatsApp.
- La interfaz infantil debe conservar su paleta e imagen NBS Collection al seleccionar `Infantil` y volver al diseño normal al salir.
- Las actualizaciones publicadas deben estar disponibles para visitantes con el enlace anterior y para instalaciones PWA mediante invalidación de caché.

## Productos y precios

- Cada producto puede configurarse individualmente para venderse por unidad, por 3 unidades, por media docena, por docena o por una cantidad personalizada.
- El precio guardado en el producto corresponde al paquete o cantidad seleccionada, no se debe presentar engañosamente como precio unitario.
- Los productos antiguos sin modalidad explícita se normalizan como venta por unidad.
- La modalidad debe mostrarse en la tarjeta, ficha, carrito y texto del pedido de WhatsApp.
- La cantidad elegida en el carrito representa paquetes o ventas de la modalidad configurada.

## Panel administrativo

- El panel requiere autenticación y debe permitir añadir, editar y eliminar productos y categorías.
- Cada producto debe permitir editar nombre, categoría, descripción, precio, modalidad de venta, colores, disponibilidad y hasta 10 fotografías, con compresión automática de imágenes.
- La configuración debe permitir editar portada, datos de contacto, WhatsApp y administradores autorizados.
- El panel debe permitir generar el catálogo PDF desde los productos existentes.

## Persistencia y calidad

- Los datos del catálogo y la configuración se sincronizan mediante el snapshot remoto existente.
- No se deben inventar precios, WhatsApp ni características no confirmadas.
- Las rutas públicas deben mantenerse declaradas en `public/manus-routes.json`.
- Antes de entregar cambios se deben ejecutar comprobaciones TypeScript, build y `git diff --check`, además de una revisión visual o funcional de los flujos afectados.
