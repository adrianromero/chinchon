# Pantallas de referencia

[Índice de documentación](../README.md#índice-de-documentación) · [Arquitectura](../arquitectura.md) · [Baraja](baraja.md)

Las medidas son **ancho × alto del área disponible para la página, en píxeles CSS**. Los puntos de prueba incluyen los anchos de 320, 375, 768, 1024 y 1440 de Chrome DevTools. Se escogen varias alturas para cubrir tanto la PWA a pantalla completa como una ventana con barras del navegador. [Modo de dispositivo de Chrome](https://developer.chrome.com/docs/devtools/device-mode)

| Entorno | Ventanas de prueba | Uso |
| --- | --- | --- |
| Móvil | 360 × 640, 375 × 667, 390 × 844 | Jugar en vertical, con siete u ocho cartas y acciones táctiles. |
| Móvil apaisado | 844 × 390 | Desplazarse del tapete a la mano cuando falta altura. |
| Tableta | 768 × 1024 y 1024 × 768 | Conservar legibilidad y uso táctil en ambas orientaciones. |
| Escritorio | 1280 × 720, 1366 × 768, 1440 × 900 y 1920 × 1080 | Mantener la portada y los controles de turno en una sola vista, también en portátil. |

## Distribución y tamaños

- La aplicación usa una fuente base del 100 % y espaciados fijos. Los campos de portada, perfil y conexión MQTT comparten altura y ancho máximo.
- La portada siempre muestra la ilustración arriba y el formulario debajo.
- La mesa siempre muestra el tapete arriba y la mano debajo. Chinchón, Cinquillo, Los Seises y Última comparten el marco verde, sus márgenes y el aviso animado de turno. La mano admite hasta ocho cartas por fila y se reparte en varias filas cuando las cartas alcanzan su ancho mínimo. Si falta altura, la página se desplaza para acceder a las cartas y las acciones.
- La guía y la galería ajustan los títulos y márgenes de forma gradual. La galería distribuye las cartas según el ancho disponible.

## Criterios de ajuste

- Las pantallas se ajustan al ancho de las ventanas de referencia y permiten desplazarse si el contenido supera la altura disponible.
- Todas las pantallas comparten el contenedor principal y la barra de herramientas. El contenedor respeta las zonas seguras del dispositivo y añade un margen superior común. La portada sitúa los créditos al pie del área útil. Si falta altura, la página puede desplazarse hasta los créditos.
- La prueba de mesa incluye cinco jugadores, una mano de ocho cartas y las acciones para descartar o cerrar. Las cartas se pueden tocar sin solaparse y se conservan la selección y el foco de teclado.
- El recuento debe permitir inspeccionar los cinco resultados conservando accesible el avance de ronda. La guía mantiene el desplazamiento vertical de lectura. El índice lateral resalta la sección en curso y se convierte en un menú superior desplegable hasta 52 rem. Los enlaces a cada juego conservan los fragmentos `#como-jugar`, `#cinquillo`, `#seises` y `#ultima`.
- Al terminar Chinchón, Cinquillo, Los Seises o Última, cada ganador ve fuegos artificiales y cada perdedor ve sellos de derrota. La animación deja accesibles los controles del resultado. Con la preferencia de movimiento reducido, ambos efectos se desactivan.
- Se comprueba también un ancho de 320 píxeles CSS. El zoom, el teclado virtual y los nombres largos pueden necesitar desplazamiento vertical. En estas condiciones se conserva el acceso a todo el contenido y se evita el desplazamiento horizontal de la página. [Reflujo del contenido, W3C](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)

- La historia **Pantallas / Cinquillo / Abrir** permite comprobar la mano de diez cartas y los extremos de los cuatro palos. La carta habilitada abre oros y la mesa muestra el siguiente turno.
- La historia **Pantallas / Los Seises / Abrir** usa cinco jugadores y ocho cartas en la mano. Verifica la apertura con el seis de oros.
- En **Pantallas / Los Seises / Abrir con cuatro** se comprueba la mano de diez cartas. En **Primera respuesta** se ve qué cartas quedan habilitadas al responder a la apertura.
- En **Resultado final** de Cinquillo y Los Seises, los extremos de las series aparecen en un recuadro encima de **Cartas restantes**. Las manos tienen la misma altura y se recorren en un panel con desplazamiento, como el recuento de Chinchón. La mano del ganador indica **Sin cartas**.
