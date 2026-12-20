# Requisitos del proyecto Mochilas NBS

## Tienda pública

- La tienda debe ser simple, clara, profesional y responsive.
- Debe conservar las fotografías reales de los productos y adaptarlas sin deformarlas.
- El catálogo debe permitir búsqueda, categorías, ordenamiento, fichas individuales, carrito y pedido por WhatsApp.
- La interfaz infantil debe conservar su paleta e imagen NBS Collection al seleccionar `Infantil` y volver al diseño normal al salir.
- Las actualizaciones publicadas deben estar disponibles para visitantes con el enlace anterior y para instalaciones PWA mediante invalidación de caché.

## Productos y precios

- Cada producto puede tener uno o varios métodos de venta: por unidad, por mayor, por set y por pack.
- Los métodos por mayor deben mostrar entre paréntesis la cantidad de unidades marcada; los métodos por pack deben mostrar entre paréntesis la cantidad de sets marcada. Por unidad y por set no muestran cantidad entre paréntesis.
- El panel debe permitir añadir, editar y eliminar métodos de venta por producto, con su tipo, cantidad cuando corresponda y precio independiente.
- En la ficha pública el cliente debe elegir uno de los métodos disponibles antes de agregar el producto al carrito.
- El precio mostrado corresponde al método seleccionado, no se debe presentar engañosamente como precio unitario.
- Los productos antiguos sin métodos explícitos se normalizan como venta por unidad.
- La modalidad y el precio elegido deben conservarse en la tarjeta, ficha, carrito y texto del pedido de WhatsApp.
- La cantidad elegida en el carrito representa paquetes o ventas del método seleccionado.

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
