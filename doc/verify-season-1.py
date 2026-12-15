"""Verify the six v1.0.0 assets and recompute the tables. Python 3.11+, standard library."""

import argparse
import csv
import gzip
import hashlib
import math
import zipfile
from array import array
from itertools import combinations
from pathlib import Path

PREFIX = "chess960v2-season-1-"
FILES = {PREFIX + name for name in ("pgn.zip", "games.csv.gz", "standings.csv", "statistics.csv")}
FILES.add("METHODOLOGY.md")
PGN_SHA256 = "f5f4b24a46b56f219a77c8c468b4d32f292364e3e03ae167f767c4cd0171690c"
N = 960


def require(ok, message):
    if not ok:
        raise ValueError(message)


def verify_files(folder):
    lines = (folder / "SHA256SUMS").read_text(encoding="ascii").splitlines()
    checksums = {name: sha for sha, name in (line.split() for line in lines)}
    require(len(lines) == len(FILES) and checksums.keys() == FILES, "Unexpected manifest")
    for name in sorted(FILES):
        with (folder / name).open("rb") as f:
            require(hashlib.file_digest(f, "sha256").hexdigest() == checksums[name], name)
    with zipfile.ZipFile(folder / (PREFIX + "pgn.zip")) as games:
        require(games.namelist() == ["chess960v2-season-1.pgn"], "Unexpected ZIP contents")
        with games.open(games.namelist()[0]) as pgn:
            require(hashlib.file_digest(pgn, "sha256").hexdigest() == PGN_SHA256, "PGN checksum")
    print("Checksums OK, including the uncompressed PGN.")


def back_rank(index):
    """Decode the zero-based Scharnagl index from the a-file to the h-file."""
    rank = [""] * 8
    rank[2 * (index % 4) + 1] = "B"
    rank[2 * (index // 4 % 4)] = "B"
    empty = [i for i in range(8) if not rank[i]]
    rank[empty.pop(index // 16 % 6)] = "Q"
    for square in list(combinations(empty, 2))[index // 96]:
        rank[square] = "N"
    remaining = iter("RKR")
    return "".join(piece or next(remaining) for piece in rank)


def recalculate(folder):
    # Slots 0..959 represent White and 960..1919 Black. A matrix cell holds
    # White's score in half-points. The index supplies the original Elo order.
    games = N * N
    matrix = bytearray([255]) * games
    ordered = array("i", [-1]) * games
    totals = [[0, 0, 0] for _ in range(2*N)]  # losses, draws, wins
    plies = 0
    with gzip.open(folder / (PREFIX + "games.csv.gz"), "rt", encoding="utf-8", newline="") as f:
        for i, row in enumerate(csv.DictReader(f), 1):
            w, b = int(row["white_position_id"])-1, int(row["black_position_id"])-1
            rank = int(row["elo_order"])-1
            require(0 <= w < N and 0 <= b < N and 0 <= rank < games, f"IDs in game {i}")
            require(i == int(row["match_id"]) == (int(row["round"])-1)*N+w+1, f"Game {i}")
            cell = w*N + b
            require(matrix[cell] == 255 and ordered[rank] == -1, f"Duplicate in game {i}")
            p = {"1-0": 2, "0-1": 0, "1/2-1/2": 1}[row["result"]]
            matrix[cell], ordered[rank] = p, cell
            totals[w][p] += 1
            totals[N+b][2-p] += 1
            plies += int(row["plies"])
    require(255 not in matrix and plies == 147_407_888, "Incomplete index")
    print("All 921,600 ordered pairs present exactly once.")

    def new_elo(rating, opponent, score):
        expected = 1 / (1 + 10 ** ((opponent-rating)/400))
        return math.floor(rating + 20 * (score-expected) + 0.5)

    points = [wins + draws/2 for losses, draws, wins in totals]
    sb = [0.0] * (2*N)
    elo = [2000] * (2*N)
    for cell in ordered:
        w, b = divmod(cell, N)
        b += N
        s = matrix[cell]/2
        sb[w] += s * points[b]
        sb[b] += (1-s) * points[w]
        x, y = elo[w], elo[b]
        elo[w], elo[b] = new_elo(x, y, s), new_elo(y, x, 1-s)

    def table(name, count):
        with (folder / (PREFIX + name + ".csv")).open(encoding="utf-8", newline="") as f:
            rows = list(csv.DictReader(f))
        require(len(rows) == count, name)
        return rows

    def check_group(rows, offsets):
        def total(values, n):
            return sum(values[n+k] for k in offsets)

        order = sorted(range(N), key=lambda n: (-total(points, n), -total(sb, n), n))
        for rank, (row, n) in enumerate(zip(rows, order), 1):
            setup = back_rank(n)
            if offsets == [N]:
                setup = setup.lower()
            require(row["back_rank"] == setup, f"Back rank for position {n+1}")
            losses, draws, wins = (sum(totals[n+k][i] for k in offsets) for i in range(3))
            games = N * len(offsets)
            score = total(points, n)
            expected = dict(rank=rank, position_id=n+1, scharnagl_index=n, games=games,
                            wins=wins, draws=draws, losses=losses, points=score,
                            sonneborn_berger=total(sb, n), score_pct=round(100*score/games, 4))
            if len(offsets) == 2:
                expected.update(white_points=points[n], black_points=points[N+n])
            else:
                k = offsets[0]
                color = "black" if k else "white"
                require(row["color"] == color and row["player"] == f"{color[0]}-{n+1}", color)
                expected.update(player_id=(2000 if k else 1000)+n+1, initial_elo=2000,
                                final_elo=elo[n+k], elo_change=elo[n+k]-2000)
            for key, value in expected.items():
                require(float(row[key]) == value, f"Position {n+1}, {key}, expected {value}")

    sides = table("statistics", 2*N)
    check_group(sides[:N], [0])
    check_group(sides[N:], [N])
    check_group(table("standings", N), [0, N])
    print("Rankings, scores, Sonneborn-Berger and all 1,920 final ratings agree.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="Directory with the six release files")
    args = parser.parse_args()
    verify_files(args.folder)
    recalculate(args.folder)
