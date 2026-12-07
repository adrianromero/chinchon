# Ilustraciones de la baraja

[Índice de documentación](../README.md#índice-de-documentación) · [Identidad visual](identidad.md) · [Criterios de pantalla](pantallas.md) · [Pruebas de cartas](../../tests/cards.test.tsx)

Ejecuta `npm run storybook` y abre la historia [Baraja → Completa](http://localhost:6006/?path=/story/baraja--completa). Muestra las 48 caras y el reverso con el mismo componente que usa la mano, el descarte y el recuento. Para generar una copia estática del catálogo, ejecuta `npm run build-storybook`. La salida queda en `storybook-static/`.

## Composición

Chinchón reparte del as al siete, sota, caballo y rey de cada palo. La galería incluye también el ocho y el nueve de los cuatro palos.

**Imágenes procedentes de los fondos de la Biblioteca Nacional de España.** *Simeón Durá*, signatura EPH/1268/1–EPH/1268/48. La baraja del juego adapta sus motivos, composiciones y reverso a la identidad de Chinchón. [Ficha y condiciones de reutilización](../biblioteca-nacional/README.md).

El número y la silueta SVG del palo comparten tinta y ocupan una franja superior ampliada para que se lean a tamaño de mano. La altura adicional de la carta deja espacio para ambos y mantiene las dimensiones de la ilustración.

## Del dos al nueve

Las cartas se componen con motivos WebP transparentes generados con ImageGen a partir de los naipes numerados de Simeón Durá. El dos de oros y de copas lleva un separador ornamental, el tres alterna izquierda, derecha e izquierda y el cinco de oros tiene una moneda central mayor. En el cuatro de espadas las puntas miran hacia el centro. El tres de bastos cruza tres piezas de colores distintos, el cinco, el siete y el nueve llevan un basto ocre horizontal y las filas del seis, el siete, el ocho y el nueve alternan verde y rojo.

> Draw isolated transparent sprites for the numbered Spanish cards in the Simeón Durá references. Use the current aces for the color, linework and cel shading. Include a gold profile coin, a lidded jeweled cup, two styles of blue-steel sword, green, red and ochre clubs, and a small gold separator with a red jewel. Omit paper, frames, shadows, text and numbers.

## Reverso

El reverso recrea en SVG la trama, la greca y la roseta central de las cartas de Simeón Durá. El fondo es azul tinta y el dibujo es crema. La trama se dibuja de forma continua y se centra en ambos ejes para que las cuatro esquinas encajen igual.

## Ases

Las cuatro ilustraciones de los ases se generaron con ImageGen y se exportaron como WebP con transparencia. Se usaron como referencia de composición los ases de Simeón Durá aportados por el usuario, procedentes de los fondos de la Biblioteca Nacional de España. Los ornamentos de las nuevas ilustraciones carecen de inscripciones.

> Create the isolated central illustration for a Chinchón ace. Use the corresponding Simeón Durá card for its motif and composition and the current court illustrations for the warm dark outlines, saturated enamel colors and restrained cel shading. Draw the gold profile medallion with a red bow and laurel, the lidded ornamental chalice, the curved ceremonial sword with tassels, or the leafy wooden club with a bow, as appropriate to the suit. Use a transparent background and omit all text, numbers, borders and captions.

## Figuras

Las doce figuras actuales combinan las poses, el vestuario y los accesorios de las sotas, caballos y reyes de Simeón Durá con los animales de Chinchón. Cada palo conserva su especie, con rasgos distintos para la sota, el caballo y el rey. Las ilustraciones se generaron con ImageGen y se exportaron como WebP con transparencia en `public/images/cartas/`.

> Generate a transparent three-column sprite sheet with the standing page, mounted knight and crowned king. Use the corresponding Simeón Durá figures for their poses, costumes, accessories and horse direction. Adapt the people into three distinct animals of the same species for each suit. Match the current aces' warm dark outlines, saturated colors and restrained cel shading. Omit paper, frames, shadows, text and numbers.

La primera serie de figuras se generó con ImageGen usando como referencia de estilo la antigua ilustración de portada con los cuatro animales. En esa serie se preservó un espacio superior para que el índice no se superpusiera a los sombreros, coronas o armas.

Para diferenciar a los animales de cada palo, se conservaron las sotas y se retocaron localmente los rostros de caballos y reyes con variantes de ImageGen. También se igualó al plumaje o al pelaje el color de la mano que sostiene las riendas en los caballos de copas y bastos.

> Edit the twelve existing transparent court illustrations as a contact sheet. Preserve pose, costume, palette, props and horses. Give the knights and kings distinct expressions, brows, markings and muzzle or bill shapes while keeping each suit's species. Match the duck's rein hand to its yellow plumage and the orange animal's rein hand to its fur.

Prompt utilizado:

> Create one professional game asset: a perfectly regular character sprite sheet with exactly 4 columns by 3 rows for the twelve court cards of Chinchón's Spanish deck. Transparent background. All twelve must be SEPARATE full-body illustrations, centered in their own equally sized tile with generous clear margins, no overlaps or scenery. Canvas landscape 4:3. Use the reference project's cute happy expressive cartoon animal faces, bold warm dark outlines, Spanish Renaissance clothes, flat saturated colors with sparing cel shading. Row 1: four STANDING young animal pages wearing feather caps and short tunics. Row 2: four little animal KNIGHTS visibly RIDING full four-legged horses in side view with saddle and reins. Row 3: four animal KINGS standing with big unmistakable gold crown, ermine cloak and royal robes. Column 1 all hold a large round decorated GOLD COIN, burgundy/gold costumes, animals pig or boar. Column 2 all hold an upright gilt drinking GOBLET, deep blue costumes, animals duck. Column 3 all hold an upright ceremonial steel SWORD, red and turquoise costumes, animals ram. Column 4 all hold a thick wooden leafy CLUB, green costumes, animals fox. Each courtier must actually hold their suit object, readable silhouette, show heads, legs, crowns, props, feet in full leaving air around them. Exactly 12 cells on strict regular 4-column 3-row grid. Do not draw cards, numbers, lettering, badges, frames, labels, gridlines, or titles. Retain the charm of the animals in the reference, without any text from the logo.
