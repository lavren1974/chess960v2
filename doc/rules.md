# Official Chess960v2 rules

🌐 **English** · [Русский](rules.ru.md) · [Deutsch](rules.de.md) · [Français](rules.fr.md) · [Español](rules.es.md)

[Project overview](../README.md) · [Championship methodology](methodology.md)

**White and Black choose their back ranks independently.** Both players see the entire position before White makes the first move. Picking a setup is part of the game.

These are the Chess960v2 project rules. For play on the board, the [FIDE Laws of Chess](https://handbook.fide.com/chapter/e012023) apply, including the castling rules in Guidelines II.3. Chess960v2 replaces the usual Chess960 procedure for selecting a single arrangement for both sides.

## 1. Set up the board

1. Use a standard 8 × 8 board with a light square on each player's right. White's pawns start on rank 2 and Black's on rank 7. Ranks 3 through 6 are empty.
2. White fills rank 1 and Black fills rank 8. Each side places one king, one queen, two rooks, two bishops and two knights.
3. The bishops must occupy squares of opposite colors. The king must have one rook on each side. The rooks need not be adjacent to the king.

There are **960 legal arrangements per side**. Choose a square for each bishop (4 × 4), then the queen (6), then two of the five remaining squares for the knights (10). The last three squares must hold rook, king, rook in that order.

## 2. Choose and reveal

Each player may choose any of the 960 arrangements. Both players may choose the same one. An ordered pair always lists White first, so swapping two different choices gives a different starting position. There are **960 × 960 = 921,600** possible pairs.

Agree on how to record the choices and on the time control before play. One way to keep the choices independent is for each player to write down a number in private and reveal both together. Once confirmed, both arrangements are fixed. Check that each is legal before starting the clocks.

In a scheduled engine event, the pairing can supply both arrangements. The [first championship](methodology.md) used every pair exactly once.

## 3. Read a starting position

The project numbers positions from **1 to 960** by adding one to the Scharnagl index. Standard chess is **#519** (index 518, `RNBQKBNR`). The [position generator](../supabase/seed.sql) implements this numbering.

Read both ranks from the a-file to the h-file, even for Black. The runner uses `K` for king, `Q` for queen, `R` for rook, `B` for bishop and `N` for knight. Uppercase denotes White, lowercase Black.

In [game #543746](https://chess960v2.com/en/results/game/543746), White played #386 and Black played #737. The two back ranks are shown from White's side.

| Starting position | a → h |
|---|:---:|
| Black · #737 | ![bbrknnqr](../server/web/public/img/b/bbrknnqr.png)<br>`bbrknnqr` |
| White · #386 | ![BQRBNNKR](../server/web/public/img/w/BQRBNNKR.png)<br>`BQRBNNKR` |

The corresponding starting FEN in the championship PGN is shown below. Open it in Chess960 mode so the viewer interprets castling rights correctly.

```text
bbrknnqr/pppppppp/8/8/8/8/PPPPPPPP/BQRBNNKR w KQkq - 0 1
```

## 4. Castle in Chess960

Castling is a single move, available at most once to each side. Identify the rook by its original side of the king, looking toward file h or file a. The queen's starting square is irrelevant.

| Castling | Rook used | White finishes on | Black finishes on |
|---|---|---|---|
| g-side `O-O` | On the h-side | King g1, rook f1 | King g8, rook f8 |
| c-side `O-O-O` | On the a-side | King c1, rook d1 | King c8, rook d8 |

- Neither the king nor the selected original rook may have moved. Returning to the starting square does not restore the right. A replacement rook cannot inherit it.
- Trace each piece's path along the rank, including its destination. Only the castling king and rook may occupy squares on either path.
- The king cannot start in check, cross an attacked square or end in check. Check the final position after the rook moves, too. An attack on the rook alone does not prevent castling.

The two pieces may move, exchange squares, or one may already be on its destination. When playing over the board, announcing castling avoids ambiguity.

In **#4** (`BQNNRKRB`), White can castle on move one by exchanging the king on f1 and the rook on g1. In [game #543746](https://chess960v2.com/en/results/game/543746), Black castled on move 16. When White replied `17.O-O`, the king stayed on g1 and only the rook moved from h1 to f1.

## 5. Play and finish the game

White moves first. The sides alternate, with normal rules for moves, captures, en passant, promotion and check. A move that leaves one's own king in check is illegal. Checkmate wins. Stalemate and a dead position, in which neither side can checkmate by any legal sequence, are draws.

Under [Articles 5, 6 and 9](https://handbook.fide.com/chapter/e012023), the usual rules for resignation, time, agreed draws and draw claims apply. Threefold repetition and 50 moves by each side without a pawn move or capture allow a valid claim, including by declaring a qualifying intended move. Fivefold repetition or 75 such moves by each side end the game automatically. Checkmate on the last move takes priority.

Repetitions need not be consecutive. The side to move, piece types and colors on every square, castling rights and any legal en passant capture must match. A rook that went out and back can therefore make two identical-looking boards different positions.

The engine championship [automated some draw decisions](methodology.md). Its two seconds per move and its scoring system were specific to that event.
