package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"os"
	"strings"
)

type Config struct {
	Engine  string      `json:"engine"`
	EngineA *EngineConf `json:"engine_a"`
	EngineB *EngineConf `json:"engine_b"`

	TimePerMoveMS int    `json:"time_per_move_ms"`
	SearchDepth   int    `json:"search_depth"`
	SearchMode    string `json:"search_mode"`
	MaxMoves      int    `json:"max_moves"`

	EnableChess960 bool   `json:"enable_chess960"`
	StartFEN       string `json:"start_fen"`

	EnableNNUE *bool  `json:"enable_nnue"`
	Randomness string `json:"randomness_mode"`
	MultiPV    int    `json:"multi_pv"`
	RandomSeed int64  `json:"random_seed"`
	HashSizeMB int    `json:"hash_size_mb"`
	Threads    int    `json:"threads"`
	SyzygyPath string `json:"syzygy_path"`

	PGNEvent   string `json:"pgn_event"`
	PGNVariant string `json:"pgn_variant"`
	PGNSite    string `json:"pgn_site"`
	PGNAnnot   string `json:"pgn_annotator"`

	// Optional: override PGN player names (used when pulling pairings from Supabase)
	PGNWhite string `json:"pgn_white"`
	PGNBlack string `json:"pgn_black"`
	PGNRound string `json:"pgn_round"`

	// Enforcement
	EnforceDraws *bool `json:"enforce_draws"`

	// Parallelism: number of matches to run in parallel when using Supabase mode
	ConcurrentMatches int `json:"concurrent_matches"`
	// Parallelism: per-player Berger fetch workers when fallback mode is used
	BergerConcurrency int `json:"berger_concurrency"`

	// Supabase rounds: inclusive round range to process.
	RoundStart int `json:"round_start"`
	RoundEnd   int `json:"round_end"`

	// Pause duration in seconds between rounds (default 120 when <= 0)
	PauseDurationSeconds int `json:"pause_duration_seconds"`

	// Championship ID used when writing to standings
	ChampionshipID int64 `json:"championship_id"`

	// Elo K-factor used for rating updates (default 20 when <= 0)
	EloKFactor float64 `json:"elo_k_factor"`
}

type EngineConf struct {
	EnginePath    string `json:"engine"`
	TimePerMoveMS *int   `json:"time_per_move_ms"`
	SearchDepth   *int   `json:"search_depth"`
	SearchMode    string `json:"search_mode"`
	EnableNNUE    *bool  `json:"enable_nnue"`
	MultiPV       *int   `json:"multi_pv"`
	HashSizeMB    *int   `json:"hash_size_mb"`
	Threads       *int   `json:"threads"`
	SyzygyPath    string `json:"syzygy_path"`
}

func loadConfig(path string) (*Config, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	dec := json.NewDecoder(bufio.NewReader(f))
	var cfg Config
	if err := dec.Decode(&cfg); err != nil {
		return nil, err
	}
	if cfg.SearchMode == "" {
		if cfg.TimePerMoveMS > 0 {
			cfg.SearchMode = "time"
		} else {
			cfg.SearchMode = "depth"
		}
	}
	if strings.EqualFold(cfg.SearchMode, "movetime") {
		cfg.SearchMode = "time"
	}
	if cfg.MaxMoves == 0 {
		cfg.MaxMoves = 500
	}
	if cfg.EnforceDraws == nil {
		t := true
		cfg.EnforceDraws = &t
	}
	if cfg.ConcurrentMatches <= 0 {
		cfg.ConcurrentMatches = 1
	}
	if cfg.BergerConcurrency <= 0 {
		cfg.BergerConcurrency = 8
	}
	if cfg.RoundStart < 0 {
		cfg.RoundStart = 0
	}
	if cfg.RoundEnd < 0 {
		cfg.RoundEnd = 0
	}
	if cfg.RoundStart > 0 && cfg.RoundEnd == 0 {
		cfg.RoundEnd = cfg.RoundStart
	}
	if cfg.RoundEnd > 0 && cfg.RoundStart == 0 {
		cfg.RoundStart = cfg.RoundEnd
	}
	if cfg.RoundStart > 0 && cfg.RoundEnd > 0 && cfg.RoundEnd < cfg.RoundStart {
		cfg.RoundEnd = cfg.RoundStart
	}
	if cfg.PauseDurationSeconds <= 0 {
		cfg.PauseDurationSeconds = 120
	}
	if cfg.EloKFactor <= 0 {
		cfg.EloKFactor = 20
	}
	if err := validateConfig(&cfg); err != nil {
		return nil, fmt.Errorf("config %s: %w", path, err)
	}
	return &cfg, nil
}

// validateConfig enforces invariants on the loaded configuration. It catches
// typos and out-of-range values that JSON unmarshalling cannot detect.
func validateConfig(cfg *Config) error {
	switch cfg.SearchMode {
	case "time", "depth":
	default:
		return fmt.Errorf("search_mode must be \"time\" or \"depth\", got %q", cfg.SearchMode)
	}

	if cfg.SearchMode == "time" && cfg.TimePerMoveMS <= 0 {
		return fmt.Errorf("time_per_move_ms must be > 0 when search_mode=\"time\"")
	}
	if cfg.SearchMode == "depth" && cfg.SearchDepth <= 0 {
		return fmt.Errorf("search_depth must be > 0 when search_mode=\"depth\"")
	}

	if cfg.Randomness != "" {
		switch cfg.Randomness {
		case "off", "multipv", "skill":
		default:
			return fmt.Errorf("randomness_mode must be one of \"off\", \"multipv\", \"skill\"; got %q", cfg.Randomness)
		}
	}

	if cfg.MultiPV < 0 || cfg.MultiPV > 256 {
		return fmt.Errorf("multi_pv out of range [0..256]: %d", cfg.MultiPV)
	}
	if cfg.HashSizeMB < 0 {
		return fmt.Errorf("hash_size_mb must be >= 0, got %d", cfg.HashSizeMB)
	}
	if cfg.Threads < 0 {
		return fmt.Errorf("threads must be >= 0, got %d", cfg.Threads)
	}
	if cfg.MaxMoves < 0 || cfg.MaxMoves > 10000 {
		return fmt.Errorf("max_moves out of range [0..10000]: %d", cfg.MaxMoves)
	}
	if cfg.ConcurrentMatches < 1 || cfg.ConcurrentMatches > 1024 {
		return fmt.Errorf("concurrent_matches out of range [1..1024]: %d", cfg.ConcurrentMatches)
	}
	if cfg.PauseDurationSeconds < 0 {
		return fmt.Errorf("pause_duration_seconds must be >= 0, got %d", cfg.PauseDurationSeconds)
	}
	if cfg.EloKFactor <= 0 || cfg.EloKFactor > 100 {
		return fmt.Errorf("elo_k_factor out of range (0..100]: %v", cfg.EloKFactor)
	}
	return nil
}

func orDefault(s, dv string) string {
	if s == "" {
		return dv
	}
	return s
}
