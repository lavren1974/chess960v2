package chess

import (
	"strings"
	"testing"
)

func TestRepetitionAfterRookReturns3145(t *testing.T) {
	opt, err := FEN("brknrnqb/pppppppp/8/8/8/8/PPPPPPPP/NBRKBNQR w KQkq - 0 1")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(UseNotation(UCINotation{}), opt)
	seq := strings.Fields("c2c3 g7g6 e2e4 e7e5 f1e3 f8e6 f2f3 g8f8 e1f2 h8g7 g1f1 b7b5 h2h4 h7h5 b1d3 a7a6 b2b4 d8b7 e3d5 b7d6 f2a7 b8b7 a7c5 b7b8 c5a7 b8b7 a7c5 b7b8 c5a7 b8b7")
	counts := map[string]int{g.Position().RepetitionKey(): 1}
	for i, m := range seq {
		if err := g.MoveStr(m); err != nil {
			t.Fatal(err)
		}
		p := g.Position()
		counts[p.RepetitionKey()]++
		want := 1
		if i >= 25 {
			want = 2
		}
		if i == 29 {
			want = 3
		}
		if got := counts[p.RepetitionKey()]; got != want || got != g.numOfRepetitions() {
			t.Fatalf("ply %d, got %d, want %d (%s)", i+1, got, want, p)
		}
	}
}

func TestRepetitionEnPassantRequiresLegalMove(t *testing.T) {
	for _, tc := range []struct {
		placement string
		legal     bool
	}{
		{"4k3/8/8/3p4/8/8/8/4K3", false},
		{"k3r3/8/8/3pP3/8/8/8/4K3", false},
		{"k7/8/8/3pP3/8/8/8/4K3", true},
	} {
		p, err := decodeFEN(tc.placement + " w - d6 0 9")
		if err != nil {
			t.Fatal(err)
		}
		q, err := decodeFEN(tc.placement + " w - - 4 11")
		if err != nil {
			t.Fatal(err)
		}
		if p.samePosition(q) == tc.legal {
			t.Error(p.RepetitionKey())
		}
	}
}

func TestRookCaptureRevokesBothRights(t *testing.T) {
	opt, err := FEN("1r1k2r1/8/8/8/8/8/8/1R2K1R1 w KQkq - 0 1")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(UseNotation(UCINotation{}), opt)
	if err := g.MoveStr("b1b8"); err != nil {
		t.Fatal(err)
	}
	if g.Position().CastleRights() != "Kk" {
		t.Fatal(g.Position())
	}
}

func TestNoCastleAfterKingReturns(t *testing.T) {
	opt, err := FEN("1r1k2r1/8/8/8/8/8/8/1R2K1R1 w KQkq - 0 1")
	if err != nil {
		t.Fatal(err)
	}
	g := NewGame(UseNotation(UCINotation{}), opt)
	for _, m := range strings.Fields("e1d1 d8e8 d1e1 e8d8") {
		if err := g.MoveStr(m); err != nil {
			t.Fatal(err)
		}
	}
	if g.Position().CastleRights() != "-" {
		t.Fatal(g.Position())
	}
	for _, m := range g.ValidMoves() {
		if m.HasTag(KingSideCastle) || m.HasTag(QueenSideCastle) {
			t.Fatal("castle after king returned")
		}
	}
}
