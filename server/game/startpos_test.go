package main

import (
	"strings"
	"testing"
)

func TestChess960FEN_Boundaries(t *testing.T) {
	cases := []struct {
		name string
		idx  int
		want int // expected back-rank length
	}{
		{"index 0", 0, 8},
		{"index 1", 1, 8},
		{"standard chess (518)", 518, 8},
		{"index 959 (last)", 959, 8},
		{"negative is normalized to 0", -1, 8},
		{"large index wraps", 960, 8},
		{"large index wraps 2", 1920, 8},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			got, err := chess960FEN(tc.idx)
			if err != nil {
				t.Fatalf("unexpected error for idx=%d: %v", tc.idx, err)
			}
			if len(got) != tc.want {
				t.Fatalf("expected back-rank length %d, got %q (len=%d)", tc.want, got, len(got))
			}

			// All 8 squares must be filled (no '.' placeholders) and pieces must be valid.
			for i, r := range got {
				if !strings.ContainsRune("kqrbn", r) {
					t.Fatalf("invalid piece %q at position %d in %q", r, i, got)
				}
			}
		})
	}
}

func TestChess960FEN_StandardPosition(t *testing.T) {
	// Index 518 corresponds to the standard chess starting position (RNBQKBNR back rank).
	got, err := chess960FEN(518)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	want := "rnbqkbnr"
	if got != want {
		t.Fatalf("expected standard position %q at idx 518, got %q", want, got)
	}
}

func TestChess960FEN_PieceCounts(t *testing.T) {
	// Spot-check a sample of indices to ensure piece counts are valid.
	for _, idx := range []int{0, 100, 200, 300, 400, 518, 600, 700, 800, 959} {
		got, err := chess960FEN(idx)
		if err != nil {
			t.Errorf("idx=%d: unexpected error: %v", idx, err)
			continue
		}
		counts := map[rune]int{}
		for _, r := range got {
			counts[r]++
		}
		if counts['k'] != 1 {
			t.Errorf("idx=%d: expected 1 king, got %d in %q", idx, counts['k'], got)
		}
		if counts['q'] != 1 {
			t.Errorf("idx=%d: expected 1 queen, got %d in %q", idx, counts['q'], got)
		}
		if counts['r'] != 2 {
			t.Errorf("idx=%d: expected 2 rooks, got %d in %q", idx, counts['r'], got)
		}
		if counts['b'] != 2 {
			t.Errorf("idx=%d: expected 2 bishops, got %d in %q", idx, counts['b'], got)
		}
		if counts['n'] != 2 {
			t.Errorf("idx=%d: expected 2 knights, got %d in %q", idx, counts['n'], got)
		}
	}
}

func TestChess960FEN_KingBetweenRooks(t *testing.T) {
	// Chess960 invariant: king must be between the two rooks.
	for idx := 0; idx < 960; idx++ {
		got, err := chess960FEN(idx)
		if err != nil {
			t.Fatalf("idx=%d: unexpected error: %v", idx, err)
		}
		kingPos := strings.IndexRune(got, 'k')
		firstRook := strings.IndexRune(got, 'r')
		lastRook := strings.LastIndex(got, "r")
		if kingPos <= firstRook || kingPos >= lastRook {
			t.Errorf("idx=%d: king at %d not strictly between rooks at %d and %d in %q",
				idx, kingPos, firstRook, lastRook, got)
		}
	}
}

func TestChess960FEN_BishopsOpposite(t *testing.T) {
	// Chess960 invariant: bishops on opposite-coloured squares.
	for idx := 0; idx < 960; idx++ {
		got, err := chess960FEN(idx)
		if err != nil {
			t.Fatalf("idx=%d: unexpected error: %v", idx, err)
		}
		first := strings.IndexRune(got, 'b')
		second := strings.LastIndex(got, "b")
		if first == second {
			t.Errorf("idx=%d: only one bishop in %q", idx, got)
			continue
		}
		// Squares of the same colour have the same parity of file index.
		if first%2 == second%2 {
			t.Errorf("idx=%d: bishops on same-colour squares (files %d, %d) in %q", idx, first, second, got)
		}
	}
}

func TestCombinations_OnlyR2(t *testing.T) {
	if _, err := combinations([]int{0, 1, 2, 3}, 3); err == nil {
		t.Fatalf("expected error for r=3, got nil")
	}
	got, err := combinations([]int{0, 1, 2}, 2)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(got) != 3 {
		t.Fatalf("expected 3 pairs from C(3,2), got %d: %v", len(got), got)
	}
}
