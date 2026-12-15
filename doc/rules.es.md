# Reglas oficiales de Chess960v2

🌐 [English](rules.md) · [Русский](rules.ru.md) · [Deutsch](rules.de.md) · [Français](rules.fr.md) · **Español**

[Descripción del proyecto](README.es.md) · [Metodología del campeonato](methodology.es.md)

**Las blancas y las negras eligen de forma independiente la disposición de las piezas en su fila inicial.** Ambos jugadores ven la posición completa antes del primer movimiento de las blancas. Elegir la disposición forma parte del juego.

Estas son las reglas del proyecto Chess960v2. El juego sobre el tablero se rige por las [Leyes del Ajedrez de la FIDE](https://handbook.fide.com/chapter/e012023), incluido el enroque descrito en el apartado II.3 de las directrices del Chess960. En Chess960v2, cada bando elige su propia disposición en lugar de partir de una disposición común como en el Chess960.

## 1. Preparar el tablero

1. Se utiliza un tablero normal de 8 × 8 con una casilla blanca en la esquina derecha más cercana a cada jugador. Los peones blancos ocupan la segunda fila y los negros la séptima. Las filas 3 a 6 quedan libres.
2. Las blancas ocupan la primera fila y las negras la octava. Cada bando coloca un rey, una dama, dos torres, dos alfiles y dos caballos.
3. Los alfiles de cada bando deben ocupar casillas de distinto color. Debe haber una torre a cada lado del rey. No es necesario que las torres estén en casillas contiguas al rey.

Cada bando dispone de **960 opciones legales**. Cada alfil tiene cuatro casillas de su color (4 × 4). Quedan seis para la dama y diez maneras de elegir dos de las cinco casillas libres para los caballos. Las tres últimas casillas se ocupan, por orden, con torre, rey y torre.

## 2. Elegir y revelar las posiciones

Cada jugador puede optar por cualquiera de las 960 disposiciones. Los dos pueden elegir la misma. El primer número del par corresponde siempre a las blancas. Intercambiar dos números distintos cambia la posición inicial. En total hay **960 × 960 = 921 600** combinaciones.

Antes de la partida se acuerdan el ritmo de juego y la forma de registrar las elecciones. Por ejemplo, cada jugador puede anotar su número en secreto y ambos pueden mostrarlo a la vez. Las elecciones son definitivas una vez confirmadas. Antes de poner en marcha el reloj, se comprueba que ambas disposiciones sean legales.

En un torneo de motores, el calendario puede fijar ambas disposiciones. En el [primer campeonato](methodology.es.md) cada par se jugó exactamente una vez.

## 3. Leer una posición

Chess960v2 numera las disposiciones **del 1 al 960** sumando uno al índice de Scharnagl. La posición clásica es la **n.º 519** (índice 518, `RNBQKBNR`). El [generador de posiciones](../supabase/seed.sql) utiliza esta numeración.

Ambas filas se leen desde la columna a hasta la h, también para las negras. El programa utiliza las iniciales inglesas `K` para el rey, `Q` para la dama, `R` para la torre, `B` para el alfil y `N` para el caballo. Las mayúsculas indican las blancas y las minúsculas, las negras.

En la [partida n.º 543746](https://chess960v2.com/es/results/game/543746), las blancas jugaron con la posición n.º 386 y las negras con la n.º 737. Las dos filas se muestran desde el lado de las blancas.

| Posición inicial | a → h |
|---|:---:|
| Negras · n.º 737 | ![bbrknnqr](../server/web/public/img/b/bbrknnqr.png)<br>`bbrknnqr` |
| Blancas · n.º 386 | ![BQRBNNKR](../server/web/public/img/w/BQRBNNKR.png)<br>`BQRBNNKR` |

La siguiente cadena FEN procede del registro PGN de esa partida. Abre la partida en modo Chess960 para que el visor interprete correctamente los derechos de enroque.

```text
bbrknnqr/pppppppp/8/8/8/8/PPPPPPPP/BQRBNNKR w KQkq - 0 1
```

## 4. Enroque

El enroque cuenta como una sola jugada y cada bando puede enrocar una vez por partida. La torre que interviene se determina por el lado del rey en el que empezó. La posición inicial de la dama es irrelevante.

| Enroque | Torre que interviene | Casillas finales de las blancas | Casillas finales de las negras |
|---|---|---|---|
| Corto `O-O` | Del lado de la columna h | Rey g1, torre f1 | Rey g8, torre f8 |
| Largo `O-O-O` | Del lado de la columna a | Rey c1, torre d1 | Rey c8, torre d8 |

- Ni el rey ni la torre original que participa en el enroque pueden haberse movido antes. Volver a la casilla de origen no restablece el derecho de enroque. Otra torre no puede heredarlo.
- Hay que comprobar el recorrido de ambas piezas por la fila, incluidas las casillas de destino. Solo el rey y la torre que enrocan pueden ocupar casillas de esos recorridos.
- El rey no puede estar en jaque al empezar, pasar por una casilla atacada ni quedar en jaque al terminar. También hay que comprobar la posición tras el movimiento de la torre. Un ataque a la torre por sí solo no impide el enroque.

Las dos piezas pueden desplazarse o intercambiar sus casillas. Si una ya está en su casilla final, solo se mueve la otra. Al jugar en un tablero físico, anunciar el enroque evita confusiones.

En la **posición n.º 4** (`BQNNRKRB`), las blancas pueden enrocar en la primera jugada intercambiando el rey de f1 y la torre de g1. En la [partida n.º 543746](https://chess960v2.com/es/results/game/543746), las negras enrocaron en la jugada 16. Cuando las blancas respondieron con `17.O-O`, el rey permaneció en g1 y solo la torre se desplazó de h1 a f1.

## 5. Desarrollo y final de la partida

Las blancas empiezan y los bandos alternan los turnos. Se aplican las reglas habituales de movimiento, captura, captura al paso, promoción y jaque. Ninguna jugada puede dejar al propio rey en jaque. El jaque mate da la victoria. El ahogado y la posición muerta, en la que ninguna secuencia de jugadas legales permite dar mate, son tablas.

Los [artículos 5, 6 y 9](https://handbook.fide.com/chapter/e012023) regulan el abandono, la caída de bandera, las tablas por acuerdo y las reclamaciones de tablas. El jugador al que le toca mover puede reclamar tablas por triple repetición o tras 50 jugadas de cada bando sin mover peones ni hacer capturas. También puede declarar la jugada que se propone hacer si esta cumple la condición. Las tablas son automáticas a la quinta aparición de la posición o tras 75 jugadas de ese tipo por bando. El mate en la última jugada tiene prioridad.

Las repeticiones no tienen que ser consecutivas. Deben coincidir el turno, el tipo y color de las piezas en cada casilla, los derechos de enroque y las posibilidades legales de captura al paso. Una torre que sale y vuelve puede hacer que dos posiciones de aspecto idéntico sean distintas.

El campeonato de motores [automatizó algunas decisiones de tablas](methodology.es.md). Los dos segundos por jugada y el sistema de clasificación eran condiciones propias de esa competición.
