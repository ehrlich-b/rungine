package tournament

import (
	"context"
	"reflect"
	"slices"
	"strings"
	"testing"
	"time"

	"rungine/internal/chess"
	"rungine/internal/pgn"
	"rungine/internal/uci"
)

func TestOpeningOptionalDrawContinuations(t *testing.T) {
	const repetition = "1. Nf3 Nf6 2. Ng1 Ng8 3. Nf3 Nf6 4. Ng1 Ng8 5. e4 *"
	const fifty = "[FEN \"4k2r/8/8/8/8/8/8/R3K3 w - - 99 1\"]\n1. Ra2 Rh7 2. Ra3 *"
	for _, tc := range []struct {
		name, text   string
		plies        int
		white, black []string
		reason       chess.Reason
	}{
		{"threefold full prefix", repetition, 9, nil, []string{"e7e5"}, chess.ReasonAdjudication},
		{"threefold boundary", repetition, 8, []string{"e2e4"}, nil, chess.ReasonAdjudication},
		{"threefold history retained", repetition, 7, nil, []string{"f6g8"}, chess.ReasonThreefold},
		{"fifty move full prefix", fifty, 3, nil, []string{"h7h6"}, chess.ReasonFiftyMove},
		{"fifty move boundary", fifty, 1, nil, []string{"h8h7"}, chess.ReasonFiftyMove},
		{"fifty move pawn reset", "[FEN \"4k2r/7p/8/8/8/8/8/R3K3 w - - 99 1\"]\n1. Ra2 Rg8 2. Ra3 *", 3, nil, []string{"h7h5"}, chess.ReasonAdjudication},
	} {
		t.Run(tc.name, func(t *testing.T) {
			book, err := LoadOpeningsFromPGN(strings.NewReader(tc.text), tc.plies)
			if err != nil || len(book) != 1 {
				t.Fatalf("book = %+v, error = %v", book, err)
			}
			opening := book[0]
			white, black := newScripted(tc.white), newScripted(tc.black)
			arb, err := New(Config{White: white, Black: black,
				StartFEN: opening.StartFEN, StartMoves: opening.StartMoves,
				TimeControl: TimeControl{FixedDepth: 1}, MaxPlies: tc.plies + 1})
			if err != nil {
				t.Fatal(err)
			}
			if arb.Game().Outcome() != chess.Ongoing || !slices.Equal(arb.Game().MovesUCI(), opening.StartMoves) {
				t.Fatalf("forced prefix: outcome=%s moves=%v", arb.Game().Outcome(), arb.Game().MovesUCI())
			}
			res, err := arb.Run(context.Background())
			if err != nil {
				t.Fatal(err)
			}
			if res.Cause != nil && tc.reason != chess.ReasonAdjudication {
				t.Fatal(res.Cause)
			}
			if res.Outcome != chess.Drawn || res.Reason != tc.reason || res.PlyCount != tc.plies+1 || len(res.Moves) != 1 {
				t.Fatalf("result = %+v", res)
			}
			for _, eng := range []*scripted{white, black} {
				if !slices.Equal(eng.positions[0], opening.StartMoves) {
					t.Fatalf("engine opening = %v, want %v", eng.positions[0], opening.StartMoves)
				}
			}
			parsed, err := pgn.NewParser(strings.NewReader(arb.AnnotatedPGN(res))).ParseGame()
			if err != nil {
				t.Fatal(err)
			}
			if !slices.Equal(parsed.MainLine(), res.Game.MovesSAN()) {
				t.Fatalf("PGN lost opening or continuation: %v", parsed.MainLine())
			}
		})
	}
}

func TestOpeningForcedMovesRemainLegal(t *testing.T) {
	for _, tc := range []struct {
		name, moves string
		wantError   bool
	}{
		{"illegal move", "e2e5", true},
		{"mate ends prefix", "f2f3 e7e5 g2g4 d8h4", false},
		{"cannot continue after mate", "f2f3 e7e5 g2g4 d8h4 a2a3", true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			arb, err := New(Config{White: newScripted(nil), Black: newScripted(nil), StartMoves: strings.Fields(tc.moves)})
			if tc.wantError {
				if err == nil {
					t.Fatal("accepted illegal forced continuation")
				}
			} else if err != nil {
				t.Fatal(err)
			} else if arb.Game().Outcome() != chess.BlackWins || arb.Game().Reason() != chess.ReasonCheckmate {
				t.Fatal("forced prefix did not preserve checkmate")
			}
		})
	}
}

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
	text := formatAnnotation(MoveRecord{Side: chess.Black, Elapsed: elapsed, ClockAfter: after, HasInfo: true, Info: uci.AnalysisInfo{Depth: 12, Nodes: 900, NPS: 1200, Score: uci.Score{Mate: &mate}}}, false)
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
