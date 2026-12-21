# Ilustraciones de la baraja

[Índice de documentación](../README.md#índice-de-documentación) · [Identidad visual](identidad.md) · [Criterios de pantalla](pantallas.md) · [Pruebas de cartas](../../tests/cards.test.tsx)

Ejecuta `npm run storybook` y abre la historia [Baraja → Completa](http://localhost:6006/?path=/story/baraja--completa). Muestra las 48 cartas de los cuatro palos, tres comodines y el reverso con el mismo componente que usa la mano, el descarte y el recuento. Para generar una copia estática del catálogo, ejecuta `npm run build-storybook`. La salida queda en `storybook-static/`.

## Composición

Chinchón Clásico y Chinchón Rápido reparten del as al siete, sota, caballo y rey de cada palo. Chinchón 48 Cartas añade los ochos y los nueves. Chinchón Rápido y Chinchón 48 Cartas usan dos comodines. La galería muestra los tres diseños de comodín.

**Imágenes procedentes de los fondos de la Biblioteca Nacional de España.** _Simeón Durá_, signatura EPH/1268/1–EPH/1268/48. La baraja del juego adapta sus motivos, composiciones y reverso a la identidad de Chinchón. [Ficha y condiciones de reutilización](../biblioteca-nacional/README.md).

El número y la silueta SVG del palo comparten tinta y ocupan una franja superior ampliada para que se lean a tamaño de mano. La altura adicional de la carta deja espacio para ambos y mantiene las dimensiones de la ilustración.

## Del dos al nueve

Las cartas se componen con motivos WebP transparentes generados con ImageGen a partir de los naipes numerados de Simeón Durá. El dos de oros y de copas lleva un separador ornamental, el tres alterna izquierda, derecha e izquierda y el cinco de oros tiene una moneda central mayor. En el cuatro de espadas las puntas miran hacia el centro. El tres de bastos cruza tres piezas de colores distintos, el cinco, el siete y el nueve llevan un basto ocre horizontal y las filas del seis, el siete, el ocho y el nueve alternan verde y rojo.

> Draw isolated transparent sprites for the numbered Spanish cards in the Simeón Durá references. Use the current aces for the color, linework and cel shading. Include a gold profile coin, a lidded jeweled cup, two styles of blue-steel sword, green, red and ochre clubs, and a small gold separator with a red jewel. Omit paper, frames, shadows, text and numbers.

## Reverso

El reverso recrea en SVG la trama, la greca y la roseta central de las cartas de Simeón Durá. El fondo es azul tinta y el dibujo es crema. El marco interior corta los cuadrados de la trama por la mitad en los cuatro lados. El rombo central sigue las líneas de la trama. Las grecas horizontales y verticales guardan la misma distancia a los círculos de las esquinas. La cenefa exterior tiene 12 rombos con punto por lado corto y 19 por lado largo, contando los de las esquinas en ambos lados.

## Ases

Las cuatro ilustraciones de los ases se generaron con ImageGen y se exportaron como WebP con transparencia. Se usaron como referencia de composición los ases de Simeón Durá aportados por el usuario, procedentes de los fondos de la Biblioteca Nacional de España. Los ornamentos de las nuevas ilustraciones carecen de inscripciones.

> Create the isolated central illustration for a Chinchón ace. Use the corresponding Simeón Durá card for its motif and composition and the current court illustrations for the warm dark outlines, saturated enamel colors and restrained cel shading. Draw the gold profile medallion with a red bow and laurel, the lidded ornamental chalice, the curved ceremonial sword with tassels, or the leafy wooden club with a bow, as appropriate to the suit. Use a transparent background and omit all text, numbers, borders and captions.

## Figuras

Las doce figuras humanas se generaron individualmente con ImageGen. Se usó el original de Simeón Durá de cada carta como referencia para la pose, el vestuario, el emblema y la orientación del caballo. Los ases y los motivos actuales de la baraja guiaron el color, el trazo y el sombreado.

> Create a single isolated full-body sprite for the Chinchón Spanish playing card deck. Use the corresponding Simeón Durá figure for the historical design, pose, facing direction, costume and placement of suit objects. Use the current aces and pips for warm dark-brown ink contours, bright enamel colors and restrained two-tone cel shading. Keep the period costume shapes and stylized human proportions. Show the complete silhouette, including headgear, hands, props and feet or hooves. Use true transparency and omit paper, scenery, shadows, borders, letters and indices.

## Comodines

Los tres comodines muestran a bufones humanos alegres en pasos de baile distintos. El vestuario, con mangas acuchilladas, calzas y capuchas con cascabeles, toma como referencia la indumentaria de las figuras. En la banda superior llevan un sello circular SVG gris oscuro, del tamaño visual de la numeración y simétrico en los dos ejes.

> In the same style, draw a cheerful Spanish Renaissance court jester with a pointed cloth hood and bells. Use three distinct poses: a high-knee step with lifted hands, a leap with a tambourine, and a turn with one foot lifted and a flaring cape. Keep the complete figure on a transparent background without suit motifs, numerals or lettering.

Las quince ilustraciones se exportan como WebP con transparencia de 480 px de alto en `public/images/cartas/`. Se recorta el lienzo alrededor de la silueta y se conserva la proporción. El SVG de la carta mide 100 × 154 unidades. Las figuras y los comodines comparten una caja de 90 × 106 debajo de la banda superior.
