# Arquitectura de Chinchón

[Índice de documentación](README.md#índice-de-documentación) · [Reglas](reglas.md) · [Pantallas](diseno/pantallas.md)

## Contrato de integración

`index.tsx` monta `GameChinchon`. Los contextos de perfil y sala conservan preferencias validadas y la navegación monta un proveedor distinto según quién crea o se une. El lobby inicia la conexión y el anfitrión cierra la admisión al pulsar **Comenzar**. Las pantallas de juego se montan al inicializar el motor o al recibir una primera vista válida, respectivamente. Desmontar el proveedor cierra su sesión.

El selector de perfil ofrece 30 avatares de Simeón Durá. Al cargar un perfil anterior se conserva el alias y, si su índice está entre 30 y 45, se guarda el índice equivalente en la colección actual restándole 30. El protocolo sigue aceptando los índices anteriores. La interfaz aplica la misma correspondencia al mostrar a los jugadores.

| Capa | Responsabilidad | Contrato |
| --- | --- | --- |
| Perfil y sala | Persistir nombre, avatar y código normalizado en el dispositivo | `components/gamenames/` y `commons/validation.ts` |
| Transporte | Acceder al broker por WebSocket, suscribirse a una sala, identificar a sus participantes y recuperar la conexión | `gamecomm/` |
| Adaptadores Solid | Publicar cambios de conexión, vistas y acciones como señales | `CommGameProvider`, `ComClientProvider`, `CommContextHooks.ts` |
| Motor del anfitrión | Inicializar una partida, aplicar jugadas y repartir vistas | `EngineGame` y `GameDefinition<State>` |
| Interfaz | Dibujar exclusivamente la vista recibida y despachar acciones | `useCommPlayer().playerMessage()` y `playerDispatch(action)` |

El motor recibe `init(players)`, luego `next(state, {id, conn, payload})`. La conexión la asigna el transporte. El motor debe comprobar turno, fase y legalidad de la acción. `message(state, player)` construye la proyección para ese jugador. El anfitrión también utiliza una proyección con el identificador local `master-connection`. Así, ambos roles pueden compartir el componente de mesa. La baraja pendiente y las manos ajenas deben quedarse en el motor hasta que las reglas requieran mostrarlas.

El catálogo `components/games/gameCatalog.tsx` enlaza cada juego con su motor, aforo, validador de acciones, parser y componente de mesa. El anfitrión selecciona el juego antes de repartir. Admisión e inicio usan el aforo seleccionado. El invitado identifica el juego por el campo `kind` de la primera vista válida, incluido al reanudar el socket. Solo el evento interno `META / CONNECTED-READY` inicia el motor.

`GameContainer`, `TableRoster`, `TableFelt` y la baraja española se comparten entre mesas. `TableFelt` dibuja el marco y el aviso de turno. Cada juego aporta el contenido del tapete, las acciones y el resultado a partir de su vista. Chinchón Clásico, Chinchón Rápido y Chinchón 48 Cartas comparten motor y admiten de dos a cinco jugadores. Cinquillo admite exactamente cuatro, reparte diez cartas a cada uno y proyecta solo su mano, las cartas que puede jugar, las series públicas y el número de cartas restantes por asiento. Su motor valida apertura, prolongación, pase y fin por mano vacía. Los Seises reutiliza el motor y la mesa de Cinquillo. Admite cuatro o cinco jugadores y abre las series con el seis. En el turno que sigue a la apertura, se debe prolongar oros si es posible. El parser calcula el tamaño de mano a partir del juego y del número de jugadores. Solo el anfitrión puede repartir de nuevo.

`createTableMotion` coordina los recorridos de cartas, el reajuste y el reparto de las tres mesas. Cada juego describe la transición entre vistas confirmadas consecutivas. Chinchón usa las fases y las pilas. Cinquillo y Los Seises usan la carta que se añade a una serie pública y el jugador del turno anterior. El controlador mide el origen antes de actualizar la vista y el destino después de actualizarla. El vuelo usa solo los datos disponibles para ese jugador. Una vista recibida durante la reconexión o tras un salto de revisión se muestra directamente. Con movimiento reducido, el resultado y las cartas aparecen sin esperar al vuelo.

## Protocolo MQTT v2

`mqttRoom.ts` adapta MQTT.js al navegador. Abre MQTT 3.1.1 con sesión limpia, WebSocket, QoS 1, keepalive de 15 segundos y reintento cada 1,5 segundos. Cada conexión espera las confirmaciones de sus suscripciones antes de anunciarse. Se descartan las publicaciones retenidas, las tramas que no se autentican y el JSON inválido. El texto descifrado tiene un límite de 128 000 bytes. Los clientes publican sin retención. La pantalla **Conexión MQTT** abre desde el engranaje de la portada. **Aceptar** aplica los cambios al estado de `Config.tsx` tras validar la dirección. **Cancelar** descarta la edición. La conexión local predeterminada usa `ws://localhost:9001/mqtt` en la página HTTP de localhost. En Pages la dirección aparece vacía hasta que se configure un broker. La URL válida queda en el almacenamiento local; las credenciales se conservan en memoria durante la visita. [MQTT.js](https://github.com/mqttjs/MQTT.js) · [Listener público de Mosquitto](https://test.mosquitto.org/)

El código de sala admite ocho caracteres Unicode o más, incluidos números, símbolos y espacios. Se cuentan grafemas y se normaliza a Unicode NFC. Se conservan las mayúsculas, las minúsculas y los espacios de los extremos. La portada propone ocho letras aleatorias generadas con `crypto.getRandomValues` y permite sustituirlas por un código elegido por el anfitrión. La aplicación conserva un código anterior si cumple el formato. Todos los jugadores deben usar la misma versión de la aplicación.

Todos los topics empiezan por `chinchon/v2/<SALA>/`. Se aplica scrypt al código normalizado en UTF-8, con la sal fija UTF-8 `chinchon/v2` y parámetros `N=32768, r=8, p=1`. Los 32 bytes resultantes alimentan HKDF-SHA-256 con la misma sal y dos etiquetas UTF-8 distintas. Con `topic` se derivan los 20 bytes del identificador público, que se escribe en hexadecimal mayúsculo. Con `payload` se derivan los 32 bytes de la clave XChaCha20-Poly1305.

Cada publicación, incluido el testamento MQTT, contiene en hexadecimal un nonce aleatorio de 24 bytes seguido del JSON UTF-8 cifrado y una etiqueta de autenticación de 16 bytes. El topic completo, codificado en UTF-8, se autentica como dato asociado. Así, copiar una publicación a otro topic invalida su etiqueta. La trama admite hasta 256 080 caracteres hexadecimales.

| Sufijo | Publica | Recibe | Contenido |
| --- | --- | --- | --- |
| `host` | Anfitrión o candidato | Participantes de la sala | Sondeo de ocupación `claim`, disponibilidad `online`, pérdida de socket `offline` mediante el testamento MQTT y cierre `closed` |
| `from/<jugador>` | Invitado | Anfitrión suscrito a `from/+` | Petición de alta o reanudación `join`, comando `action`, salida `leave` o testamento `offline` |
| `to/<jugador>` | Anfitrión | Invitado destinatario | Admisión o señal de vida `welcome`, rechazo `full` o última vista `view` |
| `to/<candidato>` | Anfitrión o candidato | Candidato concreto | Respuesta de sala ocupada `occupied` |

El contenido cifrado incluye el alias (`name`), el índice del avatar (`avatar`), UUID de sesión y sondeo, revisiones y secuencias, avisos de conexión, jugadas y las vistas definidas en [el modelo de la mesa](../src/components/games/chinchon/model.ts). El broker ve los topics, los identificadores MQTT de cliente, el tamaño y los tiempos del tráfico. El identificador de sala permite comprobar intentos de adivinar el código sin conectarse a la partida. scrypt encarece cada intento y un código largo y poco predecible dificulta que acierte. El usuario y la contraseña MQTT, si se configuran, se envían en el paquete CONNECT. El broker también puede conocer la IP de origen. [MQTT 3.1.1, paquete CONNECT](https://docs.oasis-open.org/mqtt/mqtt/v3.1.1/os/mqtt-v3.1.1-os.html)

La instancia del anfitrión genera un UUID (`epoch`). Al crear una sala sondea el topic durante 1,1 segundos. Un anfitrión presente contesta que está ocupada. Al recuperar el socket, el anfitrión vuelve a sondear antes de aceptar jugadas. Si otro grupo ocupa ya ese código, el que regresa cierra su partida anterior. Cada sondeo usa un identificador nuevo para descartar respuestas antiguas. Dos candidatos simultáneos dan preferencia al menor UUID. Es una coordinación entre clientes para juego casual; un broker MQTT compartido carece de una operación atómica para reservar un código durante una partición de red. El invitado genera otro UUID, se suscribe a su respuesta y solicita plaza. El anfitrión aplica el aforo del juego seleccionado, incluido su propio asiento. A partir del primer reparto solo readmite a jugadores conocidos durante esa sesión.

La primera respuesta válida vincula al invitado con el `epoch` de la sala. Cada acción incluye la revisión de vista recibida y una secuencia creciente del emisor. El anfitrión descarta las secuencias ya procesadas y reenvía la vista vigente si llega una jugada obsoleta. La propia jugada incluye además la revisión del **estado del juego**, que el motor vuelve a comprobar antes de aplicar la transición. La revisión de vista pertenece al transporte y empieza en uno para la primera proyección entregada a cada invitado. Si el motor devuelve el mismo objeto para una acción rechazada, el adaptador conserva la revisión actual. Una vista solo contiene la mano de su destinatario más el estado público. La vista de Chinchón indica el juego mediante el campo `variant` (`classic`, `quick` o `full`) e identifica los asientos eliminados. Los resultados revelan las manos que participaron en la ronda al liquidarla. Quien conozca la clave compartida y tenga acceso al tráfico puede descifrar vistas de otros destinatarios o generar mensajes autenticados. Las secuencias y revisiones del protocolo controlan los duplicados de jugadas. El broker conserva la capacidad de retrasar, repetir o bloquear publicaciones.

### Pérdida de conexión

La conexión inicial tiene 20 segundos de plazo. Tras la admisión el invitado envía su presencia cada cinco segundos y comprueba la respuesta. Si pierde la red conserva su UUID y su última vista mientras intenta reconectar. El anfitrión guarda el estado y la última proyección por destinatario en memoria. Tras recuperar las suscripciones, el invitado solicita la revisión actual y la partida continúa desde el mismo reparto. El testamento, el aviso de regreso y la confirmación de presencias cubren la pérdida temporal del socket y el reinicio del broker. El plazo de recuperación en juego es de 60 segundos. `networkNotice()` expone el aviso reactivo para la interfaz.

Salir desde el vestíbulo libera el asiento. Salir explícitamente durante una partida la termina para todos; caducar el plazo de un jugador también finaliza la sesión. Recargar o cerrar definitivamente la pestaña del anfitrión pierde su motor y su memoria. Recargar la de un invitado crea otra identidad. La reconexión automática requiere mantener la página abierta. El modelo carece de servidor de partidas, almacenamiento de manos o relevo del anfitrión.

## Motor, mesa y recursos

- `src/components/games/chinchon/model.ts` define las cartas por palo e índice impreso, acciones, fases y proyecciones. `protocol.ts` valida acciones y vistas que llegan de la red. `hands.ts` enumera las combinaciones legales y busca conjuntos disjuntos para minimizar los puntos sueltos. Véase el [reglamento de Chinchón](reglas.md).
- `engine.ts` mantiene los asientos, manos, mazo, pila de descartes, turno, revisión, puntuaciones y resultado. El anfitrión elige el juego en el vestíbulo. El motor prepara su baraja y alterna `draw → discard`. Al terminar pasa a `roundEnd` o `finished`; el anfitrión puede iniciar la siguiente ronda desde `roundEnd` o una partida nueva desde `finished`. La partida nueva conserva los asientos y el juego elegido, reinicia puntuaciones y eliminaciones y mantiene creciente la revisión del motor. Las transiciones revisan emisor, fase, revisión, carta y condición de cierre antes de publicar el nuevo estado. En Chinchón 48 Cartas, los asientos eliminados conservan su conexión y su marcador. El motor los salta al repartir y pasar el turno, y el anfitrión puede seguir abriendo rondas.
- `ChinchonTable.tsx` compone marcadores, mazo, descarte, mano, acciones y resultados a partir de `TableView`. La selección de una carta pertenece al dispositivo; el robo o el descarte se confirma mediante la respuesta del motor. `src/components/cards/PlayingCard.tsx` y su CSS dibujan las cartas y el reverso, combinando índices, palos y los animales de la identidad visual. La mesa adapta distribución y tamaño a móvil, tableta y escritorio.
- La [guía de jugadores](../public/guia.html) reside en `public/` y se publica como `guia.html` en la raíz del sitio con el resto de los recursos estáticos. Vite compila código y estilos para una base configurable con `PAGES_BASE`. El workflow `.github/workflows/pages.yml` usa la subruta comunicada por GitHub Pages y publica `dist/`. El manifiesto declara alcance e inicio relativos. Workbox precarga la aplicación y sus recursos. Con la PWA instalada sigue siendo necesaria una conexión al broker para que dispositivos distintos compartan una partida.
- `updates.ts` comprueba si hay una versión nueva al volver a primer plano y periódicamente. Si cambia el service worker durante una partida, pospone la recarga de la interfaz hasta regresar a la pantalla de inicio, conservando el estado de la sesión en curso.
- El catálogo de Storybook se añade al artefacto de Pages después de generar la precaché de la PWA. Workbox deja que las navegaciones bajo `storybook/` lleguen al servidor. El catálogo requiere conexión.

## Verificación y mantenimiento

`npm run check` ejecuta las pruebas, el compilador de tipos y el build estático. `tests/connections.test.tsx` comprueba separación de salas, aforo, colisión de código, expiración inicial, duplicados, revisiones antiguas, validación de vistas y reanudación de un invitado. `tests/chinchon.test.ts` comprueba el motor con posiciones controladas. Las pruebas de formularios, preferencias, lista de jugadores y precaché ejercitan las capas periféricas.

Para comprobar dos partidas simultáneas con el broker local en funcionamiento:

```sh
CHINCHON_TEST_BROKER=ws://localhost:9001/mqtt npm test -- tests/mqtt-broker.test.tsx
```

La prueba abre cuatro conexiones MQTT reales en dos salas cuyos códigos solo difieren en una mayúscula, entrega una vista distinta en cada sala y comprueba que una acción de la primera solo llega a su anfitrión. Luego fuerza la caída del socket de uno de los invitados, cambia su vista mientras está desconectado y verifica que vuelve con el mismo asiento y la nueva vista. La otra sala sigue activa. La suite ordinaria puede ejecutarse sin acceso a red y omite esta prueba hasta que se indique el broker.
