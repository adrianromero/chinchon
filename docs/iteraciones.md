# Cómo continuar el proyecto

[Índice de documentación](README.md#índice-de-documentación) · [Arquitectura actual](arquitectura.md) · [Reglamento](reglas.md)

## Punto de partida

Todo desarrollo nuevo o nueva iteración parte del commit actual de la rama activa en el directorio principal del proyecto, el primer directorio que lista `git worktree list`. Comprueba allí la rama activa y su commit antes de empezar. Si trabajas en un worktree separado, créalo a partir de ese mismo commit.

## Qué actualizar en cada cambio

| Área | Código que conviene leer primero | Documento y prueba que deben acompañar al cambio |
| --- | --- | --- |
| Reparto, cierre y puntuación | [Estado y acciones](../src/components/games/chinchon/model.ts), [motor](../src/components/games/chinchon/engine.ts) y [combinaciones](../src/components/games/chinchon/hands.ts) | Actualiza [reglas y ejemplos](reglas.md) y [guía pública](../public/guia.html). Comprueba [manos y turnos](../tests/chinchon.test.ts). |
| Visibilidad de cartas y mensajes | [Adaptador del motor](../src/components/games/EngineGame.tsx) y [validadores](../src/components/games/chinchon/protocol.ts) | Contrasta las vistas de anfitrión e invitado con el [contrato](arquitectura.md#contrato-de-integración) y las [pruebas de protocolo](../tests/protocol.test.ts). |
| Salas, broker y reconexión | [Configuración](../src/Config.tsx), [transporte](../src/gamecomm/mqttRoom.ts), [anfitrión](../src/gamecomm/CommGameProvider.tsx) e [invitado](../src/gamecomm/ComClientProvider.tsx) | Actualiza el [protocolo MQTT](arquitectura.md#protocolo-mqtt-v1). Prueba [fallos simulados](../tests/connections.test.tsx) y [dos salas reales](../tests/mqtt-broker.test.tsx). |
| Perfil, portada y mesa | [Navegación](../src/GameChinchon.tsx), [portada](../src/ChinchonPresentation.tsx), [perfil](../src/ChinchonAccount.tsx) y [mesa](../src/components/games/ChinchonTable.tsx) | Repite la [matriz de pantallas](diseno/pantallas.md) y comprueba [formularios](../tests/forms.test.tsx), [preferencias](../tests/preferences.test.tsx), [validación](../tests/validation.test.ts) y [jugadores](../tests/players.test.tsx). |
| Cartas | [Componente compartido](../src/components/cards/PlayingCard.tsx), [distribución de motivos](../src/components/cards/pipLayout.ts) y [historia de la baraja](../stories/Baraja.stories.tsx) | Documenta [referencias y procedencia](diseno/baraja.md). Revisa las 49 piezas en la galería y comprueba la legibilidad en la mano de ocho cartas. Ejecuta las [pruebas de cartas](../tests/cards.test.tsx). |
| PWA y despliegue | [Configuración Vite](../vite.config.ts), [actualizaciones](../src/updates.ts) y [licencias](../scripts/copy-licenses.mjs) | Revisa [publicación](README.md#publicación-en-github-pages), [precaché](../tests/precache.test.ts) y [pruebas de instalación](verificacion/partida.md). Comprueba que la galería queda fuera de `dist/`. |

## Cómo cerrar una iteración

1. Registra el commit de partida, el comportamiento esperado y un caso reproducible. Por ejemplo, para una incidencia de pantalla anota la resolución, el número de jugadores y la fase del turno.
2. Si intervienen varios agentes, reparte los archivos por área y acuerda los contratos compartidos. Usa un worktree por agente a partir del mismo commit de partida y organiza el trabajo en commits que puedan revisarse por separado.
3. Ejecuta `npm run check`. Para incluir la prueba con el broker local y compilar en la subruta de Pages, usa el comando siguiente desde la raíz.

   ```sh
   CHINCHON_TEST_BROKER=ws://localhost:9001/mqtt PAGES_BASE=/chinchon/ npm run check
   ```

4. Pide la revisión independiente de cada candidato. Devuelve los hallazgos al autor y registra el SHA aprobado tras las correcciones. Repite las pruebas que crucen varias áreas una vez integrados los cambios.
5. Actualiza las referencias vigentes y añade al [índice](README.md#evidencias-de-verificación) el informe de la nueva iteración. Conserva los resultados anteriores con su versión. Indica qué se comprobó, en qué entorno y qué quedó pendiente.

## Iteración 2

Desde `1ce4ab1` se integraron la baraja en `086daeb`, las pantallas en `930c4f8` y el informe en `c4437ea`. La [revisión independiente](verificacion/iteracion-2.md) recoge los candidatos aprobados. En la integración pasaron las 66 pruebas con el broker activo y la compilación de Pages. La portada y el turno con cinco jugadores y ocho cartas cupieron en los diez tamaños de referencia de Chrome. Quedan por contrastar teléfonos físicos, otros navegadores y la publicación remota.

## Primera implementación

La primera implementación partió del prototipo en `3856ef1`. El objetivo es que un grupo pueda abrir una misma URL en varios móviles y terminar una partida usando un broker de su elección.

| Etapa | Responsable | Entrega y comprobación |
| --- | --- | --- |
| Arquitectura inicial | Agente de arquitectura | Inventario de pantallas, proveedores, persistencia y flujo de mensajes en [arquitectura](arquitectura.md). Acordar la interfaz entre mesa, motor y transporte. |
| Reglamento | Agente de reglas | Investigar las variantes, elegir una jugable y comprobar ejemplos, extremos y puntuaciones en el [reglamento](reglas.md). |
| Baraja | Agente de diseño | Cartas con valor y palo legibles, reverso e ilustraciones de animales. Comprobar tamaños de mano y mesa. |
| Transporte | Agente de arquitectura | Sustituir PeerJS, configurar broker y credenciales, aislar partidas y probar unión, desconexión y recuperación. Actualizar el documento de arquitectura. |
| Partida | Integración y agente de diseño | Implementar y probar el motor a partir del reglamento. Conectar las acciones y vistas privadas a la mesa. Revisar la concordancia con el agente de reglas. |
| Publicación y ayuda | Integración | Guía para jugadores, recursos relativos al sitio y workflow de Pages. Comprobar la PWA de producción bajo una subruta. |
| Aceptación | Integración | Ejercitar turnos y fin de partida con varios clientes reales y el broker local. Revisar las pantallas a dimensiones de móvil, tableta y escritorio, ejecutar la suite e integrar los cambios. |
