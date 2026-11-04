package main

import (
	"flag"
	"fmt"
	"math/rand"
	"os"
	"path/filepath"
	"strings"

	"rungine/internal/tournament"
)

type openingFlags struct {
	file, format, order string
	seed                int64
	plies               int
}

func registerOpeningFlags(fs *flag.FlagSet) *openingFlags {
	o := &openingFlags{}
	fs.StringVar(&o.file, "openings", "", "opening book file (EPD or PGN)")
	fs.StringVar(&o.format, "openings-format", "", "epd | pgn (default: file extension)")
	fs.StringVar(&o.order, "openings-order", "sequential", "sequential | random")
	fs.Int64Var(&o.seed, "seed", 1, "seed for reproducible random opening order")
	fs.IntVar(&o.plies, "plies", 8, "plies to take from each PGN opening (EPD uses its position)")
	fs.IntVar(&o.plies, "sample-ply", 8, "alias for --plies")
	return o
}

func (o *openingFlags) load() ([]tournament.Opening, error) {
	if o.order != "sequential" && o.order != "random" {
		return nil, fmt.Errorf("unknown openings order: %s", o.order)
	}
	if o.plies < 1 {
		return nil, fmt.Errorf("--plies must be positive")
	}
	format := strings.ToLower(o.format)
	if format == "" {
		format = strings.ToLower(strings.TrimPrefix(filepath.Ext(o.file), "."))
	}
	if o.file == "" {
		return nil, nil
	}
	if format != "epd" && format != "pgn" {
		return nil, fmt.Errorf("--openings-format must be epd or pgn")
	}
	f, err := os.Open(o.file)
	if err != nil {
		return nil, fmt.Errorf("open openings: %w", err)
	}
	defer f.Close()
	var openings []tournament.Opening
	if format == "epd" {
		openings, err = tournament.LoadOpeningsFromEPD(f)
	} else {
		openings, err = tournament.LoadOpeningsFromPGN(f, o.plies)
	}
	if err != nil {
		return nil, err
	}
	if len(openings) == 0 {
		return nil, fmt.Errorf("opening book contains no usable positions at %d plies", o.plies)
	}
	if o.order == "random" {
		rand.New(rand.NewSource(o.seed)).Shuffle(len(openings), func(i, j int) { openings[i], openings[j] = openings[j], openings[i] })
	}
	return openings, nil
}
