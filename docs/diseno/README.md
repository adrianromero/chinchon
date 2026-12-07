# Originales de diseño

[Índice de documentación](../README.md#índice-de-documentación) · [Identidad visual](identidad.md) · [Ilustraciones de la baraja](baraja.md)

Los archivos fuente se conservan en `assets/design/`. Aquí se documentan su procedencia y los pasos para generar los recursos que usa el juego.

- [chinchon-icon.png](../../assets/design/chinchon-icon.png) es el original del favicon y de los iconos de instalación. Contiene la [ilustración del as de oros](../../public/images/cartas/oros-1.webp) sobre un lienzo cuadrado transparente.
- [Identidad visual](identidad.md) recoge el origen del logo y el icono.
- [Baraja](baraja.md) recoge las referencias, el diseño de los palos y las doce figuras.

El [generador de iconos](../../scripts/generate-pwa-assets.mjs) lee ese PNG y escribe las variantes en `public/`. Para comprobarlas en una carpeta temporal, ejecuta `npm run generate-pwa-assets -- /tmp/chinchon-iconos`.
