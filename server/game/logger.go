package main

import (
	"log/slog"
	"os"
	"strings"
)

// initLogger returns a configured *slog.Logger and installs it as the default.
// Format is controlled by the CHESS960_LOG_FORMAT env var ("json" or "text", default "text").
// Level is controlled by CHESS960_LOG_LEVEL ("debug", "info", "warn", "error", default "info").
func initLogger() *slog.Logger {
	level := parseLevel(os.Getenv("CHESS960_LOG_LEVEL"))
	handlerOpts := &slog.HandlerOptions{Level: level}

	var handler slog.Handler
	switch strings.ToLower(os.Getenv("CHESS960_LOG_FORMAT")) {
	case "json":
		handler = slog.NewJSONHandler(os.Stderr, handlerOpts)
	default:
		handler = slog.NewTextHandler(os.Stderr, handlerOpts)
	}

	logger := slog.New(handler)
	slog.SetDefault(logger)
	return logger
}

func parseLevel(s string) slog.Level {
	switch strings.ToLower(s) {
	case "debug":
		return slog.LevelDebug
	case "warn", "warning":
		return slog.LevelWarn
	case "error":
		return slog.LevelError
	default:
		return slog.LevelInfo
	}
}
