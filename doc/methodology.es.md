# Metodología del primer campeonato de Chess960v2

🌐 [English](methodology.md) · [Русский](methodology.ru.md) · [Deutsch](methodology.de.md) · [Français](methodology.fr.md) · **Español**

[Descripción del proyecto](README.es.md) · [Reglas del juego](rules.es.md)

**Stockfish 15.1 jugó los 921 600 pares ordenados de posiciones iniciales.** Queríamos saber cuántos puntos obtendría cada disposición al enfrentarse a todas las posibles disposiciones rivales una vez con blancas y otra con negras. Las primeras partidas se jugaron el 22 de enero de 2026. La última terminó el 15 de diciembre de 2026, hora de Moscú.

[Clasificación final](https://chess960v2.com/es/standings960?champ=1) · [Archivo de partidas](https://chess960v2.com/es/results/all?champ=1) · [Instalación local (en inglés)](setup.md)

## 1. Emparejamientos

Cada una de las 960 [disposiciones](rules.es.md) tiene dos entradas en la base de datos. Para la disposición `n`, el identificador de las blancas es `1000 + n` y el de las negras, `2000 + n`. Cada entrada tiene sus propios puntos y su propio Elo.

- Se disputaron **960 rondas de 960 partidas**. En cada ronda, cada disposición jugó una vez con blancas y otra con negras.
- Las blancas mantuvieron el orden numérico. La lista de las negras se mezcló al azar antes de la [primera ronda](https://chess960v2.com/es/results/round/1?champ=1). En cada ronda posterior, el último elemento de esa lista pasó al principio y los demás se desplazaron un lugar a la derecha.
- Por ejemplo, las negras n.º 346 se enfrentaron a las blancas n.º 1 en la primera ronda y a las blancas n.º 2 en la segunda. Al cabo de 960 rondas se había jugado cada par ordenado exactamente una vez, incluidos los 960 pares con disposiciones idénticas.

En total, cada disposición jugó 1 920 partidas entre ambos colores. El calendario estaba fijado de antemano. El motor no tenía que anticipar la elección del rival.

## 2. Motor y ritmo de juego

En cada partida se enfrentaron dos instancias de **Stockfish 15.1**. Antes de cada búsqueda, el motor recibía la posición inicial en formato FEN y la lista de movimientos ya realizados. El [programa del torneo](../server/game/engine.go) utilizó el modo Chess960 y la evaluación clásica con NNUE desactivado expresamente. Cada instancia disponía de un hilo y una tabla de transposiciones de 512 MiB. Se desactivó el cálculo durante el turno rival. Con `MultiPV = 1`, el motor jugaba la mejor opción encontrada sin elegir al azar entre varias candidatas.

Cada bando tenía **2 segundos por jugada** (`go movetime 2000`). El tiempo sobrante no se acumulaba. No se fijó una profundidad de búsqueda. El sitio utiliza Stockfish 19 para el análisis independiente en el navegador.

Para probar estos ajustes, copia [config.sample.json](../server/game/config.sample.json) en `server/game/config.json`. Indica en `engine` la ruta del ejecutable de Stockfish 15.1 y asigna los siguientes valores a los campos correspondientes. El ejemplo original solo concede 100 ms por jugada.

```json
{
  "search_mode": "time",
  "time_per_move_ms": 2000,
  "enable_chess960": true,
  "enable_nnue": false,
  "threads": 1,
  "hash_size_mb": 512,
  "multi_pv": 1,
  "enforce_draws": true,
  "max_moves": 1000
}
```

Desde `server/game` puedes ejecutar esta partida sin base de datos.

```sh
go run . -config config.json -out example.pgn BQRBNNKR bbrknnqr
```

Compárala con la [partida n.º 543746](https://chess960v2.com/es/results/game/543746). Con un tiempo fijo, el número de posiciones examinadas depende del equipo y de su carga. Las jugadas pueden variar. El [calendario de demostración](../supabase/seed.sql) solo contiene dos partidas.

## 3. Final de las partidas

El mate tiene prioridad. El programa también detectaba el ahogado y el material insuficiente para dar mate. Esto incluye los dos reyes solos, rey y alfil o rey y caballo contra rey solo, y posiciones en las que, aparte de los reyes, solo quedan alfiles en casillas de un mismo color.

En el campeonato de motores no era necesario reclamar tablas. La partida terminaba automáticamente en la **tercera aparición efectiva de una posición** o tras **100 medias jugadas consecutivas** sin mover peones ni hacer capturas. Una media jugada es un movimiento de un solo bando. No bastaba con que se pudieran reclamar tablas anunciando una jugada futura. La [comparación de posiciones](../server/game/internal/chess960/position.go) tiene en cuenta el turno, las piezas y sus casillas, los derechos de enroque y las capturas al paso legales. La posición inicial también cuenta. Ninguna partida alcanzó el límite de seguridad de 1 000 jugadas completas.

| Motivo de finalización | Partidas |
|---|---:|
| Jaque mate | 358 537 |
| Ahogado | 4 756 |
| Material insuficiente para dar mate | 272 055 |
| Triple repetición de la posición | 204 667 |
| Regla de las 50 jugadas | 81 585 |
| **Total** | **921 600** |

El balance final fue de **249 250 victorias de las blancas, 563 063 tablas y 109 287 victorias de las negras**. Todas las partidas decisivas terminaron en mate.

## 4. Puntuación y desempate

Una victoria valía 1 punto, unas tablas ½ punto y una derrota 0 puntos. Para el [desempate Sonneborn-Berger](../server/game/berger/compute.go), se multiplicó el resultado de cada partida por la puntuación final del rival **con el color que llevaba** y se sumaron los productos. Unas tablas contra un participante con 600 puntos aportan 300 al desempate.

La [clasificación general](../server/web/src/components/standings/standings-960-utils.ts) suma los puntos de ambos colores y, por separado, sus dos valores de desempate. Se ordena primero por puntos y después por Sonneborn-Berger, de mayor a menor. Si persiste el empate, el sitio da prioridad a quien haya jugado más partidas y, por último, al número de disposición más bajo. Todas las disposiciones jugaron 1 920 partidas.

**Ganó la n.º 386** al sumar 789,5 puntos con blancas y 644 con negras, un total de **1 433,5 sobre 1 920**. Su desempate fue de 314 252,25 + 348 563,50 = 662 815,75.

## 5. Historial Elo

El Elo se calcula por separado para cada color y no determina la posición en la clasificación. Los 1 920 participantes empezaron con **2 000** y **K = 20**. Para un jugador con Elo `R` frente a un rival con Elo `R_opponent`, `S` representa el resultado de la partida y `E` la puntuación esperada.

```text
E = 1 / (1 + 10^((R_opponent - R) / 400))
R_new = floor(R + 20 × (S - E) + 0.5)
```

El [cálculo](../server/game/main.go) utiliza ambos valores Elo anteriores a la partida. Cada nueva puntuación se redondea al entero más próximo y, en caso de equidistancia, al superior. Para el recálculo final se ordenaron las partidas por la marca de tiempo original `recorded_at` del registro Elo de las blancas y, en caso de empate, por `match_id`. Así se conservó el orden original de las actualizaciones incluso en las partidas simultáneas o reanudadas más tarde.

La revisión permitió restablecer los dos registros Elo de la [partida n.º 711807](https://chess960v2.com/es/results/game/711807). Tras las tablas, las blancas pasaron de 2005 a 2004 y las negras de 1955 a 1956.

## 6. Correcciones y verificación

Después de la ronda 960, al reproducir el archivo detectamos **2 975 partidas declaradas tablas antes de tiempo**. Las piezas y el turno coincidían, pero los derechos de enroque habían cambiado. En la [partida n.º 152](https://chess960v2.com/es/results/game/152), las blancas aún conservaban el derecho al enroque largo tras `16...Qxa2`. La torre se movió en la jugada 17. Tras `20...Qa2`, la posición con los nuevos derechos solo había aparecido dos veces. Al reanudar la partida, `21.Ra1` produjo la tercera aparición de la posición que ya se había dado tras `17.Ra1` y `19.Ra1`.

1. Conservamos todas las jugadas originales y reanudamos cada partida en el punto en que se había detenido. Stockfish 15.1 empezó con la tabla de transposiciones vacía y recibió la FEN inicial y todo el historial UCI antes de cada búsqueda. Se añadieron **53 518 medias jugadas** al mismo ritmo de juego.
2. **2 856** partidas siguieron siendo tablas. Las blancas ganaron **78** y las negras **41**. Los totales anteriores incluyen los **119** resultados modificados. Recalculamos las clasificaciones, los desempates y el historial Elo.
3. Verificamos de forma independiente todas las continuaciones con Python (paquete `chess` 1.11.2) y Go. Tras la importación en una nueva base SQLite, la aplicación de escritorio reprodujo sin errores **921 600 partidas**, **147 407 888 medias jugadas** y **1 255 461 enroques**. Se comprobaron todas las posiciones finales y los motivos de finalización. Los **1 843 200** registros Elo forman historiales continuos.

La última partida en terminar fue la [n.º 917730](https://chess960v2.com/es/results/game/917730) de la ronda 956. La regla de las 50 jugadas se aplicó tras `118.Ka5`. El campeonato concluyó el **15 de diciembre de 2026 a las 00:08:07, hora de Moscú** (14 de diciembre a las 21:08:07 UTC). La etiqueta PGN `Date` conserva la fecha original de la partida.

La suma de comprobación SHA-256 del **archivo PGN final sin comprimir** (1 201 588 339 bytes) es `f5f4b24a46b56f219a77c8c468b4d32f292364e3e03ae167f767c4cd0171690c`.

## 7. Interpretación de los resultados

Cada disposición se enfrentó al mismo conjunto de rivales con ambos colores. Solo hay una observación por par ordenado. La puntuación mide el rendimiento con este motor y este ritmo de juego. No demuestra una victoria forzada ni permite predecir cómo se clasificarían esas disposiciones en un torneo entre personas.

## 8. Descargar y verificar los datos

En [GitHub Releases](https://github.com/lavren1974/chess960v2/releases), abre **v1.0.0** y despliega **Assets**. Los datos del campeonato se ofrecen por separado del código fuente. Descarga el archivo que te interese o los seis para realizar la verificación.

| Archivo | Contenido |
|---|---|
| `chess960v2-season-1-pgn.zip` | Extrae `chess960v2-season-1.pgn`. Usa un visor compatible con Chess960 que lea la `FEN` de cada partida. Los dos bandos pueden tener disposiciones distintas. |
| `chess960v2-season-1-standings.csv` | Las 960 disposiciones por orden de clasificación general. La suma de `white_points` y `black_points` da `points`. |
| `chess960v2-season-1-statistics.csv` | 960 filas para las blancas y otras 960 para las negras. Cada color tiene su propia clasificación y sus puntuaciones Elo inicial y final. |
| `chess960v2-season-1-games.csv.gz` | Índice comprimido con gzip en el orden del PGN. Incluye la ronda, los números de ambas disposiciones, el resultado, el motivo de finalización, el número de medias jugadas y el orden de cálculo del Elo. |
| `METHODOLOGY.md` | Versión inglesa de esta guía con enlaces al código fuente de la versión. |
| `SHA256SUMS` | Sumas de verificación SHA-256 de los cinco archivos anteriores antes de descomprimirlos. |

Los CSV usan UTF-8, la coma para separar campos y el punto para los decimales. Importa `result` como texto para conservar `1-0`, `0-1` y `1/2-1/2`. El campo `position_id` va de 1 a 960 y `scharnagl_index` de 0 a 959. Lee `back_rank` de la columna a a la h. El campo `score_pct` equivale a 100 × puntos / partidas.

En el índice, `match_id` corresponde al número de partida en el sitio y a su posición en el PGN, empezando por 1. Por ejemplo, en la [partida 543746](https://chess960v2.com/es/results/game/543746) se enfrentaron `w-386` y `b-737`. Para recalcular el Elo, ordena las filas por el valor numérico de `elo_order` de menor a mayor antes de aplicar la fórmula de la sección 5.

Ejecuta el [script de verificación](verify-season-1.py) desde la raíz del repositorio con Python 3.11 o posterior. Sustituye `PATH_TO_ASSETS` por la carpeta que contiene los seis archivos originales. El script comprueba las sumas y recalcula las clasificaciones, los desempates y el Elo a partir del índice, sin base de datos ni motor de ajedrez.

```sh
python doc/verify-season-1.py "PATH_TO_ASSETS"
```
