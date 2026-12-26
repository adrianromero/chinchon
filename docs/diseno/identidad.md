# Recursos de identidad de Chinchón y más

[Índice de documentación](../README.md#índice-de-documentación) · [Originales de diseño](README.md) · [Baraja](baraja.md)

El nombre largo es **Chinchón y más**. El nombre corto de instalación y la etiqueta del icono de iOS son **Chinchón**. La portada, el perfil, la conexión MQTT, la sala y la guía superponen la [firma de rotulador redondo](../../public/images/logos/y-mas.svg) al rótulo original. La [composición compartida](../../public/marca.css) reserva espacio debajo del rótulo y aumenta la firma en las barras. Solo la imagen base lleva el nombre accesible completo.

El título de portada se ilustró a partir del rótulo de la versión anterior. El original de los iconos actuales reutiliza la adaptación del as de oros. [Procedencia de la baraja histórica](../biblioteca-nacional/README.md).

- El [título de portada](../../public/images/logos/chinchon-title.webp) es un WebP transparente de 1172 × 342 píxeles.
- `assets/design/chinchon-icon.png` contiene la ilustración del as de oros en un lienzo cuadrado transparente.
- `npm run generate-pwa-assets` lee ese PNG y genera el favicon y los iconos de instalación en `public/`.
- En el icono de inicio de iOS, el as ocupa aproximadamente el 93 % de la altura para aprovechar el espacio y dejar un pequeño margen junto al borde.
- La barra de la mesa muestra el logo de Chinchón, [Cinquillo](../../public/images/logos/cinquillo-clasico.webp), [Los Seises](../../public/images/logos/los-seises-clasico.webp) o [Última](../../public/images/logos/ultima-clasico.webp), según el juego, a la misma altura.
- En las mesas de Chinchón y Última, el logo y el texto a su derecha forman el nombre del juego en el encabezado.
