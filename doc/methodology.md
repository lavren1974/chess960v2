# How the first Chess960v2 championship was run

🌐 **English** · [Русский](methodology.ru.md) · [Deutsch](methodology.de.md) · [Français](methodology.fr.md) · [Español](methodology.es.md)

[Project overview](../README.md) · [Rules](rules.md)

**Stockfish 15.1 played all 921,600 ordered pairs of starting positions.** The experiment asked how many points each arrangement would score against every opposing setup, once as White and once as Black. The first games took place on 22 January 2026. The final game ended on 15 December 2026, Moscow time.

[Final standings](https://chess960v2.com/en/standings960?champ=1) · [Game archive](https://chess960v2.com/en/results/all?champ=1) · [Local setup](setup.md)

## 1. Pairings

The [numbering scheme](rules.md) gives each of the 960 arrangements two entries. For position `n`, the database uses `1000 + n` for White and `2000 + n` for Black. The two entries have separate scores and ratings.

- Each of the **960 rounds** contained **960 games**. Every position played once with each color in every round.
- White stayed in numerical order. Black started in a shuffled order in [round 1](https://chess960v2.com/en/results/round/1?champ=1). Each round moved the last Black entry to the front and shifted the others one place to the right.
- For example, Black #346 met White #1 in round 1 and White #2 in round 2. After 960 rounds, every ordered pair had occurred exactly once, including the 960 pairs with identical setups.

That gives 1,920 games per arrangement across both colors. The championship measured the positions under a fixed schedule. No player had to predict an opponent's choice.

## 2. Engine and time control

Two instances of **Stockfish 15.1** played each game. Each search received the initial FEN and the moves played so far. The [runner](../server/game/engine.go) used Chess960 mode, classical evaluation with NNUE explicitly disabled, one thread per engine and a 512 MiB hash table per engine. Pondering was off. With `MultiPV = 1` the engine played its best move without a random draw among candidate moves.

Each side received **2 seconds per move** (`go movetime 2000`). Unused time did not carry over. The search had no fixed depth target. Stockfish 19 in the web viewer provides separate analysis.

To try these settings, copy [config.sample.json](../server/game/config.sample.json) to `server/game/config.json`, set `engine` to your Stockfish 15.1 executable and replace the following fields. The sample itself uses 100 ms per move.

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

From `server/game`, run this pairing without a database.

```sh
go run . -config config.json -out example.pgn BQRBNNKR bbrknnqr
```

Compare it with [game #543746](https://chess960v2.com/en/results/game/543746). The number of positions searched in two seconds depends on hardware and load, so a repeat run can produce different moves. The [demo schedule](../supabase/seed.sql) covers only two games.

## 3. How games ended

Checkmate takes precedence. The runner also recognized stalemate and insufficient material, including bare kings, a lone bishop or knight against a king, or only kings and bishops with all bishops on squares of one color.

Unlike a human game with draw claims, the championship ended a game automatically on the **third actual occurrence** of a position or after **100 consecutive plies** without a pawn move or capture. A ply is one move by one side. A possible claim based on a move yet to be played did not count. The [repetition key](../server/game/internal/chess960/position.go) includes the side to move, pieces and squares, castling rights and any legal en passant capture. The initial position counts. The safety limit of 1,000 full moves was never reached.

| Termination | Games |
|---|---:|
| Checkmate | 358,537 |
| Stalemate | 4,756 |
| Insufficient material | 272,055 |
| Threefold repetition | 204,667 |
| 50-move rule | 81,585 |
| **Total** | **921,600** |

The final results were **249,250 White wins, 563,063 draws and 109,287 Black wins**. Every decisive game ended in checkmate.

## 4. Points and tie-breaks

A win earned 1 point, a draw ½ and a loss 0. For each color entry, the [Sonneborn–Berger score](../server/game/berger/compute.go) is the sum over its games of the game score multiplied by the opposing **color entry's** final points. A draw against an entry that scored 600 contributes 300.

The [combined standings](../server/web/src/components/standings/standings-960-utils.ts) add the two colors' points and, separately, their tie-break scores. Higher points come first, then higher Sonneborn–Berger. If both scores are equal, the site favors more games played and finally the lower position number. Every position finished all 1,920 games.

**#386 won** with 789.5 points as White and 644 as Black, totaling **1,433.5 out of 1,920**. Its combined tie-break was 314,252.25 + 348,563.50 = 662,815.75.

## 5. Elo history

Elo tracks each color entry separately and does not decide the champion. All 1,920 entries began at **2,000**, with **K = 20**. For a player rated `R` against `R_opponent`, let `S` be the score for this game and `E` the expected score.

```text
E = 1 / (1 + 10^((R_opponent - R) / 400))
R_new = floor(R + 20 × (S - E) + 0.5)
```

The [rating calculation](../server/game/main.go) uses both pre-game ratings and rounds each new rating to the nearest integer, with halves rounded up. The final recalculation followed the original `recorded_at` of White's Elo record, breaking ties by `match_id`. This preserves the order of rating events even when games finished in parallel or were resumed later.

The audit restored both rating records for [game #711807](https://chess960v2.com/en/results/game/711807). The draw took White from 2005 to 2004 and Black from 1955 to 1956.

## 6. Corrections and verification

After round 960, replaying the archive found **2,975 premature draws**. The pieces and side to move had repeated, but castling rights had changed. In [game #152](https://chess960v2.com/en/results/game/152), White still had the right to castle on the c-side after `16...Qxa2`. The rook moved on move 17. After `20...Qa2` the position with the new rights had occurred only twice. The continuation `21.Ra1` brought back the position after `17.Ra1` and `19.Ra1` for the third time.

1. We preserved every original move and resumed each affected game from its stopping point. Stockfish 15.1 started with an empty search cache and received the initial FEN and full UCI history before every search. The continuations added **53,518 plies** at the same time control.
2. Of those games, **2,856** remained draws, **78** became White wins and **41** became Black wins. The **119** changed scores are included in the totals above. We rebuilt standings, tie-breaks and Elo history.
3. We cross-checked all continuations with Python (`chess` 1.11.2) and Go. After a fresh SQLite import, the desktop application replayed **921,600 games**, **147,407,888 plies** and **1,255,461 castling moves** without error. All final positions and reasons for termination were checked. The **1,843,200** Elo records form continuous histories.

The last game to finish was [#917730](https://chess960v2.com/en/results/game/917730) from round 956. The 50-move rule ended it after `118.Ka5` on **15 December 2026 at 00:08:07 MSK** (14 December, 21:08:07 UTC). This completion time determines the championship end date. The PGN `Date` tag records the original game date.

The SHA-256 of the **uncompressed final PGN** (1,201,588,339 bytes) is `f5f4b24a46b56f219a77c8c468b4d32f292364e3e03ae167f767c4cd0171690c`.

## 7. What the results mean

Every position faced the same complete field in both colors. Each ordered pairing has only one observation. A higher score describes performance under this engine and time control. It cannot establish a forced win or tell us how human players would rank the same positions.

## 8. Download and check the data

In [GitHub Releases](https://github.com/lavren1974/chess960v2/releases), open **v1.0.0** and expand **Assets**. The tournament files are separate from the source code. Pick the file you need or download all six for verification.

| File | Contents |
|---|---|
| `chess960v2-season-1-pgn.zip` | Extract `chess960v2-season-1.pgn`. Use a Chess960 viewer that reads each game's `FEN`. The two sides can have different setups. |
| `chess960v2-season-1-standings.csv` | 960 positions in overall finishing order. `white_points` and `black_points` add up to `points`. |
| `chess960v2-season-1-statistics.csv` | 960 White entries followed by 960 Black entries, ranked separately. Each has its own initial and final Elo. |
| `chess960v2-season-1-games.csv.gz` | A gzip-compressed index in PGN order. Each row gives the round, both position numbers, result, termination, ply count and rating order. |
| `METHODOLOGY.md` | English copy of this guide with links to the tagged source. |
| `SHA256SUMS` | SHA-256 checksums of the five files above, before extraction. |

The CSV files use UTF-8, commas and a decimal point. Import `result` as text to preserve `1-0`, `0-1` and `1/2-1/2`. The field `position_id` runs from 1 to 960, `scharnagl_index` from 0 to 959. Read `back_rank` from a to h. The field `score_pct` is 100 × points / games.

In the index, `match_id` is both the website game number and the one-based game number in the PGN. For example, [game 543746](https://chess960v2.com/en/results/game/543746) is `w-386` against `b-737`. To reproduce Elo, sort numerically by `elo_order` ascending before applying the formula in section 5.

With Python 3.11 or newer, run the [verification script](verify-season-1.py) from the repository root. Replace `PATH_TO_ASSETS` with the folder containing all six original files. It checks the hashes and recomputes the standings, tie-breaks and ratings from the index. It requires no database or engine.

```sh
python doc/verify-season-1.py "PATH_TO_ASSETS"
```
