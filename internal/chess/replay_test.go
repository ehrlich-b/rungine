package chess

import "testing"

func TestReplayContinuesAfterDraw(t *testing.T) {
	for _, tc := range []struct{ name, fen, move, want string }{
		{"knight", "8/8/6N1/6k1/8/8/K7/8 w - - 0 101", "Ka3", "8/8/6N1/6k1/8/K7/8/8 b - - 1 101"},
		{"bishop", "8/5b2/8/6K1/8/4k3/8/8 w - - 0 111", "Kg4", "8/5b2/8/8/6K1/4k3/8/8 b - - 1 111"},
		{"bare kings", "8/8/8/8/1K6/8/4k3/8 b - - 0 136", "Kd1", "8/8/8/8/1K6/8/8/3k4 w - - 1 137"},
		{"fifty moves", "8/8/4k3/8/8/4K3/4P3/8 w - - 99 60", "Kd3", "8/8/4k3/8/8/3K4/4P3/8 b - - 100 60"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			replay, err := NewReplay(tc.fen)
			if err != nil {
				t.Fatal(err)
			}
			if err := replay.PushSAN(tc.move); err != nil {
				t.Fatal(err)
			}
			if replay.FEN() != tc.want {
				t.Errorf("FEN=%q, want %q", replay.FEN(), tc.want)
			}
		})
	}
	replay, _ := NewReplay("")
	for range 4 {
		for _, san := range []string{"Nf3", "Nf6", "Ng1", "Ng8"} {
			if err := replay.PushSAN(san); err != nil {
				t.Fatal(err)
			}
		}
	}
	if replay.Reason() != ReasonInProgress {
		t.Errorf("reason=%q", replay.Reason())
	}
}

func TestReplayTerminalPositions(t *testing.T) {
	for _, tc := range []struct {
		name, fen string
		moves     []string
		reason    Reason
	}{
		{"mate", "", []string{"f3", "e5", "g4", "Qh4#"}, ReasonCheckmate},
		{"stalemate", "k7/8/1QK5/8/8/8/8/8 b - - 0 1", nil, ReasonStalemate},
		{"move to stalemate", "k7/8/2K5/1Q6/8/8/8/8 w - - 0 1", []string{"Qb6"}, ReasonStalemate},
	} {
		t.Run(tc.name, func(t *testing.T) {
			replay, err := NewReplay(tc.fen)
			if err != nil {
				t.Fatal(err)
			}
			for _, move := range tc.moves {
				if err := replay.PushSAN(move); err != nil {
					t.Fatal(err)
				}
			}
			if replay.Reason() != tc.reason {
				t.Errorf("reason=%q, want %q", replay.Reason(), tc.reason)
			}
			before := replay.FEN()
			if err := replay.PushSAN("a3"); err == nil {
				t.Error("accepted a move after terminal position")
			}
			if replay.FEN() != before {
				t.Error("illegal move changed position")
			}
		})
	}
}

func TestReplayRejectsInvalidInput(t *testing.T) {
	if _, err := NewReplay("invalid"); err == nil {
		t.Fatal("accepted invalid FEN")
	}
	replay, _ := NewReplay("")
	before := replay.FEN()
	if err := replay.PushSAN("Nf6"); err == nil {
		t.Fatal("accepted illegal SAN")
	}
	if replay.FEN() != before {
		t.Fatal("illegal move changed position")
	}
}
