# [![Chess960v2](doc/images/banner.svg)](https://chess960v2.com/en)

🌐 **English** · [Русский](doc/README.ru.md) · [Deutsch](doc/README.de.md) · [Français](doc/README.fr.md) · [Español](doc/README.es.md)

**What if White and Black could choose their starting positions independently?** In Chess960v2, each side has 960 ways to arrange its back rank. The bishops start on opposite-colored squares, and the king starts between the rooks. Pawns start on their usual squares, and Chess960 castling rules apply.

[Official rules](doc/rules.md) · [First championship methodology](doc/methodology.md) · [Local setup](doc/setup.md)<br>
[Project website](https://chess960v2.com/en) · [Standings by starting position](https://chess960v2.com/en/standings960?champ=1) · [Game archive](https://chess960v2.com/en/results/all?champ=1)

## First championship

Stockfish 15.1 played both sides in all **960 × 960 = 921,600** combinations of starting positions, with two seconds per move. Each position played 960 games as White and 960 as Black.

Position #386 won the championship with 789.5 points as White and 644 as Black. Its mirror image, #764, finished second. Position #737 finished 397th but beat the champion with both colors.

| Starting position (a–h) | Place | Points out of 1,920 |
|:---:|---:|---:|
| ![BQRBNNKR](server/web/public/img/w/BQRBNNKR.png)<br>**#386** · `BQRBNNKR` | 1 | 1,433.5 |
| ![RKNNBRQB](server/web/public/img/w/RKNNBRQB.png)<br>**#764** · `RKNNBRQB` | 2 | 1,417.5 |
| ![BBRKNNQR](server/web/public/img/w/BBRKNNQR.png)<br>**#737** · `BBRKNNQR` | 397 | 988 |
| ![RNBQKBNR](server/web/public/img/w/RNBQKBNR.png)<br>**#519** · `RNBQKBNR` (standard chess) | 576 | 911.5 |

**[Season 1 downloads](https://github.com/lavren1974/chess960v2/releases)** · All 921,600 games (PGN), standings and Elo data (CSV) · `v1.0.0`

## Run a single game

You can run a game without a database. Install Go 1.26 or later and [Stockfish](https://stockfishchess.org/download/). The example assumes that `stockfish` is on your `PATH`. You can also set `engine` to the path of the UCI engine in a local copy of the [sample configuration](server/game/config.sample.json) and pass that file to `-config`.

```sh
cd server/game
go run . -config config.sample.json -out sample.pgn BQRBNNKR bbrknnqr
```

White plays #386 and Black plays #737. Enter both back ranks from the a-file to the h-file, using uppercase letters for White and lowercase for Black.

Open `sample.pgn` in a viewer that supports Chess960. The sample configuration allows just 100 ms per move, so the result may differ from [the game in the first championship](https://chess960v2.com/en/results/game/543746).

## Explore Chess960v2

<table>
  <tr>
    <th width="50%"><a href="https://chess960v2.com/en">Starting positions</a></th>
    <th width="50%"><a href="https://chess960v2.com/en/standings960?champ=1">Championship standings</a></th>
  </tr>
  <tr>
    <td><img src="doc/images/en/home.png" alt="Home page with different starting positions for White and Black"></td>
    <td><img src="doc/images/en/standings.png" alt="Top ten starting positions in the first championship, led by #386"></td>
  </tr>
</table>

In [game #543746](https://chess960v2.com/en/results/game/543746), Black castled with `16...O-O` and White replied `17.O-O`. Stockfish 15.1 played both sides. The board below shows Stockfish 19 analyzing the position in the browser.

![Position after 17.O-O in game #543746, with the move list and Stockfish 19 analysis](doc/images/en/analysis.png)

## Repository layout

| Path | Contents |
|---|---|
| [server/game](server/game) | A Go program that runs UCI engines, generates PGN files, and updates standings and Elo ratings in Supabase. |
| [server/web](server/web) | A Next.js website with standings, ratings, game replays, starting positions, and in-browser analysis. The site supports five languages. |
| [supabase](supabase) | The database schema for a new Supabase project and an optional two-game demo. |
| [doc/rules.md](doc/rules.md) | How to choose and record a starting position, castle and finish a game. |
| [doc/methodology.md](doc/methodology.md) | Pairings, engine settings, scoring, corrections and archive verification. |
| [doc/setup.md](doc/setup.md) | Instructions for configuring the environment, running both components, and verifying the results. |

To run your own tournament, create a Supabase project and a game schedule. The [demo script](supabase/seed.sql) generates all 960 starting positions and schedules two games with colors reversed. You can browse the [first championship archive](https://chess960v2.com/en/results/all?champ=1) on the project website.

## License and third-party components

Chess960v2 is available under the [MIT License](LICENSE).

The bundled Chess960 library retains its [original MIT license](server/game/internal/chess960/LICENSE). See [NOTICE.md](server/game/internal/chess960/NOTICE.md) for attribution and local changes.

The website installs [Stockfish.js](https://github.com/nmrugg/stockfish.js) via pnpm for in-browser analysis. The game runner uses a separately installed UCI engine. Each engine is distributed under its own license.
