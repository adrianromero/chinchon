# Arquitectura de Chinchón

[Índice de documentación](README.md#índice-de-documentación) · [Reglas](reglas.md) · [Pantallas](diseno/pantallas.md) · [Revisión de la iteración 2](verificacion/iteracion-2.md)

## Base de partida

La iteración 2 conserva el motor y el protocolo de la primera implementación (`1ce4ab1`). Amplía la presentación con la [baraja ilustrada](diseno/baraja.md) y el [diseño adaptable](diseno/pantallas.md). El [índice de cambios por componente](iteraciones.md#qué-actualizar-en-cada-cambio) enlaza las implementaciones y sus pruebas.

## Contrato de integración

`index.tsx` monta `GameChinchon`. Los contextos de perfil y sala conservan preferencias validadas y la navegación monta un proveedor distinto según quién crea o se une. El lobby inicia la conexión y el anfitrión cierra la admisión al pulsar **Comenzar**. Las pantallas de juego se montan al inicializar el motor o al recibir una primera vista válida, respectivamente. Desmontar el proveedor cierra su sesión.

| Capa | Responsabilidad | Contrato |
| --- | --- | --- |
| Perfil y sala | Persistir nombre, avatar y código normalizado en el dispositivo | `components/gamenames/` y `commons/validation.ts` |
| Transporte | Acceder al broker por WebSocket, suscribirse a una sala, identificar a sus participantes y recuperar la conexión | `gamecomm/` |
| Adaptadores Solid | Publicar cambios de conexión, vistas y acciones como señales | `CommGameProvider`, `ComClientProvider`, `CommContextHooks.ts` |
| Motor del anfitrión | Inicializar una partida, aplicar jugadas y repartir vistas | `EngineGame` y `GameDefinition<State>` |
| Interfaz | Dibujar exclusivamente la vista recibida y despachar acciones | `useCommPlayer().playerMessage()` y `playerDispatch(action)` |

El motor recibe `init(players)`, luego `next(state, {id, conn, payload})`. La conexión la asigna el transporte. El motor debe comprobar turno, fase y legalidad de la acción. `message(state, player)` construye la proyección para ese jugador. El anfitrión también utiliza una proyección con el identificador local `master-connection`. Así, ambos roles pueden compartir el componente de mesa. La baraja pendiente y las manos ajenas deben quedarse en el motor hasta que las reglas requieran mostrarlas.

Al integrar un juego se conectan su definición y validador de acciones en `ChinchonRoomCreate.tsx`; su parser de vistas y el mismo validador en `ChinchonRoomJoin.tsx`. La interfaz recibe únicamente vistas validadas del anfitrión. Las señales existentes de sala son `DISCONNECTED`, `CONNECTING`, `CONNECTED` y `CONNECTED-READY`. Solo el evento interno `META / CONNECTED-READY` inicia el motor.

## Protocolo MQTT v1

`mqttRoom.ts` adapta MQTT.js al navegador. Abre MQTT 3.1.1 con sesión limpia, WebSocket, QoS 1, keepalive de 15 segundos y reintento cada 1,5 segundos. Cada conexión espera las confirmaciones de sus suscripciones antes de anunciarse. Se descartan publicaciones recibidas como retenidas, JSON inválido y mensajes por encima de 128 000 bytes. Los clientes publican sin retención. La pantalla **Conexión MQTT** abre desde el engranaje de la portada. **Aceptar** aplica los cambios al estado de `Config.tsx` tras validar la dirección. **Cancelar** descarta la edición. La conexión local predeterminada usa `ws://localhost:9001/mqtt` en la página HTTP de localhost. En Pages la dirección aparece vacía hasta que se configure un broker. La URL válida queda en el almacenamiento local; las credenciales se conservan en memoria durante la visita. [MQTT.js](https://github.com/mqttjs/MQTT.js) · [Listener público de Mosquitto](https://test.mosquitto.org/)

Todos los caminos comienzan con `chinchon/v1/<SALA>/`. El identificador de sala se obtiene al recortar los espacios de los extremos del código, normalizarlo a Unicode NFC, convertirlo a mayúsculas y codificarlo en UTF-8. Se calcula SHA-256 sobre esos bytes y se usan sus primeros 40 caracteres hexadecimales en mayúsculas para el segmento de sala.

| Sufijo | Publica | Recibe | Contenido |
| --- | --- | --- | --- |
| `host` | Anfitrión o candidato | Participantes de la sala | Sondeo de ocupación `claim`, disponibilidad `online`, pérdida de socket `offline` mediante el testamento MQTT y cierre `closed` |
| `from/<jugador>` | Invitado | Anfitrión suscrito a `from/+` | Petición de alta o reanudación `join`, comando `action`, salida `leave` o testamento `offline` |
| `to/<jugador>` | Anfitrión | Invitado destinatario | Admisión o señal de vida `welcome`, rechazo `full` o última vista `view` |
| `to/<candidato>` | Anfitrión o candidato | Candidato concreto | Respuesta de sala ocupada `occupied` |

El perfil publicado contiene únicamente el alias (`name`) y el índice del avatar (`avatar`). El protocolo también transmite el identificador derivado del código de sala en los topics, UUID de sesión y sondeo, revisiones y secuencias, jugadas y las vistas definidas en [el modelo de la mesa](../src/components/games/chinchon/model.ts). Esas vistas contienen cada mano de invitado en su mensaje destinado a ese jugador y las manos completas al cerrar la ronda. El orden del mazo pendiente queda en el motor del anfitrión.

El usuario y la contraseña MQTT, si se configuran, solo se envían en el paquete de conexión al broker. El broker también puede conocer la IP de origen. Un broker con suscripciones abiertas permite observar los mensajes de la partida en tiempo real. [MQTT 3.1.1, paquete CONNECT](https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html) · [Aviso del broker público de Mosquitto](https://test.mosquitto.org/)

La instancia del anfitrión genera un UUID (`epoch`). Al crear una sala sondea el topic durante 1,1 segundos. Un anfitrión presente contesta que está ocupada. Al recuperar el socket, el anfitrión vuelve a sondear antes de aceptar jugadas. Si otro grupo ocupa ya ese código, el que regresa cierra su partida anterior. Cada sondeo usa un identificador nuevo para descartar respuestas antiguas. Dos candidatos simultáneos dan preferencia al menor UUID. Es una coordinación entre clientes para juego casual; un broker MQTT compartido carece de una operación atómica para reservar un código durante una partición de red. El invitado genera otro UUID, se suscribe a su respuesta y solicita plaza. El anfitrión admite un máximo de cinco jugadores, incluido él, y exige al menos dos para comenzar. A partir del primer reparto solo readmite a jugadores conocidos durante esa sesión.

La primera respuesta válida vincula al invitado con el `epoch` de la sala. Cada acción incluye la revisión de vista recibida y una secuencia creciente del emisor. El anfitrión descarta las secuencias ya procesadas y reenvía la vista vigente si llega una jugada obsoleta. La propia jugada incluye además la revisión del **estado del juego**, que el motor vuelve a comprobar antes de aplicar la transición. La revisión de vista pertenece al transporte y empieza en uno para la primera proyección entregada a cada invitado. Si el motor devuelve el mismo objeto para una acción rechazada, el adaptador conserva la revisión actual. Una vista solo contiene la mano de su destinatario más el estado público. Los resultados revelan las manos al liquidar la ronda. El protocolo ofrece separación funcional de partidas. En un broker abierto cualquier participante con permiso de suscripción al árbol podría leer otras manos, y los permisos de escritura permiten suplantar mensajes. El grupo que necesite restringir el acceso debe usar credenciales y ACL adecuadas en su broker.

### Pérdida de conexión

La conexión inicial tiene 20 segundos de plazo. Tras la admisión el invitado envía su presencia cada cinco segundos y comprueba la respuesta. Si pierde la red conserva su UUID y su última vista mientras intenta reconectar. El anfitrión guarda el estado y la última proyección por destinatario en memoria. Tras recuperar las suscripciones, el invitado solicita la revisión actual y la partida continúa desde el mismo reparto. El testamento, el aviso de regreso y la confirmación de presencias cubren la pérdida temporal del socket y el reinicio del broker. El plazo de recuperación en juego es de 60 segundos. `networkNotice()` expone el aviso reactivo para la interfaz.

Salir desde el vestíbulo libera el asiento. Salir explícitamente durante una partida la termina para todos; caducar el plazo de un jugador también finaliza la sesión. Recargar o cerrar definitivamente la pestaña del anfitrión pierde su motor y su memoria. Recargar la de un invitado crea otra identidad. La reconexión automática requiere mantener la página abierta. El modelo carece de servidor de partidas, almacenamiento de manos o relevo del anfitrión.

## Motor, mesa y recursos

- `src/components/games/chinchon/model.ts` define las cartas por palo e índice impreso, acciones, fases y proyecciones. `protocol.ts` valida acciones y vistas que llegan de la red. `hands.ts` enumera las combinaciones legales y busca conjuntos disjuntos para minimizar los puntos sueltos. Véase el [reglamento de esta variante](reglas.md).
- `engine.ts` mantiene los asientos, manos, mazo, pila de descartes, turno, revisión, puntuaciones y resultado. Inicializa una baraja de 40 cartas y alterna `draw → discard`. Al terminar pasa a `roundEnd` o `finished`; el anfitrión puede iniciar la siguiente ronda desde `roundEnd`. Las transiciones revisan emisor, fase, revisión, carta y condición de cierre antes de publicar el nuevo estado.
- `ChinchonTable.tsx` compone marcadores, mazo, descarte, mano, acciones y resultados a partir de `TableView`. La selección de una carta pertenece al dispositivo; el robo o el descarte se confirma mediante la respuesta del motor. `src/components/cards/PlayingCard.tsx` y su CSS dibujan las cartas y el reverso, combinando índices, palos y los animales de la identidad visual. La mesa adapta distribución y tamaño a móvil, tableta y escritorio.
- La [guía de jugadores](../public/guia.html) reside en `public/` y se publica como `guia.html` en la raíz del sitio con el resto de los recursos estáticos. Vite compila código y estilos para una base configurable con `PAGES_BASE`. El workflow `.github/workflows/pages.yml` usa la subruta comunicada por GitHub Pages y publica `dist/`. El manifiesto declara alcance e inicio relativos. Workbox precarga la aplicación y sus recursos. Con la PWA instalada sigue siendo necesaria una conexión al broker para que dispositivos distintos compartan una partida.
- `updates.ts` comprueba si hay una versión nueva al volver a primer plano y periódicamente. Si cambia el service worker durante una partida, pospone la recarga de la interfaz hasta regresar a la pantalla de inicio, conservando el estado de la sesión en curso.

## Verificación y mantenimiento

`npm run check` ejecuta las pruebas, el compilador de tipos y el build estático. `tests/connections.test.tsx` comprueba separación de salas, aforo, colisión de código, expiración inicial, duplicados, revisiones antiguas, validación de vistas y reanudación de un invitado. `tests/chinchon.test.ts` comprueba el motor con posiciones controladas. Las pruebas de formularios, preferencias, lista de jugadores y precaché ejercitan las capas periféricas.

Para comprobar dos partidas simultáneas con el broker local en funcionamiento:

```sh
CHINCHON_TEST_BROKER=ws://localhost:9001/mqtt npm test -- tests/mqtt-broker.test.tsx
```

La prueba abre cuatro conexiones MQTT reales con códigos aleatorios, entrega una vista distinta en cada sala y comprueba que una acción de la primera solo llega a su anfitrión. Luego fuerza la caída del socket de uno de los invitados, cambia su vista mientras está desconectado y verifica que vuelve con el mismo asiento y la nueva vista. La otra sala sigue activa. La suite ordinaria puede ejecutarse sin acceso a red y omite esta prueba hasta que se indique el broker.
