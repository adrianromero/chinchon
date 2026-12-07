# Verificación de la primera implementación

[Índice de documentación](../README.md#índice-de-documentación) · [Verificación posterior de la iteración 2](iteracion-2.md)

Las cifras de esta página corresponden a la primera implementación. La [galería actual](../diseno/baraja.md) muestra las ilustraciones posteriores.

Las comprobaciones de aceptación se realizaron el 5 de diciembre de 2026 con Chrome 157, la aplicación servida desde localhost y el broker WebSocket en `ws://localhost:9001/mqtt`.

| Área | Comprobación | Resultado observado |
| --- | --- | --- |
| Juego completo | Dos clientes de Chrome crearon una sala, iniciaron la partida y jugaron mediante los controles de la mesa. | En una ejecución de producción se jugaron seis rondas y 76 turnos. Ambos clientes mostraron al mismo ganador y el desglose de cartas y puntos. |
| Interacción táctil | Se enviaron pulsaciones táctiles por coordenadas con un viewport móvil. | Se pudo robar del descarte, seleccionar otra carta y descartarla. La carta recién tomada quedó bloqueada y el turno pasó al invitado. |
| Interfaz adaptable | Se inspeccionaron los tres tamaños, las manos de ocho cartas y el recuento al cierre. | En móvil se puede repartir la mano en dos filas. En pantallas más anchas caben los detalles de los palos y las figuras. |
| MQTT | Dos salas con códigos distintos y cuatro clientes reales compartieron el broker. Se interrumpió la conexión de un invitado. | La jugada sólo llegó a la sala correspondiente. El invitado recuperó su asiento y su vista actualizada mientras la otra sala siguió operativa. |
| PWA | Se sirvió la compilación en `/chinchon/`, se instaló en un perfil temporal de Chrome, se lanzó como aplicación y se retiró al terminar. | Chrome aceptó la instalación. El service worker controló la subruta. La portada y la guía respondieron en la comprobación sin red. |
| Nueva versión | Se sirvió una segunda compilación bajo la misma URL mientras la portada estaba abierta. | El navegador activó el nuevo service worker y recargó la portada automáticamente. |
| Motor y reglas | Se compararon 10.000 manos con un modelo independiente, y se simularon partidas con dos, tres, cuatro y cinco jugadores. | Coincidencia en puntuaciones y cierres. Las 64 partidas de referencia terminaron y conservaron las 40 cartas. [Resultados y casos de prueba](../reglas.md) |

La ejecución final con el broker habilitado pasó las 64 pruebas de los nueve archivos, la comprobación de TypeScript y la compilación para Pages. Workbox incluyó 60 entradas en la precaché (3,83 MiB).

## Repetir las comprobaciones

Para ejecutar la suite con el broker real y compilar para la subruta:

```sh
CHINCHON_TEST_BROKER=ws://localhost:9001/mqtt PAGES_BASE=/chinchon/ npm run check
PAGES_BASE=/chinchon/ npm run serve
```

Para repetir la partida, abre la URL que muestra Vite con `?host` y `?guest` en dos ventanas y sigue la [guía del juego](../../public/guia.html). La instalación se comprobó en Chrome de escritorio y el diseño móvil con emulación de viewport y eventos táctiles. La publicación remota y la validación en teléfonos físicos quedan para el despliegue.
