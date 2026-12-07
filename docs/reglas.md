# Reglamento del Chinchón

[Índice de documentación](README.md#índice-de-documentación) · [Guía para jugadores](../public/guia.html) · [Motor y mesa](arquitectura.md#motor-mesa-y-recursos)

## Qué partida vamos a jugar

De dos a cinco amigos juegan individualmente con una baraja española de 40 cartas. Cada jugador empieza con cero puntos e intenta formar grupos con sus siete cartas. Las cartas sueltas suman puntos en contra. Gana quien cierre con una escalera de siete o quien tenga menos puntos al terminar la partida.

Este reglamento fija una sola variante. El orden de las cartas y el valor de las figuras siguen la edición de 40 cartas del reglamento de Fournier. La distinción entre el premio de −10 por ligar siete cartas en dos grupos y la victoria inmediata por escalera de siete también aparece en Ludoteka. Las mesas tradicionales difieren en el corte, los comodines, la colocación de sobrantes y el final. Las siguientes secciones definen las decisiones de esta mesa. [Fournier, instrucciones del juego](https://www.nhfournier.es/como-jugar/chinchon/) · [Ludoteka, reglas y modalidades](https://www.ludoteka.com/juegos/chinchon/reglas)

## Cartas y combinaciones

Cada palo —oros, copas, espadas y bastos— tiene la misma serie de diez cartas. Hay un único ejemplar de cada carta y se juega sin comodines.

| Carta | As | 2 | 3 | 4 | 5 | 6 | 7 | Sota | Caballo | Rey |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Índice impreso | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12 |
| Puntos si queda suelta | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |

- **Trío o cuarteto.** Tres o cuatro cartas del mismo índice, cada una de un palo distinto.
- **Escalera.** Tres o más cartas consecutivas del mismo palo en el orden de la tabla. El 6, el 7 y la sota de copas forman escalera. El caballo, el rey y el as de copas dejan de ser consecutivos al pasar del rey al as.
- **Chinchón.** Una sola escalera de siete cartas. También puede empezar en el 2, el 3 o el 4.
- Cada carta cuenta en un solo grupo. Las combinaciones se calculan sobre la mano completa y son independientes del orden visual. Se mantienen privadas hasta el cierre.

## Reparto y turno

1. El orden de asientos queda fijado al empezar la partida. En la primera ronda empieza el asiento inicial. En las siguientes empieza el siguiente asiento, volviendo al primero después del último.
2. En cada ronda se reúnen y barajan las 40 cartas. Se reparten siete a cada jugador, de una en una por vueltas desde quien empieza. Se descubre una carta para iniciar la pila de descarte. Las demás forman el mazo oculto.
3. En su turno, el jugador roba la carta superior del mazo o la carta visible del descarte. Tiene temporalmente ocho cartas. Escoge una de ellas y la deja encima del descarte. Si tomó la carta visible debe descartar una diferente. Si robó del mazo puede descartar la recién robada.
4. Al descartar puede **pasar el turno** al siguiente asiento o **cerrar la ronda** si cumple las condiciones. Puede cerrar desde su primer turno. Cumplir las condiciones permite seguir jugando si lo desea.

Las rondas empiezan con 25, 18, 11 o 4 cartas ocultas para dos, tres, cuatro o cinco jugadores, respectivamente. Al comienzo de un turno con el mazo vacío se conserva el descarte superior, se mezclan las demás cartas del descarte y pasan a formar el mazo. La carta visible sigue disponible. El estado intermedio entre robo y descarte puede tener la pila de descarte vacía.

## Cierre y puntos

El cierre se declara **junto con el descarte**, sobre las siete cartas que quedan. Es válido si existe una distribución en grupos que cubra las siete, o que cubra seis y deje una sola carta de valor entre 1 y 5. Dos cartas sueltas que sumen cinco o menos impiden cerrar, salvo que haya otra distribución válida. No se puede cerrar entre turnos.

| Mano del jugador que cierra | Resultado |
|---|---|
| Escalera de siete del mismo palo | Gana toda la partida de inmediato, con independencia del marcador anterior. |
| Siete cartas ligadas en dos grupos | Resta 10 puntos de su total. El marcador puede ser negativo. |
| Seis cartas ligadas y una suelta de hasta 5 | Suma el valor de esa carta. Si hay varias formas legales de cerrar, cuenta la de menor valor sobrante. |

Al cerrar se muestran las manos. Cada rival distribuye sus propias cartas en combinaciones disjuntas de forma que la suma de las sueltas sea la menor posible. El juego hace esta cuenta automáticamente. Un rival que liga sus siete cartas suma cero. El premio y la victoria inmediata están reservados a quien declara el cierre. En esta variante los grupos permanecen separados por jugador, así que las cartas de un rival no se añaden a los grupos de otro.

**Límite de una ronda.** Un robo seguido de su descarte cuenta como un turno completado. Si nadie ha cerrado al terminar el turno 80, se muestran las manos y cada jugador suma el mínimo valor de sus cartas sueltas. Nadie recibe bonificación. Un cierre voluntario válido en el turno 80 tiene prioridad. El límite se cuenta por ronda y cubre también la situación en que todos se pasan cartas del descarte sin consumir el mazo.

**Final por puntos.** Después de anotar simultáneamente los puntos de la ronda, si alguien alcanza o supera 100, se ordenan los totales de menor a mayor. Gana quien tenga el mínimo. Si hay varios mínimos, comparten la victoria. Todos permanecen en la mesa hasta ese momento. Cada nueva partida pone los totales a cero.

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

## Prueba independiente de jugabilidad

Se simularon 16 partidas completas por tamaño de mesa con una implementación de referencia independiente en Python. Para cada tamaño se usaron semillas consecutivas desde 900 multiplicado por el número de jugadores. Los jugadores de prueba tomaban el descarte con probabilidad del 30 %, priorizaban el cierre al elegir qué descartar y, en su defecto, minimizaban sus puntos sueltos. Las decisiones empatadas se sorteaban. Tras cada turno se comprobó que las 40 cartas seguían presentes una sola vez y cada jugador tenía siete.

| Jugadores | Cierres ordinarios | Chinchones | Rondas de 80 turnos | Reciclajes | Turnos comprobados |
|---:|---:|---:|---:|---:|---:|
| 2 | 178 | 1 | 2 | 18 | 3.862 |
| 3 | 91 | 1 | 15 | 94 | 3.739 |
| 4 | 64 | 0 | 28 | 202 | 3.993 |
| 5 | 39 | 0 | 32 | 709 | 4.180 |

Las 64 partidas terminaron y conservaron el reparto legal. El caso de cinco jugadores ejercita especialmente el reciclaje porque sólo quedan cuatro cartas ocultas tras el reparto. Estos resultados describen la estrategia de la simulación. Las pruebas posteriores con clientes de navegador se documentan en la [verificación multijugador](verificacion/partida.md) y la [revisión de pantallas](verificacion/iteracion-2.md).

Como contraste con el motor TypeScript, se compararon 10.000 manos con el modelo independiente. La mitad procedían de cartas aleatorias y la otra mitad incluía una escalera inicial para ejercitar manos con varias combinaciones. Coincidieron la detección del chinchón, los puntos sueltos mínimos y el permiso para cerrar en todos los casos. Los ejemplos y los límites de turno y puntuación también tienen cobertura permanente en [las pruebas del motor](../tests/chinchon.test.ts).
