# Storybook de Chinchón y más

Ejecuta `npm run storybook` y abre [el catálogo local](http://localhost:6006/). Las historias usan los componentes del juego, el mismo CSS y datos de ejemplo. Puedes cambiar el tamaño de la ventana para revisar los tramos de ancho. Las pantallas de sala y mesa se pueden probar sin un broker MQTT.

| Grupo | Qué revisar |
| --- | --- |
| Componentes | [Botones](http://localhost:6006/?path=/story/componentes-botones--primario) con variantes y estados, [campos](http://localhost:6006/?path=/story/componentes-campos--alias), [barra de herramientas](http://localhost:6006/?path=/story/componentes-barra-de-herramientas--con-perfil) y [diálogos](http://localhost:6006/?path=/story/componentes-dialogos--abrir-y-cerrar). |
| Entrada al juego | [Portada](http://localhost:6006/?path=/story/pantallas-portada--normal), [perfil](http://localhost:6006/?path=/story/pantallas-perfil--editar-perfil), [conexión MQTT](http://localhost:6006/?path=/story/pantallas-conexion-mqtt--configuracion) y [sala](http://localhost:6006/?path=/story/pantallas-sala-de-juego--conectando), desde el intento de conexión hasta el inicio o el error. |
| Mesa de juego | Escenas comunes para [pausar y continuar](http://localhost:6006/?path=/story/pantallas-mesa-de-juego--pausar-y-continuar) y [pasar de la sala a la mesa](http://localhost:6006/?path=/story/pantallas-mesa-de-juego--de-la-sala-a-la-mesa). |
| Chinchón | [Robar](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--robar), descarte, cierre, recuento, resultado y reconexión. |
| Cinquillo | [Abrir](http://localhost:6006/?path=/story/pantallas-cinquillo--abrir) con el cinco de oros, [colocar una carta](http://localhost:6006/?path=/story/pantallas-cinquillo--colocar-carta), [pasar](http://localhost:6006/?path=/story/pantallas-cinquillo--pasar) y [resultado final](http://localhost:6006/?path=/story/pantallas-cinquillo--resultado-final). |
| Los Seises | [Abrir](http://localhost:6006/?path=/story/pantallas-los-seises--abrir) con cinco jugadores o [con cuatro](http://localhost:6006/?path=/story/pantallas-los-seises--abrir-con-cuatro), [primera respuesta](http://localhost:6006/?path=/story/pantallas-los-seises--primera-respuesta) y los estados de turno y final de partida. |
| Última | [Reparto](http://localhost:6006/?path=/story/pantallas-%C3%BAltima--reparto), [elegir palo](http://localhost:6006/?path=/story/pantallas-%C3%BAltima--elegir-palo), [doble baraja](http://localhost:6006/?path=/story/pantallas-%C3%BAltima--doble), robo normal y forzoso, aviso, victoria, sentido inverso y reconexión. |
| Baraja | [Baraja completa](http://localhost:6006/?path=/story/baraja--completa), con las 48 cartas de los cuatro palos, tres comodines y el reverso. |

Cuando aparezca **Reiniciar escena** en una historia de Última, pulsa el botón para recuperar el reparto y el turno iniciales. En **Resultado Final**, pulsa **Iniciar nuevo juego** para repartir otra vez. **Jugar Carta** se activa al seleccionar una carta válida y, cuando corresponde, elegir palo.

En **Componentes → Barra de jugadores** puedes comparar [Mi turno](http://localhost:6006/?path=/story/componentes-barra-de-jugadores--mi-turno), [Turno de otro jugador](http://localhost:6006/?path=/story/componentes-barra-de-jugadores--turno-de-otro-jugador) y [Mi asiento eliminado](http://localhost:6006/?path=/story/componentes-barra-de-jugadores--mi-asiento-eliminado). La silueta dorada identifica tu asiento y el borde verde indica el turno. El fondo gris y el avatar en blanco y negro indican eliminación. Si tu asiento queda eliminado, conserva la silueta dorada.

En **Componentes → Avatares → Comparar colecciones** puedes elegir uno de los 30 retratos de Simeón Durá que usa el juego y otro de los 46 de la colección anterior. El selector aplica a ambas colecciones los tamaños del marcador de mesa (30 px), el botón de perfil (32 px), la lista de jugadores (40 px), la sala (96 px) y el selector de perfil (150 px). La selección se conserva al cambiar de tamaño y se limita a la historia. [Comparar colecciones](http://localhost:6006/?path=/story/componentes-avatares--comparar-colecciones)

En **Componentes → Overlays** puedes comparar los efectos de victoria y derrota a pantalla completa.

- [Victoria · Fuegos artificiales](http://localhost:6006/?path=/story/componentes-overlays--fuegos-de-victoria), [Victoria · Lluvia de oros](http://localhost:6006/?path=/story/componentes-overlays--lluvia-de-oros) y [Victoria · Abanico de ases](http://localhost:6006/?path=/story/componentes-overlays--abanico-de-ases).
- [Derrota · Sellos](http://localhost:6006/?path=/story/componentes-overlays--sellos-de-derrota), [Derrota · Castillo de naipes](http://localhost:6006/?path=/story/componentes-overlays--castillo-de-naipes) y [Derrota · Chaparrón](http://localhost:6006/?path=/story/componentes-overlays--chaparron).

Las animaciones alternativas están en el módulo de efectos compartidos y se pueden pasar directamente a la propiedad `animation` de `AnimatedOverlay`. [Animaciones alternativas](../../src/components/overlays/alternateAnimations.ts)

En [Lista para empezar](http://localhost:6006/?path=/story/pantallas-sala-de-juego--lista-para-empezar), el anfitrión elige entre Chinchón Clásico, Chinchón Rápido, Chinchón 48 Cartas, Cinquillo y Los Seises en el selector **Juego**. Las historias [Chinchón Rápido con comodines](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--chinchon-rapido-con-comodines) y [Final de Chinchón Rápido](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--final-de-chinchon-rapido) muestran los comodines en mano y el cierre por puntos. [Chinchón 48 Cartas · Eliminación](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--eliminacion-chinchon-48-cartas) muestra el recuento con ochos, nueves y jugadores eliminados. [Chinchón 48 Cartas · Espectador](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--espectador-chinchon-48-cartas) muestra la ronda siguiente desde un asiento eliminado.

## Revisar las animaciones

| Historia | Cómo reproducir la transición |
| --- | --- |
| [Portada, perfil y opciones](http://localhost:6006/?path=/story/pantallas-navegaci%C3%B3n--portada-perfil-y-opciones) | Abre la edición del perfil o la configuración MQTT desde la portada. Usa **Cancelar** para volver. En el perfil también puedes cambiar de avatar. |
| [De la sala a la mesa](http://localhost:6006/?path=/story/pantallas-mesa-de-juego--de-la-sala-a-la-mesa) | Elige un juego y pulsa **Comenzar**. La sala de ejemplo tiene cuatro jugadores y permite iniciar cualquiera de los cinco juegos. Desde las opciones de partida, usa **Salir** para volver a la sala. |
| [Abrir y cerrar diálogos](http://localhost:6006/?path=/story/componentes-dialogos--abrir-y-cerrar) | Pulsa **Abrir diálogo** y ciérralo con **Continuar**, Escape o un clic en el fondo. |
| [Robar](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--robar) | Tras el reparto, roba del mazo o del descarte. Selecciona una carta y descártala para ver el cambio de turno. Después de robar aparece **Reiniciar escena** debajo de la mesa para repetir el reparto. |
| [Jugadas remotas](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--jugadas-remotas) | Usa los botones de simulación para que otro jugador robe y descarte. Las cartas se desplazan entre las pilas y su avatar. |
| [Descartar y cerrar](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--descartar-y-cerrar) | Selecciona una carta y ordena por palo o número para comprobar que sigue marcada. Descártala para pasar el turno o selecciona el **3 de bastos** y pulsa **Cerrar ronda** para ver el recuento. |
| [Recuento](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--recuento) y [resultado final](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--resultado-final) | Pulsa **Siguiente ronda** en el recuento o **Iniciar nuevo juego** en el resultado final para repetir el reparto. |
| [Reponer el mazo](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--reponer-el-mazo) | Roba la última carta y descarta para ver cómo se repone el mazo. |
| [Reconexión](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--reconectando) | Alterna entre simular la reconexión y recuperarla para ver entrar y salir el aviso. |

Las escenas de Cinquillo y Los Seises usan un reparto fijo y el motor de cada juego. **Abrir** muestra la entrada escalonada de la mano y el vuelo de la primera carta. Pulsa **Reiniciar escena** para repetir el reparto. **Colocar carta** y **Prolongar por arriba** muestran la llegada a los dos extremos de una serie. En **Jugada remota** y **Última remota**, pulsa **Simular carta remota** para ver el vuelo desde el avatar. **Pasar** muestra quién pasa junto al aviso del turno siguiente. En **Última** y **Última remota**, la victoria aparece después de que aterrice la carta. En **Resultado final**, pulsa **Iniciar nuevo juego** para repetir el reparto.

Usa **Reiniciar escena** para repetir las jugadas. También puedes activar la preferencia de movimiento reducido del sistema o emularla en el navegador para comparar el resultado.

En Chinchón, **Resultado final** y [Resultado final · Derrota](http://localhost:6006/?path=/story/pantallas-chinch%C3%B3n--resultado-final-derrota) muestran el mismo resultado desde dos asientos. En Cinquillo y Los Seises, **Última** muestra los fuegos y **Última remota** muestra los sellos al simular la jugada.

## Probar las historias

Instala Chromium para Playwright una vez con `npx playwright install chromium`. Ejecuta `npm run test:storybook` para renderizar todas las historias en el navegador y ejecutar sus funciones `play`. Si ya tienes Google Chrome instalado, puedes usar `STORYBOOK_CHROME=1 npm run test:storybook`. El panel de pruebas de Storybook permite ver los resultados y volver a ejecutar las historias en desarrollo.

Las pruebas interactivas comprueban acciones como aceptar con el teclado, validar formularios, empezar una partida, robar y descartar, cerrar la pausa y avanzar de ronda. Las historias sin `play` se comprueban renderizándolas en el navegador.

## Revisar desde un agente o un script

Consulta [el índice JSON local](http://localhost:6006/index.json) para obtener el identificador, nombre y archivo de cada historia. Puedes abrir una historia sin el panel lateral con `iframe.html?id=<id>&viewMode=story`.

```sh
npm run --silent test:storybook -- stories/Mesa.stories.tsx stories/Chinchon.stories.tsx stories/Cinquillo.stories.tsx stories/LosSeises.stories.tsx --reporter=json --outputFile=.vitest/mesa.json
npm run build-storybook
```

El primer comando prueba solo las historias de la mesa y guarda los resultados en `.vitest/mesa.json`. La compilación estática guarda el catálogo y su índice en `storybook-static/`. Las pruebas del motor y de la conexión siguen disponibles con `npm test`.
