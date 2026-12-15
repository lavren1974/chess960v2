package main

import (
	"strings"
	"testing"

	chess "chess960v2/internal/chess960"
)

func fallbackTags(result string) []*chess.TagPair {
	return []*chess.TagPair{
		{Key: "Event", Value: "Chess960 Engine Match"},
		{Key: "Result", Value: result},
		{Key: "FEN", Value: "qbbrknrn/pppppppp/8/8/8/8/PPPPPPPP/RBQNNKBR w KQkq - 0 1"},
		{Key: "Variant", Value: "Chess960"},
	}
}

// Match 366173 was stored with the FEN tag written twice, because buildUCIPGN
// appended startFEN on top of the FEN already present in the tag set.
func TestBuildUCIPGN_SingleFENTag(t *testing.T) {
	startFEN := "qbbrknrn/pppppppp/8/8/8/8/PPPPPPPP/RBQNNKBR w KQkq - 0 1"
	out := buildUCIPGN(fallbackTags("*"), startFEN, []string{"c2c4", "e7e5"}, "", "")
	if n := strings.Count(out, "[FEN "); n != 1 {
		t.Fatalf("expected exactly 1 FEN tag, got %d:\n%s", n, out)
	}
}

// The same match ended with no result token at all, so parseResultFromPGN
// returned "*" and the game was completed with an empty result.
func TestBuildUCIPGN_EmitsResultToken(t *testing.T) {
	startFEN := "qbbrknrn/pppppppp/8/8/8/8/PPPPPPPP/RBQNNKBR w KQkq - 0 1"

	t.Run("forced result reaches tag and movetext", func(t *testing.T) {
		out := buildUCIPGN(fallbackTags("*"), startFEN, []string{"c2c4", "e7e5"}, "1/2-1/2", "Fifty-move rule")
		if !strings.Contains(out, `[Result "1/2-1/2"]`) {
			t.Fatalf("Result tag not set from forcedResult:\n%s", out)
		}
		if !strings.HasSuffix(strings.TrimSpace(out), "1/2-1/2") {
			t.Fatalf("movetext does not end with the result token:\n%s", out)
		}
		if got := parseResultFromPGN(out); got != "1/2-1/2" {
			t.Fatalf("parseResultFromPGN = %q, want 1/2-1/2", got)
		}
	})

	t.Run("unknown result stays unresolved", func(t *testing.T) {
		out := buildUCIPGN(fallbackTags("*"), startFEN, []string{"c2c4", "e7e5"}, "", "")
		if got := parseResultFromPGN(out); got != "*" {
			t.Fatalf("parseResultFromPGN = %q, want *", got)
		}
		if _, _, ok := resultToScores(parseResultFromPGN(out)); ok {
			t.Fatal("an unresolved fallback PGN must not map to a score")
		}
	})
}

// Root cause of match 366173: Black's rook travelled from d8 to h8, i.e. outside
// its own castling rook on g8. chess960CastleRookSquares then treats h8 as the
// castling rook, so the king path e8-g8 is blocked by the real rook on g8 and
// the kingside castle can no longer be generated.
func TestChess960CastleWithRookOutsideCastlingRook(t *testing.T) {
	fenOpt, err := chess.FEN("qbbrknrn/pppppppp/8/8/8/8/PPPPPPPP/RBQNNKBR w KQkq - 0 1")
	if err != nil {
		t.Fatal(err)
	}
	g := chess.NewGame(chess.UseNotation(chess.UCINotation{}), fenOpt)
	for _, m := range strings.Fields("c2c4 e7e5 e2e3 h8g6 d2d4 d7d5 c4d5 e5d4 e3d4 d8d5 f2f4 c7c6 d1c3 d5h5 g1e3 g6e7 e1f3 f8g6 f3e5 f7f6 c1d1 h5h4 e5g6 h7g6 g2g3 h4h8 f1h1 e8g8") {
		if err := applyC960UCIMove(g, m); err != nil {
			t.Fatalf("%s: %v", m, err)
		}
	}
	if got := g.Position().String(); got != "qbb2rkr/pp2n1p1/2p2pp1/8/3P1P2/2N1B1P1/PP5P/RB1Q1RK1 w - - 3 15" {
		t.Fatal(got)
	}
}
