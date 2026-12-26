# Reglamento de Chinchón y Última

[Índice de documentación](README.md#índice-de-documentación) · [Guía para jugadores](../public/guia.html) · [Motor y mesa](arquitectura.md#motor-mesa-y-recursos)

## Chinchón

[Ir a las reglas de Última](#última)

De dos a cinco jugadores juegan individualmente. Antes del primer reparto, el anfitrión elige en el selector **Juego** de la sala. Todos empiezan con cero puntos e intentan ligar sus siete cartas. Las cartas sueltas suman puntos en contra.

| Juego | Baraja | Final por puntos |
| --------- | ------------------------- | ------------------------------------------------------------------------- |
| Chinchón Clásico | 40 cartas | Cuando alguien llega a 100 o más, gana el total más bajo. |
| Chinchón Rápido | 40 cartas y dos comodines | Cuando alguien llega a 50 o más, gana el total más bajo. |
| Chinchón 48 Cartas | 48 cartas y dos comodines | Quien llega a 100 o más queda eliminado. Gana el último jugador en juego. |

El reparto, los turnos, el cierre y el recuento individual funcionan igual en los tres juegos de Chinchón. Quien cierra con un chinchón gana la partida en cualquiera de ellos.

## Cartas y combinaciones

Cada palo —oros, copas, espadas y bastos— tiene la misma serie. En Chinchón Clásico y Chinchón Rápido, el orden y los puntos son los de esta tabla.

| Carta | As | 2 | 3 | 4 | 5 | 6 | 7 | Sota | Caballo | Rey |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Índice impreso | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12 |
| Puntos si queda suelta | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |

En **Chinchón 48 Cartas**, el ocho y el nueve van entre el siete y la sota. Del as al nueve, cada carta vale su número. Sota, caballo y rey valen 10, 11 y 12 puntos. En Chinchón Rápido y Chinchón 48 Cartas, cada comodín suelto vale 10 puntos.

- **Trío o cuarteto.** Tres o cuatro cartas del mismo índice, cada una de un palo distinto.
- **Escalera.** Tres o más cartas consecutivas del mismo palo en el orden de la tabla. El 6, el 7 y la sota de copas forman escalera en Chinchón Clásico y Chinchón Rápido. En Chinchón 48 Cartas, el 7, el 8 y el 9 del mismo palo son consecutivos. El caballo, el rey y el as de copas dejan de ser consecutivos al pasar del rey al as.
- **Comodín.** Sustituye una carta del grupo. Cada grupo debe contener al menos dos cartas de palo. Por ejemplo, en Chinchón 48 Cartas, un 7 de oros, un comodín y un 9 de oros pueden formar escalera.
- **Chinchón.** Una sola escalera de siete cartas sin comodines.
- Cada carta cuenta en un solo grupo. Las combinaciones se calculan sobre la mano completa y son independientes del orden visual. Se mantienen privadas hasta el cierre.

## Reparto y turno

1. El orden de asientos queda fijado al empezar la partida. En la primera ronda empieza el asiento inicial. En las siguientes empieza el siguiente asiento en juego, volviendo al primero después del último.
2. En cada ronda se juntan y mezclan todas las cartas del juego elegido. Se reparten siete cartas a cada jugador en juego, de una en una por vueltas desde quien empieza. Se descubre una carta para iniciar la pila de descarte. Las demás forman el mazo oculto.
3. En su turno, el jugador roba la carta superior del mazo o la carta visible del descarte. Tiene temporalmente ocho cartas. Escoge una de ellas y la deja encima del descarte. Si tomó la carta visible debe descartar una diferente. Si robó del mazo puede descartar la recién robada.
4. Al descartar puede **pasar el turno** al siguiente asiento o **cerrar la ronda** si cumple las condiciones. Puede cerrar desde su primer turno. Cumplir las condiciones permite seguir jugando si lo desea.

En Chinchón Clásico el mazo oculto empieza con 25, 18, 11 o 4 cartas para dos, tres, cuatro o cinco jugadores, respectivamente. Chinchón Rápido añade dos cartas a esas cantidades y Chinchón 48 Cartas añade diez. Al comienzo de un turno con el mazo vacío se conserva el descarte superior, se mezclan las demás cartas del descarte y pasan a formar el mazo. La carta visible sigue disponible. El estado intermedio entre robo y descarte puede tener la pila de descarte vacía.

## Cierre y puntos

El cierre se declara **junto con el descarte**, sobre las siete cartas que quedan. Es válido si existe una distribución en grupos que cubra las siete, o que cubra seis y deje una sola carta de valor entre 1 y 5. Dos cartas sueltas que sumen cinco o menos impiden cerrar, salvo que haya otra distribución válida. No se puede cerrar entre turnos.

| Mano del jugador que cierra                                       | Resultado                                                                                              |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Escalera de siete del mismo palo sin comodines                    | Gana toda la partida de inmediato, con independencia del marcador anterior.                            |
| Siete cartas ligadas en dos grupos, o en una escalera con comodín | Resta 10 puntos de su total. El marcador puede ser negativo.                                           |
| Seis cartas ligadas y una suelta de hasta 5                       | Suma el valor de esa carta. Si hay varias formas legales de cerrar, cuenta la de menor valor sobrante. |

Al cerrar se muestran las manos. Cada rival distribuye sus propias cartas en combinaciones disjuntas de forma que la suma de las sueltas sea la menor posible. El juego hace esta cuenta automáticamente. Un rival que liga sus siete cartas suma cero. El premio y la victoria inmediata están reservados a quien declara el cierre. Los grupos permanecen separados por jugador, así que las cartas de un rival no se añaden a los grupos de otro.

**Límite de una ronda.** Un robo seguido de su descarte cuenta como un turno completado. Si nadie ha cerrado al terminar el turno 80, se muestran las manos y cada jugador suma el mínimo valor de sus cartas sueltas. Nadie recibe bonificación. Un cierre voluntario válido en el turno 80 tiene prioridad. El límite se cuenta por ronda y cubre también la situación en que todos se pasan cartas del descarte sin consumir el mazo.

**Final por puntos en Chinchón Clásico y Chinchón Rápido.** Después de anotar simultáneamente los puntos de la ronda, se comprueba el límite del juego. Si alguien lo alcanza o supera, gana el total más bajo. Si hay varios mínimos, comparten la victoria.

**Eliminación en Chinchón 48 Cartas.** Después de anotar el recuento, quienes alcancen o superen 100 puntos quedan fuera definitivamente. Pueden seguir viendo la partida. Los repartos y turnos continúan entre quienes siguen en juego hasta que quede una sola persona. Si todos los jugadores activos alcanzan el límite en la misma ronda, gana quien tenga el total más bajo. Si empatan, gana quien ocupe el primer asiento entre ellos en el orden inicial. El anfitrión abre la siguiente ronda aunque esté eliminado.

Al terminar, el anfitrión puede pulsar **Iniciar nuevo juego**. La nueva partida conserva la sala, los asientos y el juego elegido, pone los totales a cero y vuelve a repartir a todos, incluidos quienes habían quedado eliminados.

## Ejemplos para verificar una implementación

En la tabla, O, C, E y B representan oros, copas, espadas y bastos. S, Cb y R representan sota, caballo y rey. Las manos se evalúan después del descarte.

| Siete cartas | Resultado esperado |
|---|---|
| 4O, 5O, 6O, 7O, SO, CbO, RO | Victoria inmediata si cierra. La escalera sigue siendo chinchón aunque también se pueda partir en dos. |
| 2O, 2C, 2E, 4B, 5B, 6B, 7B | Si cierra, −10. Para un rival, 0. |
| 2O, 2C, 2E, 4B, 5B, 6B, 5O | Cierre legal por 5. Sustituir 5O por 6O impide cerrar, aunque queden seis ligadas. |
| 3O, 4O, 5O, 6O, 7O, asC, asE | Dos puntos sueltos. Con dos ases sin ligar no se puede cerrar. |
| 2O, 3O, 4O, 5O, 6O, 4C, 4E | Puntúa 8 como rival con la escalera de cinco. Elegir el trío de cuatros dejaría 16. El 4O sólo se usa una vez. |
| 7B, SB, CbB, 2O, 2C, 2E, asO | Cierre legal por 1. El salto de índice impreso de 7 a 10 representa dos cartas consecutivas. |

Otras comprobaciones de mesa:

- Con totales 4 y 92, un cierre limpio del primero y 8 puntos sueltos del segundo dejan −6 y 100. Gana el primero.
- Con tres totales finales de 41, 100 y 41, el primer y el tercer asiento comparten la victoria.
- Con cinco jugadores y el mazo vacío al empezar un turno, hay cinco descartes. Uno queda visible y cuatro vuelven al mazo. El reparto siempre deja al menos una carta reciclable.
- Si alguien completa una escalera de siete en el turno 80 y descarta sin declarar el cierre, su mano suma cero en el recuento por límite. Si declara el cierre con ese descarte, gana la partida.

## Última

[Guía de juego](../public/guia.html#ultima) · [Pruebas del motor](../tests/ultima.test.ts)

De dos a cinco personas reciben siete cartas cada una. Clásico usa 40 cartas, Con Comodines usa las 48 y dos comodines, y Doble Baraja usa dos barajas de 40 con dos comodines por baraja. Empieza el anfitrión en sentido horario con un descarte inicial sin efecto especial.

Se juega una carta del palo activo, del mismo número que el descarte o un comodín. El as salta un asiento, el dos obliga a robar dos y pasar sin acumular, y el caballo invierte el sentido. Con dos personas, el as devuelve el turno a quien lo juega y el caballo lo pasa al rival. La sota requiere coincidencia de palo o número. Tanto la sota como el comodín exigen elegir palo al jugar. El rey es ordinario.

Si hay una jugada válida, es obligatorio jugar. Sin jugada se roba una carta y se pasa. Cuando hace falta robar con el mazo vacío se mezclan todos los descartes salvo el superior. Si no bastan, se toman los disponibles. La penúltima carta activa el aviso al confirmar la jugada. La última termina la partida sin resolver penalizaciones posteriores. El anfitrión puede repartir otra vez con la misma variante.
