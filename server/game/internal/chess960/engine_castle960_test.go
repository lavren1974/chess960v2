package chess

import (
	"strings"
	"testing"
)

// The archived intermediate FEN had stale Qq flags. Reconstruct the
// rights from the real starting position and every move of game 366173.
func beforeBlackCastle(t *testing.T) *Game {
	t.Helper()
	opt, err := FEN("qbbrknrn/pppppppp/8/8/8/8/PPPPPPPP/RBQNNKBR w KQkq - 0 1")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(UseNotation(UCINotation{}), opt)
	for _, uci := range strings.Fields("c2c4 e7e5 e2e3 h8g6 d2d4 d7d5 c4d5 e5d4 e3d4 d8d5 f2f4 c7c6 d1c3 d5h5 g1e3 g6e7 e1f3 f8g6 f3e5 f7f6 c1d1 h5h4 e5g6 h7g6 g2g3 h4h8 f1h1") {
		if err := g.MoveStr(uci); err != nil {
			t.Fatalf("%s: %v", uci, err)
		}
	}
	if got := g.Position().CastleRights(); got != "k" {
		t.Fatal(g.Position())
	}
	return g
}

// A rook that travels onto its own back rank can come to rest outside the castling
// rook. Selecting the castling rook by outermost file alone then hides a legal castle,
// because the real castling rook blocks the king's path.
//
// Position taken from a Chess960 game where Black's queenside rook wandered d8 -> h8,
// leaving the kingside rook on g8. Black's O-O (king takes rook on g8, UCI e8g8) is legal.
func TestChess960CastleWithRookOutsideCastlingRook(t *testing.T) {
	g := beforeBlackCastle(t)

	var castle *Move
	for _, m := range g.ValidMoves() {
		if m.HasTag(KingSideCastle) {
			castle = m
			break
		}
	}
	if castle == nil {
		t.Fatal("king side castle was not generated")
	}
	if got, want := castle.S1(), E8; got != want {
		t.Fatalf("castle from %v, want %v", got, want)
	}
	if got, want := castle.S2(), G8; got != want {
		t.Fatalf("castle to %v, want %v", got, want)
	}

	if err := g.Move(castle); err != nil {
		t.Fatalf("Move: %v", err)
	}

	// King on g8, castling rook g8 -> f8, the wandered rook stays on h8.
	b := g.Position().Board()
	for _, tc := range []struct {
		sq   Square
		want Piece
	}{
		{G8, BlackKing},
		{F8, BlackRook},
		{H8, BlackRook},
		{E8, NoPiece},
	} {
		if got := b.Piece(tc.sq); got != tc.want {
			t.Errorf("square %v holds %v, want %v", tc.sq, got, tc.want)
		}
	}
}

// The move generator and the board update must agree on which rook castles, otherwise
// the wrong rook is moved when the position is applied.
func TestChess960CastleRookSelectionIsConsistent(t *testing.T) {
	pos := beforeBlackCastle(t).Position()

	rookFrom, rookTo, ok := chess960CastleRookForMove(pos.Board(), Black, KingSide, G8)
	if !ok {
		t.Fatal("no castling rook resolved")
	}
	if rookFrom != G8 {
		t.Errorf("castling rook resolved to %v, want g8", rookFrom)
	}
	if rookTo != F8 {
		t.Errorf("rook destination %v, want f8", rookTo)
	}

	// The outermost-rook helper still reports h8, which is exactly why the two must
	// not be used interchangeably.
	if cands := chess960CastleRookCandidates(pos.Board(), Black, KingSide); len(cands) != 2 || cands[0] != H8 || cands[1] != G8 {
		t.Errorf("candidates = %v, want [h8 g8]", cands)
	}
}
