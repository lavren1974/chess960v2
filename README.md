# Chess960v2

🌐 **English** · [Русский](doc/README.ru.md) · [Deutsch](doc/README.de.md) · [Français](doc/README.fr.md) · [Español](doc/README.es.md)

**What if White and Black could choose their starting positions independently?** In Chess960v2, each side has 960 ways to arrange its back rank. The bishops start on opposite-colored squares, and the king starts between the rooks. Pawns start on their usual squares, and Chess960 castling rules apply.

[Project website](https://chess960v2.com/en) · [Standings by starting position](https://chess960v2.com/en/standings960?champ=1) · [Game archive](https://chess960v2.com/en/results/all?champ=1) · [Local setup](doc/setup.md)

## First championship

Stockfish 15.1 played both sides in all **960 × 960 = 921,600** combinations of starting positions, with two seconds per move. Each position played 960 games as White and 960 as Black.

Position #386 won the championship with 789.5 points as White and 644 as Black. Its mirror image, #764, finished second. Position #737 finished 397th but beat the champion with both colors.

| Starting position | Back rank (a to h) | Place | Points out of 1,920 |
|---|---|---:|---:|
| #386 | `BQRBNNKR` | 1 | 1,433.5 |
| #764 | `RKNNBRQB` | 2 | 1,417.5 |
| #737 | `BBRKNNQR` | 397 | 988 |
| #519 (standard chess) | `RNBQKBNR` | 576 | 911.5 |

## Run a single game

You can run a game without a database. Install Go 1.26 or later and [Stockfish](https://stockfishchess.org/download/). The example assumes that `stockfish` is on your `PATH`. You can also set `engine` to the path of the UCI engine in a local copy of the [sample configuration](server/game/config.sample.json) and pass that file to `-config`.

```sh
cd server/game
go run . -config config.sample.json -out sample.pgn BQRBNNKR bbrknnqr
```

White plays #386 and Black plays #737. Enter both back ranks from the a-file to the h-file, using uppercase letters for White and lowercase for Black.

Open `sample.pgn` in a viewer that supports Chess960. The sample configuration allows just 100 ms per move, so the result may differ from [the game in the first championship](https://chess960v2.com/en/results/game/543746).

## Repository layout

| Path | Contents |
|---|---|
| [server/game](server/game) | A Go program that runs UCI engines, generates PGN files, and updates standings and Elo ratings in Supabase. |
| [server/web](server/web) | A Next.js website with standings, ratings, game replays, starting positions, and in-browser analysis. The site supports five languages. |
| [supabase](supabase) | The database schema for a new Supabase project and an optional two-game demo. |
| [doc/setup.md](doc/setup.md) | Instructions for configuring the environment, running both components, and verifying the results. |

To run your own tournament, create a Supabase project and a game schedule. The [demo script](supabase/seed.sql) generates all 960 starting positions and schedules two games with colors reversed. You can browse the [first championship archive](https://chess960v2.com/en/results/all?champ=1) on the project website.

## License and third-party components

Chess960v2 is available under the [MIT License](LICENSE).

The bundled Chess960 library retains its [original MIT license](server/game/internal/chess960/LICENSE). See [NOTICE.md](server/game/internal/chess960/NOTICE.md) for attribution and local changes.

The website installs [Stockfish.js](https://github.com/nmrugg/stockfish.js) via pnpm for in-browser analysis. The game runner uses a separately installed UCI engine. Each engine is distributed under its own license.
