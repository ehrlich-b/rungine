package tournament

import (
	"context"
	"reflect"
	"strings"
	"testing"
	"time"

	"rungine/internal/chess"
	"rungine/internal/pgn"
	"rungine/internal/uci"
)

func TestOpeningBroadcastAndPGNReplay(t *testing.T) {
	for _, fen := range []string{"", "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 12"} {
		white, black := newScripted([]string{"g1f3"}), newScripted([]string{"b8c6"})
		arb, err := New(Config{White: white, Black: black, StartFEN: fen, StartMoves: []string{"e2e4", "e7e5"}, MaxPlies: 4,
			TimeControl: TimeControl{Initial: 10 * time.Second, Increment: 100 * time.Millisecond}, OpeningName: "Open Game", ECO: "C20", WhiteIdentity: "Engine W", BlackIdentity: "Engine B"})
		if err != nil {
			t.Fatal(err)
		}
		res, err := arb.Run(context.Background())
		if err != nil {
			t.Fatal(err)
		}
		for _, eng := range []*scripted{white, black} {
			if !reflect.DeepEqual(eng.positions[0], []string{"e2e4", "e7e5"}) {
				t.Fatalf("duplicated opening: %v", eng.positions)
			}
		}
		text := arb.AnnotatedPGN(res)
		for _, tag := range []string{`[TimeControl "10+0.1"]`, `[Opening "Open Game"]`, `[ECO "C20"]`, `[WhiteEngine "Engine W"]`, `[BlackEngine "Engine B"]`, `[%clk `, `[%emt `} {
			if !strings.Contains(text, tag) {
				t.Fatalf("missing %s: %s", tag, text)
			}
		}
		parsed, err := pgn.NewParser(strings.NewReader(text)).ParseGame()
		if err != nil {
			t.Fatal(err)
		}
		game := chess.NewGame()
		if fen != "" {
			game, err = chess.FromFEN(fen)
			if err != nil {
				t.Fatal(err)
			}
		}
		for _, san := range parsed.MainLine() {
			if err := game.PushSAN(san); err != nil {
				t.Fatal(err)
			}
		}
		if game.FEN() != res.Game.FEN() {
			t.Fatal("PGN lost opening or continuation")
		}
	}
}

func TestAnnotationsPreserveClockArithmeticAndStats(t *testing.T) {
	elapsed := 123456789 * time.Nanosecond
	after := 10*time.Second - elapsed + 100*time.Millisecond
	mate := -3
	text := formatAnnotation(MoveRecord{Side: chess.Black, Elapsed: elapsed, ClockAfter: after, HasInfo: true, Info: uci.AnalysisInfo{Depth: 12, Nodes: 900, NPS: 1200, Score: uci.Score{Mate: &mate}}})
	for _, want := range []string{"[%eval #3]", "[%clk 0:00:09.976543211]", "[%emt 0:00:00.123456789]", "[%depth 12]", "[%nodes 900]", "[%nps 1200]"} {
		if !strings.Contains(text, want) {
			t.Fatalf("missing %s: %s", want, text)
		}
	}
}

func TestPairModeReversesEachOpponent(t *testing.T) {
	es := []EngineSpec{{Name: "A"}, {Name: "B"}, {Name: "C"}, {Name: "D"}}
	book := []Opening{{Name: "X", StartMoves: []string{"e2e4"}}, {Name: "Y", StartMoves: []string{"d2d4"}}}
	cases := [][]Pairing{
		BuildRoundRobin(RoundRobinSpec{Engines: es, Openings: book, PairMode: true}),
		BuildSwissRound(SwissSpec{Engines: es, Openings: book, PairMode: true}),
		BuildGauntlet(GauntletSpec{Challenger: es[0], Field: es[1:], GamesPerOpponent: 4, Openings: book, PairMode: true}),
	}
	for _, ps := range cases {
		for i := 0; i < len(ps); i += 2 {
			a, b := ps[i], ps[i+1]
			if a.White.Name != b.Black.Name || a.Black.Name != b.White.Name || !reflect.DeepEqual(a.StartMoves, b.StartMoves) || a.OpeningName != b.OpeningName {
				t.Fatalf("unpaired: %+v %+v", a, b)
			}
		}
	}
}

func TestSwissBookContinuesAcrossRounds(t *testing.T) {
	ps := BuildSwissRound(SwissSpec{Engines: []EngineSpec{{Name: "A"}, {Name: "B"}}, PairMode: true, StartGameNumber: 3, Openings: []Opening{{Name: "First"}, {Name: "Second"}}})
	if len(ps) != 2 || ps[0].OpeningName != "Second" || ps[1].OpeningName != "Second" {
		t.Fatalf("Swiss book restarted: %+v", ps)
	}
}
