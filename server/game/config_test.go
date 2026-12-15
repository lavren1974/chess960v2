package main

import (
	"os"
	"path/filepath"
	"testing"
)

func writeTempConfig(t *testing.T, body string) string {
	t.Helper()
	dir := t.TempDir()
	p := filepath.Join(dir, "config.json")
	if err := os.WriteFile(p, []byte(body), 0o600); err != nil {
		t.Fatalf("write temp config: %v", err)
	}
	return p
}

func TestLoadConfig_Valid(t *testing.T) {
	p := writeTempConfig(t, `{
		"engine": "stockfish",
		"time_per_move_ms": 100,
		"search_mode": "time",
		"max_moves": 1000,
		"randomness_mode": "multipv",
		"multi_pv": 1,
		"hash_size_mb": 512,
		"threads": 1,
		"concurrent_matches": 4,
		"elo_k_factor": 20
	}`)
	cfg, err := loadConfig(p)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if cfg.SearchMode != "time" {
		t.Errorf("expected search_mode=time, got %q", cfg.SearchMode)
	}
	if cfg.EloKFactor != 20 {
		t.Errorf("expected elo_k_factor=20, got %v", cfg.EloKFactor)
	}
}

func TestLoadConfig_RejectsBadSearchMode(t *testing.T) {
	p := writeTempConfig(t, `{"engine":"x","search_mode":"weird","time_per_move_ms":100}`)
	if _, err := loadConfig(p); err == nil {
		t.Fatalf("expected error for invalid search_mode, got nil")
	}
}

func TestLoadConfig_RejectsBadRandomness(t *testing.T) {
	p := writeTempConfig(t, `{
		"engine":"x",
		"search_mode":"time",
		"time_per_move_ms":100,
		"randomness_mode":"bogus"
	}`)
	if _, err := loadConfig(p); err == nil {
		t.Fatalf("expected error for invalid randomness_mode, got nil")
	}
}

func TestLoadConfig_DefaultsAppliedBeforeValidation(t *testing.T) {
	// search_mode defaults from time_per_move_ms; max_moves defaults; concurrent_matches defaults
	p := writeTempConfig(t, `{
		"engine":"x",
		"time_per_move_ms":100,
		"elo_k_factor":20
	}`)
	cfg, err := loadConfig(p)
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if cfg.SearchMode != "time" {
		t.Errorf("expected default search_mode=time, got %q", cfg.SearchMode)
	}
	if cfg.MaxMoves != 500 {
		t.Errorf("expected default max_moves=500, got %d", cfg.MaxMoves)
	}
	if cfg.ConcurrentMatches != 1 {
		t.Errorf("expected default concurrent_matches=1, got %d", cfg.ConcurrentMatches)
	}
}

func TestValidateConfig_ChampionshipIdNotMandatory(t *testing.T) {
	cfg := &Config{
		Engine:            "x",
		SearchMode:        "time",
		TimePerMoveMS:     100,
		ConcurrentMatches: 1,
		EloKFactor:        20,
	}
	if err := validateConfig(cfg); err != nil {
		t.Fatalf("expected no error when championship_id=0 (optional), got: %v", err)
	}
}
