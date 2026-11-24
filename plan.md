# Plan de implementación — Mochilas NBS

## Implementación

Construiré una tienda React responsive dentro del starter React/Express/tRPC/Drizzle. La primera entrega prioriza una experiencia pública completa y navegable: portada editorial, catálogo filtrable, fichas de producto, carrito lateral y preparación de pedido por WhatsApp usando un número configurable. Los datos iniciales serán claramente demostrativos cuando no exista precio o contacto confirmado; no se inventarán datos comerciales.

La base de datos queda preparada para que productos, categorías y configuración se puedan persistir y administrar en una siguiente iteración. El esquema mantendrá usuarios administrativos y añadirá entidades de catálogo/configuración cuando se conecte el panel privado. Las fotos reales proporcionadas se almacenarán en `client/public/products` para que sean visibles en Preview y puedan reemplazarse fácilmente.

### Estructura principal

- `client/src/pages/Home.tsx`: portada, colecciones, destacados y catálogo.
- `client/src/pages/Product.tsx`: ficha individual con galería, cantidad y recomendaciones.
- `client/src/components/store/*`: cabecera, producto, carrito y bloques editoriales.
- `client/src/lib/store.ts`: catálogo demostrativo, categorías, configuración y helpers del carrito.
- `client/src/index.css`: sistema visual NBS.
- `drizzle/schema.ts`, `server/db.ts`, `server/routers.ts`: base para persistencia y operaciones de catálogo.
- `public/manus-routes.json`: rutas públicas y administrativas declaradas.

## Diseño

### Dirección visual
Editorial de catálogo comercial contemporáneo: grandes titulares, fotografías de producto protagonistas y una navegación compacta inspirada en la claridad de los catálogos digitales, reinterpretada para NBS.

### Principios
1. El producto ocupa el primer plano; el texto acompaña y no compite.
2. Cada colección tiene una atmósfera propia sin romper la coherencia NBS.
3. La portada alterna bloques de campaña, bandas de categorías y composiciones asimétricas en lugar de repetir tarjetas.
4. El móvil conserva la jerarquía editorial con botones cómodos y desplazamiento horizontal.

### Color
Turquesa NBS como color propietario y señal de acción; blanco cálido para dar sensación de catálogo premium; negro carbón para contraste; lavanda y coral solo aparecen como acentos de NBS Collection infantil.

### Tipografía
`Arial`/system sans para lectura y una escala de titulares amplia, pesada y condensada mediante `letter-spacing` negativo. El objetivo es que frases cortas como “LISTOS PARA CADA AVENTURA” funcionen como piezas gráficas.

### Firma visual
- Banda turquesa con etiqueta vertical “NBS / COLLECTION”.
- Marcos fotográficos amplios con esquinas suavemente redondeadas.
- Chips de categoría con contorno, números de colección y flechas de navegación.

### Interacción
Las acciones importantes muestran feedback inmediato: contador de carrito, drawer lateral, toast y estado de pedido. Las animaciones se limitan a entradas suaves, hover con leve desplazamiento y transiciones de color.

### Voz de marca
Directa, optimista y práctica. Ejemplos: “TU PRÓXIMA MOCHILA ESTÁ AQUÍ.” y “DISEÑADAS PARA ACOMPAÑAR CADA DÍA.”

### Esencia
Mochilas y accesorios para acompañar la escuela, la aventura y el estilo diario. Personalidad: confiable, activa, cercana.
