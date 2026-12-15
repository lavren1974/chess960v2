package main

import (
	"log/slog"
	"testing"
)

func TestParseLevel(t *testing.T) {
	cases := map[string]slog.Level{
		"":        slog.LevelInfo,
		"info":    slog.LevelInfo,
		"debug":   slog.LevelDebug,
		"DEBUG":   slog.LevelDebug,
		"warn":    slog.LevelWarn,
		"warning": slog.LevelWarn,
		"error":   slog.LevelError,
		"weird":   slog.LevelInfo, // unknown -> info
	}
	for in, want := range cases {
		if got := parseLevel(in); got != want {
			t.Errorf("parseLevel(%q) = %v, want %v", in, got, want)
		}
	}
}

func TestInitLogger_DoesNotPanic(t *testing.T) {
	t.Setenv("CHESS960_LOG_FORMAT", "json")
	t.Setenv("CHESS960_LOG_LEVEL", "debug")
	if l := initLogger(); l == nil {
		t.Fatal("initLogger returned nil")
	}
	if slog.Default() == nil {
		t.Fatal("default logger not installed")
	}
}
