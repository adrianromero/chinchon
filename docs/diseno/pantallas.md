# Pantallas de referencia

[Índice de documentación](../README.md#índice-de-documentación) · [Arquitectura](../arquitectura.md) · [Baraja](baraja.md) · [Revisión de pantallas](../verificacion/iteracion-2.md#pantallas-y-jugabilidad)

Las medidas son **ancho × alto del área disponible para la página, en píxeles CSS**. Los puntos de prueba incluyen los anchos de 320, 375, 768, 1024 y 1440 de Chrome DevTools. Se escogen varias alturas para cubrir tanto la PWA a pantalla completa como una ventana con barras del navegador. La distribución se adapta entre estas medidas y los tamaños cambian por tramos. [Modo de dispositivo de Chrome](https://developer.chrome.com/docs/devtools/device-mode)

| Entorno | Ventanas de prueba | Uso |
| --- | --- | --- |
| Móvil | 360 × 640, 375 × 667, 390 × 844 | Jugar en vertical, con siete u ocho cartas y acciones táctiles. |
| Móvil apaisado | 844 × 390 | Aprovechar las columnas para compartir el espacio entre tapete y mano. |
| Tableta | 768 × 1024 y 1024 × 768 | Conservar legibilidad y uso táctil en ambas orientaciones. |
| Escritorio | 1280 × 720, 1366 × 768, 1440 × 900 y 1920 × 1080 | Mantener la portada y los controles de turno en una sola vista, también en portátil. |

## Tramos de diseño

| Ancho disponible | Fuente base de la aplicación | Composición |
| --- | --- | --- |
| Menos de 621 px | 100 % | Portada en una columna y mano de hasta cuatro cartas por fila. |
| De 621 a menos de 1024 px | 106,25 % | Portada en dos columnas y mano de hasta ocho cartas por fila. |
| Desde 1024 px | 112,5 % | Misma estructura con más espacio entre elementos. |

Todas las pantallas, la guía y la galería usan los mismos umbrales de ancho. A **700 px de alto o menos**, la aplicación reduce los espacios verticales y reorganiza las salas y la mesa cuando dispone de al menos 621 px de ancho. Los tamaños de letra se mantienen dentro de cada tramo de ancho.

## Criterios de ajuste

- La portada, el perfil, las salas y el turno de juego deben caber en las ventanas de referencia. El ancho y el alto determinan la composición.
- La prueba de mesa incluye cinco jugadores, una mano de ocho cartas y las acciones para descartar o cerrar. Las cartas se pueden tocar sin solaparse y se conservan la selección y el foco de teclado.
- El recuento debe permitir inspeccionar los cinco resultados conservando accesible el avance de ronda. La guía mantiene el desplazamiento vertical de lectura.
- Se comprueba también un ancho de 320 píxeles CSS. El zoom, el teclado virtual y los nombres largos pueden necesitar desplazamiento vertical. En estas condiciones se conserva el acceso a todo el contenido y se evita el desplazamiento horizontal de la página. [Reflujo del contenido, W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

## Comprobaciones en Chrome de la iteración 2

Al partir de `1ce4ab1` la portada ocupaba 1019 px de alto en una ventana de 1366 × 768. Tras el ajuste, la portada, tanto con MQTT abierto como cerrado, ocupa los 768 px disponibles. En 360 × 640 y en 844 × 390 también cabe entera. La configuración de MQTT permite desplazar sus campos si la altura es escasa.

Se conectaron cinco clientes de Chrome al broker local y se jugó una ronda completa de 80 turnos. Las mediciones cubrieron la portada, los campos de conexión, la validación del perfil, las dos salas, el robo, el descarte de una mano de ocho cartas, el diálogo de opciones, el recuento y la guía. Se usaron ventanas emuladas en Chrome de escritorio.

| Ventana | Borde inferior de los controles durante el descarte | Altura de página al mostrar las cinco manos del recuento |
| --- | ---: | ---: |
| 360 × 640 | 579 px | 640 px |
| 390 × 844 | 691 px | 844 px |
| 844 × 390 | 297 px | 390 px |
| 768 × 1024 | 603 px | 1024 px |
| 1024 × 768 | 646 px | 768 px |
| 1280 × 720 | 650 px | 720 px |
| 1366 × 768 | 651 px | 768 px |
| 1440 × 900 | 651 px | 900 px |

El recuento permite enfocar y desplazar la lista de manos hasta la quinta. El marcador, el resumen y el control para iniciar la siguiente ronda permanecen a la vista. A 320 × 568, el turno de descarte y la configuración abierta pueden necesitar desplazamiento vertical. La guía conserva un flujo vertical de lectura en todos los tamaños.

Como comprobación adicional de altura y texto ampliado, se redujo la ventana a 320 × 320 y se dobló el tamaño de letra. Los campos MQTT, el código, el nombre, las acciones de entrada y el enlace de ayuda siguieron siendo enfocables y accionables, sin desplazamiento horizontal.
