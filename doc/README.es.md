# [![Chess960v2](images/banner.svg)](https://chess960v2.com/es)

🌐 [English](../README.md) · [Русский](README.ru.md) · [Deutsch](README.de.md) · [Français](README.fr.md) · **Español**

**¿Qué pasaría si las blancas y las negras pudieran elegir su posición inicial de forma independiente?** En Chess960v2, cada bando tiene 960 formas de colocar las piezas en su primera fila. Los alfiles ocupan casillas de distinto color y el rey se sitúa entre las dos torres. Los peones parten de sus casillas habituales. El enroque sigue las reglas del Chess960.

[Reglas oficiales](rules.es.md) · [Metodología del primer campeonato](methodology.es.md) · [Instalación local (en inglés)](setup.md)<br>
[Sitio web del proyecto](https://chess960v2.com/es) · [Clasificación por posición inicial](https://chess960v2.com/es/standings960?champ=1) · [Archivo de partidas](https://chess960v2.com/es/results/all?champ=1)

## Primer campeonato

Stockfish 15.1 jugó con ambos bandos en las **960 × 960 = 921 600** combinaciones de posiciones iniciales, con dos segundos por jugada. Cada posición disputó 960 partidas con blancas y 960 con negras.

La posición n.º 386 ganó el campeonato al sumar 789,5 puntos con blancas y 644 con negras. Su reflejo, la posición n.º 764, quedó en segundo lugar. La posición n.º 737 terminó en el puesto 397, pero venció a la campeona con ambos colores.

| Posición inicial (a–h) | Puesto | Puntos de 1 920 |
|:---:|---:|---:|
| ![BQRBNNKR](../server/web/public/img/w/BQRBNNKR.png)<br>**N.º 386** · `BQRBNNKR` | 1 | 1 433,5 |
| ![RKNNBRQB](../server/web/public/img/w/RKNNBRQB.png)<br>**N.º 764** · `RKNNBRQB` | 2 | 1 417,5 |
| ![BBRKNNQR](../server/web/public/img/w/BBRKNNQR.png)<br>**N.º 737** · `BBRKNNQR` | 397 | 988 |
| ![RNBQKBNR](../server/web/public/img/w/RNBQKBNR.png)<br>**N.º 519** · `RNBQKBNR` (ajedrez clásico) | 576 | 911,5 |

**[Descargar los datos del primer campeonato](https://github.com/lavren1974/chess960v2/releases)** · Las 921 600 partidas en PGN, las clasificaciones y las puntuaciones Elo en CSV · `v1.0.0`

## Cómo ejecutar una partida

Puedes ejecutar una partida sin base de datos. Instala Go 1.26 o una versión posterior y [Stockfish](https://stockfishchess.org/download/). En este ejemplo se da por hecho que el comando `stockfish` está disponible en `PATH`. También puedes crear una copia local del [archivo de configuración de ejemplo](../server/game/config.sample.json), indicar la ruta del ejecutable del motor UCI en el campo `engine` y pasar la ruta de esa copia a la opción `-config`.

```sh
cd server/game
go run . -config config.sample.json -out sample.pgn BQRBNNKR bbrknnqr
```

Las blancas juegan con la posición n.º 386 y las negras con la n.º 737. Para ambos bandos, escribe las piezas desde la columna a hasta la h. Usa mayúsculas para las blancas y minúsculas para las negras.

Abre `sample.pgn` en un visor de partidas compatible con Chess960. La configuración de ejemplo solo concede 100 ms por jugada, por lo que el resultado puede diferir del de [la partida del primer campeonato](https://chess960v2.com/es/results/game/543746).

## Explora Chess960v2

<table>
  <tr>
    <th width="50%"><a href="https://chess960v2.com/es">Posiciones iniciales</a></th>
    <th width="50%"><a href="https://chess960v2.com/es/standings960?champ=1">Clasificación final</a></th>
  </tr>
  <tr>
    <td><img src="images/es/home.png" alt="Página de inicio con distintas posiciones iniciales para las blancas y las negras"></td>
    <td><img src="images/es/standings.png" alt="Las diez mejores posiciones del primer campeonato, con la n.º 386 en cabeza"></td>
  </tr>
</table>

En la [partida n.º 543746](https://chess960v2.com/es/results/game/543746), las negras hicieron el enroque corto `16...O-O` y las blancas respondieron con `17.O-O`. Stockfish 15.1 jugó con ambos bandos. La captura muestra el análisis de la posición con Stockfish 19 en el navegador.

![Posición tras 17.O-O en la partida n.º 543746, lista de jugadas y análisis de Stockfish 19](images/es/analysis.png)

## Estructura del repositorio

| Ruta | Contenido |
|---|---|
| [server/game](../server/game) | Un programa en Go que ejecuta motores UCI, genera archivos PGN y actualiza la clasificación del torneo y las puntuaciones Elo en Supabase. |
| [server/web](../server/web) | Un sitio web en Next.js con clasificaciones, puntuaciones Elo, reproducción de partidas, posiciones iniciales y análisis en el navegador. Está disponible en cinco idiomas. |
| [supabase](../supabase) | El esquema de la base de datos para un nuevo proyecto de Supabase y una demostración opcional de dos partidas. |
| [doc/rules.es.md](rules.es.md) | Elección y notación de la posición inicial, enroque y final de la partida. |
| [doc/methodology.es.md](methodology.es.md) | Emparejamientos, ajustes del motor, puntuación, correcciones y verificación del archivo. |
| [doc/setup.md](setup.md) | Una guía en inglés para configurar el entorno, iniciar ambos componentes y comprobar los resultados. |

Para organizar tu propio torneo, crea un proyecto de Supabase y prepara un calendario de partidas. El [script de demostración](../supabase/seed.sql) genera las 960 posiciones iniciales y programa dos partidas con los colores invertidos en la segunda. Puedes consultar el [archivo del primer campeonato](https://chess960v2.com/es/results/all?champ=1) en el sitio web del proyecto.

## Licencia y componentes de terceros

Chess960v2 se distribuye bajo la [licencia MIT](../LICENSE).

La biblioteca Chess960 incluida en el proyecto conserva su [licencia MIT original](../server/game/internal/chess960/LICENSE). El archivo [NOTICE.md](../server/game/internal/chess960/NOTICE.md) recoge los créditos y describe las modificaciones locales.

Para el análisis en el navegador, el sitio web utiliza [Stockfish.js](https://github.com/nmrugg/stockfish.js), que se instala mediante pnpm. El programa que ejecuta las partidas utiliza un motor UCI instalado por separado. Cada motor se distribuye bajo su propia licencia.
