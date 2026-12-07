# Revisión de la iteración 2

[Índice de documentación](../README.md#índice-de-documentación) · [Plan e historial](../iteraciones.md) · [Pruebas del juego inicial](partida.md)

El commit de partida común es `1ce4ab1`. Cada revisión compara el candidato completo con esa base y fija la aprobación a un commit concreto.

## Criterios

| Área | Comprobación |
| --- | --- |
| Arquitectura | Mantener el contrato de `PlayingCard` y la separación entre representación, interacción y motor. Compartir la representación de la baraja entre mesa y galería. |
| Adaptación de pantallas | Medir el viewport en píxeles CSS y el documento en portada, configuración, perfil, salas y mesa. Comprobar la mano de ocho cartas, acciones visibles y acceso a los resultados y controles con contenido largo. |
| Accesibilidad | Conservar el zoom, los nombres accesibles de las cartas y los controles, el foco y el acceso al contenido en ventanas cortas. |
| Baraja | Ver las 40 caras y el reverso. Contar motivos, examinar los cuatro ases y las figuras y contrastar legibilidad de índices y palos al tamaño de mano. |
| Galería | Abrir la URL de desarrollo y examinar el artefacto de Pages y su precaché para detectar contenido de inspección incluido accidentalmente. |
| Calidad | Revisar el diff y los commits, ejecutar pruebas, comprobación de tipos, compilación y comprobaciones de formato relevantes. Devolver los hallazgos al autor y revisar su corrección antes de integrar. |

## Referencia anterior a los cambios

Chrome midió 1019 píxeles CSS de altura de documento en la portada a 1366 × 768 y 1280 × 720, con «Conexión MQTT» cerrado. A 1366 × 768, el botón de crear partida terminaba en la coordenada vertical 942 y la guía en 1000.

## Baraja y galería

**Aprobado** `64145e983da828ac6fbc21564fa2da0b5841ccbd`. La revisión abarca el commit de la galería y el del rediseño.

- La galería usa los rangos y palos del modelo y el mismo componente que el descarte, la mano y el recuento. El dibujo separa reverso, emblemas, distribución de motivos y figuras. Las doce ilustraciones se sirven desde la base del sitio y Workbox incluye las doce en su precaché.
- Se inspeccionaron las 40 caras y el reverso en Chrome. El índice y el pequeño palo ocupan la franja superior; el rey de oros conserva la corona visible. Los ases tienen un motivo central mayor, las cartas numéricas conservan el número de motivos y los caballos llevan jinete. El nombre accesible de cada carta se mantiene al cambiar de cara. Las referencias visuales y la procedencia de las figuras están en [el documento de diseño](../diseno/baraja.md).
- En la compilación con base `/chinchon/` se comprobó la ausencia del HTML, CSS y módulo de galería en el artefacto y la precaché. La página completa se abrió en Vite con viewports de 390 y 1280 píxeles de ancho.
- Pasaron las 66 pruebas con el broker habilitado, la comprobación de TypeScript, la compilación de Pages y Prettier para el código revisado.

## Pantallas y jugabilidad

**Aprobado** `c69b57d603b50634f9baf4433cd5ed909b4694fc`. Los criterios se definieron en `35da131`, antes de ajustar la presentación. El candidato conserva el motor y el protocolo. Los cambios estructurales se limitan a organizar contenido, controles y regiones desplazables.

- Con el candidato `828db26` se midieron la portada, la configuración MQTT abierta, el perfil válido e inválido, ambos vestíbulos, la mesa con ocho cartas, las opciones y el recuento. Se probaron 1366 × 768, 1280 × 720, 1024 × 768, 768 × 1024, 390 × 844, 360 × 640, 844 × 390 y 320 × 460. En los siete primeros tamaños cada pantalla cupo en el viewport. A 320 × 460 el contenido adicional siguió accesible con desplazamiento vertical.
- En Chrome se conectaron cinco clientes al broker local. Cuatro perfiles tenían nombres largos. Se verificaron por coordenadas los controles de una ronda de 80 turnos con ventanas de 360 × 640 y 844 × 390, el paso al recuento y el inicio de la ronda siguiente. La lista de manos tiene nombre accesible y admite foco de teclado. Los detalles del recuento y los campos del broker pueden desplazarse dentro de su región.
- Durante la revisión se devolvieron al autor dos avisos de formato en `ChinchonPresentation.css` e `index.css`. El commit `329477c` los corrigió y permite que los botones de la barra ocupen varias líneas al ampliar el texto. También ajustó la altura mínima de la lista de recuento. Se revisó el diff y se contrastó con [las mediciones del autor](../diseno/pantallas.md).
- En el SHA definitivo pasaron Prettier para los archivos de código modificados, `git diff --check`, las 64 pruebas con broker, TypeScript y la compilación bajo `/chinchon/`.

## Alcance de la revisión

Cada candidato se comprobó por separado, con Chrome de escritorio, ventanas de prueba y el broker local. Las comprobaciones cubren la interacción por coordenadas y las mediciones en píxeles CSS. La prueba en teléfonos físicos, otros navegadores y la publicación remota quedan fuera de esta revisión.
